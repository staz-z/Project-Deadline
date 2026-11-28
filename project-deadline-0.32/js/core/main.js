/* PROJECT DEADLINE: start-up. Runs last, once every other file has loaded. */
(function () {
  'use strict';

  function boot() {
    var D = Deadline;

    // Any unexpected error shows up in the developer panel's event list as well as the browser console.
    window.addEventListener('error', function (e) { D.Events.emit('error', { message: e.message, line: e.lineno }); });
    window.addEventListener('unhandledrejection', function (e) { D.Events.emit('error', { message: String(e.reason) }); });

    D.Stage.init(document.getElementById('stage'));
    D.Effects.start(document.getElementById('fx'));
    D.Screens.init(document.getElementById('screens'));
    D.State.reset();
    D.DevPanel.init();
    D.Screens.show('title');
    D.Events.emit('boot:ready', { version: D.version });
    console.info('%cPROJECT DEADLINE v' + D.version + ' ready. Type Deadline in this console to explore.', 'color:#b9a0ff');
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); }
  else { boot(); }
})();
