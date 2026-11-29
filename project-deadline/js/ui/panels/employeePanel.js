/* PROJECT DEADLINE: the employee badge (left column): who you are and how you are holding up.
   While you plan, hatched sections on the energy and stress bars preview what today's schedule will do. */
(function () {
  'use strict';
  var D = Deadline;
  var T = D.Text;

  // A 12 x 14 pixel portrait. Letters map to the palette below.
  var ROWS = [
    '...hhhhhh...', '..hhhhhhhh..', '..hssssssh..', '..ssessess..', '..ssssssss..', '...ssssss...', '....ssss....',
    '.jjjjwwjjjj.', 'jjjjjttjjjjj', 'jjjjjttjjjjj', 'jjjjjttjjjjj', 'jjjjjjjjjjjj', 'jjjjjjjjjjjj', 'jjjjjjjjjjjj'
  ];
  var PALETTE = { h: '#3a2a5e', s: '#f0c8a0', e: '#0d1130', w: '#ebe8fa', j: '#4a2b8f', t: '#ffb45c' };
  var JACKETS = ['#4a2b8f', '#2b5aa8', '#1f7a5c', '#8a2f4f', '#c8962e'];       // the jacket changes with rank
  var avatars = JACKETS.map(function (j) {
    var p = {};
    Object.keys(PALETTE).forEach(function (k) { p[k] = PALETTE[k]; });
    p.j = j;
    return D.PixelArt.svg(ROWS, p, 5, 'emp-avatar-art');
  });

  D.Dashboard.register({
    id: 'employee', slot: 'left', order: 1, size: 'fixed', cls: 'skin-badge', title: 'EMPLOYEE BADGE',
    render: function (body) {
      var S = D.State, cfg = D.Config;
      var i = S.get('player.rankIndex');
      var rank = cfg.ranks[i] || { name: 'Unranked' };
      var f = (S.get('run.phase') === 'planning' && !S.get('run.dayDone')) ? D.Work.forecast() : null;
      var ghost = f && f.scheduled;
      body.innerHTML =
        '<div class="emp-head">' + avatars[Math.min(i, avatars.length - 1)] + '<div>' +
          '<div class="emp-name">' + D.UI.esc(S.get('player.name')) + '</div>' +
          '<div class="emp-rank">' + rank.name + '</div>' +
          '<div class="emp-sub">RANK ' + (i + 1) + ' OF ' + cfg.ranks.length + '</div>' +
        '</div></div>' +
        D.UI.meter('ENERGY', S.get('player.energy'), cfg.player.maxEnergy, 'energy', ghost ? f.energyAfter : null) +
        D.UI.meter('STRESS', S.get('player.stress'), cfg.player.maxStress, 'stress', ghost ? f.stressAfter : null) +
        (ghost ? '<p class="meter-hint">Hatched = what today\u2019s plan will use.</p>' : '') +
        '<dl class="emp-stats"><div><dt>MONEY</dt><dd>' + T.currency + S.get('player.money') + '</dd></div>' +
        '<div><dt>PERFORMANCE</dt><dd>' + S.get('player.performance') + '</dd></div></dl>';
    }
  });
})();
