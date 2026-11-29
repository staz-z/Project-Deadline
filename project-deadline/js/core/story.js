/* PROJECT DEADLINE: the story engine (Chapter 12).
   It listens to what the game announces (a new day, a review, the end of a run) and decides which conversation from
   js/data/story.js to play. Conversations wait in a queue and only appear at a calm moment: never during a mini-game,
   a pop-up, or the tutorial. Everything it remembers is saved in the normal save under "story":
     tutorial   'pending' (choice not made) | 'active' | 'done' | 'skipped'
     tutStep    which tutorial step you are on
     flags      small notes made by your answers
     rel        how Richard (and others) feel about you, from -5 to 5
     seen       which story beats have already played
   Older saves have no "story" section, so they load as 'done': they never see the tutorial choice or the opening.      */
(function () {
  'use strict';
  var D = Deadline;
  var S = D.State;
  var queue = [];
  var pollTimer = 0;
  var intro = false;                                   // true from the tutorial choice until the tutorial begins

  function data() { return D.StoryData; }
  function flag(name) { return S.get('story.flags.' + name); }
  function setFlag(name, value) { S.set('story.flags.' + name, value === undefined ? true : value); }
  function rel(name) { return S.get('story.rel.' + name) || 0; }
  function addRel(name, n) { S.set('story.rel.' + name, Math.max(-5, Math.min(5, rel(name) + n))); }
  function seen(id) { return !!S.get('story.seen.' + id); }
  function modalOpen() { return document.getElementById('modal-root').classList.contains('open'); }

  // One condition object from the story data, for example { flag: 'x' } or { rel: ['richard', 2] }.
  function check(c) {
    if (!c) { return true; }
    if (c.flag && !flag(c.flag)) { return false; }
    if (c.not && flag(c.not)) { return false; }
    if (c.is && flag(c.is[0]) !== c.is[1]) { return false; }
    if (c.rel) {
      var r = rel(c.rel[0]);
      if (c.rel[1] !== null && c.rel[1] !== undefined && r < c.rel[1]) { return false; }
      if (c.rel[2] !== null && c.rel[2] !== undefined && r > c.rel[2]) { return false; }
    }
    return true;
  }

  function matches(beat, event, rankOverride) {
    var w = beat.when;
    if (w.event !== event) { return false; }
    if (!beat.repeat && seen(beat.id)) { return false; }
    var rank = rankOverride === undefined ? S.get('player.rankIndex') : rankOverride;
    if (w.week !== undefined && S.get('run.week') !== w.week) { return false; }
    if (w.day !== undefined && S.get('run.day') !== w.day) { return false; }
    if (w.minWeek !== undefined && S.get('run.week') < w.minWeek) { return false; }
    if (w.rank !== undefined && rank !== w.rank) { return false; }
    if (w.minRank !== undefined && rank < w.minRank) { return false; }
    if (w.flag && !flag(w.flag)) { return false; }
    if (w.not && flag(w.not)) { return false; }
    if (w.seen && !seen(w.seen)) { return false; }
    return true;
  }

  function enqueue(beat) {
    for (var i = 0; i < queue.length; i++) { if (queue[i].id === beat.id) { return; } }
    queue.push(beat);
    kick(350);
  }

  // Schedules every beat for an event. 'dayStart' beats are limited to one per day so the story never piles up.
  function trigger(event, rankOverride) {
    if (!S.get('run.active') && event === 'dayStart') { return; }
    var list = data().beats;
    for (var i = 0; i < list.length; i++) {
      if (matches(list[i], event, rankOverride)) {
        enqueue(list[i]);
        if (event === 'dayStart') { return; }
      }
    }
  }

  function tutorialShowing() { return !!(D.Tutorial && D.Tutorial.showing()); }

  function ready() {
    return D.Screens.current() === 'game' && !D.Dialogue.active() && !modalOpen() && !tutorialShowing() &&
      S.get('run.phase') === 'planning' && !intro;
  }

  function kick(ms) {
    clearTimeout(pollTimer);
    pollTimer = setTimeout(flush, ms || 700);
  }

  function flush() {
    if (!queue.length) { return; }
    if (!ready()) { kick(700); return; }
    var beat = queue.shift();
    var seq = data().sequences[beat.seq];
    if (!seq) { flush(); return; }
    S.set('story.seen.' + beat.id, true);
    D.Dialogue.play({ id: beat.seq, lines: seq.lines }, opts({
      onDone: function () {
        D.Events.emit('story:played', { id: beat.id });
        if (beat.id === 'tom-intro') { setFlag('metTom'); }
        if (queue.length) { kick(500); } else { D.Events.emit('story:idle'); }
      }
    }));
  }

  // Keeps letters, numbers, spaces, apostrophes, hyphens and full stops (the game's font), at most 16 characters.
  function cleanName(text) {
    return String(text || '').replace(/<[^>]*>/g, '').replace(/[^A-Za-z0-9 .'\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  }

  function setName(text) {
    var name = cleanName(text);
    if (!name) { return { ok: false, hint: 'Please type a name. Letters, numbers and spaces work.' }; }
    S.set('player.name', name);
    setFlag('nameSet');
    return { ok: true, name: name };
  }

  function fill(text) { return String(text).replace(/\{name\}/g, S.get('player.name')); }

  // Options every conversation is played with.
  function opts(extra) {
    var o = { check: check, fill: fill, onChoice: onChoice, onAsk: function (kind, value) { return kind === 'name' ? setName(value) : { ok: true }; } };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }

  function onChoice(c) {
    if (c.flag) { setFlag(c.flag); }
    if (typeof c.rel === 'number') { addRel('richard', c.rel); }
    else if (c.rel) { Object.keys(c.rel).forEach(function (who) { addRel(who, c.rel[who]); }); }
  }

  /* ---------- The start of a new campaign: the tutorial choice, the opening, then the desk ---------- */

  function card(html, handlers) {
    var root = document.getElementById('story-root');
    var el = document.createElement('div');
    el.className = 'camp';
    el.innerHTML = html;
    root.appendChild(el);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pick]');
      if (b && handlers[b.getAttribute('data-pick')]) { handlers[b.getAttribute('data-pick')](); }
    });
    return el;
  }

  // Asks for the player's name on a card (used when the tutorial is skipped, or the opening conversation was skipped before Richard asked).
  function askName(done) {
    var keyBlock = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } };
    document.addEventListener('keydown', keyBlock, true);
    var box = card(
      '<div class="camp-card" data-quiet>' +
        '<small>NEXUS GROUP | HUMAN RESOURCES</small><h2>YOUR NAME, PLEASE</h2>' +
        '<p>Every employee file needs a name. What should NEXUS GROUP call you?</p>' +
        '<input type="text" class="name-input" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your name">' +
        '<p class="ask-hint">Up to 16 letters, numbers or spaces.</p>' +
        '<div class="camp-actions"><button type="button" class="btn btn-primary" data-pick="ok">Start working</button></div></div>',
      { ok: function () { submit(); } });
    var input = box.querySelector('input');
    function submit() {
      var res = setName(input.value);
      if (!res.ok) { box.querySelector('.ask-hint').textContent = res.hint; if (D.Audio) { D.Audio.sfx('bad'); } input.focus(); return; }
      if (D.Audio) { D.Audio.sfx('pick'); }
      document.removeEventListener('keydown', keyBlock, true);
      box.remove();
      done();
    }
    input.addEventListener('input', function () { if (D.Audio) { D.Audio.sfx('key'); } });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    input.focus({ preventScroll: true });
    if (D.Audio) { D.Audio.sfx('notice'); }
  }

  function chooseTutorial() {
    var keyBlock = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } };
    document.addEventListener('keydown', keyBlock, true);
    var box;
    function close() { document.removeEventListener('keydown', keyBlock, true); box.remove(); }
    box = card(
      '<div class="camp-card" data-quiet>' +
        '<small>NEXUS GROUP | OPERATIONS</small><h2>A NEW CAMPAIGN</h2>' +
        '<p>Your first day starts with a short introduction and a guided tour of your desk, about five minutes. You will learn by playing a real first day.</p>' +
        '<p>Prefer to work it out yourself? Skip it and go straight to your desk. Nothing is locked either way, and you can replay the tutorial later from Settings or the Help button on your desk wall.</p>' +
        '<div class="camp-actions"><button type="button" class="btn btn-primary" data-pick="start">Start tutorial</button>' +
        '<button type="button" class="btn" data-pick="skip">Skip tutorial</button></div></div>',
      {
        start: function () { if (D.Audio) { D.Audio.sfx('pick'); } close(); startIntro(); },
        skip: function () {
          if (D.Audio) { D.Audio.sfx('pick'); }
          close();
          S.set('story.tutorial', 'skipped');
          askName(function () {
            intro = false;
            D.Screens.show('game');
            D.Toast.show('Tutorial skipped. Replay it any time with the Help button on your desk wall.');
          });
        }
      });
    var first = box.querySelector('[data-pick="start"]');
    if (first) { first.focus({ preventScroll: true }); }
    if (D.Audio) { D.Audio.sfx('notice'); }
  }

  function startIntro() {
    S.set('story.tutorial', 'active');
    S.set('story.tutStep', 'wall');
    D.Screens.show('intro');
    setTimeout(function () {
      D.Dialogue.play({ id: 'intro-lobby', lines: data().sequences['intro-lobby'].lines }, opts({
        onLine: function (line) { if (line.scene && D.IntroScreen) { D.IntroScreen.scene(line.scene); } },
        onDone: function () {
          setFlag('introSeen');
          var toDesk = function () {
            D.Screens.show('game');
            setTimeout(function () {
              D.Dialogue.play({ id: 'intro-desk', lines: data().sequences['intro-desk'].lines }, opts({
                onDone: function () { intro = false; if (D.Tutorial) { D.Tutorial.start(); } }
              }));
            }, 700);
          };
          if (flag('nameSet')) { toDesk(); } else { askName(toDesk); }       // the conversation was skipped before Richard asked
        }
      }));
    }, 900);
  }

  D.Story = {
    check: check, flag: flag, setFlag: setFlag, rel: rel, setName: setName, cleanName: cleanName,
    busy: function () { return intro; },
    // Called by Game.startNew once the new run is set up.
    newCampaign: function () {
      queue = [];
      intro = true;
      S.set('story.tutorial', 'pending');
      chooseTutorial();
    },
    // Plays any sequence right now (for the developer panel and future chapters).
    play: function (id, o) {
      var seq = data().sequences[id];
      if (!seq) { return false; }
      o = o || {};
      return D.Dialogue.play({ id: id, lines: seq.lines }, opts({ onDone: o.onDone }));
    },
    hasQueued: function () { return queue.length > 0; },
    trigger: trigger
  };

  /* ---------- What the game announces ---------- */

  D.Events.on('day:started', function () { trigger('dayStart'); });

  // Remember how the first working day went, for Richard's reaction the next morning.
  D.Events.on('work:finished', function (r) {
    if (r && r.week === 1 && r.day === 1) { setFlag('day1', r.ending === 'rest' ? 'rest' : (r.quotaMet ? 'met' : 'missed')); }
  });

  D.Events.on('review:done', function (res) {
    if (res.won) { trigger('won'); }
    else if (res.fired) { trigger('fired'); }
    else if (res.pass && res.promoted) { trigger('promotion', S.get('player.rankIndex')); }
    else if (!res.pass) { trigger('warning'); }
  });

  D.Events.on('modal:closed', function () { if (queue.length) { kick(500); } });

  // Loading a save in the middle of a week: today's conversation, if there is one, appears when you sit down.
  D.Events.on('screen:changed', function (d) {
    if (d.to === 'game' && !intro && S.get('run.active') && !S.get('run.ended') && !S.get('run.dayDone')) { trigger('dayStart'); }
  });
})();
