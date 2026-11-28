/* PROJECT DEADLINE: draws small pixel-art sprites from text rows, as crisp SVG.
   Each character in a row is one pixel; "." is transparent; the palette maps letters to colours.
     Deadline.PixelArt.svg(['.XX.', 'XXXX'], { X: '#fff' }, 6, 'my-class') */
(function () {
  'use strict';
  Deadline.PixelArt = {
    svg: function (rows, palette, px, cls) {
      var paths = {};
      rows.forEach(function (row, y) {
        row.split('').forEach(function (ch, x) {
          if (ch !== '.' && palette[ch]) { paths[ch] = (paths[ch] || '') + 'M' + x + ' ' + y + 'h1v1h-1z'; }
        });
      });
      var w = rows[0].length, h = rows.length;
      return '<svg class="pixel-art ' + (cls || '') + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * px) + '" height="' + (h * px) +
        '" shape-rendering="crispEdges" aria-hidden="true">' +
        Object.keys(paths).map(function (k) { return '<path class="px-' + k + '" d="' + paths[k] + '" fill="' + palette[k] + '"/>'; }).join('') + '</svg>';
    }
  };
})();
