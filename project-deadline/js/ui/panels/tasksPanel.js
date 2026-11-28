/* PROJECT DEADLINE: the inbox (centre column): the day's assignments as folders.
   Click a folder to read it (details appear in the notepad below). Click its + button to add it to
   your schedule; a scheduled folder shows its position, and clicking again removes it. */
(function () {
  'use strict';
  var D = Deadline;
  var esc = D.UI.esc;

  function pips(n) {
    var html = '';
    for (var i = 1; i <= 3; i++) { html += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; }
    return '<span class="pips" title="Difficulty ' + n + ' of 3">' + html + '</span>';
  }

  // Shared by the folders and the notepad, so both give the same feedback.
  D.TaskUI = {
    toggle: function (uid) {
      var r = D.Tasks.toggle(uid);
      if (!r.ok && r.reason === 'hours') { D.Toast.show('Not enough hours: this needs ' + r.need + 'h and you have ' + r.free + 'h free.'); }
      if (!r.ok && r.reason === 'locked') { D.Toast.show(D.Text.dashboard.locked); }
      return r;
    }
  };

  D.Dashboard.register({
    id: 'tasks', slot: 'center', order: 1, size: 'fill', cls: 'skin-inbox', title: 'INBOX',
    build: function (body) {
      var box = body.parentNode, book = document.createElement('button');     // the workflow book button sits on the inbox
      book.type = 'button'; book.className = 'btn btn-sm book-btn'; book.textContent = 'WORKFLOWS';
      book.addEventListener('click', function () { D.WorkflowBook.show(); });
      box.appendChild(book);
      body.addEventListener('click', function (e) {
        var button = e.target.closest('[data-act]');
        if (!button) { return; }
        var uid = button.getAttribute('data-uid');
        if (button.getAttribute('data-act') === 'inspect') { D.Tasks.inspect(uid); } else { D.TaskUI.toggle(uid); }
      });
    },
    render: function (body) {
      var list = D.Tasks.offered();
      if (!list.length) {
        body.innerHTML = '<div class="empty"><p class="empty-title">The inbox is empty</p>' +
          '<p class="panel-note">Start a new run, or use Reroll tasks in the developer panel.</p></div>';
        return;
      }
      var selected = D.Tasks.selectedUids();
      var inspected = D.Tasks.getInspected();
      var prio = D.State.get('run.priority');
      body.innerHTML = '<div class="task-grid">' + list.map(function (t) {
        var cat = D.Tasks.category(t.category);
        var pos = selected.indexOf(t.uid);
        var fits = pos > -1 || D.Tasks.canAdd(t);
        return '<div class="task-card' + (t.uid === inspected ? ' is-inspected' : '') + (pos > -1 ? ' is-selected' : '') + '" style="--cat:' + cat.colour + '">' +
          '<button type="button" class="task-main" data-act="inspect" data-uid="' + t.uid + '" data-focus="inspect:' + t.uid + '" title="' + esc(t.name) + '"><span class="task-ico">' + D.Icons.task(t.templateId, 3) + '</span><span class="task-txt">' +
            '<span class="task-cat' + (t.category === prio ? ' prio' : '') + '">' + D.Text.categoryShort[t.category] + (t.category === prio ? ' +' + D.Config.scoring.priorityBonus : '') + '</span><span class="task-name">' + esc(t.name) + '</span>' +
            '<span class="task-meta"><span>' + t.hours + 'H</span><span>' + t.score + ' PTS</span>' + pips(t.difficulty) + '</span></span></button>' +
          '<button type="button" class="task-add' + (pos > -1 ? ' on' : '') + (fits ? '' : ' no-fit') + '" data-act="toggle" data-uid="' + t.uid + '" data-focus="toggle:' + t.uid + '" ' +
            'aria-label="' + (pos > -1 ? 'Remove from schedule' : 'Add to schedule') + ': ' + esc(t.name) + '">' + (pos > -1 ? pos + 1 : '+') + '</button></div>';
      }).join('') + '</div>';
    }
  });
})();
