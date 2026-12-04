# NBA Ultimate Lineup Builder

![NBA Ultimate Lineup Builder screenshot](.github/screenshot.png)

Build all-time five-man lineups and find out what a real scout would say about them.

**Live:** https://court-vision.codexcanon.workers.dev/lineup/

## What's in it

- **Lineup Builder** — pick any five players from the all-time pool; the engine grades
  fit, spacing, shot creation, defensive coverage, and rebounding.
- **Scouting report** — a written report card in a scout's voice, driven by a
  principle engine (`scouting-knowledge.js`) rather than canned text.
- **Draft Duel** — share one board of twenty cards with a rival: snake-draft against one of
  three AI GMs, or pass and play against a friend. The two fives then play a best-of-7
  decided by Dominance Rating, with trait swings game by game.
- **Gauntlet** — build under a budget and take one lineup through four best-of-7 series
  against curated historical teams, ending on an elite one.
- **Compare Mode** — save lineups and rank 2–6 of them at once on one board:
  category small-multiples, a team-function heatmap, roster grids, superlatives,
  full scout reads per lineup, and head-to-head matchup edges when exactly two
  are selected.
- **Dynasty Roulette** (`conference.js`) — every spot is its own spin of franchise and
  decade; you draft one player from what comes up.

## Running it locally

Pure static HTML/CSS/JS — no build step, no dependencies. Any static server works:

```bash
python -m http.server 8777
```

Then open http://localhost:8777.

**Testing in a browser:** load the app with `?mute=1` (e.g. http://localhost:8777/?mute=1)
so no sound plays on the machine running the test. The choice is saved, and pages
driven by automation (`navigator.webdriver`) are always muted. The speaker button in
the top bar turns sound back on.

Opening `index.html` directly via `file://` mostly works, but a server is safer for
consistent module and asset loading.

## Deployment

The builder is served by Court Vision at https://court-vision.codexcanon.workers.dev/lineup/.
Court Vision's `scripts/sync-lineup.py` copies the runtime files from this repo's `main`
into its `public/lineup/` and deploys from there. GitHub Pages is off, so pushing here
deploys nothing by itself.

## Layout

| File | Role |
| --- | --- |
| `index.html` | Single-page shell for every mode |
| `script.js` | App bootstrap, UI wiring, lineup state |
| `players.js` | Player database (real stats + tunable ratings) |
| `players-meta.js`, `players-voice.js` | Player metadata and voice lines |
| `scouting-knowledge.js`, `scouting-voice.js` | Report-card principle engine and prose |
| `lineup-compare.js`, `lineup-intangibles.js` | Saved-lineup storage, fit/spacing/intangible scoring, scout write-ups |
| `compare.js` / `compare.css` | Compare Mode — N-way ranked board on top of `lineup-compare.js`'s pipeline |
| `duel.js` / `duel.css` | Head-to-head mode |
| `gauntlet*.js` / `gauntlet.css` | Gauntlet mode, config, and opponent teams |
| `conference.js` | Dynasty Roulette |
| `balance.js` | Rating overrides, champion list, real records, glue players |
| `styles.css` | Design tokens and all shared styling |
| `court-vision.css` | Court Vision skin (loaded last): top bar, panels, chips, type, light-mode contrast fixes. Visual only |
