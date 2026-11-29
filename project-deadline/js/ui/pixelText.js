/* PROJECT DEADLINE: draws text from a hand-made 5x5 pixel font as crisp SVG.
   No font files needed, so the title looks properly "pixel" from day one.
   Letters, digits and common punctuation are included (capitals only). The same table is used to build the pixel font
   (see tools/make-pixel-font.py), so adding a glyph here and re-running that script adds it everywhere.
     Deadline.PixelText.svg('DEADLINE', { px: 12, color: '#fff', shadow: '#4a2b8f' }) */
(function () {
  'use strict';
  var GLYPHS = {
    A: ['.XXX.', 'X...X', 'XXXXX', 'X...X', 'X...X'],
    C: ['.XXXX', 'X....', 'X....', 'X....', '.XXXX'],
    D: ['XXXX.', 'X...X', 'X...X', 'X...X', 'XXXX.'],
    E: ['XXXXX', 'X....', 'XXXX.', 'X....', 'XXXXX'],
    G: ['.XXXX', 'X....', 'X..XX', 'X...X', '.XXXX'],
    I: ['XXXXX', '..X..', '..X..', '..X..', 'XXXXX'],
    J: ['..XXX', '...X.', '...X.', 'X..X.', '.XX..'],
    L: ['X....', 'X....', 'X....', 'X....', 'XXXXX'],
    N: ['X...X', 'XX..X', 'X.X.X', 'X..XX', 'X...X'],
    O: ['.XXX.', 'X...X', 'X...X', 'X...X', '.XXX.'],
    P: ['XXXX.', 'X...X', 'XXXX.', 'X....', 'X....'],
    R: ['XXXX.', 'X...X', 'XXXX.', 'X..X.', 'X...X'],
    S: ['.XXXX', 'X....', '.XXX.', '....X', 'XXXX.'],
    T: ['XXXXX', '..X..', '..X..', '..X..', '..X..'],
    U: ['X...X', 'X...X', 'X...X', 'X...X', '.XXX.'],
    X: ['X...X', '.X.X.', '..X..', '.X.X.', 'X...X'],
    B: ['XXXX.', 'X...X', 'XXXX.', 'X...X', 'XXXX.'],
    F: ['XXXXX', 'X....', 'XXXX.', 'X....', 'X....'],
    H: ['X...X', 'X...X', 'XXXXX', 'X...X', 'X...X'],
    K: ['X...X', 'X..X.', 'XXX..', 'X..X.', 'X...X'],
    M: ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X'],
    Q: ['.XXX.', 'X...X', 'X.X.X', 'X..X.', '.XX.X'],
    V: ['X...X', 'X...X', 'X...X', '.X.X.', '..X..'],
    W: ['X...X', 'X...X', 'X.X.X', 'XX.XX', 'X...X'],
    Y: ['X...X', '.X.X.', '..X..', '..X..', '..X..'],
    Z: ['XXXXX', '...X.', '..X..', '.X...', 'XXXXX'],
    '0': ['.XXX.', 'X..XX', 'X.X.X', 'XX..X', '.XXX.'],
    '1': ['..X..', '.XX..', '..X..', '..X..', '.XXX.'],
    '2': ['.XXX.', 'X...X', '..XX.', '.X...', 'XXXXX'],
    '3': ['XXXX.', '....X', '.XXX.', '....X', 'XXXX.'],
    '4': ['X..X.', 'X..X.', 'XXXXX', '...X.', '...X.'],
    '5': ['XXXXX', 'X....', 'XXXX.', '....X', 'XXXX.'],
    '6': ['.XXX.', 'X....', 'XXXX.', 'X...X', '.XXX.'],
    '7': ['XXXXX', '....X', '...X.', '..X..', '..X..'],
    '8': ['.XXX.', 'X...X', '.XXX.', 'X...X', '.XXX.'],
    '9': ['.XXX.', 'X...X', '.XXXX', '....X', '.XXX.'],
    '.': ['.....', '.....', '.....', '.....', '..X..'],
    ',': ['.....', '.....', '.....', '..X..', '.X...'],
    ':': ['.....', '..X..', '.....', '..X..', '.....'],
    ';': ['.....', '..X..', '.....', '..X..', '.X...'],
    '!': ['..X..', '..X..', '..X..', '.....', '..X..'],
    '?': ['.XXX.', 'X...X', '..XX.', '.....', '..X..'],
    "'": ['..X..', '..X..', '.....', '.....', '.....'],
    '"': ['.X.X.', '.X.X.', '.....', '.....', '.....'],
    '-': ['.....', '.....', 'XXXXX', '.....', '.....'],
    '+': ['.....', '..X..', 'XXXXX', '..X..', '.....'],
    '/': ['....X', '...X.', '..X..', '.X...', 'X....'],
    '(': ['..XX.', '.X...', '.X...', '.X...', '..XX.'],
    ')': ['.XX..', '...X.', '...X.', '...X.', '.XX..'],
    '%': ['X...X', '...X.', '..X..', '.X...', 'X...X'],
    '\u00a3': ['..XX.', '.X...', 'XXX..', '.X...', 'XXXXX'],
    '&': ['.XX..', 'X..X.', '.XX.X', 'X..X.', '.XX.X'],
    '=': ['.....', 'XXXXX', '.....', 'XXXXX', '.....'],
    '*': ['X.X.X', '.XXX.', 'XXXXX', '.XXX.', 'X.X.X'],
    '_': ['.....', '.....', '.....', '.....', 'XXXXX'],
    '>': ['X....', '.X...', '..X..', '.X...', 'X....'],
    '<': ['....X', '...X.', '..X..', '...X.', '....X'],
    '#': ['.X.X.', 'XXXXX', '.X.X.', 'XXXXX', '.X.X.']
  };

  // Turns text into one SVG path made of 1x1 squares.
  function layout(text) {
    var x = 0;
    var d = '';
    text.toUpperCase().split('').forEach(function (ch) {
      var glyph = GLYPHS[ch];
      if (!glyph) { x += 3; return; }                       // space or unknown letter
      glyph.forEach(function (row, y) {
        for (var i = 0; i < 5; i++) {
          if (row.charAt(i) === 'X') { d += 'M' + (x + i) + ' ' + y + 'h1v1h-1z'; }
        }
      });
      x += 6;
    });
    return { d: d, w: Math.max(x - 1, 1) };
  }

  Deadline.PixelText = {
    svg: function (text, opts) {
      opts = opts || {};
      var px = opts.px || 4;
      var sh = opts.shadow ? 1 : 0;
      var l = layout(text);
      var w = l.w + sh;
      var h = 5 + sh;
      return '<svg class="pixel-text ' + (opts.cls || '') + '" viewBox="0 0 ' + w + ' ' + h +
        '" width="' + (w * px) + '" height="' + (h * px) + '" shape-rendering="crispEdges" role="img" aria-label="' + text + '">' +
        (sh ? '<path d="' + l.d + '" transform="translate(1 1)" style="fill:' + opts.shadow + '"/>' : '') +
        '<path d="' + l.d + '" style="fill:' + (opts.color || 'currentColor') + '"/></svg>';
    }
  };
})();
