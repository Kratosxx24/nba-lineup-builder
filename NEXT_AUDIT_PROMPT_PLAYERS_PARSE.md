# PLAYERS.JS MONSTER PARSE — paste this whole file as your prompt

---
## WHO YOU ARE IN THIS SESSION
You are doing a full data-quality pass over `players.js` — the ~947-row CSV
that is the entire historical record for the NBA lineup-builder game at
`/Users/andersonpark/NBA Video Game App/NBA Lineup Builder (GitHub - Active)`.

This is **not** a balance-tuning session. Three prior rounds already tuned the
*engine* that turns stats into function ratings (archetype baselines, TS/RPG/APG
floors, synergy thresholds, rim-protection floors). This round assumes the
engine is roughly right and instead asks: **is the underlying data — the raw
stat lines, positions, archetypes, and the ~7%-coverage meta file — actually
correct?** A perfectly tuned engine fed a wrong stat line still produces a
wrong player.

Treat NBA history as a first-class input, equal to the code. If a row says a
player averaged 7.0/3.6/3.4 and you know their real season was 9.5/4.0/7.4,
that is a bug in the database, not a modeling choice.

**Era normalization is explicitly LOW PRIORITY for this pass** — the user does
not want a deep pace/league-environment adjustment layer built. A light sanity
check (flag anything absurd) is fine; do not propose or build era-normalization
machinery unless something jumps out as badly broken.

---
## THE ARCHITECTURE (read these first)
| File | Role |
|---|---|
| `players.js` | ~947 player-seasons as a CSV string. **The subject of this audit.** |
| `players-meta.js` | Hand-tuned analytical attributes (1–10 scale: shotBlocking, perimeterDef, rebounding, passVision, shotCreation, finishing, shooting, postScoring, ballHandling, athleticism, motor, iq, clutch, elasticity, usageZone, transitionGear, flags). Only ~59 entries — under 7% coverage. |
| `players-voice.js` | Prose/personality + per-player function `overrides`. |
| `scouting-knowledge.js` | The engine that turns `players.js` rows into 8-function profiles. Already audited three times — treat as correct unless a data row proves otherwise. |
| `balance.js` | `OVR_OVERRIDES`, `PANTHEON_TIER`, `HARD_LOCKS`. |
| `player-audit.js` | **Use this.** A read-only console tool (`PlayerAudit.inspect(name)`, `PlayerAudit.checkConsistency()`) that pulls every layer's special-casing for a player into one place. Load order: after script.js/balance.js/players-meta.js/players-voice.js/scouting-knowledge.js/player-matchups.js. |

### The CSV schema
```
eraTeam, name, pos, cost, ppg, rpg, apg, usg%, ts%, ws/48, off, def, archetype, teamKey
```
No 3PA, no 3P%, no BLK, no STL, no TOV, no MPG, no FTr. That's a known,
accepted structural limitation (see prior audit's item 5) — **not** something
to fix in this pass. What you're checking here is whether the fields that DO
exist are *accurate*, not whether more fields should be added.

---
## WHAT PRIOR ROUNDS ALREADY FOUND AND FIXED (do not re-flag)
- Two position fixes: Eric Snow '01 76ers and Chucky Atkins '07 Nuggets were
  both listed `PF` — both are point guards. Fixed.
- 28 archetype relabels across 21 findings (Michael Redd '04, Cedric Ceballos
  '93, Vince Carter '10, Jeff Hornacek '96+'97, Danny Ainge '86+'87, B.J.
  Armstrong '95, Antoine Walker '02, Dwyane Wade '13, Blake Griffin '15, Jamal
  Mashburn '00+'03, Manu Ginóbili '09, Larry Bird '86, Magic Johnson '87, Jaren
  Jackson Jr. '22, Bill Laimbeer '89+'90, Marcus Camby '06+'07, Andrei
  Kirilenko '04+'07, Dillon Brooks '22, Gerald Wallace '07+'09, Stephen
  Jackson '08, Ron Artest '06). Fixed.
- A broader positional-coherence sweep in round 3 surfaced 21 more candidates;
  all were inspected and judged defensible. Don't re-run that exact sweep from
  scratch — but if your independent pass surfaces a different set, that's new
  information, report it.
- Gary Payton's multi-season archetype progression was inspected in round 3
  and found defensible — take it off the suspect list unless you find new
  evidence.
- Engine-side fixes (synergy thresholds, rim-protect floors, TS/RPG/APG-based
  floors and ceilings, the flat-baseline-per-archetype problem for spacing)
  are all done. Do not re-propose changes to `ARCHETYPE_FUNCTIONS` baselines
  or the floor/ceiling mechanisms in `scouting-knowledge.js` — that's out of
  scope for this pass unless a data fix you make *reveals* a new baseline
  problem, in which case name it explicitly as a separate follow-up, don't fix
  it inline.

---
## THE ACTUAL WORK FOR THIS SESSION

### 1. Stat-line verification (the core task)
Go row by row — or at minimum, row by row for every player-season you have
any reason to doubt — and check `ppg/rpg/apg/usg%/ts%/ws48` against real
recorded stats for that season. Known starting point: **Eric Snow '01 76oers**
row reads 7.0/3.6/3.4; his real 2000-01 season is roughly 9.5/4.0/7.4 — this
was flagged twice and never verified. Start there, then widen out.

Prioritize:
- Every player named in the prior rounds' "Tier-2/3, never applied" list
  (Pippen '91/'92/'93/'96, Payton '93/'94/'96 [defensible per above, but worth
  a stat-line check even if archetype is fine], Steve Nash '05, Kiki
  Vandeweghe '88, Darrell Griffith '84, James Harden '11, Rashard Lewis '09 vs
  '10, Zydrunas Ilgauskas '10, Bill Wennington '96/'98, David West '17, Kenyon
  Martin '02/'03, James Worthy '88, Joe Dumars '89/'90, Deron Williams '07,
  Rodney Hood '19, Norman Powell '19, Richard Jefferson '02/'03, Jimmy Butler
  '21/'22/'23, Michael Redd '06).
- All 947 rows' `ppg/rpg/apg` for basic plausibility (a stat line that doesn't
  match any real season for that player, or that's wildly inconsistent with
  known career norms, is worth flagging even without an exact source check).
- Any row where `usg%` or `ts%` looks miscoded (e.g., entered as a decimal
  when the column is meant to be a whole percent, or vice versa — check the
  column's own internal consistency across all 947 rows first, since a unit
  mismatch would be systematic and easy to catch statistically before doing
  any individual lookups).

### 2. Duplicate / near-duplicate season detection
Programmatically find rows that are exact or near-exact duplicates (same
name, same or adjacent era, same stat line) — these could be copy-paste
errors from data entry, not real distinct seasons. Report every candidate
with both full rows side by side.

### 3. Multi-season archetype coherence
For every player with 2+ rows in the database, list their full archetype
progression across seasons in chronological order. Flag any player who swings
across 3+ different archetypes without an obvious real-world reason (a real
trade, a real role change, a real physical decline/improvement). This is
mechanical — script it, don't eyeball 947 rows by hand.

### 4. Positional coherence, round 2
Re-run a position/archetype/stat-line contradiction sweep independently (a
PG-tagged archetype on a listed `C`, a `rpg` of 12 on a player listed `PG`,
etc.) — round 3's sweep found 21 candidates and cleared all of them, but do
your own pass and see if you agree, since "defensible on inspection" is a
judgment call worth a second opinion.

### 5. `off`/`def` rating calibration
These two hand-set 10–51 numbers drive everything downstream (`offF`, `defF`,
`usgF` in `scouting-knowledge.js`). Nobody has audited them across the whole
dataset. Check for systematic miscalibration by group:
- bigs vs. guards vs. wings
- old-era rows (pre-1990) vs. modern rows
- low-minute/bench-labeled players vs. starters
Use `ts%` and `ws/48` as a rough independent-of-the-rating cross-check on
`off`, and there is no independent cross-check available for `def` in this
schema — say so explicitly rather than inventing one.

### 6. `players-meta.js` coverage gap
Only ~59 of 947 rows (under 7%) have a hand-tuned meta entry. Identify and
rank the **50 players/seasons** where the archetype-derived profile is
*furthest* from a reasonable real-world read (i.e., where a meta override
would most change the outcome and most improve accuracy) — this is exactly
the kind of judgment call the engine audits flagged for Porziņģis, done
systematically instead of one name at a time. This ranked list is a proposal
for future meta entries, not something to write yourself this round.

### 7. `players-meta.js` — audit the ~59 entries that already exist
Coverage gap (item 6) is about who's *missing*. This is about whether the
players who already have a hand-tuned entry are *tagged correctly*. For every
existing entry in `PLAYERS_META`:
- Check every numeric field (shotBlocking, perimeterDef, rebounding,
  passVision, shotCreation, finishing, shooting, postScoring, ballHandling,
  athleticism, motor, iq, clutch) against real-world knowledge of that
  player/season — these are hand-typed 1–10 judgment calls, and hand-typed
  numbers are exactly where transposition errors and stale copy-paste (a
  season-specific override that's actually just the base-entry values
  unchanged) creep in.
- Check `elasticity`, `usageZone`, and `transitionGear` for internal
  consistency — e.g. does a player flagged `usageZone: 'post'` also carry a
  `shotCreation` that makes sense for a post player, does `transitionGear`
  roughly track the archetype's real pace profile.
- Check the `flags` object (e.g. `noOffball`) for any player where the flag
  looks like it was copied from a similar player rather than verified for
  that specific one.
- Flag any base entry (no `|'YY Team` suffix) that's being applied across
  multiple very different seasons for the same player where a season-specific
  override should exist instead (the Kevin Durant pattern already in the file
  — base entry plus a `'17 Warriors`-style override — is correct; the bug
  case is a player whose game changed materially across seasons but who only
  has one flat entry).

### 8. `players-voice.js` — tagging and override audit
This file carries two different kinds of content and both need a look:
- **The prose/personality blurbs**: skim for factual claims about a player's
  game (playing style descriptions, era, team, achievements) that are
  flatly wrong — this is not a tone/style review, only a correctness pass.
- **The per-player function `overrides`**: these are absolute overrides on
  top of everything the engine computes, so an error here is the single
  highest-leverage place a wrong number can hide — it cannot be corrected by
  any floor, ceiling, or archetype fix elsewhere in the pipeline. For every
  override, check (a) does the overridden value match real-world knowledge of
  that player/season, and (b) is there a clear reason an override was needed
  at all (i.e. does the archetype-derived value it's replacing actually look
  wrong without it) — an override with no discernible reason is worth
  flagging even if the final number happens to be defensible, since it may be
  masking a baseline problem elsewhere that will resurface for other players
  sharing that archetype.
- Cross-check every player who appears in **both** `players-meta.js` and
  `players-voice.js` overrides for the same function (e.g. both files trying
  to set `rimProtect` for the same player/season) — report any case where the
  two disagree, since one of them is then silently losing to the other in
  application order and neither may be the intended final value.

### 9. Light era sanity check (low priority — do not build machinery)
Spot-check whether any 1960s–80s rows produce absurd outputs given the
already-audited engine (e.g., an unreasonably high or low function rating that
wouldn't happen for a comparable modern player). Report anything genuinely
alarming; otherwise a clean "checked, nothing alarming" is a fine outcome. Do
not propose a normalization layer.

---
## THE HARNESS
None of the app files are Node modules and there's no test suite, but
everything loads in a `vm` context:
```js
const fs=require('fs'), vm=require('vm');
const d='/Users/andersonpark/NBA Video Game App/NBA Lineup Builder (GitHub - Active)/';
function boot(){
  const ctx={window:{},console,Math,Object,Array,JSON,Set,Map,String,Number,
             Boolean,RegExp,Date,isNaN,parseFloat,parseInt,
             document:{addEventListener(){}}};
  ctx.window.window=ctx.window; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(d+'balance.js','utf8'),ctx);
  ['players-meta.js','players-voice.js','scouting-knowledge.js','players.js'].forEach(f=>
    vm.runInContext(fs.readFileSync(d+f,'utf8'),ctx));
  return ctx;
}
```
Gotchas learned the hard way in prior rounds:
- Top-level `const` in a vm script does **not** attach to the context object.
  Append `\n__X = SomeConst;` to a copy of the source if you need to pull a
  const out for direct inspection.
- The CSV variable is named `PLAYER_CSV` (singular), not `PLAYERS_CSV` —
  `players.js` exposes it as a template literal; split on `\n` and drop
  comment/blank lines before parsing columns.
- `PlayerAudit` (from `player-audit.js`) is a ready-made cross-layer
  inspector — load it last in the same context and use
  `PlayerAudit.checkConsistency()` and `PlayerAudit.inspect(name)` instead of
  re-deriving cross-file lookups by hand.
- For "does this stat line look real" checks, you do not have live internet
  access to a stats database inside the vm — do external lookups (WebSearch /
  your own basketball knowledge) for the specific flagged players, and be
  explicit in the report about which stat-line claims are verified against a
  real source vs. flagged as "looks implausible, not independently confirmed."

---
## DELIVERABLE — THIS IS THE IMPORTANT PART
Output a **long, data-dense report**, not a narrative summary. Structure it as
tables wherever you have row-level data — this report should read like a data
audit, not a prose essay. Specifically:

- **One big table for stat-line findings**: columns = Player | Season/Team |
  DB value (ppg/rpg/apg/usg/ts) | Real value (if verified) | Source confidence
  (verified / plausible-but-unconfirmed / unable-to-check) | Recommended fix.
- **One table for duplicate/near-duplicate candidates**: both full rows side
  by side, with a similarity note.
- **One table per player with 3+ archetypes across seasons**: season | team |
  archetype | ppg/rpg/apg/usg/ts | your read (defensible role change /
  unexplained swing).
- **One table for the off/def calibration check**: group (e.g. "pre-1990
  bigs") | n | mean off | mean def | mean ts | mean ws48 | flag if the group
  looks systematically off relative to others.
- **One ranked table for the top-50 meta-coverage-gap candidates**: rank |
  player/season | archetype | why the derived profile likely misses reality |
  which meta field(s) would help (shotBlocking / perimeterDef / shooting /
  etc.) | rough suggested value.
- **One table for existing `players-meta.js` entry findings**: player/season |
  field | current value | your read | confidence | recommended fix (or "no
  issue found" isn't a row — only list entries with an actual finding).
- **One table for `players-voice.js` override findings**: player/season |
  function | overridden value | your read | reason for the override found in
  context (yes/no/unclear) | recommended fix.
- **One table for meta/voice cross-file conflicts**: player/season | function
  | `players-meta.js` value | `players-voice.js` override value | which one
  is actually winning in application order | your read on which is right.
- **A short prose section only for**: era spot-check findings (item 9), and a
  final "what I did not check" honesty section.

Group every table's rows by confidence (certain / worth-a-look / speculative)
so the user can scan for the high-confidence fixes first. Do not apply any
changes to `players.js`, `players-meta.js`, or any other file this round —
this is a report-only pass, exactly like the prior engine-audit rounds. The
user will decide what to apply after reading the report.

Be honest and specific about what you verified against a real source versus
what you flagged on pattern-matching or plausibility alone — do not blur that
distinction anywhere in the report.
