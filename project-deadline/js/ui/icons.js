/* PROJECT DEADLINE: pixel-art icons for every assignment and every upgrade, drawn from text (one letter = one pixel).
   Colours: k dark outline, w paper, g grey, l light grey, r red, o orange, y yellow, n green, b blue, c cyan, p purple,
            m pink, t brown, d dark plum.
   To change an icon, edit its rows below. To add one, add a line with the same id as the task or upgrade. */
(function () {
  'use strict';
  var D = Deadline;
  var PAL = { k: '#1a1030', w: '#f2e8cc', g: '#8d8aa8', l: '#d9d3ee', r: '#e0607e', o: '#ff9f43', y: '#ffc247', n: '#6ee79a',
              b: '#4a7dff', c: '#4fe0c0', p: '#a58bff', m: '#ff7ac6', t: '#9b6a3c', d: '#3d2844' };

  var FOLDER = ['.kkk....', 'kyyykkkk', 'kyyyyyyk', 'kyyyyyyk', 'kyyyyyyk', 'kkkkkkkk'];

  var TASKS = {
    'admin-expenses': ['kkkkkkkk', 'kcccccck', 'kkkkkkkk', 'kwkwkwok', 'kkkkkkkk', 'kwkwkwok', 'kkkkkkkk'],                    // calculator
    'admin-form': ['.kkkkkk.', 'kwwwwwwk', 'kwkkkkwk', 'kwwwwwwk', 'kwkkkkwk', 'kwwwwrrk', 'kwwwwrrk', '.kkkkkk.'],                         // form with a stamp
    'admin-cupboard': ['kkkkkkkk', 'kllllllk', 'kllkkllk', 'kkkkkkkk', 'kllllllk', 'kllkkllk', 'kkkkkkkk'],                     // cupboard
    'admin-report': ['.kkkkkk.', '.kwwwwk.', '.kwwwnk.', '.kwnwnk.', '.kwnnnk.', '.knnnnk.', '.kkkkkk.'],                       // report with a chart
    'tech-server': ['kkkkkkkk', 'kggnggrk', 'kkkkkkkk', 'kggnggrk', 'kkkkkkkk', 'kggnggrk', 'kkkkkkkk'],                        // server rack
    'tech-badge': ['..kkkk..', '.kwwwwk.', 'kkbbbbkk', 'kbwkkwbk', 'kbbkkbbk', 'kbbbbbbk', 'kkkkkkkk'],                         // staff badge
    'tech-invoice': ['.k....k.', '..k..k..', '..rrrr..', 'krrkkrrk', '.rrrrrr.', 'krrkkrrk', '..rrrr..', '.k....k.'],          // bug
    'tech-database': ['.kkkkkk.', 'kbbbbbbk', '.kkkkkk.', 'kbbbbbbk', '.kkkkkk.', 'kbbbbbbk', '.kkkkkk.'],                       // database
    'crea-name': ['..kkkk..', '.kyyyyk.', 'kyyyyyyk', 'kyyyyyyk', '.kyyyyk.', '..kllk..', '..kkkk..', '...kk...'],              // light bulb
    'crea-poster': ['kkkkkkkk', 'kmmmmmmk', 'kmwwwwmk', 'kmwkkwmk', 'kmwwwwmk', 'kmmmmmmk', 'kkkkkkkk'],                         // framed poster
    'crea-deck': ['kkkkkkkk', 'kwwwwwwk', 'kwbbbwwk', 'kwwwwwwk', 'kwnnnnwk', 'kkkkkkkk', '...kk...', '..kkkk..'],               // presentation screen
    'crea-breakroom': ['..kkkkk.', '.kttttk.', 'kttmtyk.', 'kttttnk.', 'kttbtkk.', '.kttttk.', '..kkkk..'],                      // paint palette
    'comm-client': ['kkkkkkkk', 'kwkwwkwk', 'kwwkkwwk', 'kwwwwwwk', 'kwwwwwwk', 'kkkkkkkk'],                                    // email
    'comm-standup': ['.kkkkkk.', 'kwwwwwwk', 'kwkwkwwk', 'kwwwwwwk', '.kkkkwk.', '...kkk..'],                                   // speech bubble
    'comm-apology': ['kkkkkkkk', 'kwkwwkwk', 'kwwkkwwk', 'kwwrrwwk', 'kwrrrrwk', 'kkkkkkkk'],                                   // letter with a heart
    'comm-thermostat': ['..kkkk..', '.kwwwwk.', 'kwwwrwwk', 'kwwwrrwk', 'kwwwwwwk', '.kwwwwk.', '..kkkk..'],                      // dial
    'ops-room': ['kkkkkkkk', 'krrrrrrk', 'kwwwwwwk', 'kwkwkwwk', 'kwwwwwwk', 'kwkwkwwk', 'kkkkkkkk'],                           // calendar
    'ops-chairs': ['.kkkk...', '.kbbk...', '.kbbk...', '.kbbkkkk', '.kbbbbbk', '.kkkkkkk', '..k..k..', '.kk..kk.'],             // chair
    'ops-filing': FOLDER,                                                                                                       // folder
    'ops-move': ['kkkkkkkk', 'kttkkttk', 'kttkkttk', 'kttttttk', 'kttttttk', 'kkkkkkkk']                                        // moving box
  };

  var UPGRADES = {
    stapler: ['..kkkkkkk.', '.kggggggk.', 'kgggggggk.', 'kkkkkkkkk.', 'krrrrrrrk.', 'kkkkkkkkk.'],
    keyboard: ['kkkkkkkkkk', 'kwgwgwgwgk', 'kgwgwgwgwk', 'kwgwgwgwgk', 'kgwwwwwwgk', 'kkkkkkkkkk'],
    sketchpad: ['.g.g.g.g..', 'kkkkkkkkk.', 'kwwwwwwwk.', 'kwwmwwwwk.', 'kwmmmwwwk.', 'kwwmwwwwk.', 'kwwwwwwwk.', 'kkkkkkkkk.'],
    headset: ['..kkkkkk..', '.kggggggk.', 'kg......gk', 'kg......gk', 'kbk....kbk', 'kbk....kbk', 'kbk....kbk', '.kk....kk.'],
    labelmaker: ['kkkkkkkkkk', 'kppppppppk', 'kpddddddpk', 'kppppppppk', 'kkkkkkkkkk', '.kwwwwwwk.', '.kwkwkwwk.', '.kwwwwwwk.', '..kkkkkk..'],
    chair: ['..kkkkk...', '..kbbbbk..', '..kbbbbk..', '..kbbbbk..', '.kkkkkkkk.', '.kbbbbbbk.', '.kkkkkkkk.', '....kg....', '....kg....', '.kkkkkkkk.'],
    stressball: ['...kkkk...', '..krrrrk..', '.krmmrrrk.', 'krmrrrrrrk', 'krrrrrrrrk', 'krrrrrrrrk', '.krrrrrrk.', '..krrrrk..', '...kkkk...'],
    espresso: ['..g..g....', 'kkkkkkkkkk', 'kddddddrdk', 'kddddddddk', 'kkkkkkkkkk', '.kwwwwk...', '.kwwwwkk..', '..kkkk....', 'kkkkkkkkkk'],
    flowchart: ['kkkkkkkkkk', 'kwbbbwwwwk', 'kwbbbwwwwk', 'kwwbwwwwwk', 'kwbbbwbbbk', 'kwbbbwbbbk', 'kwwwwwwwwk', 'kkkkkkkkkk'],
    course: ['.kkkkkkkk.', 'kbbbbbbbbk', 'kbwwwwwwbk', 'kbwwkwwwbk', 'kbwwkkwwbk', 'kbwwwwwwbk', 'kbbbbbbbbk', '.kkkkkkkk.'],
    duck: ['...kkkk...', '..kyyyyk..', '..kykyyk..', '..kyyyoook', '..kyyyyk..', 'kyyyyyyyyk', 'kyyyyyyyyk', '.kyyyyyyk.', '..kkkkkk..'],
    execset: ['....y.....', '...kyk.r..', '...kyk.kr.', '.kkkkkkkk.', '.kddddddk.', '.kdyyyydk.', '.kddddddk.', '.kkkkkkkk.'],
    minifridge: ['.kkkkkkkk.', '.kwwwwwwk.', '.kwwwwwgk.', '.kkkkkkkk.', '.kwwwwwwk.', '.kwwwwwgk.', '.kwwwwwgk.', '.kwwwwwwk.', '.kkkkkkkk.', '.k......k.'],
    cornerkey: ['..kkkk....', '.kyyyyk...', '.ky..yk...', '.kyyyyk...', '..kyyk....', '..kyyk....', '..kyyyk...', '..kyyk....', '..kyyyk...', '...kkk....'],
    trophy: ['.kkkkkkkk.', 'kkyyyyyykk', 'k.kyyyyk.k', 'k.kyyyyk.k', '.kkyyyykk.', '...kyyk...', '...kyyk...', '..kkkkkk..', '..koooook.', '..kkkkkk..']
  };

  var STAR = ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'];

  function svg(rows, px, cls) { return D.PixelArt.svg(rows, PAL, px, cls); }

  D.Icons = {
    task: function (templateId, px) { return svg(TASKS[templateId] || FOLDER, px || 4, 'ico'); },
    upgrade: function (id, px) { return svg(UPGRADES[id] || FOLDER, px || 4, 'ico'); },
    star: function (filled) { return D.PixelArt.svg(STAR, { y: filled ? '#ffc247' : '#8d8aa8' }, 4, 'star'); }
  };
})();
