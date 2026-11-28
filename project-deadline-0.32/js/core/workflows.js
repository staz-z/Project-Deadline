/* PROJECT DEADLINE: workflow detection (the rules for each kind are here; the workflows themselves are in js/data/workflows.js).
   Hidden workflows you trigger are remembered across runs (saved in the browser, like settings). */
(function () {
  'use strict';
  var D = Deadline;
  var KEY = D.Config.storage.codexKey;
  var found = D.Storage.loadJSON(KEY) || [];

  function get(id) { return D.WorkflowData.filter(function (w) { return w.id === id; })[0]; }

  // Does this workflow complete on the LAST task of the history? Each entry has { category, difficulty }.
  function completes(wf, h) {
    var n = h.length, last, i;
    switch (wf.kind) {
      case 'steps':
        if (n < wf.steps.length) { return false; }
        return wf.steps.every(function (c, k) { return h[n - wf.steps.length + k].category === c; });
      case 'run':
        return n >= wf.count && h.slice(n - wf.count).every(function (t) { return t.difficulty >= wf.minDifficulty; });
      case 'same':
        last = h[n - 1].category;
        return n >= wf.count && h.slice(n - wf.count).every(function (t) { return t.category === last; });
      case 'diffs':
        return n >= wf.diffs.length && wf.diffs.every(function (d, k) { return h[n - wf.diffs.length + k].difficulty === d; });
      case 'all':
        var all = {}, before = {};
        for (i = 0; i < n; i++) { all[h[i].category] = 1; if (i < n - 1) { before[h[i].category] = 1; } }
        return Object.keys(all).length === D.Config.categories.length && Object.keys(before).length < D.Config.categories.length;
    }
    return false;
  }

  D.Workflows = {
    list: function () { return D.WorkflowData; },
    get: get,
    known: function (wf) { return !wf.hidden || found.indexOf(wf.id) !== -1; },
    discover: function (id) {
      if (found.indexOf(id) === -1) { found.push(id); D.Storage.saveJSON(KEY, found); D.Events.emit('workflow:discovered', { id: id }); }
    },
    // Workflows completed by the last entry of the history.
    match: function (history) { return D.WorkflowData.filter(function (wf) { return completes(wf, history); }); },
    // Which known workflows a planned list of tasks would trigger, and on which task: [{ wf, index }]
    preview: function (tasks) {
      var out = [];
      tasks.forEach(function (t, i) {
        D.Workflows.match(tasks.slice(0, i + 1)).forEach(function (wf) { if (D.Workflows.known(wf)) { out.push({ wf: wf, index: i }); } });
      });
      return out;
    },
    progress: function () {
      var hidden = D.WorkflowData.filter(function (w) { return w.hidden; });
      return { known: D.WorkflowData.filter(D.Workflows.known).length, total: D.WorkflowData.length, hiddenFound: found.length, hiddenTotal: hidden.length };
    }
  };
})();
