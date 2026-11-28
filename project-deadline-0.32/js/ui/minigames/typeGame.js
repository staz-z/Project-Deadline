/* PROJECT DEADLINE: Communication mini-game. Type corporate phrases exactly as shown before time runs out. */
(function () {
  'use strict';
  var D = Deadline;
  var PHRASES = ['per my last email', 'circling back on this', 'let us take this offline', 'as per the attached', 'going forward',
                 'kindly advise', 'touching base', 'low hanging fruit', 'moving the needle', 'at your earliest convenience'];
  var TIMES = [0, 9000, 7500, 6500, 5500];          // milliseconds per phrase, by level

  D.Minigames.register('communication', {
    title: 'TYPE THE EMAIL', short: 'TYPING', goodAt: 0.6, perfectAt: 0.9,
    instructions: 'Type each phrase exactly as shown. No need to press Enter. Mistakes cost you points.',
    start: function (board, opts) {
      if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }   // so Space never presses a button
      var time = TIMES[Math.min(4, opts.level)];
      var phrases = D.Random.shuffle(PHRASES, Math.random).slice(0, 2);
      var p = -1, pos = 0, right = 0, total = 0, dead = false, timer = 0, gap = 0, phrase = '';
      phrases.forEach(function (s) { total += s.length; });
      board.innerHTML = '<div class="type mail"><div class="mail-bar"><span>NEW MESSAGE</span><i></i></div>' +
        '<div class="mail-row"><b>TO:</b> client@bigcorp.com</div><div class="mail-row"><b>RE:</b> RE: RE: FWD: URGENT (NOT URGENT)</div><div class="type-count"></div><div class="type-text"></div><div class="stamp-bar"><i></i></div><div class="type-fb">TYPE TO BEGIN</div></div>';
      var count = board.querySelector('.type-count'), text = board.querySelector('.type-text'), bar = board.querySelector('.stamp-bar i');

      function next() {
        if (dead) { return; }
        p++;
        if (p >= phrases.length) { opts.finish(right / total); return; }
        phrase = phrases[p]; pos = 0;
        count.textContent = 'PHRASE ' + (p + 1) + ' OF ' + phrases.length;
        text.setAttribute('data-phrase', phrase);
        text.innerHTML = phrase.split('').map(function (c, i) { return '<span class="' + (i === 0 ? 'cur' : '') + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>'; }).join('');
        bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth;
        bar.style.transition = 'width ' + time + 'ms linear'; bar.style.width = '0%';
        timer = setTimeout(function () { next(); }, time);          // out of time: the rest of the phrase counts as wrong
      }

      function onKey(e) {
        if (dead || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) { return; }
        e.preventDefault();
        if (pos >= phrase.length) { return; }
        var spans = text.children, ok = e.key.toLowerCase() === phrase.charAt(pos);
        if (ok) { right++; }
        D.Audio.sfx(ok ? 'key' : 'typo');
        spans[pos].className = ok ? 'ok' : 'bad';
        pos++;
        if (pos < phrase.length) { spans[pos].className = 'cur'; }
        else { clearTimeout(timer); gap = setTimeout(next, 350); }
      }
      document.addEventListener('keydown', onKey, true);
      next();
      return { stop: function () { dead = true; clearTimeout(timer); clearTimeout(gap); document.removeEventListener('keydown', onKey, true); } };
    }
  });
})();
