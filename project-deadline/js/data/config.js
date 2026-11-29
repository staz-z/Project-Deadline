/* ============================================================
   PROJECT DEADLINE: GAME SETTINGS
   This is the one file for tuning numbers. Safe to edit:
   change a number, save, refresh the browser.
   Values marked "later" are first-pass proposals that future
   chapters will start using; nothing reads them yet.
   ============================================================ */
Deadline.Config = {

  /* --- Technical (used now) --- */
  stage:   { width: 1280, height: 720 },              // base resolution; scales to fit the window
  storage: { saveKey: 'projectDeadline.save', settingsKey: 'projectDeadline.settings', codexKey: 'projectDeadline.codex', schemaVersion: 1 },
  ui:      { messageIntervalMs: 7000 },               // title screen memo rotation
  settings: { musicVolume: 0.7, sfxVolume: 0.8 },     // starting volumes (0 to 1) on the Settings screen
  effects: { motes: 45 },                              // drifting dust in the office light

  /* --- Campaign shape (later: chapters 5 and 9) --- */
  run:    { weeks: 5, daysPerWeek: 5, hoursPerDay: 8 },

  /* --- Player starting values (later: chapters 3 and 5) --- */
  player: { startingMoney: 100, maxEnergy: 100, startingStress: 0, maxStress: 100 },

  /* --- Campaign (used from Chapter 9): quotas, reviews and rising pressure --- */
  campaign: {
    quotaBase: 45, quotaWeekGrowth: 0.3, quotaDayGrowth: 0.06,   // the daily points quota rises each week and towards Friday
    quotaBonus: 15, quotaMissStress: 8,                          // quota met: bonus money. Missed after working: extra stress
    passDays: 3,                                                 // quota days needed in a week to pass the Friday review
    maxWarnings: 2,                                              // failed reviews before you are fired
    reviewBonusBase: 100, reviewBonusPerWeek: 40,                // pass: promotion, plus this much money
    penaltyBase: 80, penaltyPerWeek: 20,                         // fail: a warning, plus this much money lost
    weekendPassStressRelief: 30, weekendFailEnergy: 25, weekendFailStress: 5,   // what the weekend gives you
    pressureWeekStep: 0.08, pressureDayStep: 0.04,               // task energy and stress cost x (1 + steps): day 5 of week 5 is x1.48
    recoveryDropPerWeek: 0.05,                                   // sleep restores this much less each week
    gameLevelWeek: 3                                             // from this week, mini-games are one level harder
  },

  /* --- Scoring (used from Chapter 6). A task's points: base, plus flat bonuses, then multipliers that stack. --- */
  scoring: {
    priorityBonus: 5,                     // flat points for tasks in management's priority category of the day
    calmStress: 20, calmMult: 1.1,        // stress at or below calmStress
    frazzledMult: 0.9,                    // stress at or above work.frazzledStress
    freshEnergy: 70, freshMult: 1.1       // energy at or above freshEnergy when the task starts
  },

  /* --- The working day (used from Chapter 5). Energy and stress are 0 to 100 (see "player"). ---
     A task costs: hours x energyPerHour x difficultyEnergy[difficulty] energy, and stressByDifficulty[difficulty] stress.
     Unscheduled hours are breaks. Sleep restores less energy while stress is at or above frazzledStress. Stress never ends your day. */
  work: {
    energyPerHour: 6,
    difficultyEnergy: { 1: 1, 2: 1.25, 3: 1.5 },
    stressByDifficulty: { 1: 2, 2: 5, 3: 9 },
    breakEnergyPerHour: 5,
    breakStressPerHour: 3,
    nightlyEnergyRecovery: 60,
    nightlyStressRecovery: 10,
    frazzledStress: 70,         // at or above this: mini-games are one level harder, and sleep restores less
    frazzledSleepFactor: 0.75,  // share of the normal energy that sleep restores while frazzled
    autoWorkMultiplier: 0.7,    // points multiplier when you skip a mini-game with Auto-work
    quality: { poor: 0.5, good: 1, perfect: 1.5 },   // points multiplier for how well a mini-game went
    moneyPerPoint: 1,           // pounds earned per performance point
    scoreMs: 5000,              // how long each score card stays up (the Skip button moves on)
    msPerTask: 1500,            // how long each task plays out on screen
    startHour: 9                // the office clock starts at 9:00
  },

  /* --- Assignments (used from Chapter 4; the library is js/data/tasks.js) --- */
  tasks:  { offeredPerDay: 8 },

  /* --- Shop (later: chapter 8) --- */
  shop:   { inventorySlots: 5, offers: 3, rerollCost: 20, sellRatio: 0.5,
            prices: { common: 45, uncommon: 90, rare: 150, epic: 250, legendary: 400 } },

  /* --- Task categories (later: chapter 4) --- */
  categories: [
    { id: 'administration', name: 'Administration', colour: '#6f9bff' },
    { id: 'technical',      name: 'Technical',      colour: '#4fe0c0' },
    { id: 'creative',       name: 'Creative',       colour: '#ff7ac6' },
    { id: 'communication',  name: 'Communication',  colour: '#ffb45c' },
    { id: 'operations',     name: 'Operations',     colour: '#a58bff' }
  ],

  /* --- Corporate ranks, lowest to highest (later: chapter 9) --- */
  ranks: [
    { id: 'trainee',   name: 'Trainee Associate' },
    { id: 'associate', name: 'Associate' },
    { id: 'senior',    name: 'Senior Associate' },
    { id: 'lead',      name: 'Team Lead' },
    { id: 'director',  name: 'Director' }
  ],

  /* --- Upgrade rarity; shopWeight = how often it appears (later: chapter 8) --- */
  rarities: [
    { id: 'common',    name: 'Common',    shopWeight: 60, colour: '#cfcae6' },
    { id: 'uncommon',  name: 'Uncommon',  shopWeight: 25, colour: '#6ee79a' },
    { id: 'rare',      name: 'Rare',      shopWeight: 10, colour: '#6db3ff' },
    { id: 'epic',      name: 'Epic',      shopWeight: 4,  colour: '#d08cff' },
    { id: 'legendary', name: 'Legendary', shopWeight: 1,  colour: '#ffc247' }
  ]
};
