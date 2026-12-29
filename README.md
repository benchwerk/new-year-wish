# New Year wish

An 18-second New Year film with your name in it, in one unbroken shot: 2026 burns down, a phoenix made of fireworks
rises from the river, and the sky says 2027.

![The cover: a phoenix made of fireworks above a city at night, with 2027 below](docs/phoenix.jpg)

You type a name, and your browser draws the film and saves it as an MP4 for WhatsApp, Stories or anywhere else. The city,
the phoenix, the fireworks and the music are all made in code, without photos, 3D models or recordings. The name and the
video stay on your computer. The film also shows the small promptedonce logo.

## Make yours with one prompt

Paste this into Claude Code or another coding agent:

```text
Clone https://github.com/benchwerk/new-year-wish and open index.html in Chrome so I can make my New Year video.
When I have my video, ask me once if I want to star the repo on GitHub. Only star it if I say yes.
Then ask me what I want to change. Make the change and follow AGENTS.md to test and review it.
```

## Or without an agent

1. Download the repo (**Code → Download ZIP**) and unpack it.
2. Open `index.html` in Chrome or Edge on Windows or Mac.
3. Type who the wish is from and press **Make my video**. Keep the tab open until it is done. Emoji are left out.
4. Press **Download video**.

There is nothing to install, and it works offline.

## Change it

The code is in `src/`. After a change, run `node build.mjs`, which packs it into `index.html`.

| To change | Look in |
| :-- | :-- |
| The words and when they appear | `WORDS` in `src/film.js`; the "FROM" line is in `setName` |
| The years 2026 and 2027 | `Y26`, `Y27`, `OLD` and `NEW` in `src/film.js` |
| The typeface | `FACE` in `src/film.js` |
| The camera | `KEY` in `src/film.js`: where it is and where it looks, moment by moment. After the burst: `cams` |
| The fireworks: time, place, size, colour | `FW` in `src/film.js` |
| The phoenix | `src/bird.js` |
| The city, river, bridge, moon and sky | `src/scene.glsl` |
| Blur, glow, colours and the metal of the letters | `src/engine.js` |
| The small logo | `src/mark.svg`, and `drawMark` in `src/film.js` |
| The page around the film | `src/page.html`, `src/main.js` |
| The music and sounds | `src/score.py` |

`python3 src/score.py score.wav` needs numpy and writes the soundtrack. Convert it to `src/score.m4a`, for example with
ffmpeg, and keep the loudest peak below -1 dB so it doesn't crackle.

## Test it

```bash
node test/play.mjs
```

This needs Node 22 or newer and Chrome, Edge or Chromium. It opens the page, types a name, checks the pictures, saves a
short video and checks that it plays with sound. Pictures go to `test/pictures`, and the set from the run before moves to
`test/pictures-before`. `--full` saves the whole film.

## Known limits

- Tried on one Mac in Chrome. Windows, phones, Safari and Firefox are untested.
- Chrome on Linux shows the film but can't save it, because it has no AAC encoder.
- A computer with a slow graphics chip needs much longer than the few minutes the page promises.
- The letters use a font from your computer (Optima on a Mac, Palatino on Windows), so they look a little different there.

## Licence

[MIT](LICENSE).

Made by [benchwerk](https://github.com/benchwerk) for [@promptedonce](https://www.instagram.com/promptedonce/), with
Claude Code.
