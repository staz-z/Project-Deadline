/* PROJECT DEADLINE: the interactive tutorial (Chapter 12).
   It dims the desk, lights up the part being explained, and shows a note from Richard beside it. Some steps just need
   Next; some wait until you really do the thing (click a folder, add a task, press Start work); some wait quietly for
   something to happen in the game (a mini-game starting, a score card, the day's fax). The steps themselves are in
   js/data/tutorial.js. Nothing here changes how the game works, so skipping the tutorial loses nothing.
     Deadline.Tutorial.start()            begin the tutorial (the opening sequence calls this)
     Deadline.Tutorial.replay()           a short tour of the desk, any time
     Deadline.Tutorial.replayFromMenu()   the Settings screen button                                             */
(function () {
  'use strict';
  var D = Deadline;
  var S = D.State;
  var STAGE_W = 1280, STAGE_H = 720;

  var mode = null;                  // null, 'main' or 'replay'
  var list = [], i = -1, step = null;
  var el = null, ticker = 0;
  var shown = false;                // a note is on screen right now
  var waiting = null;               // 'event' or 'day2' when the current step is quietly waiting

  function sfx(name) { if (D.Audio) { D.Audio.sfx(name); } }
  function steps() { return D.TutorialData.steps; }
  function modalOpen() { return document.getElementById('modal-root').classList.contains('open'); }
  function indexOf(id) { for (var k = 0; k < list.length; k++) { if (list[k].id === id) { return k; } } return -1; }

  /* ---------- the notes and the spotlight ---------- */

  function build() {
    var root = document.getElementById('story-root');
    el = document.createElement('div');
    el.className = 'coach';
    el.innerHTML =
      '<div class="co-block" data-b="t"></div><div class="co-block" data-b="b"></div><div class="co-block" data-b="l"></div><div class="co-block" data-b="r"></div>' +
      '<div class="co-ring"></div>' +
      '<div class="co-card" data-quiet>' +
        '<div class="co-top"><span class="co-count"></span><button type="button" class="co-skip">Skip tutorial</button></div>' +
        '<div class="co-body"><div class="co-face">' + D.Portraits.html('richard', 5) + '</div><p class="co-text"></p></div>' +
        '<div class="co-foot"><span class="co-hint"></span><button type="button" class="btn btn-sm btn-primary co-next">Next</button></div>' +
      '</div>';
    root.appendChild(el);
    el.querySelector('.co-next').addEventListener('click', function () { sfx('tutstep'); go(i + 1); });
    el.querySelector('.co-skip').addEventListener('click', function () { sfx('click'); skip(); });
  }

  // The bounding box (in stage pixels) of everything matching a selector, or null.
  function box(selector) {
    if (!selector) { return null; }
    var stage = document.getElementById('stage').getBoundingClientRect();
    var sc = D.Stage.scale || 1, minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, found = false;
    function take(r) {
      minX = Math.min(minX, (r.left - stage.left) / sc); minY = Math.min(minY, (r.top - stage.top) / sc);
      maxX = Math.max(maxX, (r.right - stage.left) / sc); maxY = Math.max(maxY, (r.bottom - stage.top) / sc);
    }
    Array.prototype.forEach.call(document.querySelectorAll(selector), function (n) {
      var r = n.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) { return; }
      found = true;
      take(r);
      // A panel's title tab and its buttons (such as WORKFLOWS) stick out above the panel: light them up too, so the ring never cuts through them.
      Array.prototype.forEach.call(n.querySelectorAll('.box-title, .book-btn'), function (t) {
        var tr = t.getBoundingClientRect();
        if (tr.width > 2 && tr.height > 2) { take(tr); }
      });
    });
    return found ? { x: minX, y: minY, w: maxX - minX, h: maxY - minY } : null;
  }

  function place(node, x, y, w, h) {
    node.style.left = Math.round(x) + 'px'; node.style.top = Math.round(y) + 'px';
    node.style.width = Math.max(0, Math.round(w)) + 'px'; node.style.height = Math.max(0, Math.round(h)) + 'px';
  }

  function layout() {
    if (!el || !shown || !step) { return; }
    var target = step.kind === 'event' && mode !== 'replay' ? null : box(step.target);
    var blocking = step.kind !== 'event' || mode === 'replay';
    var card = el.querySelector('.co-card');
    var ring = el.querySelector('.co-ring');
    var blocks = el.querySelectorAll('.co-block');
    var pad = 6;
    if (blocking && target) {
      var x = Math.max(0, target.x - pad), y = Math.max(0, target.y - pad);
      var w = Math.min(STAGE_W, target.x + target.w + pad) - x, h = Math.min(STAGE_H, target.y + target.h + pad) - y;
      place(ring, x, y, w, h); ring.hidden = false;
      place(blocks[0], 0, 0, STAGE_W, y);
      place(blocks[1], 0, y + h, STAGE_W, STAGE_H - y - h);
      place(blocks[2], 0, y, x, h);
      place(blocks[3], x + w, y, STAGE_W - x - w, h);
      Array.prototype.forEach.call(blocks, function (b) { b.hidden = false; });
    } else {
      ring.hidden = true;
      Array.prototype.forEach.call(blocks, function (b) { b.hidden = true; });
      if (blocking) { place(blocks[0], 0, 0, STAGE_W, STAGE_H); blocks[0].hidden = false; }    // nothing to light up: dim everything
    }
    card.classList.toggle('narrow', step.pos === 'left');
    card.style.width = '';
    var cw = card.offsetWidth, ch = card.offsetHeight, cx, cy, m = 14;
    var t = blocking ? target : null;
    if (step.pos === 'left' || (!t && !blocking)) { cx = 10; cy = 112; }
    else if (!t) { cx = (STAGE_W - cw) / 2; cy = (STAGE_H - ch) / 2; }
    else {
      // Beside the lit-up part if there is room (the note gets narrower to fit), otherwise below or above it.
      var roomRight = STAGE_W - m - (t.x + t.w + pad + m), roomLeft = t.x - pad - m - m, chosen = null, w2;
      if (roomRight >= 300) { w2 = Math.min(cw, roomRight); chosen = [t.x + t.w + pad + m, 0, w2]; }
      else if (roomLeft >= 300) { w2 = Math.min(cw, roomLeft); chosen = [t.x - pad - m - w2, 0, w2]; }
      if (chosen) {
        card.style.width = chosen[2] + 'px';
        cw = chosen[2]; ch = card.offsetHeight;
        chosen[1] = Math.min(t.y, STAGE_H - ch - m);
      } else {
        var spots = [
          [Math.min(t.x, STAGE_W - cw - m), t.y + t.h + pad + m],                            // below it
          [Math.min(t.x, STAGE_W - cw - m), t.y - pad - m - ch]                              // above it
        ];
        for (var k = 0; k < spots.length; k++) {
          var sp = spots[k];
          if (sp[0] >= m && sp[1] >= m && sp[0] + cw <= STAGE_W - m && sp[1] + ch <= STAGE_H - m) { chosen = sp; break; }
        }
      }
      if (!chosen) { chosen = [STAGE_W - cw - m, m + 70]; }
      cx = chosen[0]; cy = chosen[1];
    }
    card.style.left = Math.round(cx) + 'px';
    card.style.top = Math.round(Math.max(m, Math.min(STAGE_H - ch - m, cy))) + 'px';
  }

  function render() {
    if (!el) { build(); }
    var action = step.kind === 'action' && mode !== 'replay';
    el.querySelector('.co-text').textContent = step.shownText;
    el.querySelector('.co-count').textContent = mode === 'replay' ? 'DESK TOUR' : 'TUTORIAL';
    el.querySelector('.co-hint').textContent = action ? step.hint : '';
    el.querySelector('.co-hint').hidden = !action;
    var next = el.querySelector('.co-next');
    next.hidden = action;
    next.textContent = step.kind === 'event' && mode !== 'replay' ? 'Got it' : (i >= list.length - 1 || (list[i + 1] && list[i + 1].kind === 'end') ? 'Done' : 'Next');
    el.querySelector('.co-skip').textContent = mode === 'replay' ? 'End tour' : 'Skip tutorial';
    el.classList.toggle('is-action', action);
    el.hidden = false;
    shown = true;
    layout();
    clearInterval(ticker);
    ticker = setInterval(layout, 150);                       // the desk redraws itself, so keep the spotlight on target
    if (!action) { next.focus({ preventScroll: true }); }
  }

  function hide() {
    shown = false;
    clearInterval(ticker);
    if (el) { el.hidden = true; }
  }

  /* ---------- moving between steps ---------- */

  function go(n) {
    hide();
    waiting = null;
    if (n >= list.length || (list[n] && list[n].kind === 'end')) { complete(); return; }
    i = n;
    step = list[i];
    if (mode === 'main') { S.set('story.tutStep', step.id); }
    if (mode === 'main' && step.await === 'day2') { waiting = 'day2'; tryWait(); return; }
    if (mode === 'main' && step.kind === 'event') { waiting = 'event'; return; }
    reveal();
  }

  function reveal() { sfx('swoosh'); render(); }

  // The shop step waits for the morning after your first report, and for Richard's reaction to finish first.
  function tryWait() {
    if (waiting !== 'day2' || !mode) { return; }
    var ok = S.get('run.day') >= 2 && D.Screens.current() === 'game' && !D.Dialogue.active() && !modalOpen() &&
             !D.Story.hasQueued() && !D.Story.busy();
    if (ok) { waiting = null; reveal(); } else { clearTimeout(tryWait.t); tryWait.t = setTimeout(tryWait, 600); }
  }

  function complete() {
    var wasMain = mode === 'main';
    mode = null; step = null; waiting = null;
    hide();
    sfx('tutdone');
    if (wasMain) {
      S.set('story.tutorial', 'done');
      if (!D.Dialogue.active()) { D.Story.play('tutorial-done'); }
    } else { D.Toast.show('Desk tour finished.'); }
  }

  function skip() {
    var wasMain = mode === 'main';
    mode = null; step = null; waiting = null;
    hide();
    if (wasMain) {
      S.set('story.tutorial', 'skipped');
      D.Toast.show('Tutorial skipped. Replay it any time with the Help button on your desk wall.');
    }
  }

  // Which step to resume from, judging by the state of the day.
  function resumeId() {
    if (S.get('run.day') >= 2 || S.get('run.dayDone')) { return 'shop'; }
    return S.get('run.hoursUsed') > 0 ? 'hours' : 'inbox';
  }

  function begin(which, startId) {
    mode = which;
    list = steps().filter(function (s) { return which === 'main' || s.replay !== 'skip'; }).map(function (s) {
      var c = {}; Object.keys(s).forEach(function (k) { c[k] = s[k]; });
      c.shownText = s.text;
      if (which === 'replay') {                                  // a tour: everything becomes a plain note with Next
        c.await = undefined; c.pos = undefined;
        if (s.kind === 'event') { c.target = s.replayTarget || '.deskbar'; }
        c.kind = 'info';
      }
      return c;
    });
    var at = startId ? indexOf(startId) : 0;
    go(at < 0 ? 0 : at);
  }

  /* ---------- what the player does ---------- */

  document.addEventListener('click', function (e) {
    if (mode !== 'main' || !step || step.kind !== 'action' || !shown || !step.done || step.done.indexOf('click:') !== 0) { return; }
    if (e.target.closest(step.done.slice(6))) { setTimeout(function () { sfx('tutstep'); go(i + 1); }, 200); }
  }, true);

  function checkProgress() {
    if (mode !== 'main' || !step || step.kind !== 'action' || !shown) { return; }
    if (step.done === 'hours' && S.get('run.hoursUsed') > 0) { setTimeout(function () { if (step && step.done === 'hours') { sfx('tutstep'); go(i + 1); } }, 250); }
  }
  ['tasks:changed', 'state:changed'].forEach(function (n) { D.Events.on(n, checkProgress); });

  D.Events.on('work:started', function () {
    if (mode === 'main' && step && step.kind === 'action' && step.done === 'event:work:started') { go(i + 1); }
  });

  // A mini-game, a score card or the fax: jump forward to the step that explains it (never backwards).
  ['work:minigame-start', 'work:task-done', 'work:finished'].forEach(function (name) {
    D.Events.on(name, function () {
      if (mode !== 'main' || !step) { return; }
      var n = -1;
      for (var k = i; k < list.length; k++) { if (list[k].event === name) { n = k; break; } }
      if (n === -1) { return; }
      setTimeout(function () { if (mode === 'main') { go(n); reveal2(); } }, name === 'work:finished' ? 700 : 350);
    });
  });
  function reveal2() { /* go() already waits for event steps; reveal them now that the event has happened */ if (step && step.kind === 'event' && !shown) { waiting = null; reveal(); } }

  D.Events.on('day:started', function () { if (waiting === 'day2') { tryWait(); } });
  D.Events.on('story:idle', function () { if (waiting === 'day2') { tryWait(); } });
  D.Events.on('dialogue:closed', function () { if (waiting === 'day2') { setTimeout(tryWait, 400); } });

  // Leaving the desk hides the note; coming back brings it back. A saved, unfinished tutorial picks up where it sensibly can.
  D.Events.on('screen:changed', function (d) {
    if (d.from === 'game' && mode) { hide(); }
    if (d.to !== 'game') { return; }
    if (mode && step) {
      if (waiting === 'day2') { tryWait(); } else if (waiting !== 'event') { reveal(); }
    } else if (!mode && S.get('story.tutorial') === 'active' && !D.Story.busy() && !D.Dialogue.active()) {
      setTimeout(function () { if (!mode && D.Screens.current() === 'game') { begin('main', resumeId()); } }, 500);
    }
  });

  D.Tutorial = {
    showing: function () { return shown; },
    active: function () { return !!mode; },
    start: function () { begin('main', 'wall'); },
    replay: function () {
      if (D.Screens.current() !== 'game' || D.Dialogue.active() || modalOpen()) { return; }
      if (mode) { D.Toast.show('The tutorial is already running. Use Skip tutorial first if you want to restart it.'); return; }
      if (S.get('run.phase') !== 'planning') { D.Toast.show('Finish the working day first, then ask for the tour again.'); return; }
      begin('replay', 'wall');
    },
    replayFromMenu: function () {
      function toDesk() { D.Screens.show('game'); setTimeout(function () { D.Tutorial.replay(); }, 600); }
      if (S.get('run.active')) { toDesk(); return; }
      if (D.Game.hasSave()) {
        var r = D.State.loadSave();
        if (r.ok) { toDesk(); return; }
      }
      D.Toast.show('Start a campaign first. After that, the Help button on your desk wall replays the tutorial.');
    }
  };
})();
