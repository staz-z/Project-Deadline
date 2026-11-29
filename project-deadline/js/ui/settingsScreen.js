/* PROJECT DEADLINE: the Settings screen. Volumes are saved the moment you move a slider. */
(function () {
  'use strict';
  var D = Deadline;
  var T = D.Text;
  var root = null;

  var SLIDERS = [
    { key: 'musicVolume', id: 'set-music', label: 'Music volume' },
    { key: 'sfxVolume', id: 'set-sfx', label: 'Sound effects volume' }
  ];

  function show(slider, percent) {
    var input = root.querySelector('#' + slider.id);
    input.value = percent;
    input.style.setProperty('--fill', percent + '%');
    root.querySelector('#' + slider.id + '-out').textContent = percent + '%';
  }

  function sync() {
    SLIDERS.forEach(function (s) { show(s, Math.round(D.Settings.get(s.key) * 100)); });
  }

  D.Screens.register('settings', {
    back: 'title',
    build: function (el) {
      root = el;
      root.classList.add('panel-screen');
      root.innerHTML =
        '<div class="panel">' +
          D.PixelText.svg('SETTINGS', { px: 7, color: 'var(--amber)', shadow: 'var(--purple-700)' }) +
          SLIDERS.map(function (s) {
            return '<div class="setting"><label for="' + s.id + '">' + s.label + '</label>' +
              '<input id="' + s.id + '" type="range" min="0" max="100" step="5">' +
              '<output id="' + s.id + '-out" for="' + s.id + '"></output></div>';
          }).join('') +
          '<p class="panel-note">' + T.settingsNote + '</p>' +
          '<div class="panel-actions">' +
            '<button class="btn" type="button" data-act="tutorial">Replay tutorial</button>' +
            '<button class="btn" type="button" data-act="reset">Reset to defaults</button>' +
            '<button class="btn" type="button" data-act="back">Back to main menu</button>' +
          '</div>' +
        '</div>';

      SLIDERS.forEach(function (s) {
        root.querySelector('#' + s.id).addEventListener('input', function (e) {
          var percent = Number(e.target.value);
          D.Settings.set(s.key, percent / 100);
          show(s, percent);
        });
      });
      root.addEventListener('click', function (e) {
        var button = e.target.closest('[data-act]');
        if (!button) { return; }
        var act = button.getAttribute('data-act');
        if (act === 'reset') { D.Settings.reset(); sync(); }
        else if (act === 'tutorial') { D.Tutorial.replayFromMenu(); }
        else { D.Screens.show('title'); }
      });
    },
    enter: function () { sync(); }
  });
})();
