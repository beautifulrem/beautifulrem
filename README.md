<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/title-dark.svg">
  <img src="assets/title-light.svg" width="100%" alt="A sheet of animation layout paper with the title beautifulremi. The note beside it reads: “Hey, where am I?” Hong Kong.">
</picture></p>

Two big projects: a Mac app that supervises coding agents and checks their work before I do, and a web UI for generating images with anime models. The rest is smaller. Most of it runs on your own machine and stores its state in SQLite.

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cuts-dark.svg">
  <img src="assets/cuts-light.svg" width="100%" alt="A storyboard strip of four sketched frames, numbered to match the projects below.">
</picture></p>

**1 · [tower](https://github.com/beautifulrem/tower)**<br>
A macOS app for running several coding agents at once. Each one gets a goal with acceptance criteria and its own sandbox, and Tower re-runs those criteria itself, in a clean checkout, before anything shows green.<br>
<sub>Rust, Tauri 2, SolidJS · <!-- figures:tower -->616 stars · 97 forks<!-- /figures --></sub>

**2 · [forge-neo-remi](https://github.com/beautifulrem/forge-neo-remi)**<br>
Stable Diffusion WebUI Forge Neo with the Gradio UI removed and a React one written in its place. It adds a persistent job queue and a REST API, and targets Anima, an anime model family, before anything else. The inference runtime is still shared with upstream.<br>
<sub>Python, FastAPI, React 19 · <!-- figures:forge-neo-remi -->607 stars · 99 forks<!-- /figures --></sub>

**3 · [iwara-search](https://github.com/beautifulrem/iwara-search)**<br>
A self-hosted metadata index and boolean search for Oreno3D, an index of Iwara videos (adult content), on a single SQLite file. FTS5's trigram index cannot match fewer than three characters, so a second index handles one- and two-character CJK queries.<br>
<sub>Python, SQLite FTS5 · <!-- figures:iwara-search -->467 stars · 6 forks · v0.3.0 on 2026-11-25<!-- /figures --></sub>

**4 · [pi-sakura-cyberdeck](https://github.com/beautifulrem/pi-sakura-cyberdeck)**<br>
A Sakura Macaron visual pack for the [Pi](https://pi.dev) coding agent: a pastel theme, a cyberdeck header and framed tool cards. No runtime dependencies. This page borrows its colours.<br>
<sub>TypeScript · <!-- figures:pi-sakura-cyberdeck -->38 stars · 6 forks · v1.5.2 on 2026-11-18<!-- /figures --></sub>

**Elsewhere**<br>
Patches merged upstream: macOS support and five more in [AiNiee](https://github.com/NEKOparapa/AiNiee/pulls?q=is%3Apr+author%3Abeautifulrem+is%3Amerged), two in [Anima-Standalone-Trainer](https://github.com/gazingstars123/Anima-Standalone-Trainer/pulls?q=is%3Apr+author%3Abeautifulrem+is%3Amerged), and one each in [sd-webui-forge-classic](https://github.com/Haoming02/sd-webui-forge-classic/pull/1381), [Kaku](https://github.com/tw93/Kaku/pull/282) and [Pake](https://github.com/tw93/Pake/pull/967).<br>
Six hackathon builds in 2026: [zeceipt](https://github.com/beautifulrem/zeceipt), [regent](https://github.com/beautifulrem/regent), [PactFuse](https://github.com/beautifulrem/PactFuse), [playbook-redline](https://github.com/beautifulrem/playbook-redline), [flapvenue](https://github.com/beautifulrem/flapvenue) and [Nulla](https://github.com/beautifulrem/Nulla). Three of them (PactFuse, playbook-redline, zeceipt) make an agent or a wallet show proof before a payment goes through.<br>
[FinSight](https://github.com/beautifulrem/FinSight), a team project: a research agent for China A-shares that checks every number in its answer against the evidence it cites. Written up as a chapter in *Digitalization and Management Innovation V* (IOS Press, 2026), [doi:10.3233/FAIA261107](https://doi.org/10.3233/FAIA261107).

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/timesheet-dark.svg">
  <img src="assets/timesheet-light.svg" width="100%" alt="A timesheet with one row per project and rows for hackathon builds and upstream patches. The caption below explains the marks.">
</picture></p>

<sub><!-- figures:window -->March to November 2026<!-- /figures -->: a line from the day each repository was created to its last push, a tick for every release, a ring for every hackathon build, a dot for every patch merged upstream. All of it, and the figures above, was read from the GitHub API on <!-- figures:date -->2026-11-27<!-- /figures --> by [a script](scripts/update-figures.mjs). Everything else is my own claim.</sub>

<sub>简体中文文档：[tower](https://github.com/beautifulrem/tower/blob/main/README.zh-CN.md) · [forge-neo-remi](https://github.com/beautifulrem/forge-neo-remi/blob/remi/README.zh-CN.md) · [iwara-search](https://github.com/beautifulrem/iwara-search/blob/main/README.zh-CN.md) · [pi-sakura-cyberdeck](https://github.com/beautifulrem/pi-sakura-cyberdeck/blob/main/README.zh-CN.md)</sub>
