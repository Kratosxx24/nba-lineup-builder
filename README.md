# NBA Ultimate Lineup Builder

Build all-time five-man lineups and find out what a real scout would say about them.

**Live:** https://kratosxx24.github.io/nba-lineup-builder/

## What's in it

- **Lineup Builder** — pick any five players from the all-time pool; the engine grades
  fit, spacing, shot creation, defensive coverage, and rebounding.
- **Scouting report** — a written report card in a scout's voice, driven by a
  principle engine (`scouting-knowledge.js`) rather than canned text.
- **Duel** — head-to-head lineup comparison with possession-level reasoning.
- **Gauntlet** — run a lineup through a ladder of historical teams.
- **Compare Mode** — save lineups and rank 2–6 of them at once on one board:
  category small-multiples, a team-function heatmap, roster grids, superlatives,
  full scout reads per lineup, and head-to-head matchup edges when exactly two
  are selected.
- **Conference / Division modes** — bracket-style runs across eras.

## Running it locally

Pure static HTML/CSS/JS — no build step, no dependencies. Any static server works:

```bash
python -m http.server 8777
```

Then open http://localhost:8777.

Opening `index.html` directly via `file://` mostly works, but a server is safer for
consistent module and asset loading.

## Deployment

GitHub Pages serves the root of `main`. Push to `main` and the live site updates
within a minute — there is no build or workflow step.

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
| `conference.js`, `division.js`, `balance.js` | Bracket modes and balance tuning |
| `styles.css` | Design tokens and all shared styling |
| `court-vision.css` | Court Vision skin (loaded last): top bar, panels, chips, type, light-mode contrast fixes. Visual only |
