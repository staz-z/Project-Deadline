# PROJECT DEADLINE

A turn-based corporate strategy roguelike. **Current build: Chapter 9 plus a look-and-feel pass, v0.9.5.**

## How to launch (no coding needed)

1. **Unzip the folder.** Right-click the ZIP file and choose *Extract All* (Windows) or double-click it (Mac).
   Do not run the game from inside the ZIP preview, because it will not work properly.
2. Open the extracted `project-deadline` folder.
3. Double-click **`index.html`**. It opens in your browser (Chrome is recommended).

No internet connection or installation is needed.

## What you should see

The title screen, then **Start game** puts you at **your desk**: an office wall with the calendar and clock along the top,
your employee badge, a sticky note of today's targets, an inbox of assignment folders with a notepad below it,
a catalogue and a drawer on the right, and your timesheet and the big **Start work** button along the bottom.

## How to play a day

1. **Plan.** Click a folder to read it on the notepad. Press **+** to add it to your day (the number shows the order).
   You have 8 hours. The chips at the bottom show the points you will earn and the energy and stress you will spend,
   and the hatched sections on your Energy and Stress bars show where you will end up.
2. **Start work.** Every task is a short mini-game: press Start and play. Doing well earns more points. **Auto-work** skips a game for fewer points.
   After each task a score card adds up your points: BASE, then bonuses (BOSS PRIORITY), then stacking multipliers (PERFECT, CALM, FRESH...).
3. **Chase workflows.** Order matters: use the < and > buttons on the notepad to rearrange your day. Press WORKFLOWS on the inbox to see the combinations. Spend your money in the catalogue.
4. **Hit the quota.** Each day has a points quota (see the sticky note) that rises each week and towards Friday. Meet it on at least 3 of the 5 days to pass Friday's performance review: promotion, a bonus and a full weekend's rest. Fail and you get a warning and a fine. A second warning gets you fired. Pass the week 5 review to win.
5. **Read the report.** It shows what you earned and what it cost. Press **Next day** to sleep and start again.

Tips: hours you leave empty count as **breaks** (they restore energy and ease stress). Stress never ends your day, but at 70 or more the mini-games get harder and you sleep worse.
If you cannot afford a task's energy, it is skipped.

## How to test (Chapter 9 and the latest fixes)

1. Click **Start game**. The inbox folders should all be readable with no overlapping text and no scrollbar. The sticky note shows your **quota**, **review** progress, **pressure** and **warnings**.
2. Work a day. The fax now shows QUOTA with MET or MISSED (a bonus, or extra stress if you worked and missed it).
3. To test Friday quickly, press `` ` `` or **F2** and use **Next day** a few times. On day 5, finish the day and press **Review**: the performance review fax shows PASSED (promotion, a bonus) or WARNING (a fine). Your portrait, desk and wall change with each promotion.
4. Fail two reviews to be FIRED. A **New run** button appears. Pass the week 5 review to win.
5. Notice how tasks cost more energy and stress later in the week and in later weeks (the sticky note shows the pressure).
6. Check shop prices are a bit higher.

If something looks wrong: press **F12**, click the **Console** tab and take a screenshot of any red text.

## Updating to a new chapter

Each chapter comes as a complete new ZIP of the whole project. The simplest safe way:
1. Extract the new ZIP into a **new folder** (or rename your old folder to `project-deadline-old`).
2. Open the new `index.html`.

Saved games live in your browser, not in the folder, so they are not lost when you replace the files.
(Browsers keep saves per location, so if a save seems missing after moving the folder, that is why.)

## Folder guide

| Folder or file | What it is for |
|---|---|
| `index.html` | The page you open. Lists every script the game loads. |
| `css/style.css` | Title, menu, settings and credits styling. Colours are at the top. |
| `css/desk.css` | **The desk theme**: the game screen, buttons, pop-ups. Colours are at the top. |
| `css/fonts.css`, `css/fonts-body.css` | The two fonts, built in (generated; you never need to edit them). |
| `js/ui/icons.js` | **Pixel-art icons** for every assignment and upgrade. Edit the rows of letters to redraw one. |
| `js/core/` | The engine: start-up, screens, game flow (days and weeks), the working day (`work.js`), tasks, settings, game state, saving, scaling, events. |
| `js/data/config.js` | **Game numbers** (days, energy, ranks, rarities). Safe to edit. |
| `js/data/text.js` | **Game wording** (titles, memos). Safe to edit. British English. |
| `js/data/tasks.js` | **The assignment library.** Add or tweak tasks here. |
| `js/ui/` | What you see: menu, dashboard and its panels (`panels/`), pixel font and art, pop-ups, effects, developer panel. |
| `assets/` | Fonts, images and audio slots. See `assets/README.md`. |
| `tools/` | Optional: the script that builds the pixel font. You can ignore it. |
| `CHANGELOG.md` | What changed in each chapter. |

## Editing tips

- To add or change management memos, edit the list in `js/data/text.js`, save, and refresh the browser (Ctrl+R or Cmd+R).
- Open files with Notepad, TextEdit (plain text mode) or a free editor such as VS Code. Do not use Word.
