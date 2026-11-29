# PROJECT DEADLINE

A turn-based corporate strategy roguelike. **Current build: Chapter 12 update, v1.2.1 (Story, characters, tutorial and choosing your name).**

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

## Story and tutorial (Chapter 12)

You are a new hire at NEXUS GROUP. Richard Hayes, your strict but believable Department Manager, meets you in reception, walks you to your desk and talks you through a real first day.

- **New campaign:** a card asks **Start tutorial** or **Skip tutorial**. Skipping goes straight to your desk and nothing is locked. Richard still introduces himself the morning after your first day.
- **Your name:** Richard asks for your name during the opening, with a text box. If you skip the tutorial (or skip the opening before he asks), a "Your name, please" card asks before you start. The name appears on your badge, the daily fax and in conversations.
- **Opening sequence:** about 2 to 3 minutes (reception, the fourth floor, your desk). Press **Skip** or **Esc** at any time to skip a conversation.
- **Tutorial:** the desk is dimmed and one part is lit at a time. Some steps wait for you to really do it (click a folder, add a task, press Start work). **Skip tutorial** on the note ends it at any moment.
- **Replay it:** press **Help** on your desk wall, or use **Replay tutorial** in Settings. A replay is a short tour with Next buttons and changes nothing in your save.
- **Saving:** whether you finished, skipped or are halfway through is saved with the campaign. Loading a save never shows the choice again. Saves from before this chapter load as "finished".
- **Story across the ranks:** short conversations, emails and company notices appear at calm moments (never during a mini-game), at most one per day. They are about Richard, Priya Nair (HR), Tom Bellamy (a colleague), the kitchen dispute, the Top Performer Board and the weekly reviews. Your answers change small things in later lines, nothing more.
- **Controls in conversations:** click, Space or Enter to continue, number keys to answer, Esc to skip.
- **Sound:** typing beeps (each person has their own pitch), button sounds, email and notice chimes, and tutorial sounds. They use the existing volume sliders and the **M** key.

### How to test Chapter 12

1. Open `index.html`, click **Start game**. You should see the **A new campaign** card.
2. Choose **Start tutorial**. Play through the lobby: when Richard asks who you are, type a name (try leaving it empty first) and press Enter. Your name should appear on the badge. Answer Richard with the number keys, then follow the lit-up desk steps. Add a task, press **Start work**, finish the tasks (Auto-work is quickest), read the fax and press **Next day**. Richard reacts the next morning, then the last tutorial steps (catalogue, drawer, ranks) appear.
3. Start another game and choose **Skip tutorial**. A name card appears first; type a name and press Enter. You should land on your desk with no tutorial. Play a day: Richard introduces himself the next morning.
4. Press **Save**, close the tab, reopen the game and press **Continue**. No choice card should appear.
5. Press **Help** on the wall, or **Settings > Replay tutorial** from the main menu. Click **Next** through the tour.
6. During any conversation, test **Skip** and **Esc**. Open the developer panel (press `` ` `` or F2) and in the browser console type `Deadline.Story.play('w2-kitchen')` to see an email, or `Deadline.Story.play('w1d3-notice')` for a notice.
7. During the tutorial, check that the yellow highlight never cuts through a panel title (INBOX, WORKFLOWS and so on) and the note never covers the lit-up area.
8. Check your sound: you should hear typing beeps, clicks, chimes. **M** mutes everything.

If something looks or sounds wrong: press **F12**, click **Console** and take a screenshot of any red text.

### Editing the story

All words live in two files you can edit without touching any engine code: `js/data/story.js` (characters, conversations, emails, notices, and when each one appears) and `js/data/tutorial.js` (the tutorial steps). The top of each file explains the format. To add a character, add an entry under `characters` with colours for the portrait.

## Sound

All sound is made by the game itself (no sound files), so it works offline.
Your browser keeps a page silent until you click or press a key once, so music starts after your first click.
Music changes between the menus and the desk, and turns tense while your stress is 70 or more.
It gets quieter while you play a mini-game. Press **M** at any time to mute or unmute everything
(M is a normal letter in the typing mini-game, so it only mutes outside the mini-games).
Volumes are on the Settings screen, and moving the sound effects slider plays a test beep.

## How to test (Chapter 10)

1. Open `index.html` and click once anywhere. Quiet, moody music should start on the title screen.
2. Click through the menu: buttons click. Open **Settings** and move both sliders: music gets louder or quieter, and the effects slider beeps. Press **M** to mute and again to unmute.
3. Click **Start game**. The music changes to a brisker office tune. A soft chime plays as the day starts.
4. Play one task of every kind and listen for the sounds: a thud for stamping, a pop for bugs, notes for the moodboard pads, typing ticks, a thump for crates, and a rising jingle for a perfect result (a sad two-note for poor).
5. Finish the day: the fax machine whirs as the report arrives. Buying from the catalogue makes a coin sound.
6. Use the developer panel (press `` ` `` or F2) to raise stress to 80 or more. The music should become faster and tenser at the start of the next bar.
7. Reach Friday's review: a fanfare for a pass, a sad slide for a warning, a low rumble for being fired, a big fanfare for winning.
8. Switch to another browser tab and back: the sound pauses while you are away.

If something looks or sounds wrong: press **F12**, click the **Console** tab and take a screenshot of any red text.

## How to publish on itch.io

A ready-made file, **`project-deadline-itch-v1.2.1.zip`**, comes with this chapter. It has `index.html` at the top level, which itch.io needs.

1. Make a free account at itch.io, then choose **Upload new project** (from the dropdown by your name).
2. Set **Kind of project** to **HTML**.
3. Under **Uploads**, upload `project-deadline-itch-v1.2.1.zip` and tick **This file will be played in the browser**.
4. Set the **Viewport size** to **1280 x 720** (the game scales to fit, so this keeps it sharp). Tick **Fullscreen button** so players can go fullscreen.
5. Add a title, description and a screenshot or two, set the visibility to **Draft** first, press **Save**, then use **View page** to play it exactly as players will.
6. When you are happy, change the visibility to **Public** and save.

Before you publish, check these: the credits (names are in `js/data/text.js`) and that you have the right to anything you add later (fonts, music, pictures).
If you ever need to rebuild the itch.io file yourself: select everything *inside* the `project-deadline` folder except `tools`, `README.md` and `CHANGELOG.md` (that is `index.html`, `css`, `js`, `assets`), then right-click and make a ZIP of just those.
Do not zip the folder itself, or the game will not start on itch.io.

## How to test the earlier chapters (Chapter 9 and the latest fixes)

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
| `js/core/story.js` | **The story engine**: decides which conversation plays when, and remembers your answers and the tutorial in the save. |
| `js/ui/dialogue.js`, `portraits.js`, `introScreen.js`, `tutorial.js` | The dialogue box, character faces, the opening scenes and the tutorial. |
| `js/data/story.js`, `tutorial.js` | **Every word of the story and tutorial.** |
| `js/core/audio.js` | **All sound**: every sound effect and the three music loops are built here with code. To change how a sound or the music feels, edit its entry. |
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
