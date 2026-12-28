---
name: PleasantHint
description: Calm, accessible loaders for AI interfaces, documented as a printed manual in soft green, blue and warm neutrals.
colors:
  # Light: site/src/styles/theme.css (docs) and site/src/styles/landing.css (landing page)
  manual-ink: "#3f5a4c"
  manual-ink-dark: "#2f4539"
  manual-tint: "#b7cbbb"
  manual-live: "#47687f"
  manual-pale: "#e2eaf0"
  manual-paper: "#fbf8f3"
  manual-figure: "#f1ebe0"
  manual-text: "#2f2b26"
  manual-gray: "#5f584f"
  manual-rule: "#d2c8b9"
  manual-dot: "#d3c8b6"
  # Dark: the docs only
  night-ink: "#c3d6c8"
  night-tint: "#52695a"
  night-live: "#a3c2d6"
  night-pale: "#27333c"
  night-paper: "#1f1c19"
  night-figure: "#28241f"
  night-text: "#e6dfd4"
  night-gray: "#b5ac9f"
  night-rule: "#4b453d"
  night-dot: "#3d3831"
typography:
  landing-display:
    fontFamily: "\"Big Shoulders\", \"Arial Narrow\", sans-serif"
    fontSize: "min(8vw, 115px, 15svh)"
    fontWeight: 800
    lineHeight: 0.9
  landing-body:
    fontFamily: "\"Atkinson Hyperlegible Next\", system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.6
  landing-code:
    fontFamily: "\"Atkinson Hyperlegible Mono\", ui-monospace, monospace"
    fontSize: "18px"
    fontWeight: 600
  headline:
    fontFamily: "\"Big Shoulders\", \"Arial Narrow\", sans-serif"
    fontSize: "clamp(3.25rem, 6vw, 5.5rem)"
    fontWeight: 800
    lineHeight: 0.9
  title:
    fontFamily: "\"Big Shoulders\", \"Arial Narrow\", sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 0.98
  label:
    fontFamily: "\"Big Shoulders\", \"Arial Narrow\", sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.1
  body:
    fontFamily: "\"Atkinson Hyperlegible Next\", system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  code:
    fontFamily: "\"Atkinson Hyperlegible Mono\", ui-monospace, monospace"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  none: "0"
  panel: "16px"
  screen: "26px"
components:
  button-primary:
    backgroundColor: "{colors.manual-ink}"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    height: "2.75rem"
    padding: "0 1.15rem"
  button-ghost:
    backgroundColor: "{colors.manual-paper}"
    textColor: "{colors.manual-ink}"
    rounded: "{rounded.none}"
    height: "2.75rem"
    padding: "0 1.15rem"
  key:
    backgroundColor: "{colors.manual-paper}"
    textColor: "{colors.manual-ink}"
    rounded: "{rounded.none}"
    height: "2.5rem"
    padding: "0 0.8rem"
  key-chosen:
    backgroundColor: "{colors.manual-ink}"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    height: "2.5rem"
    padding: "0 0.8rem"
  select:
    backgroundColor: "{colors.manual-paper}"
    textColor: "{colors.manual-ink}"
    rounded: "{rounded.none}"
    height: "2.75rem"
  code-block:
    backgroundColor: "{colors.manual-pale}"
    textColor: "{colors.manual-text}"
    rounded: "{rounded.none}"
    padding: "1.05rem 1.25rem"
  demo-screen:
    backgroundColor: "{colors.manual-paper}"
    textColor: "{colors.manual-ink}"
    rounded: "{rounded.screen}"
---

# Design System: PleasantHint

## Overview

**Creative North Star: "The Manual"**

The site is a technical manual printed in soft green ink on warm paper: bold condensed headings, plain ruled tables, line drawings, and a robot that holds up the live figures. Headings, outlines, links and chosen controls are all the same muted green. Loaders and the screens they play on are soft blue, so what stands out is what's live.

There are two parts, and they share colors, type and drawings:

- **The landing page** (`site/src/pages/index.astro`, `landing.css`) is a page of its own, outside Starlight. It has no dark theme: like a printed page, it's always the same.
- **The docs** (`theme.css`, over Starlight) are the same manual set for reading: smaller type, quieter pages, and a dark theme. The robot appears only where there's a live demo.

**Key Characteristics:**
- Three soft colors with one job each: green for names and controls, blue for what's live, warm neutrals for the paper and the words.
- Square corners and 1.5px ink outlines. Only the robot, its screen and what's on that screen are rounded.
- Big Shoulders for headings, controls and labels; Atkinson Hyperlegible Next for sentences; Atkinson Hyperlegible Mono for code.
- Flat. No shadows and no gradients, apart from the dots of the figure paper.
- Every color pairing has a measured contrast ratio, recorded in `theme.css`.
- Motion answers the reader or shows a loader working, and stops under reduced motion.

## Colors

Colors have the same names in both stylesheets. In the docs each has a light value (`manual-`) and a dark one (`night-`).

Each of the three colors has one job, so you can tell what something is by its color:

| Color | Job | Tokens |
| --- | --- | --- |
| **Muted green** | The manual itself: names, controls and the robot | Ink, Tint |
| **Soft blue** | What's live: loaders, the screens they play on, and code | Live, Pale |
| **Warm neutrals** | The paper and the words | Paper, Figure, Text, Gray, Rule, Dot |

- **Ink** (`--ink`): headings, links, outlines, icons, focus rings, and the fill of anything chosen. 7.1:1 on paper in light, 11.1:1 in dark.
- **On ink** (`--on-ink`): text and loaders on an ink fill. White in light, Night Paper in dark.
- **Tint** (`--tint`): shaded faces in the drawings. Never behind text.
- **Live** (`--live`): every loader, and the done and error marks. 4.8:1 on pale in light, 6.9:1 in dark.
- **Pale** (`--pale`): blue panels: code, notes, demo screens, the robot's face, and what's under the pointer.
- **Paper** (`--paper`): the page, and the robot's body.
- **Figure** (`--figure`): the dotted paper behind the robot, a shade deeper than the page so the robot stands out. The landing page writes this color and Dot straight into `--dots`.
- **Text** (`--text`) and **Gray** (`--gray`): sentences, and quieter ones such as captions, help and code comments.
- **Rule** (`--rule`): thin lines between table rows. Decoration only.
- **Dot** (`--dot`): the dots of the figure paper.

### Named Rules
**The Three Jobs Rule.** Green names and controls, blue is live, neutrals carry the page and the words. Don't swap them for variety, and don't add a fourth color, including for state: done and error are blue, and told apart by their shape and words.

**The Live Rule.** Blue at full strength (`--live`) is only for loaders and their marks. Headings, links and buttons never use it, so the loader is what stands out. On an ink fill, a loader turns white like the text beside it. In a "You should see this" example it takes the text color, as it will on the reader's own page.

**The Soft Rule.** All three colors stay low in saturation. If something needs more attention, make it larger, heavier or filled, not brighter.

**The Measured Pair Rule.** No text color or control outline ships without its contrast ratio recorded in `theme.css`: at least 4.5:1 for text and 3:1 for outlines, on every surface it sits on, in both themes.

**The Two-Line Rule.** Anything you can operate is outlined in ink (`--line`). Rule is only for separating rows.

## Typography

The site should feel **built, plain and easy to follow**, like a good manual. Each font is there for one of those, and has one job:

| Font | Job | Why this one |
| --- | --- | --- |
| Big Shoulders | Names and controls: headings, menus, buttons, labels | The anchor. Tall, narrow and heavy, like lettering on machinery. It's the only expressive voice for words. |
| Atkinson Hyperlegible Next | Sentences | The Braille Institute made it for readers with low vision, which is the care this library asks of its users. Plain shapes leave the personality to the headings. |
| Atkinson Hyperlegible Mono | Code, and anything you'd type or paste | The same family, so code sits quietly inside a sentence. I, l and 1 are easy to tell apart, and so are O and 0. |

**What contrasts:** width (condensed against normal), weight (800 against 400) and character (expressive against plain). **What they share:** both are sans-serifs with sturdy, even strokes, so labels and sentences read as one voice.

All three are self-hosted, Latin only, under the SIL Open Font License (`fonts.css`). No letter-spacing anywhere.

- **Page title:** Big Shoulders 800, 5.5rem on wide screens and 3.4rem on phones.
- **Section headings:** 800 at 2.75rem (h2) and 1.85rem (h3).
- **Labels:** two sizes. `--label` is 1.25rem, for controls and menus. `--label-large` is 1.55rem, for the names of groups. The landing page is larger: 22px and 26px, or 20px and 24px on phones. Its lowercase is tall but narrow, so it needs to be larger than a normal label.
- **Sentences:** Atkinson Hyperlegible Next at 1.125rem, line height 1.6, stopping at 38rem, about 75 characters. Captions and help are 1rem, and no sentence is smaller.
- **Code:** Atkinson Hyperlegible Mono at 1rem. Names and keywords are bold, comments are gray, and everything else is ink or text (`code-themes.mjs`).

**The Two Weights Rule.** Big Shoulders is 800 when it names a part of the page or marks where you are, and 600 when it's a control or a label. Nothing in between.

**The Typed Text Rule.** Anything a reader would type or paste is in the mono, never Big Shoulders, where I, l and 1 are nearly the same shape.

**The Sentence Case Rule.** Headings and labels are sentence case, never all caps, as VOICE.md requires.

## Layout

The docs use Starlight's three columns: the contents, the page at 49rem, and "On this page". Space separates them, not lines. Code, demos and tables use the full column; sentences stop earlier. The whole layout, header included, stops at 1440px and centers, like the landing page.

The landing page scales with the window and stops at 1440px. Section headings sit at the left with one or two sentences at the right, in one column at 900px and below.

Docs breakpoints are 30rem (480px, phones) and 50rem (800px, wide layout). The playground's controls move under the loader when its screen is narrower than 40rem. Long code lines wrap instead of being cut off.

## Components

### Keys (a choice of one)
Framework tabs, AI states and other short choices are a row of outlined keys, 40px tall, 7px apart (`.site-keys`). The chosen key fills with ink.

### Buttons
Primary is filled with ink; ghost is outlined on paper and turns pale under the pointer (`.site-button`). Both are 44px tall. Small actions, such as Copy, are underlined words.

### Fields
Selects are outlined, 44px tall, with the site's own arrow. Sliders and checkboxes are the browser's, in ink. Help sits under the field in gray; a warning is bold ink.

### Code
A pale blue panel with no outline, green ink for the code, and an outlined copy button in its corner. A file name sits on its own pale tab.

### Notes
An outlined pale panel with a Big Shoulders title and no icon. Notes, tips and warnings look the same; the title says which it is.

### Tables and steps
Ruled in ink at the head and foot, with thin rules between rows. Numbered steps have large ink numbers with an ink rule between steps, like the landing page's three.

### Navigation
- **Header:** the name, search, GitHub, "Pause motion" and the theme menu, over a perforated ink rule.
- **Contents:** the current page fills with ink.
- **On this page:** the current section is bold and underlined.
- **Previous and next:** two halves of one outlined frame.
- **Phone menu:** "Pause motion", the theme menu and GitHub come first, above the docs links, so the way to stop the page's motion is never below twenty links.

### The robot in the docs
`Held.astro` wraps each live demo in dotted figure paper, with the robot looking over the top of the screen and holding its sides. On phones there's no room for the hands. Its eyes follow the demo's loader: up to think, across to search, down to write, smiling when done, flat after an error. They glide between looks (0.34s), and the lids close first when they become a smile or a flat line (0.46s).

Use it only for a live demo that goes through the states. Small samples, such as one loader or a row of them, go in a pale or outlined box.

### Landing page: the robot
The first figure is an example chat on the robot's screen. The robot stands behind the screen, looks over the top and holds the frame with both hands; its fingers rest on the frame and never touch the chat or its buttons. Its eyes work as they do in the docs.

- The chat plays one answer by itself. Choosing a state stops that, and "Play it through" starts it again.
- The screen is only as tall as the chat. It opens over 0.5s when a line is added, and the robot rises with it. On phones the figure keeps room for the tallest chat, so the page below never moves.
- The loader is `decorative` until someone uses the chat, so the page says nothing on load.

### Landing page: the opened screen
The accessibility section shows the same robot from the side, with its screen in four parts that slide apart: the robot, screen reader announcements, reduced motion and the front. It opens the first time it's in view and speaks one answer. The switch holds its loader still, and "Replay animation" plays it again.

Under reduced motion nothing on the page plays by itself, the screen changes height at once, the figure starts open, and the button says "Play the announcements".

### Landing page: the closing section
Reversed, white on ink, with a white focus outline.

## Do's and Don'ts

### Do:
- **Do** use ink for links, focus, outlines and chosen controls, and live for loaders.
- **Do** record the contrast ratio next to any new color, in both themes.
- **Do** show a chosen option by filling it, not only by changing its weight.
- **Do** make every control in the header, demos and landing page at least 40px tall.
- **Do** keep a demo's size fixed across its states: reserve space for the longest message instead of letting the page move.
- **Do** keep every state legible in forced-colors mode, where fills disappear: a chosen key uses the system's Highlight color there.
- **Do** make a control's accessible name start with its visible text ("Copy install command"), so voice-control users can say what they see. An icon with no text needs a name of its own.
- **Do** keep the site to one tab stop per group of keys, with arrow keys inside it.

### Don't:
- **Don't** add a fourth color, or give done and error colors of their own.
- **Don't** use AI-product decoration: purple gradients, neon glows, sparkles or shimmer.
- **Don't** put shadows on anything. The edge under the robot's screen is part of the drawing.
- **Don't** round the corners of panels, buttons or fields outside the robot's screen.
- **Don't** mark anything with a bar down one side.
- **Don't** put an eyebrow or kicker label above a heading.
- **Don't** set headings or labels in all caps or with letter-spacing.
- **Don't** put the robot on pages with nothing live to hold. It's there to show a loader working, not to decorate.
- **Don't** lay out a section as a row of same-size feature cards. Show the thing working, or split by audience.
- **Don't** restyle the built-in loaders' shapes. They're fixed by the stable API; new ones are added, never swapped in.
