/* PROJECT DEADLINE: saving to the browser (localStorage). No servers, no accounts.
   Every call is wrapped so a blocked or full browser store can never crash the game. */
(function () {
  'use strict';
  var KEY = Deadline.Config.storage.saveKey;

  function message(err) { return String((err && err.message) || err); }

  Deadline.Storage = {
    available: function () {
      try {
        window.localStorage.setItem(KEY + '.test', '1');
        window.localStorage.removeItem(KEY + '.test');
        return true;
      } catch (err) { return false; }
    },
    save: function (state) {
      try {
        window.localStorage.setItem(KEY, JSON.stringify({
          schema: Deadline.Config.storage.schemaVersion, savedAt: Date.now(), state: state
        }));
        return { ok: true };
      } catch (err) { return { ok: false, error: message(err) }; }
    },
    load: function () {
      try {
        var raw = window.localStorage.getItem(KEY);
        if (raw === null) { return { ok: false, error: 'No save found.' }; }
        var parsed = JSON.parse(raw);
        if (!parsed || typeof parsed.state !== 'object') { return { ok: false, error: 'Save data is damaged.' }; }
        return { ok: true, state: parsed.state, savedAt: parsed.savedAt, schema: parsed.schema };
      } catch (err) { return { ok: false, error: message(err) }; }
    },
    info: function () {
      try {
        var raw = window.localStorage.getItem(KEY);
        if (raw === null) { return { exists: false }; }
        var parsed = JSON.parse(raw);
        return { exists: true, savedAt: parsed && parsed.savedAt };
      } catch (err) { return { exists: false }; }
    },
    saveJSON: function (key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); return { ok: true }; }
      catch (err) { return { ok: false, error: message(err) }; }
    },
    loadJSON: function (key) {
      try { var raw = window.localStorage.getItem(key); return raw === null ? null : JSON.parse(raw); }
      catch (err) { return null; }
    },
    saveSettings: function (values) {
      try { window.localStorage.setItem(Deadline.Config.storage.settingsKey, JSON.stringify(values)); return { ok: true }; }
      catch (err) { return { ok: false, error: message(err) }; }
    },
    loadSettings: function () {
      try {
        var raw = window.localStorage.getItem(Deadline.Config.storage.settingsKey);
        return raw === null ? null : JSON.parse(raw);
      } catch (err) { return null; }
    },
    clear: function () {
      try { window.localStorage.removeItem(KEY); Deadline.Events.emit('save:cleared'); return { ok: true }; }
      catch (err) { return { ok: false, error: message(err) }; }
    }
  };
})();
