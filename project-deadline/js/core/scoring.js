/* PROJECT DEADLINE: scoring. Works out one finished task's points step by step, Balatro style:
     BASE  ->  + flat bonuses  ->  x multiplier  ->  x multiplier ...  =  TOTAL
   - BASE: the task's own score (js/data/tasks.js)
   - flat bonuses: BOSS PRIORITY (management's favourite category today) and category upgrades (e.g. the stapler)
   - multipliers stack: mini-game result (PERFECT/GOOD/POOR/AUTO-WORK), workflows (FLOW: ...), EXEC SET upgrade,
     CALM or FRAZZLED (your stress), FRESH (your energy)
   Numbers are in js/data/config.js ("scoring" and "work"); upgrades can change them. Returns every step so the screen can show how the total was built. */
(function () {
  'use strict';
  var D = Deadline;

  function show(n) { return String(Math.round(n * 10) / 10); }

  D.Scoring = {
    // ctx: { quality: 'poor'|'good'|'perfect'|'auto'|null, energy, stress, priority: category id or null, workflows: [] }
    compute: function (task, ctx) {
      var S = D.Config.scoring, W = D.Config.work, U = D.Upgrades;
      var value = task.score, bonus = U.trophy();
      var steps = [{ kind: 'base', label: 'BASE', text: String(task.score), running: show(value) }];

      function add(label, points) {
        value += points;
        steps.push({ kind: 'add', label: label, text: '+' + points, running: show(value) });
      }
      function mult(label, factor) {
        if (factor > 1) { factor = Math.round((factor + bonus) * 100) / 100; }     // the trophy upgrade boosts every real boost
        value *= factor;
        steps.push({ kind: 'mult', label: label, factor: factor, text: 'x' + factor, running: show(value) });
      }

      U.catAdds(task.category).forEach(function (a) { add(a.label, a.amount); });
      var isPriority = ctx.priority && task.category === ctx.priority;
      if (isPriority) { add('BOSS PRIORITY', S.priorityBonus); }

      var q = ctx.quality;
      if (q === 'poor' && U.duck()) { mult('RUBBER DUCK', 1); }
      else if (q === 'auto') { mult('AUTO-WORK', W.autoWorkMultiplier); }
      else if (q && W.quality[q] !== 1) { mult(q.toUpperCase(), W.quality[q]); }

      (ctx.workflows || []).forEach(function (wf) { mult('FLOW: ' + wf.short, wf.mult + U.flowBoost()); });
      if (isPriority && U.priorityMult() > 1) { mult('EXEC SET', U.priorityMult()); }

      var special = U.freshCalm();
      if (ctx.stress <= S.calmStress) { mult('CALM', special || S.calmMult); }
      else if (ctx.stress >= W.frazzledStress) { mult('FRAZZLED', S.frazzledMult); }
      if (ctx.energy >= S.freshEnergy) { mult('FRESH', special || S.freshMult); }

      return { steps: steps, total: Math.max(1, Math.round(value)) };
    }
  };
})();
