/* ============================================================
   PROJECT DEADLINE: WORKFLOWS (task-order combinations)
   A workflow fires on the task that completes its pattern, and adds a stacking multiplier to that task's score.
   kind  'steps'  : the last tasks worked match these categories, in order
         'run'    : the last `count` tasks all have difficulty of at least `minDifficulty`
         'same'   : the last `count` tasks share one category
         'diffs'  : the last tasks match these difficulty levels, in order
         'all'    : a task from every category has been worked today (fires once, on the task that completes the set)
   hidden: true workflows are secret until you trigger them once; then they are saved in the book for good.
   To add a workflow, copy a line, give it a new unique id and edit it. (A new `kind` also needs a rule in js/core/workflows.js.)
   ============================================================ */
Deadline.WorkflowData = [
  { id: 'paper-trail', name: 'The Paper Trail', short: 'PAPER TRAIL', mult: 1.4, kind: 'steps', steps: ['administration', 'communication', 'operations'],
    text: 'Paperwork has to be filed, sent and actioned. In that order.' },
  { id: 'dev-pipeline', name: 'The Development Pipeline', short: 'PIPELINE', mult: 1.5, kind: 'steps', steps: ['creative', 'technical', 'operations'],
    text: 'Design it, build it, ship it.' },
  { id: 'client-relations', name: 'Client Relations', short: 'CLIENTS', mult: 1.4, kind: 'steps', steps: ['communication', 'creative', 'communication'],
    text: 'Listen, pitch, follow up.' },
  { id: 'crunch', name: 'The Crunch', short: 'CRUNCH', mult: 1.3, kind: 'run', count: 3, minDifficulty: 2, hint: 'THREE DEMANDING TASKS IN A ROW',
    text: 'Three demanding tasks back to back. Mind your stress.' },
  { id: 'perfect-day', name: 'The Perfect Day', short: 'PERFECT DAY', mult: 2, kind: 'all', hint: 'ONE TASK FROM EVERY CATEGORY IN A DAY',
    text: 'Work a task from every category in a single day.' },
  { id: 'specialist', name: 'The Specialist', short: 'SPECIALIST', mult: 1.25, kind: 'same', count: 3, hidden: true, hint: 'THREE FROM ONE CATEGORY IN A ROW',
    text: 'Three tasks from the same category in a row.' },
  { id: 'cool-down', name: 'The Cool Down', short: 'COOL DOWN', mult: 1.2, kind: 'diffs', diffs: [3, 1, 1], hidden: true, hint: 'GRUELLING, THEN TWO ROUTINE',
    text: 'After a gruelling task, ease off with two routine ones.' }
];
