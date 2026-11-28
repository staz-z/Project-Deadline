/* PROJECT DEADLINE: the workflow book (opened from the WORKFLOWS button on the inbox): every workflow you know,
   and silhouettes of the hidden ones you have not found yet. */
(function () {
  'use strict';
  var D = Deadline;
  var esc = D.UI.esc;

  function pattern(wf) {
    if (wf.kind === 'steps') {
      return wf.steps.map(function (c) { var cat = D.Tasks.category(c); return '<span class="bk-tag" style="--cat:' + cat.colour + '">' + cat.name + '</span>'; }).join('<span class="bk-arrow">&gt;</span>');
    }
    return '<span class="bk-hint">' + wf.hint + '</span>';
  }

  D.WorkflowBook = {
    show: function () {
      var p = D.Workflows.progress();
      var rows = D.WorkflowData.map(function (wf) {
        if (!D.Workflows.known(wf)) { return '<div class="bk-row hidden"><b>??? HIDDEN WORKFLOW</b><span>Keep experimenting with the order of your tasks.</span></div>'; }
        return '<div class="bk-row"><div class="bk-top"><b>' + esc(wf.name) + '</b><i>x' + wf.mult + '</i></div><div class="bk-pat">' + pattern(wf) + '</div><span>' + esc(wf.text) + '</span></div>';
      }).join('');
      D.Modal.show({
        title: 'WORKFLOW BOOK', wide: true, cls: 'book',
        html: '<p class="bk-intro">A workflow fires on the task that completes its pattern, and multiplies that task\u2019s score. Order matters: use the &lt; and &gt; buttons on the notepad to rearrange your day.</p>' +
          '<div class="bk-list">' + rows + '</div><p class="bk-intro">KNOWN: ' + p.known + ' OF ' + p.total + '</p>',
        buttons: [{ label: 'Close', primary: true }]
      });
    }
  };
})();
