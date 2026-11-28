/* PROJECT DEADLINE: canvas effects. Chapter 1 has one: dust drifting through the office light.
   Later chapters can add score pop-ups, confetti and so on here. */
(function () {
  'use strict';
  var canvas = null, ctx = null, motes = [], raf = 0, last = 0, frames = 0, fpsStart = 0;
  var COLOURS = ['rgba(255,180,92,A)', 'rgba(255,180,92,A)', 'rgba(185,160,255,A)'];

  function draw(dt) {
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    motes.forEach(function (m) {
      m.phase += dt * m.speed;
      m.x += m.vx * dt + Math.sin(m.phase) * 6 * dt;
      m.y += m.vy * dt;
      if (m.y < -4) { m.y = h + 4; m.x = Math.random() * w; }
      if (m.x < -4) { m.x = w + 4; }
      if (m.x > w + 4) { m.x = -4; }
      var alpha = 0.12 + 0.4 * (0.5 + 0.5 * Math.sin(m.phase * 2));
      ctx.fillStyle = m.colour.replace('A', alpha.toFixed(2));
      ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);   // square "pixels"
    });
  }

  function loop(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    draw(dt);
    frames++;
    if (now - fpsStart >= 1000) { api.fps = frames; frames = 0; fpsStart = now; }
    raf = requestAnimationFrame(loop);
  }

  var api = Deadline.Effects = {
    fps: 0,
    running: false,
    start: function (node) {
      var size = Deadline.Config.stage;
      canvas = node;
      canvas.width = size.width;
      canvas.height = size.height;
      ctx = canvas.getContext('2d');
      motes = [];
      for (var i = 0; i < Deadline.Config.effects.motes; i++) {
        motes.push({
          x: Math.random() * size.width, y: Math.random() * size.height,
          vx: (Math.random() - 0.5) * 8, vy: -(2 + Math.random() * 6),
          phase: Math.random() * 6.28, speed: 0.4 + Math.random(),
          size: Math.random() < 0.7 ? 2 : 3,
          colour: COLOURS[Math.floor(Math.random() * COLOURS.length)]
        });
      }
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        draw(0);                                           // one still frame, no animation
        return;
      }
      api.running = true;
      last = fpsStart = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop: function () {
      cancelAnimationFrame(raf);
      api.running = false;
    }
  };
})();
