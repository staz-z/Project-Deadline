/* PROJECT DEADLINE: Operations mini-game. A crate slides back and forth. Drop it on the stack; overhang is cut off. */
(function () {
  'use strict';
  var D = Deadline;
  var SPEED = [0, 190, 240, 290, 340];              // pixels per second, by level
  var WIDTH = 360, CRATE_H = 26, COUNT = 6, MIN_W = 28;
  var COLS = ['#6f9bff', '#4fe0c0', '#ff7ac6', '#ffb45c', '#a58bff'];      // folder colours match the task categories

  D.Minigames.register('operations', {
    title: 'FILE THE FOLDERS', short: 'FILING', goodAt: 0.55, perfectAt: 0.85,
    instructions: 'Click or press Space to drop the sliding folder onto the pile. Line it up well: overhang is cut off.',
    start: function (board, opts) {
      if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }
      var speed = SPEED[Math.min(4, opts.level)];
      var topX = 100, topW = 160, w = 160, x = 0, dir = 1, row = 1, sum = 0, dead = false, raf = 0, last = 0, busy = false, timers = [];
      board.innerHTML = '<div class="stack-info"><span class="stack-row">FOLDER 1 OF ' + COUNT + '</span><span>CLICK OR SPACE</span></div><div class="stack-board"></div>';
      var field = board.querySelector('.stack-board'), info = board.querySelector('.stack-row');

      function crate(cls, cx, cw, r) {
        var el = document.createElement('div');
        el.className = 'crate ' + cls;
        el.style.cssText = 'left:' + cx + 'px;width:' + cw + 'px;bottom:' + (r * CRATE_H) + 'px';
        el.style.setProperty('--c', COLS[r % COLS.length]);      // folder colour (set after cssText, which would erase it)
        field.appendChild(el);
        return el;
      }
      crate('base', topX, topW, 0);
      var moving = crate('moving', x, w, row);
      var cable = document.createElement('div'), ghost = document.createElement('div');   // a hanging cable and a dashed guide for the target spot
      cable.className = 'cable'; ghost.className = 'ghost-slot';
      field.appendChild(cable); field.appendChild(ghost);
      function guide() { ghost.style.cssText = 'left:' + topX + 'px;width:' + topW + 'px;bottom:' + (row * CRATE_H) + 'px'; }
      guide();

      function publish() { board.setAttribute('data-x', Math.round(x)); board.setAttribute('data-top-x', topX); board.setAttribute('data-w', w); }

      function frame(now) {
        if (dead) { return; }
        var dt = Math.min((now - last) / 1000, 0.05); last = now;
        if (!busy) {
          x += dir * speed * dt;
          if (x <= 0) { x = 0; dir = 1; } else if (x >= WIDTH - w) { x = WIDTH - w; dir = -1; }
          moving.style.left = x + 'px';
          cable.style.cssText = 'left:' + (x + w / 2) + 'px;height:' + (210 - (row + 1) * CRATE_H) + 'px';
          publish();
        }
        raf = requestAnimationFrame(frame);
      }

      function drop() {
        if (busy || dead) { return; }
        busy = true;
        cable.style.display = 'none';
        var overlap = Math.max(0, Math.min(x + w, topX + topW) - Math.max(x, topX));
        var ratio = overlap > 2 ? overlap / w : 0;
        sum += ratio;
        D.Audio.sfx(ratio === 0 ? 'fall' : (ratio > 0.95 ? 'chime' : 'drop'));
        if (ratio === 0) {                                  // total miss: the crate falls off
          moving.classList.add('fall');
        } else {
          var nx = ratio > 0.95 ? topX : Math.max(x, topX), nw = ratio > 0.95 ? w : Math.max(MIN_W, overlap);
          moving.style.left = nx + 'px'; moving.style.width = nw + 'px';
          moving.classList.remove('moving');
          topX = nx; topW = nw; w = nw; row++; guide();
        }
        info.textContent = ratio === 0 ? 'MISSED' : (ratio > 0.95 ? 'PERFECT DROP' : Math.round(ratio * 100) + '% ON TARGET');
        timers.push(setTimeout(function () {
          if (dead) { return; }
          dropped++;
          if (dropped >= COUNT) { opts.finish(sum / COUNT); return; }
          if (ratio === 0) { moving.remove(); }
          x = dir > 0 ? 0 : WIDTH - w;
          moving = crate('moving', x, w, row);
          info.textContent = 'FOLDER ' + (dropped + 1) + ' OF ' + COUNT;
          busy = false;
        }, 550));
      }
      var dropped = 0;
      function onKey(e) { if (e.key === ' ') { e.preventDefault(); drop(); } }
      board.addEventListener('pointerdown', drop);
      document.addEventListener('keydown', onKey, true);
      last = performance.now();
      raf = requestAnimationFrame(frame);
      return { stop: function () { dead = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); document.removeEventListener('keydown', onKey, true); } };
    }
  });
})();
