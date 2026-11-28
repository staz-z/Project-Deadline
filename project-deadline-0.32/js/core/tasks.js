/* PROJECT DEADLINE: the task system. It deals out each day's assignments and keeps the player's schedule.
   Assignments live in the game state, so they are saved and restored with everything else:
     tasks.offered   the day's assignments (full copies, so changing the library never breaks a save)
     tasks.selected  ids of the scheduled assignments, in the order they were added (order matters in Chapter 7)
   Announces 'tasks:changed' whenever anything here changes. */
(function () {
  'use strict';
  var D = Deadline;
  var cfg = D.Config;
  var reroll = 0;           // how many times today's list has been re-rolled (developer panel)
  var inspectedUid = null;  // the assignment being inspected (screen-only, not saved)

  function offered() { return D.State.get('tasks.offered'); }
  function selectedUids() { return D.State.get('tasks.selected'); }
  function byUid(uid) {
    var list = offered();
    for (var i = 0; i < list.length; i++) { if (list[i].uid === uid) { return list[i]; } }
    return null;
  }
  function selectedTasks() { return selectedUids().map(byUid).filter(Boolean); }
  function hoursUsed() { return selectedTasks().reduce(function (n, t) { return n + t.hours; }, 0); }
  function hoursFree() { return cfg.run.hoursPerDay - hoursUsed(); }
  function isSelected(uid) { return selectedUids().indexOf(uid) !== -1; }
  // The schedule is frozen while working and after the day's work is done.
  function locked() { return D.State.get('run.phase') === 'working' || D.State.get('run.dayDone') === true || !!D.State.get('run.ended'); }
  function canAdd(task) { return !locked() && !isSelected(task.uid) && task.hours <= hoursFree(); }

  function commit(uids) {
    D.State.set('tasks.selected', uids);
    D.State.set('run.hoursUsed', hoursUsed());
    D.Events.emit('tasks:changed');
  }

  function add(uid) {
    if (locked()) { return { ok: false, reason: 'locked' }; }
    var t = byUid(uid);
    if (!t) { return { ok: false, reason: 'missing' }; }
    if (isSelected(uid)) { return { ok: false, reason: 'already' }; }
    if (!canAdd(t)) { return { ok: false, reason: 'hours', need: t.hours, free: hoursFree() }; }
    commit(selectedUids().concat([uid]));
    return { ok: true };
  }

  function remove(uid) {
    if (locked()) { return { ok: false, reason: 'locked' }; }
    commit(selectedUids().filter(function (id) { return id !== uid; }));
    return { ok: true };
  }

  // Picks the day's assignments: one from every category first, then random extras. The same run seed and day always give the same list.
  function generate(forceNew) {
    var S = D.State;
    if (forceNew && locked()) { return; }
    if (forceNew) { reroll++; }
    var week = S.get('run.week'), day = S.get('run.day');
    var rnd = D.Random.make((S.get('meta.runSeed') + week * 1000 + day * 10 + reroll) >>> 0);
    var picked = [], rest = [];
    cfg.categories.forEach(function (c) {
      var pool = D.Random.shuffle(D.TaskData.filter(function (t) { return t.category === c.id; }), rnd);
      if (pool.length) { picked.push(pool[0]); rest = rest.concat(pool.slice(1)); }
    });
    picked = picked.concat(D.Random.shuffle(rest, rnd).slice(0, Math.max(0, cfg.tasks.offeredPerDay - picked.length)));
    var list = D.Random.shuffle(picked, rnd).map(function (t, i) {
      return { uid: week + '-' + day + '-' + i, templateId: t.id, name: t.name, description: t.description,
               category: t.category, difficulty: t.difficulty, hours: t.hours, score: t.score };
    });
    S.set('run.priority', cfg.categories[Math.floor(rnd() * cfg.categories.length)].id);   // management's favourite category today
    S.set('tasks.offered', list);
    inspectedUid = null;
    commit([]);
  }

  D.Tasks = {
    offered: offered, selectedUids: selectedUids, selectedTasks: selectedTasks, byUid: byUid,
    hoursUsed: hoursUsed, hoursFree: hoursFree, isSelected: isSelected, canAdd: canAdd,
    add: add, remove: remove, generate: generate,
    toggle: function (uid) { return isSelected(uid) ? remove(uid) : add(uid); },
    // Moves a scheduled task earlier (delta -1) or later (+1). Order matters for workflows.
    move: function (uid, delta) {
      if (locked()) { return { ok: false }; }
      var list = selectedUids().slice(), i = list.indexOf(uid), j = i + delta;
      if (i < 0 || j < 0 || j >= list.length) { return { ok: false }; }
      list.splice(i, 1); list.splice(j, 0, uid);
      commit(list);
      return { ok: true };
    },
    clear: function () { if (!locked()) { commit([]); } },
    inspect: function (uid) { inspectedUid = uid; D.Events.emit('tasks:changed'); },
    getInspected: function () { return inspectedUid; },
    category: function (id) {
      for (var i = 0; i < cfg.categories.length; i++) { if (cfg.categories[i].id === id) { return cfg.categories[i]; } }
      return { id: id, name: id, colour: '#8d8bad' };
    }
  };

  D.Events.on('day:started', function () { reroll = 0; generate(false); });
  D.Events.on('state:reset', function () { reroll = 0; inspectedUid = null; });
  D.Events.on('state:loaded', function () {
    inspectedUid = null;
    if (D.State.get('run.active') && !offered().length) { generate(false); }   // saves from before Chapter 4 have no assignments
  });
})();
