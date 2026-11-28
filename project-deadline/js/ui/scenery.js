/* PROJECT DEADLINE: generated backdrops (no image files needed). */
(function () {
  'use strict';

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  Deadline.Scenery = {
    // A night-time skyline with lit windows, as an SVG string. The same seed always draws the same city.
    skyline: function (W, H, seed, minH, spanH) {
      var rnd = rng(seed), x = -10, out = '';
      while (x < W) {
        var w = 56 + Math.floor(rnd() * 60);
        var h = minH + Math.floor(rnd() * spanH);
        var top = H - h;
        out += '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" fill="#0a0d26"/>';
        for (var wx = x + 8; wx < x + w - 12; wx += 14) {
          for (var wy = top + 10; wy < H - 8; wy += 18) {
            var r = rnd();
            if (r < 0.2) { out += '<rect class="' + (r < 0.012 ? 'win blink' : 'win') + '" x="' + wx + '" y="' + wy + '" width="6" height="8"/>'; }
          }
        }
        x += w + Math.floor(rnd() * 8);
      }
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" shape-rendering="crispEdges" aria-hidden="true">' + out + '</svg>';
    },

    // A tileable wood-grain pattern for the desk, as a CSS url(...) value.
    woodTile: function (rank) {
      var P = [['#43294a', '#503456', '#3a2241'], ['#4b2f3f', '#5a3a49', '#3d2432'], ['#52332e', '#65433a', '#432824'], ['#3f2b24', '#523a30', '#31201b'], ['#1d1f2b', '#2a2d3d', '#13141d']][rank || 0];   // the desk gets grander with rank
      var rnd = rng(11), out = '<rect width="160" height="96" fill="' + P[0] + '"/>';
      for (var i = 0; i < 46; i++) {
        var units = 2 + Math.floor(rnd() * 8);
        var x = Math.floor(rnd() * (40 - units)) * 4, y = Math.floor(rnd() * 24) * 4;
        out += '<rect x="' + x + '" y="' + y + '" width="' + (units * 4) + '" height="4" fill="' + (rnd() > 0.5 ? P[1] : P[2]) + '"/>';
      }
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96" shape-rendering="crispEdges">' + out + '</svg>';
      return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    }
  };
})();
