/* PROJECT DEADLINE: the campaign: quotas, pressure, and the weekly performance review.
   - Every day has a points QUOTA. It rises each week and towards Friday.
   - PRESSURE makes tasks cost more energy and stress as the campaign goes on (later weeks, later days).
   - On Friday your performance review checks how many days you met the quota. Pass: promotion and a bonus. Fail: a warning and a fine.
     A second warning gets you fired. Passing the review in the final week completes the campaign.
   All numbers are in js/data/config.js under "campaign". */
(function () {
  'use strict';
  var D = Deadline;

  function C() { return D.Config.campaign; }
  function week() { return D.State.get('run.week'); }
  function day() { return D.State.get('run.day'); }

  D.Campaign = {
    pressure: function (w, d) {
      w = w || week(); d = d || day();
      return Math.round((1 + C().pressureWeekStep * (w - 1) + C().pressureDayStep * (d - 1)) * 100) / 100;
    },
    quota: function (w, d) {
      w = w || week(); d = d || day();
      return Math.round(C().quotaBase * (1 + C().quotaWeekGrowth * (w - 1)) * (1 + C().quotaDayGrowth * (d - 1)));
    },
    recoveryFactor: function () { return 1 - C().recoveryDropPerWeek * (week() - 1); },
    gameLevelBonus: function () { return week() >= C().gameLevelWeek ? 1 : 0; },

    // The end-of-week review. Applies the reward or the consequence and describes what happened.
    review: function () {
      var S = D.State, cfg = D.Config, c = C();
      var w = week(), met = S.get('run.daysMet'), pass = met >= c.passDays;
      var ranks = cfg.ranks, rank = S.get('player.rankIndex');
      var res = { week: w, daysMet: met, needed: c.passDays, pass: pass, promoted: false, rankName: ranks[rank].name, bonus: 0, penalty: 0,
                  warnings: S.get('run.warnings'), fired: false, won: false, repeat: false, weekend: { energy: 0, stress: 0 } };
      var e0 = S.get('player.energy'), s0 = S.get('player.stress'), e1, s1;
      if (pass) {
        res.bonus = c.reviewBonusBase + c.reviewBonusPerWeek * w;
        S.set('player.money', S.get('player.money') + res.bonus);
        if (w >= cfg.run.weeks) { res.won = true; }
        else if (rank < ranks.length - 1) { rank++; res.promoted = true; S.set('player.rankIndex', rank); res.rankName = ranks[rank].name; }
        e1 = cfg.player.maxEnergy; s1 = Math.max(0, s0 - c.weekendPassStressRelief);
      } else {
        res.warnings = S.get('run.warnings') + 1;
        S.set('run.warnings', res.warnings);
        if (res.warnings >= c.maxWarnings) { res.fired = true; }
        else {
          res.penalty = Math.min(S.get('player.money'), c.penaltyBase + c.penaltyPerWeek * w);
          S.set('player.money', S.get('player.money') - res.penalty);
          res.repeat = w >= cfg.run.weeks;
        }
        e1 = Math.min(cfg.player.maxEnergy, e0 + c.weekendFailEnergy); s1 = Math.max(0, s0 - c.weekendFailStress);
      }
      S.set('player.energy', e1); S.set('player.stress', s1);
      res.weekend = { energy: e1 - e0, stress: s0 - s1 };
      return res;
    }
  };
})();
