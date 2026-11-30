# Maintaining the profile

The profile is nine animated SVG panels in `assets/`, laid out by `README.md`. Each exists twice: `name.svg` for dark pages and `name-light.svg` for light ones. All of them are drawn by the scripts here. Nothing is loaded from a third-party service and there is nothing to install.

| File | What it draws |
|---|---|
| `render.mjs` | Reads GitHub and writes every panel |
| `deck.mjs` | Header: the name on a dot-matrix display, a shell typing two commands |
| `card.mjs` | One project card, two lines; four are made |
| `stats.mjs` | Overview (rolling figures, share of pull requests merged) and the language ring |
| `city.mjs` | The contribution year as isometric blocks, a curtain of light crossing them with the mascot and companions, the year's total, the last 31 days |
| `interests.mjs` | Research interests as a row of chips, with a small network at the end |
| `kit.mjs` | Frame, Gohu text, rolling numbers, sprites, animation plumbing |
| `icons.mjs` | The Octicons in use |
| `gohu.json` | GohuFont uni14 as 8 × 14 bitmaps |
| `palette.mjs` | The two themes: Tokyo Night for dark pages, its day variant for light ones, plus Claude's orange |
| `config.mjs` | The account, the motto, the four project cards, what `ls work/` lists, the interests; tints are names of palette colours |
| `check.mjs` | Fails if a panel could not render on github.com |

## Redraw

```bash
GH_TOKEN=$(gh auth token) npm run render
```

```bash
npm run check
```

`render` reads stars, followers, pull requests, language sizes and the public contribution calendar, and writes only what changed. If a request fails it writes nothing. The `render` workflow runs the same command every day at 03:23 UTC, so a number on the profile can be up to a day old; run the workflow by hand (Actions, render, Run workflow) to refresh it sooner. GitHub serves the images with a five-minute cache.

To look at a moment of the animation as a still:

```bash
GH_TOKEN=$(gh auth token) node scripts/render.mjs --freeze=9 --out=/tmp/stills
```

## Change what it says

Edit `config.mjs` (motto, projects, interests) and redraw. If a panel is added or renamed, list it in `README.md`; `check` fails when a panel is drawn but not shown.

## The font

Every letter is GohuFont uni14, in its 8 × 14 cell: 11 rows above the baseline and 3 below. An SVG shown as an image cannot load a font, and visitors do not have Gohu installed, so the glyphs are stored as bitmaps in `gohu.json` and drawn. Zpix is the fallback for Chinese; no panel has Chinese text yet, so it is not embedded. To add characters:

```bash
npm install --no-save opentype.js
```

```bash
node scripts/dev/build-font.mjs ~/Library/Fonts/GohuFontuni14NerdFontMono-Regular.ttf
```

## Light and dark

`README.md` wraps every panel in a `<picture>`: the light file is offered to light pages and the dark file is the `<img>`. GitHub picks by the visitor's GitHub theme, not only by the system setting. Both sets come from the same drawing code; `palette.mjs` holds what differs. On the light panel dark things are the lit ones: the busiest day is the deepest roof, the gleam on the name is a deeper orange, and the dots do not glow. Lettering colours are checked at 4.5:1 against the panel of their own theme, so a colour added to one theme needs its counterpart in the other.

## Rules the panels follow

- Animation sits behind `prefers-reduced-motion`. With motion off, every panel rests fully drawn.
- No scripts, no outside fonts or images: GitHub serves SVG under a policy that blocks them.
- Full panels are 794 units wide and cards 394, both at about 1.065 px per unit on a desktop profile, so a line of text is 15 px tall and the whole profile is about 770 px high. Cards are given a pixel width in `README.md`, so two sit side by side on desktop and they stack on a phone.
- Entrances play once, when the page loads, and then rest. They are short and staggered, never all at once: the display powers on, the shell types at an uneven pace, numbers roll in 60 ms apart and settle, rings and the line chart draw, each language swatch pops a beat after its arc.
- Only ambient motion repeats, and it stays small: the cursor, a dozen sparks each on its own clock, dots that breathe at different rates, a slow orbit, the walk through the city. No running lights.
- One set of easing curves (`EASE` in `kit.mjs`): arrivals decelerate, departures accelerate, loops breathe on a sine. Nothing that moves in space is linear except the steady walk.
- In the city a block never changes shape. It is lowered through the ground, which clips it, and raised again: a small lift before the drop, a fast drop, a slower rise that overshoots and settles, then a glint on the roof. The days of a week follow one another by 50 ms.
- Depth in the city is the painter's algorithm, because SVG has no depth buffer: weeks are drawn far to near and the curtain of light exists once per week, in between, with only the copy at its current depth visible. Blocks nearer the viewer cover it; blocks behind show through it.

## Credits

- Colours: [Tokyo Night](https://github.com/folke/tokyonight.nvim).
- Font: [GohuFont](https://font.gohu.org/) by Hugo Chargois, WTFPL.
- Icons: [Octicons](https://github.com/primer/octicons) by GitHub, MIT.
- The mascot is Claude's, redrawn as pixels from the Claude Code welcome screen. It belongs to Anthropic. This profile is not affiliated with or endorsed by Anthropic.

## Notes

- GitHub disables scheduled workflows after 60 days without repository activity. If the daily run stops, re-enable it under Actions.
- A committed SVG can take about five minutes to refresh on the profile page.
- GitHub assigns each contribution to a day in the timezone of whoever asks. The workflow asks in UTC; a run from your own machine uses your timezone and can move a few blocks by one day. Both are correct; the workflow's version is the one that stays.
