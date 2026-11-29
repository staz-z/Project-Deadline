/* PROJECT DEADLINE: the opening scenes (Chapter 12). Two backdrops behind the introduction conversation:
   the lobby of Tower One, then the fourth floor. A line in js/data/story.js switches scene with  scene: 'floor'.
     Deadline.IntroScreen.scene('lobby' | 'floor')                                                                */
(function () {
  'use strict';
  var D = Deadline;
  var root = null;

  var PLANT = D.PixelArt.svg(['..g.g..', '.gg.gg.', 'gggggg.', '.gggg..', '...g...', '.ppppp.', '.ppppp.', '..ppp..'], { g: '#4fb36b', p: '#a0623c' }, 8, 'scene-plant');

  function windows(n) {
    var out = '';
    for (var i = 0; i < n; i++) { out += '<i></i>'; }
    return out;
  }

  function desks() {
    var out = '';
    for (var i = 0; i < 12; i++) { out += '<div class="sc-desk' + (i === 5 ? ' yours' : '') + '"><b></b>' + (i === 5 ? '<u class="tag">YOUR DESK</u>' : '') + '</div>'; }
    return out;
  }

  D.IntroScreen = {
    scene: function (name) {
      if (!root) { return; }
      root.classList.toggle('is-lobby', name === 'lobby');
      root.classList.toggle('is-floor', name === 'floor');
    }
  };

  D.Screens.register('intro', {
    build: function (el) {
      root = el;
      root.classList.add('intro-screen', 'is-lobby');
      root.innerHTML =
        '<div class="scene scene-lobby">' +
          '<div class="sc-windows">' + windows(5) + '</div>' +
          '<div class="sc-sign">' + D.PixelText.svg(D.Text.company, { px: 5, color: 'var(--purple-300)', shadow: 'var(--purple-700)' }) + '</div>' +
          '<div class="sc-lobby-door"><i></i><i></i></div>' +
          '<div class="sc-reception"><span>RECEPTION</span></div>' + PLANT +
          '<div class="sc-lobby-clock"><b>08:57</b></div>' +
        '</div>' +
        '<div class="scene scene-floor">' +
          '<div class="sc-poster"><b>EMBRACE</b><b>PRESSURE</b></div>' +
          '<div class="sc-ceiling"></div>' +
          '<div class="sc-desks">' + desks() + '</div>' +
        '</div>' +
        '<div class="sc-floor-line"></div>';
    },
    enter: function () { D.IntroScreen.scene('lobby'); }
  });
})();
