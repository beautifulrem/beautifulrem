# Maintaining the profile

The profile is `README.md` plus six SVG files in `assets/`. Nothing is loaded from a third-party service.

| File | What it is | Who writes it |
|---|---|---|
| `README.md` | The text. Figure lines sit between `<!-- figures:… -->` markers. | You; the markers by `update-figures.mjs` |
| `assets/title-*.svg`, `assets/cuts-*.svg` | Title sheet and storyboard strip | `build-assets.mjs`, by hand |
| `assets/timesheet-*.svg` | The last twelve months | `update-figures.mjs`, weekly in CI |
| `scripts/config.mjs` | Which repositories are shown | You |
| `scripts/palette.mjs` | Colours of the day and night sheets | You |
| `scripts/lettering.json` | Outlined words for the timesheet | `build-assets.mjs` |

## Refresh the facts

```bash
GH_TOKEN=$(gh auth token) npm run figures
```

Reads stars, forks, releases, first and last push dates and merged upstream pull requests, then rewrites the figure lines and the timesheet. It reads public fields only and writes nothing if a request fails. The `figures` workflow runs the same command every Monday and commits only when something changed.

## Change the art or the projects

```bash
npm install
npm run build:assets
npm run figures
npm run check
```

Edit `config.mjs` to change the four cuts, `build-assets.mjs` to change a sketch, `palette.mjs` to change a colour. `build-assets.mjs` downloads its two typefaces into `scripts/.fonts/` (git-ignored) on first run and converts all lettering to outlines, so the SVGs carry no font.

`npm run check` fails if an SVG could not render on github.com, if the README points at a missing or outside image, or if a sheet colour is too faint on its paper.

## Credits

- Palette: Sakura Macaron, from [pi-sakura-cyberdeck](https://github.com/beautifulrem/pi-sakura-cyberdeck).
- Typefaces, both under the SIL Open Font License 1.1: [Kiwi Maru](https://fonts.google.com/specimen/Kiwi+Maru) by Hiroki-Chan, [Klee One](https://fonts.google.com/specimen/Klee+One) by Fontworks.

## Notes

- GitHub disables scheduled workflows after 60 days without repository activity. If the Monday run stops, re-enable it under Actions.
- `<picture>` switches the day and night sheets with the GitHub theme. The GitHub mobile app may always show the day sheet.
- A committed SVG can take about five minutes to refresh on the profile page.
