/* PROJECT DEADLINE: the working day. Turns a planned schedule into a played-out day.
   Rules (all numbers live in js/data/config.js under "work"):
   - Each task costs energy (hours x energyPerHour x a difficulty multiplier) and adds stress.
   - A task you cannot afford (not enough energy) is skipped, and so is everything after it.
   - Tasks in a category with a mini-game are played by the player. How well they play sets the points:
     poor, good or perfect (see work.quality). "Auto-work" skips the game for a fixed, lower multiplier.
   - Stress never stops your day. At 70 or more the mini-games get harder, and sleep is worse.
   - Hours you do not schedule are breaks: they restore energy and relieve stress.
   Events: 'work:started', 'work:task-start', 'work:minigame-start', 'work:task-done', 'work:task-failed', 'work:finished'. */
(function () {
  'use strict';
  var D = Deadline;
  var timer = 0, pending = null, plan = null;

  function W() { return D.Config.work; }
  function maxStress() { return D.Config.player.maxStress; }
  function hasGame(task) { return !!(D.Minigames && D.Minigames.has(task.category)); }

  function cost(task) {
    return {
      energy: Math.round(task.hours * W().energyPerHour * W().difficultyEnergy[task.difficulty] * (1 - D.Upgrades.energyCut()) * D.Campaign.pressure()),
      stress: Math.max(0, Math.round(W().stressByDifficulty[task.difficulty] * D.Campaign.pressure()) - D.Upgrades.stressCut())
    };
  }

  // How hard a mini-game is: the task's difficulty, plus one level while you are stressed.
  function level(task) {
    return Math.min(4, task.difficulty + (D.State.get('player.stress') >= W().frazzledStress ? 1 : 0) + D.Campaign.gameLevelBonus());
  }

  // Runs the current schedule on paper, changing nothing. Used for the planning preview (points are the base value).
  function forecast() {
    var S = D.State;
    var tasks = D.Tasks.selectedTasks();
    var energy = S.get('player.energy'), stress = S.get('player.stress');
    var f = { scheduled: tasks.length, count: 0, hours: 0, points: 0, energyCost: 0, stressGain: 0,
              blockedIndex: -1, blockedName: '', blockedNeeds: 0, breakdown: false, stopped: false, hasGames: false };
    tasks.forEach(function (t, i) {
      if (f.stopped) { return; }
      var c = cost(t);
      if (c.energy > energy) { f.blockedIndex = i; f.blockedName = t.name; f.blockedNeeds = c.energy; f.stopped = true; return; }
      energy -= c.energy;
      stress = Math.min(maxStress(), stress + c.stress);
      f.count++; f.hours += t.hours; f.points += t.score; f.energyCost += c.energy; f.stressGain += c.stress;
      if (hasGame(t)) { f.hasGames = true; }
      if (stress >= maxStress()) { f.breakdown = true; }
    });
    f.energyAfter = energy;
    f.stressAfter = stress;
    f.restHours = Math.max(0, D.Config.run.hoursPerDay - S.get('run.hoursUsed'));
    return f;
  }

  function applyTask(task, quality) {
    var S = D.State, c = cost(task), energy = S.get('player.energy');
    if (c.energy > energy) { return { ok: false, task: task, energyNeeded: c.energy, energy: energy }; }
    var stress = Math.min(maxStress(), S.get('player.stress') + c.stress);
    var hist = (plan ? plan.log : []).map(function (e) { return { category: e.category, difficulty: e.difficulty }; }).concat([{ category: task.category, difficulty: task.difficulty }]);
    var flows = D.Workflows.match(hist);
    var b = D.Scoring.compute(task, { quality: quality, energy: energy, stress: S.get('player.stress'), priority: S.get('run.priority'), workflows: flows });
    var found = flows.filter(function (f) { return f.hidden && !D.Workflows.known(f); }).map(function (f) { D.Workflows.discover(f.id); return f.name; });
    var points = b.total;
    var money = Math.round(points * W().moneyPerPoint);
    S.set('player.energy', energy - c.energy);
    S.set('player.stress', stress);
    S.set('player.performance', S.get('player.performance') + points);
    S.set('player.money', S.get('player.money') + money);
    S.set('run.dayScore', S.get('run.dayScore') + points);
    S.set('run.tasksCompleted', S.get('run.tasksCompleted') + 1);
    S.set('run.hoursWorked', S.get('run.hoursWorked') + task.hours);
    return { ok: true, uid: task.uid, templateId: task.templateId, name: task.name, category: task.category, hours: task.hours, quality: quality || null, difficulty: task.difficulty,
             flows: flows.map(function (f) { return f.name; }), discovered: found,
             points: points, breakdown: b, money: money, energy: c.energy, stress: c.stress, burnout: stress >= maxStress() };
  }

  function setTimer(fn, ms) {
    pending = fn;
    timer = setTimeout(function () { var f = pending; pending = null; timer = 0; if (f) { f(); } }, ms);
  }
  function delay() { return plan && plan.fast ? 0 : W().msPerTask; }

  function finishTask(t, quality) {
    var r = applyTask(t, quality);
    if (!r.ok) { stop('exhausted', r); return; }
    plan.log.push(r);
    if (r.burnout) { plan.burnout = true; }
    r.index = plan.index; r.total = plan.tasks.length; r.holdMs = plan.fast ? 0 : W().scoreMs;
    D.Events.emit('work:task-done', r);
    plan.index++;
    plan.scoring = true;
    setTimer(step, r.holdMs);                                // the score card stays up; Skip moves on
  }

  function step() {
    if (!plan) { return; }
    if (plan.index >= plan.tasks.length) { conclude(); return; }
    plan.scoring = false;
    var t = plan.tasks[plan.index];
    var energy = D.State.get('player.energy');
    if (cost(t).energy > energy) { stop('exhausted', { task: t, energyNeeded: cost(t).energy, energy: energy }); return; }
    if (hasGame(t)) {                                       // wait for the player to finish the mini-game
      plan.waiting = true;
      D.Events.emit('work:minigame-start', { task: t, index: plan.index, total: plan.tasks.length, level: level(t),
                                              rounds: Math.ceil(t.hours / 2), auto: W().autoWorkMultiplier });
      return;
    }
    D.Events.emit('work:task-start', { task: t, index: plan.index, total: plan.tasks.length, ms: delay() });
    setTimer(function () { finishTask(t, null); }, delay());
  }

  function stop(reason, failure) {
    plan.ending = reason;
    plan.skipped = plan.tasks.slice(plan.index).map(function (t) {
      return { name: t.name, category: t.category, hours: t.hours, score: t.score, reason: reason };
    });
    if (failure) { D.Events.emit('work:task-failed', { task: failure.task, needs: failure.energyNeeded, energy: failure.energy }); }
    setTimer(conclude, plan.fast ? 0 : 900);
  }

  // Ends the day's work: breaks, report, and lock the day until the player moves on.
  function conclude() {
    var S = D.State, run = D.Config.run, max = D.Config.player;
    var rest = Math.max(0, run.hoursPerDay - S.get('run.hoursUsed'));
    var e0 = S.get('player.energy'), s0 = S.get('player.stress');
    var gain = Math.min(max.maxEnergy - e0, rest * W().breakEnergyPerHour * D.Upgrades.breakFactor());
    var relief = Math.min(s0, rest * W().breakStressPerHour * D.Upgrades.breakFactor());
    S.set('player.energy', e0 + gain);
    S.set('player.stress', s0 - relief);
    var points = S.get('run.dayScore'), quota = D.Campaign.quota(), met = points >= quota, cc = D.Config.campaign;
    var bonus = met ? cc.quotaBonus : 0, stressHit = (!met && plan.log.length) ? cc.quotaMissStress : 0;   // resting is not punished
    if (met) { S.set('player.money', S.get('player.money') + bonus); S.set('run.daysMet', S.get('run.daysMet') + 1); }
    if (stressHit) { S.set('player.stress', Math.min(max.maxStress, S.get('player.stress') + stressHit)); }
    S.set('run.totalPoints', S.get('run.totalPoints') + points);
    var report = {
      week: S.get('run.week'), day: S.get('run.day'), ending: plan.ending === 'normal' && plan.burnout ? 'breakdown' : plan.ending,
      log: plan.log, skipped: plan.skipped,
      points: points, quota: quota, quotaMet: met, quotaBonus: bonus, quotaStress: stressHit, daysMet: S.get('run.daysMet'), passDays: cc.passDays,
      tasksDone: S.get('run.tasksCompleted'),
      hoursWorked: S.get('run.hoursWorked'), restHours: rest, energyRestored: gain, stressRelieved: relief,
      money: plan.log.reduce(function (n, r) { return n + r.money; }, 0),
      energyEnd: S.get('player.energy'), stressEnd: S.get('player.stress'),
      night: D.Game.nightRecovery(), review: D.Game.isReviewDay()
    };
    S.set('run.report', report);
    S.set('run.dayDone', true);
    S.set('run.phase', 'planning');
    plan = null;
    D.Events.emit('work:finished', report);
  }

  function abort() {
    clearTimeout(timer); timer = 0; pending = null; plan = null;
    if (D.Minigames) { D.Minigames.stop(); }
  }

  D.Work = {
    cost: cost,
    forecast: forecast,
    isWorking: function () { return plan !== null; },
    run: function () {
      var S = D.State;
      if (plan || S.get('run.dayDone') || S.get('run.ended')) { return { ok: false }; }
      var tasks = D.Tasks.selectedTasks();
      S.set('run.phase', 'working');
      S.set('run.hoursWorked', 0);
      plan = { tasks: tasks, index: 0, log: [], skipped: [], ending: tasks.length ? 'normal' : 'rest', fast: false, waiting: false, scoring: false, burnout: false };
      D.Events.emit('work:started', { total: tasks.length });
      if (tasks.length) { step(); } else { setTimer(conclude, 700); }
      return { ok: true };
    },
    // Called by the mini-game when it ends: quality is 'poor', 'good', 'perfect' or 'auto'.
    resolveMinigame: function (quality) {
      if (!plan || !plan.waiting) { return; }
      plan.waiting = false;
      finishTask(plan.tasks[plan.index], quality);
    },
    // During a mini-game this auto-works the current task. Otherwise it fast-forwards the playback.
    skip: function () {
      if (!plan) { return; }
      if (plan.waiting) { D.Work.resolveMinigame('auto'); return; }
      if (plan.scoring) {                                      // skip just this score card
        if (timer) { clearTimeout(timer); var g = pending; pending = null; timer = 0; if (g) { g(); } }
        return;
      }
      plan.fast = true;
      if (timer) { clearTimeout(timer); var f = pending; pending = null; timer = 0; if (f) { f(); } }
    }
  };

  D.Events.on('state:reset', abort);
  D.Events.on('state:loaded', function () {
    abort();
    if (D.State.get('run.phase') === 'working') { D.State.set('run.phase', 'planning'); }
  });
})();
