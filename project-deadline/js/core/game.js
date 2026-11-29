/* PROJECT DEADLINE: game flow: starting a run, continuing a save, and moving through the calendar.
   Other modules react to the events it announces:
     'day:started' {week, day}   a new working day begins (tasks and shop stock are dealt)
     'day:ended'   {week, day}   the day is closing                                              */
(function () {
  'use strict';
  var D = Deadline;

  D.Game = {
    hasSave: function () { return D.Storage.info().exists; },

    startNew: function () {
      D.State.reset();
      D.State.set('run.active', true);
      D.State.set('meta.runSeed', D.Random.seed());   // the same seed always deals the same assignments
      D.Game.beginDay();
      if (D.Story) { D.Story.newCampaign(); } else { D.Screens.show('game'); }   // Chapter 12: the tutorial choice and the opening
    },

    continueSaved: function () {
      var result = D.State.loadSave();
      if (!result.ok) { return result; }
      D.Screens.show('game');
      return result;
    },

    beginDay: function () {
      D.Events.emit('day:started', { week: D.State.get('run.week'), day: D.State.get('run.day') });
    },

    // Friday: the day after the report is the weekly performance review.
    isReviewDay: function () { return D.State.get('run.day') >= D.Config.run.daysPerWeek; },

    // What a night's sleep would restore right now. High stress (frazzled) restores less, and later weeks restore less.
    nightRecovery: function () {
      var S = D.State, W = D.Config.work;
      var stress = S.get('player.stress'), energy = S.get('player.energy');
      var frazzled = stress >= W.frazzledStress && !D.Upgrades.sleepFix();
      return {
        energy: Math.max(0, Math.min(D.Config.player.maxEnergy - energy, Math.round(W.nightlyEnergyRecovery * (frazzled ? W.frazzledSleepFactor : 1) * D.Campaign.recoveryFactor()) + D.Upgrades.morning())),
        stress: Math.min(stress, W.nightlyStressRecovery),
        frazzled: frazzled
      };
    },

    // Sleep and start the next day. After day 5 it is the performance review instead (which may end the run).
    // Returns { ok, energy, stress, frazzled } or, after Friday, { ok, review }.
    nextDay: function () {
      var S = D.State, run = D.Config.run;
      if (S.get('run.ended')) { return { ok: false, ended: true }; }
      var week = S.get('run.week'), day = S.get('run.day');
      D.Events.emit('day:ended', { week: week, day: day });
      var result = { ok: true };
      if (day >= run.daysPerWeek) {
        var review = D.Campaign.review();
        S.set('run.lastReview', review);
        result.review = review;
        D.Events.emit('review:done', review);
        if (review.won || review.fired) {
          S.set('run.ended', review.won ? 'won' : 'fired');
          S.set('run.active', false);
          return result;
        }
        if (week < run.weeks) { S.set('run.week', week + 1); }      // a failed final week is repeated
        S.set('run.day', 1);
        S.set('run.daysMet', 0);
      } else {
        var night = D.Game.nightRecovery();
        S.set('player.energy', S.get('player.energy') + night.energy);
        S.set('player.stress', S.get('player.stress') - night.stress);
        S.set('run.day', day + 1);
        result.energy = night.energy; result.stress = night.stress; result.frazzled = night.frazzled;
      }
      ['hoursUsed', 'dayScore', 'tasksCompleted', 'hoursWorked'].forEach(function (k) { S.set('run.' + k, 0); });
      S.set('run.dayDone', false);
      S.set('run.report', null);
      S.set('run.phase', 'planning');
      D.Game.beginDay();
      return result;
    },

    returnToMenu: function () { D.Screens.show('title'); }
  };
  D.Game.endDay = D.Game.nextDay;   // older name, still used by the developer panel
})();
