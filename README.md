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
  decade; you draft one player from what comes up. The run is saved in the browser, so a
  refresh picks up where you left off, and no team and decade comes up twice in a run.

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
| `court-vision.css` | Court Vision skin: top bar, panels, chips, type, light-mode contrast fixes. Visual only |
| `broadcast.css`, `broadcast-art.css` | Loaded last: the shared heads, scoreboard layout, player line-cards and stat row. Visual only |
| `broadcast.js` | Card markup helpers shared by every mode (`Broadcast.identity`, `.stats`, `.kit`) and the team read |

## Screen layout

These rules hold in every mode. Check them at 1440x900, 1366x768, 1280x800 and 375x812,
in light and dark, after any layout change.

- **One head per page.** Every view has exactly one visible `h1`, in the
  Builder's poster face. Builder, Duel and Gauntlet use one compact head row
  (title plus eyebrow) that keeps its height in every state, so nothing jumps
  between intro, draft, matchup and result. Roulette's banner holds its h1 at a
  fixed height (92px on laptops, 200px on phones) in every state.
- **Builder and Roulette** stack: head (or Roulette banner), the pinned
  scoreboard (`#score-strip`, sticky under the top bar), the five roster slots
  (`--slot-h`, a fixed height), the actions, then the folded Team panel. The
  picker is dealt over the five slots on laptops, with its bar above the cards,
  and is a bottom sheet on
  phones, so opening it moves nothing.
- **One screen on laptops.** Each mode's working state fits 1280x800 and
  1440x900 without scrolling. Roulette's slots are shorter than the Builder's
  to make room for its banner. Compare is the exception: its board is a long
  report and scrolls.
- **One card.** Builder, picker, Roulette, Duel and Gauntlet cards are the same
  `.line-card` (team wash, position, season, OVR, name, club, role) with an
  always-visible PTS / REB / AST / USG% row. Pickers add one secondary line
  (STL, BLK, TS, WS/48, OFF, DEF); steals and blocks before 1973-74 are marked
  as estimates. Casual View hides OVR, role and USG%.
- **Phones.** No sideways scroll and every control at least 40x40. In the Duel
  draft the turn banner sticks under the top bar and both squads sit above the
  pool as five-chip strips.
- **Contrast** is at least 4.5:1 in both themes, including text over team
  washes. A team's wash colour is in `broadcast.js` (`kits`); check it in dark
  theme before changing it.
