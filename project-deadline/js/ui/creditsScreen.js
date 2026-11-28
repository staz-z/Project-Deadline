/* PROJECT DEADLINE: the Credits screen. The list itself lives in js/data/text.js. */
(function () {
  'use strict';
  var D = Deadline;
  var T = D.Text;

  D.Screens.register('credits', {
    back: 'title',
    build: function (root) {
      root.classList.add('panel-screen');
      root.innerHTML =
        '<div class="panel">' +
          D.PixelText.svg('CREDITS', { px: 7, color: 'var(--amber)', shadow: 'var(--purple-700)' }) +
          '<dl class="credits">' +
            T.credits.map(function (c) { return '<dt>' + c.role + '</dt><dd>' + c.name + '</dd>'; }).join('') +
          '</dl>' +
          '<p class="credits-closing">' + T.creditsClosing + '</p>' +
          '<div class="panel-actions"><button class="btn" type="button">Back to main menu</button></div>' +
        '</div>';
      root.querySelector('button').addEventListener('click', function () { D.Screens.show('title'); });
    }
  });
})();
