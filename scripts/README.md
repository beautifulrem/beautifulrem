# Maintaining the profile

The profile is `README.md` plus three animated SVG panels in `assets/`. All of it is drawn by the scripts here. Nothing is loaded from a third-party service and there is nothing to install.

| File | What it is |
|---|---|
| `render.mjs` | Reads GitHub, draws the panels, refreshes the star counts in `README.md` |
| `deck.mjs` | Header: the name on a dot-matrix display, a shell typing two commands, the mascot |
| `agents.mjs` | Four agents looping through running → says done → re-running checks → verified |
| `grid.mjs` | The contribution calendar with the mascot walking underneath |
| `kit.mjs` | Window frame, monospace text, pixel art, sprites, animation plumbing |
| `palette.mjs` | Tokyo Night plus Claude's orange |
| `config.mjs` | The account and the four projects |
| `check.mjs` | Fails if a panel could not render on github.com |

## Redraw

```bash
GH_TOKEN=$(gh auth token) npm run render
```

```bash
npm run check
```

`render` reads star counts and the public contribution calendar, and writes only what changed. If a request fails it writes nothing. The `render` workflow runs the same command every Monday.

To look at a moment of the animation as a still:

```bash
GH_TOKEN=$(gh auth token) node scripts/render.mjs --freeze=5 --out=/tmp/stills
```

## Rules the panels follow

- Animation sits behind `prefers-reduced-motion`. With motion off, every panel rests fully drawn.
- No scripts, no outside fonts or images: GitHub serves SVG under a policy that blocks them. Text uses the system monospace font on a fixed character grid.
- Each panel is 640 units wide so its text stays legible when the README column narrows to 293 px on a phone.

## Credits

- Colours: [Tokyo Night](https://github.com/folke/tokyonight.nvim).
- The mascot is Claude's, redrawn as pixels from the Claude Code welcome screen. It belongs to Anthropic. This profile is not affiliated with or endorsed by Anthropic.

## Notes

- GitHub disables scheduled workflows after 60 days without repository activity. If the Monday run stops, re-enable it under Actions.
- A committed SVG can take about five minutes to refresh on the profile page.
- GitHub assigns each contribution to a day in the timezone of whoever asks. The workflow asks in UTC; a run from your own machine uses your timezone and can move a few cells by one day. Both are correct; the workflow's version is the one that stays.
