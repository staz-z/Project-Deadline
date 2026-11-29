/* PROJECT DEADLINE: the game state. One object holds everything that gets saved.
   Later chapters fill in these sections; Chapter 1 only defines the skeleton.
     Deadline.State.get('player.money')       read
     Deadline.State.set('player.money', 250)  write (announces 'state:changed')   */
(function () {
  'use strict';
  var cfg = Deadline.Config;

  function defaults() {
    return {
      schema: cfg.storage.schemaVersion,
      meta:      { createdAt: Date.now(), lastSavedAt: null, runSeed: 0 },
      player:    { name: 'New Employee', rankIndex: 0, money: cfg.player.startingMoney,
                   energy: cfg.player.maxEnergy, stress: cfg.player.startingStress, performance: 0 },
      run:       { active: false, week: 1, day: 1, hoursUsed: 0, dayScore: 0, tasksCompleted: 0,
                   hoursWorked: 0, phase: 'planning', dayDone: false, report: null, priority: null,
                   warnings: 0, daysMet: 0, ended: null, totalPoints: 0, lastReview: null },
      tasks:     { offered: [], selected: [], completedToday: [] },
      inventory: { upgrades: [] },
      shop:      { offers: [], rerolls: 0 },
      flags:     {},
      story:     { tutorial: 'done', tutStep: 'wall', flags: {}, rel: { richard: 0, priya: 0, tom: 0 }, seen: {} }
    };
  }

  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }

  // Saved data wins, but any new fields added in later versions keep their defaults.
  function merge(base, saved) {
    if (!isObj(base) || !isObj(saved)) { return saved === undefined ? base : saved; }
    var out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    Object.keys(saved).forEach(function (k) { out[k] = merge(base[k], saved[k]); });
    return out;
  }

  var data = defaults();

  Deadline.State = {
    get: function (path) {
      if (!path) { return data; }
      return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, data);
    },
    set: function (path, value) {
      var keys = path.split('.');
      var last = keys.pop();
      var o = data;
      for (var i = 0; i < keys.length; i++) {
        if (o[keys[i]] === null || typeof o[keys[i]] !== 'object') { return false; }  // typo guard
        o = o[keys[i]];
      }
      o[last] = value;
      Deadline.Events.emit('state:changed', { path: path, value: value });
      return true;
    },
    reset: function () {
      data = defaults();
      Deadline.Events.emit('state:reset');
    },
    snapshot: function () { return clone(data); },
    save: function () {
      data.meta.lastSavedAt = Date.now();
      var result = Deadline.Storage.save(clone(data));
      if (result.ok) { Deadline.Events.emit('state:saved'); }
      return result;
    },
    loadSave: function () {
      var result = Deadline.Storage.load();
      if (!result.ok) { return result; }
      data = merge(defaults(), result.state);
      delete data.settings;               // settings now live in Deadline.Settings (older saves may still carry them)
      Deadline.Events.emit('state:loaded');
      return { ok: true };
    }
  };
})();
