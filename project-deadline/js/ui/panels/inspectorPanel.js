/* PROJECT DEADLINE: the notepad (centre column, under the inbox): details of the selected assignment. */
(function () {
  'use strict';
  var D = Deadline;
  var esc = D.UI.esc;

  D.Dashboard.register({
    id: 'inspector', slot: 'center', order: 2, size: 'fixed', cls: 'skin-memo box-inspector', title: 'NOTEPAD',
    build: function (body) {
      body.addEventListener('click', function (e) {
        var button = e.target.closest('[data-act="toggle"]'), mv = e.target.closest('[data-move]');
        if (button) { D.TaskUI.toggle(button.getAttribute('data-uid')); }
        if (mv) { D.Tasks.move(mv.getAttribute('data-uid'), Number(mv.getAttribute('data-move'))); }
      });
    },
    render: function (body) {
      var t = D.Tasks.byUid(D.Tasks.getInspected());
      if (!t) {
        body.innerHTML = '<p class="panel-note">Click a folder in the inbox to read it here. Press + on a folder to add it to your day, in the order you want to do it.</p>';
        return;
      }
      var cat = D.Tasks.category(t.category);
      var cost = D.Work.cost(t);
      var pos = D.Tasks.selectedUids().indexOf(t.uid);
      var scheduled = pos > -1;
      var fits = scheduled || D.Tasks.canAdd(t);
      var locked = D.State.get('run.dayDone');
      var label = scheduled ? 'Remove' : (locked ? 'Day over' : (fits ? 'Add to day' : 'No room'));
      body.innerHTML =
        '<div class="insp" style="--cat:' + cat.colour + '">' +
          '<div class="insp-ico">' + D.Icons.task(t.templateId, 4) + '</div>' +
          '<div class="insp-text"><span class="task-cat">' + cat.name + '</span><h3>' + esc(t.name) + '</h3><p>' + esc(t.description) + '</p>' +
            '<p class="insp-cost">COSTS -' + cost.energy + ' ENERGY, +' + cost.stress + ' STRESS</p></div>' +
          '<div class="insp-side"><dl class="insp-stats">' +
            '<dt>LEVEL</dt><dd>' + D.Text.difficulty[t.difficulty] + '</dd>' +
            '<dt>TIME</dt><dd>' + t.hours + 'H</dd>' +
            '<dt>SCORE</dt><dd>' + t.score + (t.category === D.State.get('run.priority') ? ' +' + D.Config.scoring.priorityBonus : '') + ' PTS</dd>' +
            '<dt>GAME</dt><dd>' + (D.Minigames.has(t.category) ? D.Minigames.get(t.category).short : 'AUTO') + '</dd></dl>' +
            (scheduled ? '<div class="insp-btns"><button class="btn btn-sm" type="button" data-move="-1" data-uid="' + t.uid + '" title="Do this earlier"' + (pos === 0 ? ' disabled' : '') + '>&lt;</button>' : '') +
            '<button class="btn btn-sm' + (scheduled ? '' : ' btn-primary') + (fits ? '' : ' no-fit') + '" type="button" data-act="toggle" data-uid="' + t.uid + '" data-focus="inspector-toggle">' + label + '</button>' +
            (scheduled ? '<button class="btn btn-sm" type="button" data-move="1" data-uid="' + t.uid + '" title="Do this later"' + (pos === D.Tasks.selectedUids().length - 1 ? ' disabled' : '') + '>&gt;</button></div>' : '') +
          '</div></div>';
    }
  });
})();
