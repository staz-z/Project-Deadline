/* PROJECT DEADLINE: Creative mini-game. Watch the coloured pads light up, then repeat the order. */
(function () {
  'use strict';
  var D = Deadline;
  var COLOURS = ['#ff7ac6', '#ffb45c', '#4fe0c0', '#a58bff'];
  var FLASH = [0, 650, 550, 470, 400];             // how long each pad lights, by level (ms)

  D.Minigames.register('creative', {
    title: 'MATCH THE MOODBOARD', short: 'MOODBOARD', goodAt: 0.6, perfectAt: 0.9,
    instructions: 'Watch the pads light up, then repeat the order. Click the pads or press 1 to 4.',
    start: function (board, opts) {
      var level = Math.min(4, opts.level), flash = FLASH[level], len = 2 + level;
      var seq = [], pos = 0, input = false, dead = false, timers = [];
      for (var i = 0; i < len; i++) { seq.push(Math.floor(Math.random() * 4)); }
      board.setAttribute('data-seq', seq.join(''));
      board.innerHTML = '<div class="mood"><div class="mood-info">WATCH CLOSELY...</div><div class="mood-pads">' +
        COLOURS.map(function (c, n) { return '<button type="button" class="mood-pad" data-n="' + n + '" style="--c:' + c + '">' + (n + 1) + '</button>'; }).join('') + '</div></div>';
      var pads = [].slice.call(board.querySelectorAll('.mood-pad')), info = board.querySelector('.mood-info');

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function light(n, cls, ms) { D.Audio.sfx(cls === 'wrong' ? 'bad' : 'pad', n); pads[n].classList.add(cls || 'lit'); later(function () { pads[n].classList.remove(cls || 'lit'); }, ms || flash * 0.7); }

      seq.forEach(function (n, k) { later(function () { light(n); }, 700 + k * (flash + 250)); });
      later(function () { input = true; info.textContent = 'YOUR TURN: 0/' + len; board.setAttribute('data-ready', 'yes'); }, 700 + len * (flash + 250));

      function press(n) {
        if (!input || dead) { return; }
        if (n === seq[pos]) {
          light(n, 'lit', 200); pos++;
          info.textContent = 'YOUR TURN: ' + pos + '/' + len;
          if (pos === len) { input = false; info.textContent = 'PERFECT MATCH'; later(function () { opts.finish(1); }, 450); }
        } else {
          input = false; light(n, 'wrong', 350); info.textContent = 'WRONG PAD';
          later(function () { opts.finish(pos / len); }, 600);
        }
      }
      function onKey(e) { var n = '1234'.indexOf(e.key); if (n > -1 && e.key.length === 1) { e.preventDefault(); press(n); } }
      board.addEventListener('click', function (e) { var b = e.target.closest('.mood-pad'); if (b) { press(Number(b.getAttribute('data-n'))); } });
      document.addEventListener('keydown', onKey);
      return { stop: function () { dead = true; timers.forEach(clearTimeout); document.removeEventListener('keydown', onKey); } };
    }
  });
})();
