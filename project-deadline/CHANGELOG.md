# Changelog

## v0.9.5: Look and feel pass
- A new body font: a readable 8-bit font with lowercase letters, replacing the plain system font for all normal text (names, ranks, task descriptions, notes). The original all-capitals pixel font is kept for headings, buttons and numbers. Both are built into the game; the fax keeps a typewriter font. Rebuild with `tools/make-body-font.py`.
- Pixel-art icons for all 20 assignments (shown on the inbox folders, the notepad, the briefing card and the score card) and all 15 upgrades (shown in the catalogue and the drawer), in `js/ui/icons.js`. Icons now relate to what each thing is or does: a stapler, a headset, an espresso machine, a rubber duck, a trophy...
- The briefing card before each task is livelier: a coloured band, a big bobbing icon, the game's title and instructions, chips for round, points, level, boss priority and "harder today", and a big pulsing START button.
- The score card after each task now has a header with the task icon, a star rating for how well you played, lines that appear one by one, and a total that counts up.
- Removed the coloured stripes down the side of the notepad and the catalogue offers.
- The tape on the quota sticky note now holds down the purple label.
- The notepad and the sticky note have ruled lines that line up with the writing: every line of writing sits on a line.
- Inbox folders show a short category tag (ADMIN, TECH, CREATIVE, COMMS, OPS) so the icon, name and numbers have room.

## v0.9.0: Chapter 9, Campaign progression (plus quota, harder scaling and fixes)
Fixes:
- Inbox folder text can no longer overlap: lines have fixed heights and never wrap, and the redundant PLAY badge is gone (every category has a mini-game now).
- Shop prices raised by about a quarter (common 45, uncommon 90, rare 150, epic 250, legendary 400; new stock costs 20).
Quota and review:
- Every day has a points QUOTA that rises each week and towards Friday (week 1 day 1: 45, week 5 day 5: 123). Meeting it pays a 15 pound bonus. Missing it after working costs 8 stress.
- On Friday you get a PERFORMANCE REVIEW: meet the quota on at least 3 of the 5 days to pass. Pass: promotion, a bonus (140 pounds in week 1, rising) and a full weekend's rest. Fail: a warning, a fine and a poor weekend. A second warning gets you fired.
- Pass the week 5 review to complete the campaign. A failed week 5 is repeated.
- Five ranks: Trainee Associate, Associate, Senior Associate, Team Lead, Director.
- The office evolves with rank: a grander desk and wall colours, a plant, a framed certificate, a trophy, a new jacket on your portrait and a better office name on the wall plaque.
Pressure:
- Task energy and stress costs rise as the campaign goes on: x1.04 per day within the week and x1.08 per week (day 5 of week 5 is x1.48). Sleep restores 5% less each week, and from week 3 every mini-game is one level harder.
- The sticky note now shows the quota, review progress, pressure and warnings.
- New file: `js/core/campaign.js`. All numbers are in `js/data/config.js` under "campaign".

## v0.8.0: Chapters 7 and 8, Workflows and Shop (plus fixes you asked for)
Fixes and polish:
- The inbox no longer scrolls: folders have a fixed size, so all eight fit whatever font your computer uses.
- Pop-up messages are smaller and appear over the wall at the top, away from the inbox.
- The score card after each task stays for 5 seconds with a countdown bar. **Next task** skips just that card.
- All five mini-games are now office themed: File the folders (folders stacked in a filing room, with a hanging cable and a dashed guide), Stamp the forms (forms on a desk blotter with rubber-stamp marks), Bug hunt (a green terminal on a monitor), Match the moodboard (sticky notes pinned to a corkboard), Type the email (an email window).
Chapter 7, workflows:
- Order matters. Use the < and > buttons on the notepad to move a scheduled task earlier or later.
- A workflow fires on the task that completes its pattern and adds a stacking multiplier to that task: The Paper Trail (Administration, Communication, Operations: x1.4), The Development Pipeline (Creative, Technical, Operations: x1.5), Client Relations (Communication, Creative, Communication: x1.4), The Crunch (three demanding tasks in a row: x1.3), The Perfect Day (a task from every category in one day: x2).
- Your plan previews the workflows it will trigger (a FLOW chip, a green marker on the timesheet and a "workflow ready" message). A banner flashes on the score card when one fires.
- Two hidden workflows exist (The Specialist, The Cool Down). They are secret until you trigger them once; then they are saved in the WORKFLOWS book (button on the inbox) for good.
- New workflows are easy to add in `js/data/workflows.js`.
Chapter 8, shop and upgrades:
- The catalogue offers 3 upgrades a day (new stock every morning, or pay 15 pounds for new stock). Rarities: Common, Uncommon, Rare, Epic, Legendary, with different prices and odds.
- The drawer holds 5 upgrades. Click one to read it, or sell it for half its price. A full drawer blocks buying.
- 15 upgrades: category bonuses (+3 points for one category), cheaper energy, less stress per task, extra morning energy, bigger workflow multipliers, double breaks, a rubber duck that turns poor results into good ones, a priority multiplier, always sleeping well, and two legendary multiplier boosters. Their effects show as lines on the score card.
- Everything is in `js/data/upgrades.js` and `js/data/config.js` ("shop", "rarities").
- Developer panel: new Add 500 pounds button.
- New files: `js/core/workflows.js`, `js/core/upgrades.js`, `js/data/workflows.js`, `js/data/upgrades.js`, `js/ui/workflowBook.js`.

## v0.6.0: Chapter 6, Scoring system (plus the other three mini-games and desk polish)
Scoring:
- Every finished task is scored step by step: BASE, then flat bonuses, then multipliers that stack, then TOTAL.
- BOSS PRIORITY: each day management favours one category. Its tasks get +5 points (shown on the wall, the folder tabs and the notepad).
- Multipliers: mini-game result (PERFECT x1.5, GOOD x1, POOR x0.5, AUTO-WORK x0.7), CALM x1.1 (stress 20 or less), FRAZZLED x0.9 (stress 70 or more), FRESH x1.1 (energy 70 or more when the task starts).
  Because FRESH and CALM fade as you work, doing your best tasks first pays off.
- After each task a score card adds up the lines one by one. The fax shows the full calculation for every task.
- Daily points target raised from 40 to 60 (it was too easy with multipliers). Tune it in `js/data/config.js`.
Mini-games (all five categories now have one):
- Creative: Match the moodboard (repeat the colour pattern, keys 1 to 4). Communication: Type the email (type corporate phrases). Operations: Stack the crates (drop the sliding crate onto the stack).
- Bug hunt made a little easier (bugs stay longer and appear more slowly).
Look and feel:
- The end-of-day screen is now an incoming fax: thermal paper, a rubber stamp (APPROVED, NOTED, REJECTED, REFER TO HR or FILED) and the full calculation.
- Sticky notes are lined, with a folded corner.
- A livelier desk: a motivational poster on the wall that changes daily, a steaming coffee mug, a blinking employee portrait, a flickering desk lamp, and colleague chatter that pops up now and then while you plan.
- New files: `js/core/scoring.js`, `js/ui/minigames/moodGame.js`, `typeGame.js`, `stackGame.js`.

## v0.5.5: Mini-games (between Chapters 5 and 6)
- Tasks in two categories are now played instead of waited out:
  - Administration: Stamp the forms (stamp signed forms, reject unsigned ones; A and L keys or buttons).
  - Technical: Bug hunt (click the bugs before they hide, avoid clean code).
  The other three categories still play out automatically for now. Folders with a game show a PLAY badge.
- Longer tasks run two rounds. Your accuracy sets the result: poor x0.5, good x1, perfect x1.5 on the task's points.
- Auto-work button skips a game for x0.7 points, so it never becomes a chore.
- Gentler stress: it no longer ends your day or skips tasks. At 70 stress or more, mini-games are one level harder and sleep restores 75% of the energy (was 50%).
- Mini-game framework (`js/ui/minigames/`) so new games are easy to add: register one per category.
- Tuning is in `js/data/config.js` under "work": quality, autoWorkMultiplier, frazzledSleepFactor.
- Energy shortage still skips tasks (it is warned about while you plan).

## v0.5.0: Chapter 5, Daily gameplay and resources (plus a redesign of the game screen)
Redesign (you asked for less "dashboard", more 8-bit and friendlier):
- The game screen is now a desk at night: wood-grain desk, an office wall with a window, and paper items on the desk
  (employee badge, sticky-note targets, an inbox of folders, a notepad, a purple catalogue and a drawer).
- A proper pixel font, generated from the game's own glyphs and built into the game (`css/fonts.css`, `assets/fonts/pixel.ttf`, `tools/make-pixel-font.py`).
- Chunky pixel borders and hard shadows, segmented energy and stress bars, bigger and higher-contrast text (dark ink on paper).
- Buttons on every screen now use the pixel style. The title, settings and credits screens keep their dark look.
- Plan preview: hatched sections on the energy and stress bars, and chips along the bottom, show what today's plan will cost and earn before you commit.
Chapter 5:
- Daily loop: plan your day, press Start work, watch each task play out (Skip animation fast-forwards), read the day report, move on to the next day.
- Energy: each task costs hours x 6 energy, x1.25 for demanding and x1.5 for gruelling work. A task you cannot afford is skipped, and so is everything after it.
- Stress: each task adds 2, 5 or 9 stress. At 100 you break down and stop for the day. Sleep restores 60 energy, but only half of that while stress is 70 or more.
- Breaks: hours you do not schedule restore 5 energy and relieve 3 stress each. A rest day (nothing scheduled) is allowed, with a confirmation.
- Finished tasks add their score to your performance and pay 1 pound per point (Chapter 6 adds bonuses and multipliers).
- Day report: tasks done, points against target, hours, money, energy and stress, tonight's sleep, and a management comment.
- Targets on the sticky note now fill in and show DONE. The office clock advances as you work.
- After working, the day is locked until you press Next day. The final day still stops with a message (reviews arrive in Chapter 9).
- All numbers are in `js/data/config.js` under "work". New files: `js/core/work.js`, `js/ui/scenery.js`, `css/desk.css`, `css/fonts.css`, `tools/make-pixel-font.py`.
- Changed from Chapter 4: End day became Start work / Rest day / Next day. Developer panel Next day skips straight to the next day without working.

## v0.4.0: Chapter 4, Task system
- Five task categories (Administration, Technical, Creative, Communication, Operations), each with its own colour.
- Assignment library of 20 tasks in `js/data/tasks.js` (name, description, category, difficulty, hours, score). Easy to extend.
- Eight random assignments every day (at least one from each category). The same run seed gives the same days, which helps testing.
- Task cards: click to inspect (details panel below), click + to add to your schedule, click again to remove.
- Eight-hour daily limit: a task that does not fit is greyed out and explains why. The hours bar shows your schedule in order, colour-coded by category.
- Clear schedule button; End day deals a fresh set of assignments and empties the schedule.
- Assignments and schedule are saved and restored by Save and Continue.
- Developer panel: Reroll tasks and Next day buttons.
- New files: `js/core/random.js`, `js/core/tasks.js`, `js/data/tasks.js`, `js/ui/panels/inspectorPanel.js`.
- Scheduled tasks cannot be worked yet; that is Chapter 5.

## v0.3.0: Chapter 3, Main game interface
- Office dashboard replaces the Chapter 2 placeholder screen (Start game and Continue now open it).
- Top bar with week and day, plus working Save and Main menu buttons (the menu asks for confirmation).
- Employee panel: pixel portrait, name, rank, energy, stress, money and performance.
- Daily objectives panel (targets are in `js/data/config.js`), task area, upgrade shop and inventory panels.
  The task area and shop are clearly labelled as arriving in later chapters; the inventory shows empty slots.
- Working End day button: moves through five days and five weeks and stops at the final day.
- Hours bar along the bottom (fills in Chapter 4).
- New reusable pieces: panel system (`js/ui/dashboard.js`, `js/ui/panels/`), toast messages, pop-up boxes, pixel-art sprites, game flow (`js/core/game.js`).
- Credits now show Staszek Kaczysnki.

## v0.2.0: Chapter 2, Main menu and visual identity
- Main menu on the title screen: Start game, Continue, Settings, Credits (mouse, arrow keys and Enter all work).
- Continue is greyed out until a save exists, and shows when the save was made.
- Start game and Continue lead to a clearly labelled Chapter 3 placeholder that shows the employee file.
- Settings screen: music and sound effects sliders, saved automatically (no audio exists yet).
- Credits screen (edit the names in `js/data/text.js`).
- Esc returns to the main menu from Settings, Credits and the placeholder.
- Title screen entrance animation (plays once per launch), pixel-arrow menu highlight, memo moved to top right.
- Pixel font now covers the full A to Z alphabet.
- New files: `js/core/settings.js`, `js/core/game.js`, and the settings, credits and placeholder screens in `js/ui/`.
- Change to Chapter 1 work: settings moved out of the game state into their own save, so starting a new run never resets your volumes.

## v0.1.0: Chapter 1, Project foundation
- Project folder structure (css, js/core, js/data, js/ui, assets).
- Game launches by double-clicking `index.html`; works offline (no internet files are used).
- Fixed 1280x720 stage that scales to fit any window.
- Screen manager (switch between screens with a fade).
- Game-state skeleton and browser-storage save/load module (not used by the game yet; testable in the developer panel).
- Settings file `js/data/config.js` and wording file `js/data/text.js`.
- Placeholder title screen: pixel-font logo, NEXUS GROUP branding, rotating management memos, night skyline, drifting dust.
- Hidden developer panel (press ` or F2).
