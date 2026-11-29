/* ============================================================
   PROJECT DEADLINE: TUTORIAL STEPS (Chapter 12)
   Richard talks you through your first day, one highlighted piece of the desk at a time. Edit the words freely.
   Each step has:
     id        a short name
     kind      'info'   shows a note and a Next button
               'action' waits until you do the thing (hint says what)
               'event'  stays out of the way until something happens in the game (event), then shows a note
               'end'    the last step
     target    which part of the desk to highlight (a CSS selector; several can be joined with a comma)
     text      what Richard says (keep it short)
     done      for 'action' steps: 'click:.task-main' (you click that), 'hours' (you schedule a task) or 'event:work:started'
     await     'day2' means: wait until the next morning, after your first report
     pos       'left' puts the note in the left column (for steps that must not cover the mini-game)
     replay    'skip' leaves the step out of a replay; replayTarget is where an event step points during a replay
   ============================================================ */
Deadline.TutorialData = {
  steps: [
    { id: 'wall', kind: 'info', target: '.wall',
      text: "The wall. WEEK and DAY show how far through the campaign you are. The clock shows the hour. PRIORITY is today's favoured category: those tasks earn extra points. Save, Menu and Help live up here too." },

    { id: 'badge', kind: 'info', target: '[data-panel="employee"]',
      text: "Your badge, which is you in numbers. ENERGY is spent on every task. STRESS climbs as you work. MONEY buys upgrades. PERFORMANCE is your lifetime points, and RANK is where you stand on the ladder." },

    { id: 'quota', kind: 'info', target: '[data-panel="objectives"]',
      text: "Your sticky note. The QUOTA is the points you need today. Meet it on enough days and you pass Friday's review. PRESSURE makes tasks costlier as the weeks pass." },

    { id: 'inbox', kind: 'info', target: '[data-panel="tasks"]',
      text: "The inbox: today's assignments. The coloured tag is the category. The pips show difficulty: more pips, more points and more effort. Each folder also shows the hours it takes and the points it is worth." },

    { id: 'folder', kind: 'action', target: '[data-panel="tasks"]', done: 'click:.task-main', hint: 'Click a folder to read it.',
      text: "Click any folder to read it. Do not agonise. Agonising is not a measurable output." },

    { id: 'notepad', kind: 'info', target: '[data-panel="inspector"]',
      text: "The notepad shows the full details of the folder you picked. When you want it in your day, press the + button on the folder. The number that appears is the order you will work in." },

    { id: 'add', kind: 'action', target: '[data-panel="tasks"],[data-panel="inspector"]', done: 'hours', hint: 'Press + to add a task.',
      text: "Add an assignment to your day with the + button. Pick whatever suits you. I will not judge. Aloud." },

    { id: 'hours', kind: 'info', target: '.timesheet',
      text: "The timesheet is your eight-hour day. Each coloured block is an hour of a task. Hours you leave empty count as breaks: they restore energy and ease stress. You do not have to fill the day." },

    { id: 'forecast', kind: 'info', target: '.forecast',
      text: "A forecast of your plan: the points you can earn, the energy it costs and the stress it adds. If your energy would run out, you are warned here. Order matters too: some sequences trigger workflows with bonus multipliers." },

    { id: 'go', kind: 'action', target: '.deskbar', done: 'event:work:started', hint: 'Press Start work.', replay: 'skip',
      text: "Happy with the plan? Press Start work. It does not have to be perfect. It has to be finished." },

    { id: 'mg', kind: 'event', event: 'work:minigame-start', pos: 'left', replayTarget: '.deskbar',
      text: "Every task is a short mini-game. Read the instructions, then press START. Play well for PERFECT or GOOD; play badly for POOR. Auto-work skips the game for fewer points." },

    { id: 'score', kind: 'event', event: 'work:task-done', pos: 'left', replayTarget: '.deskbar',
      text: "The score card. BASE points first, then bonuses, then multipliers that stack on top: your result, your condition, any workflow. Points are also paid out as money." },

    { id: 'results', kind: 'event', event: 'work:finished', pos: 'left', replayTarget: '.deskbar',
      text: "The day ends with a faxed report: every task with its calculation, whether you met the quota, and what sleep will restore. Read it, then press Next day." },

    { id: 'shop', kind: 'info', await: 'day2', target: '[data-panel="shop"]',
      text: "Money. The catalogue offers a few upgrades each morning. Check the price and rarity before you spend. If nothing suits, you can pay to restock the shelf." },

    { id: 'drawer', kind: 'info', target: '[data-panel="inventory"]',
      text: "Upgrades live in the drawer, and the drawer is small. Click one to read it, or sell it for part of what you paid if you need the room." },

    { id: 'ranks', kind: 'info', target: '[data-panel="objectives"]',
      text: "Pass each Friday review and you rise: Trainee Associate, Associate, Senior Associate, Team Lead, Director. Pass the week 5 review to complete the campaign. Collect too many warnings and you are let go." },

    { id: 'end', kind: 'end', replay: 'skip' }
  ]
};
