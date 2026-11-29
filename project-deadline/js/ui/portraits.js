/* PROJECT DEADLINE: character portraits. Every face is built from one 14 x 16 pixel template, recoloured per character.
   A character's colours and hair style live in js/data/story.js ("look"), so adding a person never needs new drawing code.
     Deadline.Portraits.html('richard', 6)    returns the portrait as an SVG string, 6 screen pixels per art pixel */
(function () {
  'use strict';
  var D = Deadline;

  // H hair, S skin, n nose shade, E eyes, G glasses, m mouth, C jacket, W collar, T tie
  var FACE = [
    '....HHHHHH....',
    '...HHHHHHHH...',
    '..HHHHHHHHHH..',
    '..HHSSSSSSHH..',
    '..HSSSSSSSSH..',
    '..SEESSSSEES..',
    '..SSSSSSSSSS..',
    '..SSSSnnSSSS..',
    '...SSSSSSSS...',
    '...SSmmmmSS...',
    '....SSSSSS....',
    '..CCWWTTWWCC..',
    '.CCCCWTTWCCCC.',
    'CCCCCCTTCCCCCC',
    'CCCCCCTTCCCCCC',
    'CCCCCCCCCCCCCC'
  ];
  var GLASSES_ROW = '..GEEGSSGEEG..';
  var STYLES = {
    short: {},
    long: { 3: '.HHHSSSSSSHHH.', 4: '.HHSSSSSSSSHH.', 5: '.HSEESSSSEESH.', 6: '.HSSSSSSSSSSH.', 7: '.HSSSSnnSSSSH.' },
    messy: { 0: '...H.HH.HH....', 1: '..HHHHHHHHHH..' }
  };
  STYLES.long[8] = '.HHSSSSSSSSHH.';

  function rows(look) {
    var out = FACE.slice();
    var style = STYLES[look.hairStyle || 'short'] || {};
    Object.keys(style).forEach(function (k) { out[k] = style[k]; });
    if (look.glasses) { out[5] = GLASSES_ROW; }
    return out;
  }

  function palette(look) {
    var skin = look.skin;
    return { H: look.hair, S: skin, n: shade(skin), E: '#1b1430', G: '#8e97ad', m: '#7a3b2e', C: look.suit, W: look.collar, T: look.tie };
  }

  // A slightly darker copy of a colour (for the nose).
  function shade(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function d(v) { return Math.max(0, Math.round(v * 0.82)); }
    return '#' + [d(r), d(g), d(b)].map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }

  var SILHOUETTE = [
    '....GGGGGG....', '...GGGGGGGG...', '..GGGGGGGGGG..', '..GGGGGGGGGG..', '..GGGGGGGGGG..', '..GGGGGGGGGG..', '..GGGGGGGGGG..', '...GGGGGGGG...',
    '....GGGGGG....', '.....GGGG.....', '..GGGGGGGGGG..', '.GGGGGGGGGGGG.', 'GGGGGGGGGGGGGG', 'GGGGGGGGGGGGGG', 'GGGGGGGGGGGGGG', 'GGGGGGGGGGGGGG'
  ];
  // The company mark: a purple tile with a white N, for announcements.
  var EMBLEM = [
    '..PPPPPPPPPP..', '.PPPPPPPPPPPP.', 'PPWWPPPPPWWPPP', 'PPWWWPPPPWWPPP', 'PPWWWWPPPWWPPP', 'PPWWPWWPPWWPPP', 'PPWWPPWWPWWPPP', 'PPWWPPPWWWWPPP',
    'PPWWPPPPWWWPPP', 'PPWWPPPPPWWPPP', '.PPPPPPPPPPPP.', '..PPPPPPPPPP..', '..............', '..............', '..............', '..............'
  ];

  D.Portraits = {
    // The pixel rows and palette, exposed so they can be tested.
    rows: function (id) {
      var c = D.StoryData.characters[id];
      if (!c) { return null; }
      if (c.silhouette) { return { rows: SILHOUETTE, palette: { G: '#5a4d7a' } }; }
      if (c.emblem) { return { rows: EMBLEM, palette: { P: '#7b4fd6', W: '#fff1d6' } }; }
      if (!c.look) { return null; }
      return { rows: rows(c.look), palette: palette(c.look) };
    },
    html: function (id, px, cls) {
      var art = D.Portraits.rows(id);
      if (!art) { return ''; }
      return D.PixelArt.svg(art.rows, art.palette, px || 6, cls || 'portrait-art');
    }
  };
})();
