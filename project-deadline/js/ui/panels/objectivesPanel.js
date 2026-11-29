/* PROJECT DEADLINE: today's objectives, as a sticky note (left column).
   Targets come from js/data/config.js (run.dailyScoreTarget and run.dailyTaskTarget). */
(function () {
  'use strict';
  var D = Deadline;

  function item(label, value, target, cap) {
    var done = value >= target;
    var pct = Math.min(100, target ? value / target * 100 : 0);
    return '<li' + (done ? ' class="done"' : '') + '><div class="obj-line"><span>' + label + '</span><b>' + (done ? 'DONE' : value + '/' + target) + '</b></div>' +
      '<div class="meter perf"><i class="fill" style="width:' + pct + '%"></i></div></li>';
  }

  D.Dashboard.register({
    id: 'objectives', slot: 'left', order: 2, size: 'fill', cls: 'skin-sticky', title: 'QUOTA AND REVIEW',
    render: function (body) {
      var S = D.State, c = D.Config.campaign;
      var quota = D.Campaign.quota(), pressure = D.Campaign.pressure();
      var extra = Math.round((pressure - 1) * 100);
      body.innerHTML = '<ul class="obj-list">' +
        item('Quota: ' + quota + ' points', S.get('run.dayScore'), quota) +
        item('Review: quota days', S.get('run.daysMet'), c.passDays) +
        '</ul><p class="obj-press">PRESSURE x' + pressure + '</p>' +
        '<p class="panel-note obj-note">' + (extra ? 'Tasks cost ' + extra + '% more. ' : 'A calm start. ') + '<b class="' + (S.get('run.warnings') ? 'warn' : '') + '">WARNINGS ' + S.get('run.warnings') + '/' + c.maxWarnings + '</b></p>';
    }
  });
})();
