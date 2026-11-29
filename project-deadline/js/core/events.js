/* PROJECT DEADLINE: a tiny message board so modules can talk without knowing each other.
   Deadline.Events.on('state:changed', fn)   listen
   Deadline.Events.emit('state:changed', {}) announce */
(function () {
  'use strict';
  var listeners = {};
  var log = [];

  Deadline.Events = {
    on: function (name, fn) {
      (listeners[name] = listeners[name] || []).push(fn);
      return function () { Deadline.Events.off(name, fn); };
    },
    off: function (name, fn) {
      listeners[name] = (listeners[name] || []).filter(function (f) { return f !== fn; });
    },
    emit: function (name, data) {
      log.push({ t: Date.now(), name: name, data: data });
      if (log.length > 60) { log.shift(); }
      (listeners[name] || []).slice().forEach(function (fn) {
        try { fn(data); } catch (err) { console.error('[Deadline] listener error for "' + name + '"', err); }
      });
    },
    recent: function (count) { return log.slice(-count); }   // used by the developer panel
  };
})();
