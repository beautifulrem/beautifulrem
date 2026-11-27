<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/title-dark.svg">
  <img src="assets/title-light.svg" width="100%" alt="A sheet of animation layout paper with the title beautifulremi. The note beside it reads: “Hey, where am I?” Hong Kong.">
</picture></p>

I build tools for working with generative models: a desk that supervises coding agents and checks their work before I do, a workbench for drawing with anime image models, and smaller things around both. Most of it runs on your own machine and keeps its state in a SQLite file.

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cuts-dark.svg">
  <img src="assets/cuts-light.svg" width="100%" alt="A storyboard strip of four sketched frames, numbered to match the projects below.">
</picture></p>

**1 · [tower](https://github.com/beautifulrem/tower)**<br>
A macOS desk for supervising several coding agents by goal. Each goal runs in its own sandbox, and Tower re-runs the acceptance criteria itself, in a clean checkout, before anything shows green.<br>
<sub>Rust, Tauri 2, SolidJS · <!-- figures:tower -->608 stars · 97 forks · no release yet<!-- /figures --></sub>

**2 · [forge-neo-remi](https://github.com/beautifulrem/forge-neo-remi)**<br>
Stable Diffusion WebUI Forge Neo with the Gradio UI replaced by a workbench, a persistent job queue and a REST API. Anima models come first. The inference runtime underneath is still upstream's.<br>
<sub>Python, FastAPI, React 19 · <!-- figures:forge-neo-remi -->596 stars · 99 forks · no release yet<!-- /figures --></sub>

**3 · [iwara-search](https://github.com/beautifulrem/iwara-search)**<br>
A self-hosted metadata index and boolean search for Oreno3D, on a single SQLite file. It keeps two full-text indexes so that one- and two-character CJK queries work.<br>
<sub>Python, SQLite FTS5 · <!-- figures:iwara-search -->467 stars · 6 forks · v0.3.0 on 2026-11-25<!-- /figures --></sub>

**4 · [pi-sakura-cyberdeck](https://github.com/beautifulrem/pi-sakura-cyberdeck)**<br>
A Sakura Macaron visual pack for the [Pi](https://pi.dev) coding agent: a pastel theme, a cyberdeck header and framed tool cards, with no runtime dependencies. The colours on this page are its palette.<br>
<sub>TypeScript · <!-- figures:pi-sakura-cyberdeck -->38 stars · 6 forks · v1.5.2 on 2026-11-18<!-- /figures --></sub>

**Elsewhere**<br>
Patches merged upstream: macOS support and five more in [AiNiee](https://github.com/NEKOparapa/AiNiee/pulls?q=is%3Apr+author%3Abeautifulrem+is%3Amerged), two in [Anima-Standalone-Trainer](https://github.com/gazingstars123/Anima-Standalone-Trainer/pulls?q=is%3Apr+author%3Abeautifulrem+is%3Amerged), and one each in [sd-webui-forge-classic](https://github.com/Haoming02/sd-webui-forge-classic/pull/1381), [Kaku](https://github.com/tw93/Kaku/pull/282) and [Pake](https://github.com/tw93/Pake/pull/967).<br>
Six hackathon builds in 2026: [zeceipt](https://github.com/beautifulrem/zeceipt), [regent](https://github.com/beautifulrem/regent), [PactFuse](https://github.com/beautifulrem/PactFuse), [playbook-redline](https://github.com/beautifulrem/playbook-redline), [flapvenue](https://github.com/beautifulrem/flapvenue) and [Nulla](https://github.com/beautifulrem/Nulla). Mostly gates and receipts, for making an agent or a wallet show evidence before money moves.<br>
[FinSight](https://github.com/beautifulrem/FinSight), a team project: a research agent for China A-shares that checks every number in its answer against the evidence it cites. Written up as a chapter in *Digitalization and Management Innovation V* (IOS Press, 2026), [doi:10.3233/FAIA261107](https://doi.org/10.3233/FAIA261107).

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/timesheet-dark.svg">
  <img src="assets/timesheet-light.svg" width="100%" alt="A timesheet of the last twelve months, one row per project, with rows for hackathon builds and upstream patches.">
</picture></p>

<sub>The last twelve months: a line from each repository's first day to its last push, a tick for every release, a dot for every patch merged upstream. Lines, ticks and figures were read from the GitHub API on <!-- figures:date -->2026-11-27<!-- /figures --> by [a script](scripts/update-figures.mjs). Everything else is my own claim.</sub>

<sub>简体中文说明：[tower](https://github.com/beautifulrem/tower/blob/main/README.zh-CN.md) · [forge-neo-remi](https://github.com/beautifulrem/forge-neo-remi/blob/remi/README.zh-CN.md) · [iwara-search](https://github.com/beautifulrem/iwara-search/blob/main/README.zh-CN.md) · [pi-sakura-cyberdeck](https://github.com/beautifulrem/pi-sakura-cyberdeck/blob/main/README.zh-CN.md)</sub>
