/* PROJECT DEADLINE: Technical mini-game. Bugs pop up in a block of code. Click them before they hide; clean code costs you. */
(function () {
  'use strict';
  var D = Deadline;
  var SNIPPETS = ['{ }', 'if (x)', 'a = b;', 'return', 'for (;;)', 'null', 'x++;', 'else {', 'try {', '0 == "0"', 'new Y()', '});'];
  var LIFE = [0, 2100, 1750, 1450, 1150];          // how long a bug stays, by level (ms)
  var GAP = [0, 900, 780, 680, 580];              // time between new bugs, by level (ms)
  var BUG = D.PixelArt.svg(['.x...x.', '..xxx..', '.xxxxx.', 'xxxxxxx', '.xxxxx.', 'x.x.x.x'], { x: '#ff6b8a' }, 5, 'bug-art');

  D.Minigames.register('technical', {
    title: 'BUG HUNT', short: 'BUG HUNT', goodAt: 0.45, perfectAt: 0.75,
    instructions: 'Click the bugs before they hide. Clicking clean code costs you points.',
    start: function (board, opts) {
      var SPAWNS = 8, life = LIFE[Math.min(4, opts.level)], gap = GAP[Math.min(4, opts.level)];
      var spawned = 0, caught = 0, mistakes = 0, dead = false, timers = [];
      var html = SNIPPETS.map(function (s) { return '<button type="button" class="bug-cell" data-code="' + s + '">' + s + '</button>'; }).join('');
      board.innerHTML = '<div class="bug-info"><span class="bug-caught">CAUGHT 0</span><span class="bug-left">BUGS 0/' + SPAWNS + '</span></div><div class="crt"><div class="crt-bar"><span>DEBUGGER.EXE</span><i></i></div><div class="bug-grid">' + html + '</div></div>';
      var cells = [].slice.call(board.querySelectorAll('.bug-cell'));

      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function info() {
        board.querySelector('.bug-caught').textContent = 'CAUGHT ' + caught;
        board.querySelector('.bug-left').textContent = 'BUGS ' + spawned + '/' + SPAWNS;
      }
      function hide(cell) { cell._live = false; cell.classList.remove('bug'); cell.textContent = cell.getAttribute('data-code'); }
      function flash(cell, cls) { cell.classList.add(cls); later(function () { cell.classList.remove(cls); }, 160); }

      function spawn() {
        if (dead) { return; }
        if (spawned >= SPAWNS) { later(function () { if (!dead) { opts.finish(Math.max(0, (caught - mistakes * 0.5) / SPAWNS)); } }, life + 250); return; }
        var free = cells.filter(function (c) { return !c._live; });
        var cell = free[Math.floor(Math.random() * free.length)];
        cell._live = true;
        cell.classList.add('bug');
        cell.innerHTML = BUG;
        spawned++;
        info();
        later(function () { if (cell._live) { hide(cell); } }, life);
        later(spawn, gap);
      }

      board.addEventListener('click', function (e) {
        var cell = e.target.closest('.bug-cell');
        if (!cell || dead) { return; }
        if (cell._live) { caught++; hide(cell); flash(cell, 'hit'); D.Audio.sfx('hit'); } else { mistakes++; flash(cell, 'miss'); D.Audio.sfx('bad'); }
        info();
      });
      spawn();
      return { stop: function () { dead = true; timers.forEach(clearTimeout); } };
    }
  });
})();
