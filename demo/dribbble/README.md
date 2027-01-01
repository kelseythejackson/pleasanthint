# Dribbble assets

## Hero video

The landing page's robot answers one question: thinking, searching, writing, done. 1600 × 1200, 60 frames a second, 12 seconds, no sound. The last frame leads straight into the first.

### Record it

With ffmpeg installed:

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/record.mjs
```

It writes `demo/dribbble/pleasanthint-hero.mp4`. Leave out `CHROME_PATH` if Playwright's Chromium is installed. Add `--stills <folder>` to save a few frames as PNGs instead.

The script moves the page's clock by exactly 1/60 s for each frame, so the timing never depends on the computer. It stops with an error if a font is missing or the loop doesn't close.

Add `--gif` to make the README's GIF from the same scene instead: `.github/readme-hero.gif`, 1600 × 1120 and 20 frames a second.

To watch it live: `npx vite demo/dribbble`.

The page imports the library from `src` and the robot from `site/src`, so the video shows the current ones. The words, timing and layout are in `main.ts` and `index.html`.

## Loader wall

All twelve loaders at their own speeds, with their names, on the robot's screen. 1600 × 1200, 60 frames a second, 10 seconds, no sound.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/record.mjs wall
```

It writes `demo/dribbble/pleasanthint-loader-wall.mp4`. The loaders' cycles never line up, so just before the end each one fades out and starts again, in a wave. The layout is in `wall.html` and the timing in `wall.ts`.

## Comparison

A spinner beside PleasantHint, through the same 10-second answer: the comparison in `demo/readme-gif`, laid out for 4:3. 1600 × 1200, 60 frames a second, 12.5 seconds, no sound.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/record.mjs comparison
```

It writes `demo/dribbble/pleasanthint-comparison.mp4`. Both sides get the question, the first word and the last word at the same moments; keep it that way, so the comparison stays fair. The layout is in `comparison.html` and the timing in `comparison.ts`.

## In context

The loaders in a chat, an agent's task and a voice reply, taking turns on the robot's screen. Eight of the twelve appear, six of them at 44 px beside ordinary text. 1600 × 1200, 60 frames a second, 13.5 seconds, no sound.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/record.mjs context
```

It writes `demo/dribbble/pleasanthint-context.mp4`. The words are in `context.html`, and the timing and the loader for each job in `context.ts`.

## Theming

One loader in other colors, sizes and themes, with the code for each. 1600 × 1200, 60 frames a second, 10.4 seconds, no sound.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/record.mjs theming
```

It writes `demo/dribbble/pleasanthint-theming.mp4`. The looks and their timing are in `theming.ts`. Its length is a whole number of Tide's repeats; change the loader and `LOOP` has to change with it.

## Reduced motion

Four loaders with full motion, beside the calm versions people see when their system asks for reduced motion. 1600 × 1200, 60 frames a second, 7.8 seconds, no sound.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/record.mjs calm
```

It writes `demo/dribbble/pleasanthint-reduced-motion.mp4`. The words are in `calm.html`, and the loaders and timing in `calm.ts`. Its length is three of the calm versions' 2.6-second fades.

## Cover

The same robot, holding up the name and the four states. 3200 × 2400 (1600 × 1200 at 2×).

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/cover.mjs
```

It writes `demo/dribbble/pleasanthint-cover.png`. The words and layout are in `cover.html`; each loader's `time` is the moment it's held at.

## Closing still

The library's facts, type and colors, for the end of the post. 3200 × 2400.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/cover.mjs specs
```

It writes `demo/dribbble/pleasanthint-specs.png`. The words, sizes and colors are in `specs.html`. The library's size comes from `site/src/data/sizes.json`, so export again when that changes.

## Social image

The picture shown when a link to the site is shared (`og:image`). 1200 × 630.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/cover.mjs og
```

It writes `site/public/og.png`. The words are in `og.html`. If the picture changes, update its description in `site/src/data/social.mjs`.

## State map

The five states, each held by the robot with the look that goes with it. 3200 × 2400.

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node demo/dribbble/cover.mjs states
```

It writes `demo/dribbble/pleasanthint-states.png`. The words are in `states.html`, and the robots and loaders in `states.ts`.
