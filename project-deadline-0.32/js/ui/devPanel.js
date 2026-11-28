/* PROJECT DEADLINE: the developer panel. Hidden by default.
   Press the ` key (top left of most keyboards, under Esc) or F2 to show or hide it. */
(function () {
  'use strict';
  var D = Deadline;
  var el = null, opened = false, timer = 0;

  function $(selector) { return el.querySelector(selector); }
  function time(t) { return new Date(t).toLocaleTimeString('en-GB'); }
  function say(msg) { $('#dev-msg').textContent = msg; }

  function refresh() {
    var info = D.Storage.info();
    var rows = [
      ['Screen', D.Screens.current() || 'none'],
      ['Animation FPS', D.Effects.running ? D.Effects.fps : 'off'],
      ['Stage scale', D.Stage.scale.toFixed(2) + 'x'],
      ['Browser storage', D.Storage.available() ? 'working' : 'unavailable'],
      ['Save found', info.exists ? 'yes, saved ' + time(info.savedAt) : 'no'],
      ['Settings', 'music ' + Math.round(D.Settings.get('musicVolume') * 100) + '%, sound ' + Math.round(D.Settings.get('sfxVolume') * 100) + '%']
    ];
    $('#dev-status').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('');
    $('#dev-state').textContent = JSON.stringify(D.State.get(), null, 2);
    $('#dev-events').textContent = D.Events.recent(12).reverse().map(function (e) {
      var data = e.data === undefined ? '' : ' ' + JSON.stringify(e.data).slice(0, 70);
      return time(e.t) + ' ' + e.name + data;
    }).join('\n');
  }

  var actions = {
    close: function () { toggle(false); },
    save: function () { var r = D.State.save(); say(r.ok ? 'Saved to browser storage.' : 'Save failed: ' + r.error); },
    load: function () { var r = D.State.loadSave(); say(r.ok ? 'Save loaded.' : 'Load failed: ' + r.error); },
    clear: function () { D.Storage.clear(); say('Save deleted.'); },
    reset: function () { D.State.reset(); say('State reset to defaults.'); },
    reroll: function () { D.Tasks.generate(true); say('Rolled new assignments for today.'); },
    nextday: function () { var r = D.Game.endDay(); say(r.ok ? 'Moved to the next day.' : 'Already on the final day.'); },
    money: function () { D.State.set('player.money', D.State.get('player.money') + 500); say('Added 500 pounds.'); },
    title: function () { D.Screens.show('title'); },
    sandbox: function () { D.Screens.show('sandbox'); },
    set: function () {
      var path = $('#dev-path').value.trim();
      var raw = $('#dev-value').value.trim();
      if (!path) { say('Type a path first, for example player.money'); return; }
      var value;
      try { value = JSON.parse(raw); } catch (err) { value = raw; }   // numbers, true/false and text all work
      say(D.State.set(path, value) ? 'Set ' + path + '.' : 'Could not set ' + path + ' (that path does not exist).');
    }
  };

  function toggle(force) {
    opened = force === undefined ? !opened : force;
    el.hidden = !opened;
    clearInterval(timer);
    if (opened) { refresh(); timer = setInterval(refresh, 400); }
  }

  function build() {
    el = document.createElement('aside');
    el.id = 'dev-panel';
    el.hidden = true;
    el.innerHTML =
      '<div class="dev-head"><b>Developer panel</b><button class="dev-btn" data-act="close" type="button">Close</button></div>' +
      '<p class="dev-note">Chapter ' + D.chapter + ' (v' + D.version + '). Press ` or F2 to hide.</p>' +
      '<h4>Status</h4><dl id="dev-status"></dl>' +
      '<h4>Change a state value</h4>' +
      '<div class="dev-row"><input id="dev-path" placeholder="player.money" aria-label="State path">' +
      '<input id="dev-value" placeholder="500" aria-label="New value">' +
      '<button class="dev-btn" data-act="set" type="button">Set</button></div>' +
      '<p id="dev-msg" class="dev-note"></p>' +
      '<h4>Actions</h4><div class="dev-grid">' +
      '<button class="dev-btn" data-act="save" type="button">Save now</button>' +
      '<button class="dev-btn" data-act="load" type="button">Load save</button>' +
      '<button class="dev-btn" data-act="clear" type="button">Delete save</button>' +
      '<button class="dev-btn" data-act="reset" type="button">Reset state</button>' +
      '<button class="dev-btn" data-act="title" type="button">Title screen</button>' +
      '<button class="dev-btn" data-act="sandbox" type="button">Sandbox screen</button>' +
      '<button class="dev-btn" data-act="reroll" type="button">Reroll tasks</button>' +
      '<button class="dev-btn" data-act="nextday" type="button">Next day</button>' +
      '<button class="dev-btn" data-act="money" type="button">Add \u00a3500</button></div>' +
      '<h4>Game state</h4><pre id="dev-state"></pre>' +
      '<h4>Recent events (newest first)</h4><pre id="dev-events"></pre>';
    document.body.appendChild(el);

    el.addEventListener('click', function (e) {
      var button = e.target.closest('[data-act]');
      if (button && actions[button.getAttribute('data-act')]) { actions[button.getAttribute('data-act')](); refresh(); }
    });
    $('#dev-value').addEventListener('keydown', function (e) { if (e.key === 'Enter') { actions.set(); refresh(); } });
  }

  D.DevPanel = {
    init: function () {
      build();
      document.addEventListener('keydown', function (e) {
        var typing = /INPUT|TEXTAREA/.test(e.target.tagName);
        if (e.key === 'F2' || (e.code === 'Backquote' && !typing)) { e.preventDefault(); toggle(); }
      });
    },
    toggle: toggle
  };
})();
