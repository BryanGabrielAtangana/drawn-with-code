# drawn-with-code

A small animation studio where every picture is drawn by code. No image generator. Made for teaching through short story scenes: English first, then maths, physics, AI and more.

Films so far:

1. `episodes/01-meeting-a-friend/film.mp4`: "The News" (52 seconds). Meeting a friend, asking for news, saying goodbye.
2. `episodes/02-the-empty-chair/film.mp4`: "The Empty Chair" (39 seconds). Talking about the past, with memories drawn in pencil.

## How it fits together

| Folder | What it holds |
|---|---|
| `cast/` | One file per character: skin, hair, eyes, clothes, voice |
| `sets/` | One file per place, painted in layers: far, middle, near |
| `studio/` | The engine: drawing tools, head, jointed body, stage and camera |
| `episodes/` | One folder per film. `storyboard.json` is the script |
| `tools/` | Voices and sound, renderer |
| `skills/` | The drawing guide used to design characters |

## Writing a film

Everything about a film is in its `storyboard.json`:

- `lines`: who says what, the silence before it (`gap`), and the phrase to highlight for the learner (`key`)
- `shots`: camera position and zoom at the start and end of each shot, background blur (`focus`), over-the-shoulder (`over`)
- `act`: gestures. `feel`: expressions and where people look. `walk` and `place`: movement
- `"style": "pencil"` on a scene draws it as a graphite memory. `"ghost": "peter"` on a shot puts a pencil person in the coloured world
- `"voice": "over"` on a line means thoughts, `"voice": "phone"` means a phone call
- Times can follow the dialogue: `"L8e+0.35"` means 0.35 seconds after line 8 ends (lines count from 0). Change a line and the film retimes itself.

## Making it

Needs Node with Playwright, ffmpeg, ImageMagick, and Python with `kokoro-onnx soundfile scipy`. Download `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` from the kokoro-onnx releases page.

```sh
python tools/voices.py episodes/01-meeting-a-friend kokoro-v1.0.int8.onnx voices-v1.0.bin
node tools/render.js 01-meeting-a-friend --shots board.jpg   # one picture per shot
node tools/render.js 01-meeting-a-friend                     # the film
```

Open `sheet.html` to see every character's poses and expressions, and `film.html` to play a film without sound.

## Improving it, round by round

1. Render the cast sheet and storyboard, and keep them as the "before".
2. Change one thing.
3. Render again and compare side by side. Every character must hold up, not only one.
4. Keep the better version and commit it.

Known limits: people are drawn in one three-quarter view, mirrored for the other direction. There is no front, side or back view yet, hands have a few fixed poses, and mouth shapes are estimated from the sound.
