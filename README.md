# Court Vision

Two basketball games built on one pool of all-time players:

- **Dynasty Roulette** (`conference.js`) — every spot is its own spin of franchise and
  decade; you draft one player from what comes up and chase 82-0. The run is saved in the
  browser, so a refresh picks up where you left off, and no team and decade comes up twice.
- **PvP Draft** (`pvp.js`) — two people, on one device or online, draft five each, then the
  fives play a best-of-7 decided by Dominance Rating, with trait swings game by game. Three
  modes: **Classic Board** (one board of 20), **Fresh Board** (a new 20 every round) and
  **Dynasty Draft** (spin a team and decade every round; both draft from it).
  **Practice** (`duel.js`) is a classic draft against one of three AI GMs.

**Live:** https://court-vision.codexcanon.workers.dev

**Retired modes.** The Lineup Builder, Gauntlet and Compare were removed to focus on these
two. The last full version is the tag `full-site-2026-12-23`: `git checkout full-site-2026-12-23`
runs it, and `git checkout full-site-2026-12-23 -- <file>` brings a file back. Roulette still
runs on the Builder's roster code (`script.js`, `#builder-view`), so parts of it remain.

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

The `court-vision` repo serves this at https://court-vision.codexcanon.workers.dev. Its
`scripts/sync-lineup.py` copies the runtime files from this repo's `main` into `game/` and
deploys from there. GitHub Pages is off, so pushing here deploys nothing by itself.

## Layout

| File | Role |
| --- | --- |
| `index.html` | Single-page shell for every mode |
| `script.js` | App bootstrap, UI wiring, lineup state |
| `players.js` | Player database (real stats + tunable ratings) |
| `players-meta.js`, `players-voice.js` | Player metadata and voice lines |
| `scouting-knowledge.js`, `scouting-voice.js` | Report-card principle engine and prose |
| `lineup-intangibles.js`, `player-matchups.js` | Clutch, IQ and matchup edges used in a series |
| `modes.js` / `home.css` | Home screen, addresses (`#roulette`, `#pvp`, `#practice`, `#guide`) and switching modes |
| `pvp-rules.js` | The PvP rules: a draft is a list of seeded actions that replays exactly. Never use `Math.random` or `sort(random)` outside `withSeed`, or two phones will disagree |
| `pvp.js` / `pvp-online.js` | PvP screens, and the connection to an online room (the server is `worker/` in `court-vision`) |
| `result.js` / `result.css` | The series result, shared by PvP and Practice: score, head to head, team totals, games |
| `guide.js` / `guide.css` | The Guide page: how each game scores a five, synergies, series traits, archetypes, players. Its amounts mirror `projectRecord`, `calcDominanceRating` and `simulate7GameSeries`; change them together. Over an online or Practice draft it opens in its own tab |
| `duel.js` / `duel.css` | Practice, and the board pieces and styles PvP shares |
| `gauntlet-config.js`, `gauntlet-engine.js`, `gauntlet.css` | Series traits, Dominance Rating, the best-of-7 simulator and result-screen styles (named after the retired mode) |
| `conference.js` | Dynasty Roulette |
| `balance.js` | Rating overrides, champion list, real records, glue players |
| `styles.css` | Design tokens and all shared styling |
| `court-vision.css` | Court Vision skin: top bar, panels, chips, type, light-mode contrast fixes. Visual only |
| `broadcast.css`, `broadcast-art.css` | Loaded last: the shared heads, scoreboard layout, player line-cards and stat row. Visual only |
| `broadcast.js` | Card markup helpers shared by every mode (`Broadcast.identity`, `.stats`, `.kit`) and the team read |

## Screen layout

These rules hold in every mode. Check them at 1440x900, 1366x768, 1280x800 and 375x812,
in light and dark, after any layout change.

- **One head per page.** Every view has exactly one visible `h1`. PvP and Practice use one
  compact head row that keeps its height in every state. Roulette's banner holds its h1 at a
  fixed height (112px on laptops, 96px in windows up to 820px tall, 124px on phones).
- **Roulette** stacks: banner, the pinned scoreboard (`#score-strip`), the five roster slots
  (`--slot-h`, a fixed height), the report button, then the folded Team panel. The picker is
  dealt over the slots on laptops, with its bar above the cards, and is a centered dialog on
  phones, so opening it moves nothing.
- **First paint.** `index.html` must already look finished before the scripts load: Home by
  default, or the mode in the address (`data-boot`).
- **One screen on laptops.** Home and each game's working state fit 1280x800 and 1440x900.
- **Steady controls.** A button keeps its place and size from one state to the next: a label that
  changes gets a fixed width, and nothing destructive goes through on one tap.
- **One card.** Roulette, PvP and Practice cards are the same `.line-card` (team wash,
  position, season, OVR, name, club, role) with an always-visible PTS / REB / AST / USG% row.
  Steals and blocks before 1973-74 are marked as estimates.
- **Phones.** No sideways scroll and every control at least 40x40. In the Duel
  draft the turn banner sticks under the top bar and both squads sit above the
  pool as five-chip strips.
- **Contrast** is at least 4.5:1 in both themes, including text over team
  washes. A team's wash colour is in `broadcast.js` (`kits`); check it in dark
  theme before changing it.
