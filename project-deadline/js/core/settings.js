/* PROJECT DEADLINE: player settings (volumes for now). Kept separate from the game save,
   so starting a new run never resets them. Saved automatically in the browser.
     Deadline.Settings.get('musicVolume')        0 to 1
     Deadline.Settings.set('musicVolume', 0.5)   saves immediately            */
(function () {
  'use strict';
  var D = Deadline;
  var defaults = D.Config.settings;
  var values = {};

  function copyDefaults() { Object.keys(defaults).forEach(function (k) { values[k] = defaults[k]; }); }

  function clamp(n) { return Math.min(1, Math.max(0, Number(n) || 0)); }

  function persist() { D.Storage.saveSettings(values); }

  copyDefaults();
  var saved = D.Storage.loadSettings();
  if (saved) { Object.keys(defaults).forEach(function (k) { if (typeof saved[k] === 'number') { values[k] = clamp(saved[k]); } }); }

  D.Settings = {
    get: function (key) { return values[key]; },
    all: function () { return JSON.parse(JSON.stringify(values)); },
    set: function (key, value) {
      if (!(key in defaults)) { return false; }
      values[key] = clamp(value);
      persist();
      D.Events.emit('settings:changed', { key: key, value: values[key] });
      return true;
    },
    reset: function () {
      copyDefaults();
      persist();
      D.Events.emit('settings:changed', { reset: true });
    }
  };
})();
