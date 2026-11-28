/* ============================================================
   PROJECT DEADLINE: UPGRADES (desk items you can buy)
   rarity : common, uncommon, rare, epic or legendary (prices and shop odds are in config.js under "shop" and "rarities")
   text   : short effect text shown in the shop (keep it under about 34 letters)
   fx     : what it does. Types and how the game uses them:
     catAdd {category, amount}  flat points for tasks of that category
     energyCut {amount}         tasks cost that share less energy (0.1 = 10%)
     stressCut {amount}         each task adds that much less stress
     morning {amount}           extra energy every morning
     flowBoost {amount}         added to every workflow multiplier
     breakBoost                 unscheduled hours restore double
     duck                       a POOR mini-game result counts as GOOD
     priorityMult {amount}      multiplier for the boss's priority category
     sleepFix                   sleep is never poor, however stressed you are
     freshCalm {amount}         FRESH and CALM multipliers become this
     trophy {amount}            added to every multiplier that is above 1
   ============================================================ */
Deadline.UpgradeData = [
  { id: 'stapler',    name: 'Industrial Stapler',    label: 'STAPLER',    rarity: 'common',    text: 'ADMIN TASKS +3 PTS',     fx: { type: 'catAdd', category: 'administration', amount: 3 } },
  { id: 'keyboard',   name: 'Mechanical Keyboard',   label: 'KEYBOARD',   rarity: 'common',    text: 'TECHNICAL TASKS +3 PTS', fx: { type: 'catAdd', category: 'technical', amount: 3 } },
  { id: 'sketchpad',  name: 'Sketchpad',             label: 'SKETCHPAD',  rarity: 'common',    text: 'CREATIVE TASKS +3 PTS',  fx: { type: 'catAdd', category: 'creative', amount: 3 } },
  { id: 'headset',    name: 'Headset',               label: 'HEADSET',    rarity: 'common',    text: 'COMMS TASKS +3 PTS',     fx: { type: 'catAdd', category: 'communication', amount: 3 } },
  { id: 'labelmaker', name: 'Label Maker',           label: 'LABELS',     rarity: 'common',    text: 'OPERATIONS TASKS +3 PTS', fx: { type: 'catAdd', category: 'operations', amount: 3 } },
  { id: 'chair',      name: 'Ergonomic Chair',       label: 'CHAIR',      rarity: 'uncommon',  text: 'ENERGY COSTS -10%',      fx: { type: 'energyCut', amount: 0.1 } },
  { id: 'stressball', name: 'Stress Ball',           label: 'STRESS BALL', rarity: 'uncommon', text: '-2 STRESS PER TASK',     fx: { type: 'stressCut', amount: 2 } },
  { id: 'espresso',   name: 'Espresso Machine',      label: 'ESPRESSO',   rarity: 'uncommon',  text: '+10 ENERGY EVERY MORNING', fx: { type: 'morning', amount: 10 } },
  { id: 'flowchart',  name: 'Flowchart Poster',      label: 'FLOWCHART',  rarity: 'rare',      text: 'WORKFLOWS +0.2 MULTIPLIER', fx: { type: 'flowBoost', amount: 0.2 } },
  { id: 'course',     name: 'Time Management Course', label: 'COURSE',    rarity: 'rare',      text: 'BREAKS RESTORE DOUBLE',  fx: { type: 'breakBoost' } },
  { id: 'duck',       name: 'Rubber Duck',           label: 'DUCK',       rarity: 'rare',      text: 'POOR RESULTS COUNT AS GOOD', fx: { type: 'duck' } },
  { id: 'execset',    name: 'Executive Desk Set',    label: 'EXEC SET',   rarity: 'epic',      text: 'PRIORITY TASKS x1.25',   fx: { type: 'priorityMult', amount: 1.25 } },
  { id: 'minifridge', name: 'Mini Fridge',           label: 'FRIDGE',     rarity: 'epic',      text: 'YOU ALWAYS SLEEP WELL',  fx: { type: 'sleepFix' } },
  { id: 'cornerkey',  name: 'Corner Office Key',     label: 'CORNER OFFICE', rarity: 'legendary', text: 'FRESH AND CALM BECOME x1.25', fx: { type: 'freshCalm', amount: 1.25 } },
  { id: 'trophy',     name: 'Employee of the Century', label: 'TROPHY',   rarity: 'legendary', text: 'ALL BOOSTS GET +0.1 MULTIPLIER', fx: { type: 'trophy', amount: 0.1 } }
];
