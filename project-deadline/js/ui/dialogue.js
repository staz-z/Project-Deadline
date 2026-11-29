/* PROJECT DEADLINE: the dialogue system (Chapter 12). Reusable: it only plays what you give it.
     Deadline.Dialogue.play(sequence, { check, onLine, onChoice, onDone })
   sequence is { id, lines: [...] } as described at the top of js/data/story.js (lines, choices, email and notice cards).
     check(cond)         decides whether a line or choice with a condition is shown
     onLine(line)        called as each line appears (used for scene changes and sounds)
     onChoice(choice)    called when the player picks an answer
     onDone(skipped)     called when the conversation ends; skipped is true if the player pressed Skip
   Controls: click or Space or Enter to continue, Esc or the Skip button to skip, number keys to answer.
   Typing sounds, button sounds and the quieter music all come from the existing audio system (js/core/audio.js). */
(function () {
  'use strict';
  var D = Deadline;
  var esc = D.UI.esc;
  var st = null;
  var CHAR_MS = 26;                                     // typing speed: lower is faster

  function chars() { return D.StoryData.characters; }
  function who(id) { return chars()[id] || chars().narrator; }
  function check(cond) { return st.opts.check ? st.opts.check(cond) : true; }
  function fill(text) { return st.opts.fill ? st.opts.fill(text) : text; }          // swaps {name} for the player's name
  function sfx(name, arg) { if (D.Audio) { D.Audio.sfx(name, arg); } }
  function $(sel) { return st.el.querySelector(sel); }

  function build() {
    var root = document.getElementById('story-root');
    var el = document.createElement('div');
    el.className = 'dlg';
    el.innerHTML =
      '<div class="dlg-choices" data-quiet hidden></div>' +
      '<div class="dlg-ask" data-quiet hidden></div>' +
      '<div class="dlg-page" data-quiet hidden></div>' +
      '<div class="dlg-box" hidden>' +
        '<div class="dlg-portrait"></div>' +
        '<div class="dlg-main"><div class="dlg-name"><b></b><small></small></div><p class="dlg-text"></p><i class="dlg-more" hidden></i></div>' +
      '</div>' +
      '<button class="btn btn-sm dlg-skip" type="button" data-quiet>Skip</button>';
    root.appendChild(el);
    return el;
  }

  function clearTimer() { clearInterval(st.timer); st.timer = 0; }

  function next() {
    clearTimer();
    while (st.queue.length) {
      var e = st.queue.shift();
      if (e.cond && !check(e.cond)) { continue; }
      if (e.page) { return showPage(e); }                // an email or notice (it may carry its own answers)
      if (e.ask) { return showAsk(e); }                  // a line followed by a text box (the player's name)
      if (e.choices) {
        var list = e.choices.filter(function (c) { return !c.cond || check(c.cond); });
        if (!list.length) { continue; }
        return showChoices(list);
      }
      return showLine(e);
    }
    finish(false);
  }

  function showLine(e) {
    if (st.opts.onLine) { st.opts.onLine(e); }
    if (e.sfx) { sfx(e.sfx); }
    var c = who(e.who);
    st.mode = 'line';
    st.el.classList.remove('has-page');
    st.voice = c.voice || 1;
    var box = $('.dlg-box');
    box.hidden = false;
    box.classList.toggle('narr', !!c.plain);
    box.style.setProperty('--accent', c.accent || '#b9a0ff');
    $('.dlg-portrait').innerHTML = c.plain ? '' : D.Portraits.html(e.who, 6);
    $('.dlg-name b').textContent = c.name || '';
    $('.dlg-name small').textContent = c.role || '';
    $('.dlg-choices').hidden = true;
    $('.dlg-page').hidden = true;
    $('.dlg-ask').hidden = true;
    $('.dlg-more').hidden = true;
    st.full = fill(e.text);
    st.n = 0;
    st.typing = true;
    var textEl = $('.dlg-text');
    textEl.textContent = '';
    st.timer = setInterval(function () {
      st.n++;
      textEl.textContent = st.full.slice(0, st.n);
      var ch = st.full.charAt(st.n - 1);
      if (st.n % 2 === 0 && ch !== ' ' && !c.plain) { sfx('talk', st.voice); }
      if (st.n >= st.full.length) { doneTyping(); }
    }, CHAR_MS);
  }

  function doneTyping() {
    clearTimer();
    st.typing = false;
    $('.dlg-text').textContent = st.full;
    $('.dlg-more').hidden = false;
  }

  function showChoices(list) {
    st.mode = 'choice';
    var box = $('.dlg-box');
    var pane = $('.dlg-choices');
    box.hidden = false;
    $('.dlg-more').hidden = true;
    sfx('choice');
    pane.innerHTML = list.map(function (c, i) {
      return '<button type="button" class="btn dlg-choice" data-i="' + i + '"><em>' + (i + 1) + '</em>' + esc(fill(c.label)) + '</button>';
    }).join('');
    pane.hidden = false;
    st.choices = list;
  }

  function showPage(e) {
    var p = e.page;
    st.mode = 'page';
    st.el.classList.add('has-page');
    $('.dlg-box').hidden = true;
    $('.dlg-choices').hidden = true;
    var list = (e.choices || []).filter(function (c) { return !c.cond || check(c.cond); });
    st.choices = list;
    st.pageHasChoices = list.length > 0;
    var email = p.kind === 'email';
    var body = p.body.map(function (t) { return '<p>' + esc(fill(t)) + '</p>'; }).join('');
    var buttons = list.length
      ? list.map(function (c, i) { return '<button type="button" class="btn dlg-choice" data-i="' + i + '"><em>' + (i + 1) + '</em>' + esc(c.label) + '</button>'; }).join('')
      : '<button type="button" class="btn btn-primary dlg-ok">' + (email ? 'Close email' : 'Dismiss') + '</button>';
    var page = $('.dlg-page');
    page.className = 'dlg-page ' + (email ? 'is-email' : 'is-notice');
    page.innerHTML = '<div class="pg-bar"><span>' + (email ? 'NEW EMAIL' : 'COMPANY NOTICE') + '</span></div>' +
      '<dl class="pg-head"><dt>FROM</dt><dd>' + esc(p.from) + '</dd><dt>SUBJECT</dt><dd>' + esc(p.subject) + '</dd></dl>' +
      '<div class="pg-body">' + body + '</div><div class="pg-actions" data-quiet>' + buttons + '</div>';
    page.hidden = false;
    sfx(email ? 'note' : 'notice');
  }

  // A line, then a box to type in. Used for the player's name. onAsk(kind, text) returns { ok: true } or { ok: false, hint }.
  function showAsk(e) {
    showLine(e);
    st.mode = 'ask';
    var pane = $('.dlg-ask');
    pane.innerHTML = '<input type="text" class="name-input" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your name">' +
      '<button type="button" class="btn btn-primary dlg-ask-ok">That\'s me</button><small class="ask-hint">Up to 16 letters, numbers or spaces.</small>';
    pane.hidden = false;
    var input = pane.querySelector('input');
    function submit() {
      var res = st.opts.onAsk ? st.opts.onAsk(e.ask, input.value) : { ok: true };
      if (!res || !res.ok) { pane.querySelector('.ask-hint').textContent = (res && res.hint) || 'Please try again.'; sfx('bad'); input.focus(); return; }
      sfx('pick');
      pane.hidden = true;
      next();
    }
    input.addEventListener('input', function () { sfx('key'); });
    input.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); submit(); } });
    pane.querySelector('.dlg-ask-ok').addEventListener('click', submit);
    setTimeout(function () { if (st && st.mode === 'ask') { input.focus({ preventScroll: true }); } }, 60);
  }

  function pick(c) {
    sfx('pick');
    if (st.opts.onChoice) { st.opts.onChoice(c); }
    if (c.reply) { st.queue = c.reply.concat(st.queue); }
    $('.dlg-choices').hidden = true;
    next();
  }

  function advance() {
    if (!st) { return; }
    if (st.mode === 'line') {
      if (st.typing) { doneTyping(); } else { sfx('advance'); next(); }
    } else if (st.mode === 'page' && !st.pageHasChoices) { sfx('advance'); next(); }
  }

  function finish(skipped) {
    if (!st) { return; }
    clearTimer();
    document.removeEventListener('keydown', onKey, true);
    var done = st.opts.onDone;
    var id = st.id;
    st.el.remove();
    st = null;
    if (D.Audio) { D.Audio.duck(1); }
    D.Events.emit('dialogue:closed', { id: id, skipped: !!skipped });
    if (done) { done(!!skipped); }
  }

  function onKey(e) {
    if (!st) { return; }
    var k = e.key;
    if (k !== 'Escape' && (st.mode === 'ask' || (e.target && e.target.tagName === 'INPUT'))) { return; }   // typing a name: leave every other key alone
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); sfx('click'); finish(true); return; }
    if (k === ' ' || k === 'Enter' || k === 'ArrowRight') {
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat) { advance(); }
      return;
    }
    if (k >= '1' && k <= '9' && st.choices && (st.mode === 'choice' || st.mode === 'page') && st.choices[+k - 1]) {
      e.preventDefault(); e.stopPropagation();
      pick(st.choices[+k - 1]);
    }
  }

  D.Dialogue = {
    active: function () { return !!st; },
    play: function (seq, opts) {
      if (st) { return false; }
      if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }   // so Space never presses a desk button
      st = { id: seq.id, queue: seq.lines.slice(), opts: opts || {}, mode: 'line', timer: 0, choices: null };
      st.el = build();
      if (D.Audio) { D.Audio.duck(0.6); }
      document.addEventListener('keydown', onKey, true);
      st.el.addEventListener('click', function (e) {
        var skip = e.target.closest('.dlg-skip');
        if (skip) { finish(true); return; }
        var choice = e.target.closest('.dlg-choice');
        if (choice) { pick(st.choices[+choice.getAttribute('data-i')]); return; }
        if (e.target.closest('.dlg-ok')) { advance(); return; }
        if (e.target.closest('.dlg-page, .dlg-choices, .dlg-ask')) { return; }
        advance();
      });
      D.Events.emit('dialogue:opened', { id: seq.id });
      next();
      return true;
    },
    close: function () { finish(true); }
  };
})();
