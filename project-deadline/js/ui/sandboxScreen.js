/* PROJECT DEADLINE: an empty test screen, opened from the developer panel.
   It proves the screen manager can switch between screens. */
(function () {
  'use strict';
  var D = Deadline;

  function onKey(e) {
    if (e.key === 'Escape' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { D.Screens.show('title'); }
  }

  D.Screens.register('sandbox', {
    build: function (root) {
      root.classList.add('sandbox');
      root.innerHTML =
        D.PixelText.svg('SANDBOX', { px: 8, color: 'var(--amber)', shadow: 'var(--purple-700)' }) +
        '<p>This screen is empty on purpose. It exists so we can check that screens switch properly.</p>' +
        '<button class="btn" type="button">Back to title screen</button>' +
        '<small>You can also press Esc.</small>';
      root.querySelector('button').addEventListener('click', function () { D.Screens.show('title'); });
    },
    enter: function () { document.addEventListener('keydown', onKey); },
    exit: function () { document.removeEventListener('keydown', onKey); }
  });
})();
