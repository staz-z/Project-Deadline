# Assets

Nothing in the game *needs* image or sound files yet. Everything you see is drawn with code, and the pixel font is built into `css/fonts.css`
(a copy of the font file is in `fonts/pixel.ttf`).
These folders are ready for when we add real fonts, artwork and sound.

- `fonts/`  : put .woff2 files here (for example `pixel.woff2` and `ui.woff2`).
  Then open `css/style.css`, find the "To use your own fonts" comment and remove the comment marks.
- `images/` : PNG or SVG artwork. For pixel art, use PNG and keep the original size (the game scales it crisply).
- `audio/`  : .mp3, .ogg or .wav sound effects and music. The game does not need these: since Chapter 10 all sound is made by code in `js/core/audio.js`. This folder is for real recordings if you ever want them.

Only add fonts and sounds you have the right to use. Check licences if you are releasing on itch.io.
