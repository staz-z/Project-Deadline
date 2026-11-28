/* PROJECT DEADLINE: mini-game framework. A task whose category has a mini-game is played instead of waited out.
   A game is registered per task category:
     Deadline.Minigames.register('administration', {
       title: 'STAMP THE FORMS', short: 'STAMPING', instructions: '...', goodAt: 0.6, perfectAt: 0.9,
       start: function (board, opts) { ... opts.level (1 to 4) ...; call opts.finish(accuracy 0 to 1) when done; return { stop: fn }; } });
   Longer tasks run more rounds. The average accuracy becomes poor, good or perfect. */
(function () {
  'use strict';
  var D = Deadline;
  var games = {};
  var active = null;

  function stop() { if (active) { active.stop(); active = null; } }

  D.Minigames = {
    register: function (category, def) { games[category] = def; },
    has: function (category) { return !!games[category]; },
    get: function (category) { return games[category]; },
    stop: stop,

    // Plays the rounds inside el, then calls done('poor' | 'good' | 'perfect').
    run: function (el, task, level, rounds, done) {
      stop();
      var def = games[task.category];
      var round = 0, sum = 0, ctl = null, dead = false, timers = [];
      active = { stop: function () { dead = true; timers.forEach(clearTimeout); if (ctl && ctl.stop) { ctl.stop(); } } };

      function intro() {
        if (dead) { return; }
        var cat = D.Tasks.category(task.category), cfg = D.Config;
        var prio = D.State.get('run.priority') === task.category;
        var pips = '';
        for (var i = 1; i <= 3; i++) { pips += '<i class="' + (i <= task.difficulty ? 'on' : '') + '"></i>'; }
        el.innerHTML = '<div class="mg-intro brief" style="--cat:' + cat.colour + '"><div class="brief-band">NEW ASSIGNMENT: ' + cat.name.toUpperCase() + '</div>' +
          '<div class="brief-main"><div class="brief-ico">' + D.Icons.task(task.templateId, 6) + '</div>' +
          '<div class="brief-txt"><div class="mg-title">' + def.title + '</div><p>' + def.instructions + '</p></div></div>' +
          '<div class="brief-chips"><span class="chip">ROUND ' + (round + 1) + ' OF ' + rounds + '</span><span class="chip pts">' + task.score + ' PTS</span>' +
          '<span class="chip">LEVEL <span class="pips">' + pips + '</span></span>' +
          (prio ? '<span class="chip energy">BOSS +' + cfg.scoring.priorityBonus + '</span>' : '') +
          (level > task.difficulty ? '<span class="chip stress">HARDER TODAY</span>' : '') + '</div>' +
          '<button class="btn btn-primary btn-start" type="button">START</button></div>';
        var start = el.querySelector('button');
        start.focus({ preventScroll: true });
        start.addEventListener('click', play);
      }

      function play() {
        if (dead) { return; }
        el.innerHTML = '<div class="mg-board"></div>';
        ctl = def.start(el.firstChild, { level: level, round: round, finish: end });
      }

      function end(accuracy) {
        if (dead) { return; }
        if (ctl && ctl.stop) { ctl.stop(); }
        ctl = null;
        sum += accuracy;
        round++;
        if (round < rounds) { intro(); return; }
        var avg = sum / rounds;
        var q = avg >= def.perfectAt ? 'perfect' : (avg >= def.goodAt ? 'good' : 'poor');
        D.Audio.sfx(q === 'poor' ? 'bad' : 'good');
        el.innerHTML = '<div class="mg-result ' + q + '"><div class="mg-title">' + q.toUpperCase() + '!</div><p>' +
          Math.round(avg * 100) + '% ACCURACY. POINTS x' + D.Config.work.quality[q] + '</p></div>';
        timers.push(setTimeout(function () { done(q); }, 1100));
      }

      intro();
    }
  };
})();
