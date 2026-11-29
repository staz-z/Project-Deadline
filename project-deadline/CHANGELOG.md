# Changelog

## v1.2.1: Chapter 12 update (not Chapter 13): your own name, and a tidier tutorial highlight
Added:
- **Choose your name.** The badge, the fax and Richard's lines now use it instead of "New Employee".
  - Tutorial path: Richard asks for your name in the opening conversation, with a text box in the dialogue.
  - Skip path: after you press Skip tutorial, a short "Your name, please" card appears before you reach the desk.
  - If you skip the opening conversation before Richard asks, the same card appears right after it, so every new campaign gets a name.
  - Names can be up to 16 letters, numbers, spaces, apostrophes, hyphens or full stops. Anything else is removed, and an empty name is not accepted. Esc is ignored on the name card.
  - New sounds for it: typing ticks, a notice chime when the card opens, a confirm sound, and the error sound for a rejected name.
- Dialogue lines can now contain `{name}`, and a dialogue can contain `{ ask: 'name' }`, a line followed by a text box. Both are explained at the top of `js/data/story.js`.
Fixed:
- The yellow tutorial highlight cut through the panel title tabs (INBOX, EMPLOYEE BADGE and so on) and the WORKFLOWS button. The highlight now includes them.
- The tutorial note shrinks to fit beside the lit-up area, so it no longer covers part of the inbox.
- Typing in the name box does not trigger dialogue shortcuts (Space, Enter, number keys), and Space and Enter work normally on its button.
Changed:
- Version 1.2.1. Saves from earlier versions keep whatever name they already have ("New Employee" if none was chosen).

## v1.2.0: Chapter 12, Story, characters and interactive tutorial
Added:
- **Dialogue system** (`js/ui/dialogue.js`): pixel portraits, names and roles, typed text, multiple lines, answers (click or number keys), email and company-notice cards, Skip button and Esc. It is reusable: it plays any conversation from the data file.
- **Characters** (`js/ui/portraits.js`): Richard Hayes (Department Manager), Priya Nair (HR), Tom Bellamy (colleague), NEXUS GROUP communications and a narrator. Faces are built from one template and recoloured from the data file, so new characters need no drawing code.
- **Story data** (`js/data/story.js`): all conversations, emails and notices, plus the rules for when they appear (rank, week, day, earlier answers, relationship with Richard). Sixteen short beats across the five ranks, including the first-day reaction ("Acceptable. Don't let it become a habit of disappointing me."), review warnings, and the endings. At most one story beat plays per day, only at calm moments.
- **Story engine** (`js/core/story.js`): triggers beats from game events, keeps a queue so nothing interrupts a mini-game or pop-up, and saves answers, relationship scores, seen beats and tutorial status inside the normal save.
- **Opening sequence** (`js/ui/introScreen.js`): the lobby and fourth floor, then Richard at your desk. About 2 to 3 minutes.
- **Interactive tutorial** (`js/ui/tutorial.js`, `js/data/tutorial.js`): dims the desk and lights one part at a time. Covers the wall, employee stats, quota and ranks, tasks, categories and difficulty, the notepad, work hours and energy, the forecast, starting work, mini-games, the score card, the daily fax, money and upgrades, the drawer and progression. Some steps wait for you to really do the action. It can be skipped at any step.
- **Start / Skip choice** on every new campaign. Skipping goes straight to the desk and locks nothing.
- **Replay:** a **Help** button on the desk wall and a **Replay tutorial** button in Settings run a short desk tour that never changes your save.
- **Sound** for everything new, using the existing audio system and its volume sliders: typing beeps per character (each has its own pitch), advance and answer sounds, email and notice chimes, a lobby bell, a door, tutorial step and completion sounds. Buttons inside story screens use their own sounds instead of the generic click.
Changed:
- Version 1.2.0. New campaigns now hand over to the story (`Game.startNew`).
- The save has a new `story` section. Saves from older versions load as "tutorial finished", so they never see the choice or the opening.
- The desk wall has a Help button. The poster and score cells are slightly narrower (and tighter again from Team Lead up) so everything fits at every rank.
- The pop-up system announces when it closes (`modal:closed`), used to time conversations after the fax.
- The music uses the office tune during the opening scenes. New `Audio.duck` lets conversations lower the music a little.
- Settings screen note and the title footer text.
Known issues and unfinished:
- The story is a first pass: about 16 short beats, written as a base for later chapters to extend. Relationship scores only colour a few lines.
- During the tutorial the Save and Menu buttons are blocked on purpose (apart from steps that show no spotlight).
- Quitting to the menu in the middle of a conversation loses that conversation; it appears again the next time its condition matches only if it had not yet played.
- Sounds are generated by code, so they are simple. Real recordings can replace them later.

## v1.0.0: Chapter 10, Sound and release
Sound:
- New `js/core/audio.js`: every sound is made by the game itself (nothing to download, still works offline). Sound starts on your first click, because browsers require that.
- Music: three short loops. A slow moody one for the menus, a brisk muzak-style one at the desk, and a faster, tenser one when your stress is 70 or more. Music changes at the start of a bar, and drops lower while you play a mini-game.
- Sound effects for: every button, starting a task, each mini-game (stamping and rejecting, bug hits and misses, moodboard pad notes, typing ticks and typos, crates dropping, landing and falling), the result of a mini-game, finishing a task (perfect, good, poor and auto-work all sound different), workflows firing, discovering a secret workflow, buying and selling, the fax machine at the end of the day, the start of a new day, and the performance review (pass, warning, fired, won).
- The Settings sliders now do something: music volume changes the music, and moving the effects slider plays a test beep. The Settings note explains this.
- Press **M** to mute or unmute everything (it does nothing during mini-games, because M is a letter in the typing game).
- Sound pauses while the browser tab is in the background.
- If a browser has no sound support the game simply stays silent and works as before.
Release:
- Version 1.0.0. The game is complete from title screen to the week 5 review.
- README has a step-by-step guide to publishing on itch.io, and a ready-made `project-deadline-itch.zip` (with `index.html` at the top level, as itch.io needs) comes alongside the full project ZIP.
- New event `review:done` (announced when a performance review is decided), used for the review sounds.
- Small changes to the five mini-game files and `minigames.js`: one line each to play their sounds.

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
