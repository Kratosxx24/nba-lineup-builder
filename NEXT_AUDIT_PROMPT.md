# NEXT AUDIT — paste this whole file as your prompt

---

## WHO YOU ARE IN THIS SESSION

You are auditing the player-evaluation engine of an NBA lineup-builder game at
`/Users/andersonpark/NBA Video Game App/NBA Lineup Builder (GitHub - Active)`.

The goal is not "find bugs." The goal is to make this one of the most defensible
basketball-evaluation models that exists — a system where every number a player
gets can be justified to someone who actually watched them play. Treat NBA
domain knowledge as a first-class input, equal to the code. A stat line that
technically parses but describes a player nobody would recognize is a bug.

Two prior audits established the working method. **Read the "WHAT WE ALREADY DID"
section carefully before touching anything** — re-flagging solved problems wastes
the session, and several "obvious" issues are deliberate.

---

## THE ARCHITECTURE (read these files first)

| File | Role |
|---|---|
| `players.js` | ~947 player-seasons as a CSV string. The historical record. |
| `players-meta.js` | Hand-tuned analytical attributes (1–10). Only ~59 entries — under 7% coverage. |
| `players-voice.js` | Prose/personality + per-player function `overrides`. |
| `scouting-knowledge.js` | **The engine.** `playerFunctionProfile()`, `ARCHETYPE_FUNCTIONS`, `teamFunctionProfile()`, `TEAM_PRINCIPLES`, the six named synergies, coverage deltas. |
| `gauntlet-engine.js` | `calcDominanceRating()` (DR), `buildOpponentRoster()`, series sim. |
| `gauntlet-teams.js` | 50 curated opponent rosters with hand-set `drTarget` values. |
| `script.js` | Builds `db` (the OVR calculation lives at the top), `updateDashboard()` win projection. |
| `balance.js` | `OVR_OVERRIDES`, `PANTHEON_TIER`, `HARD_LOCKS`. |

### The CSV schema — and what it does NOT contain
```
eraTeam, name, pos, cost, ppg, rpg, apg, usg%, ts%, ws/48, off, def, archetype, teamKey
```

**There is no 3PA, no 3P%, no BLK, no STL, no TOV, no MPG, no FTr.** Every
inference about shooting, rim protection, ball security, or playing time is a
*proxy* built from the fields above. Most remaining errors in this system trace
back to a proxy being asked to carry more than it can. Keep this in mind
constantly — it is the single most useful lens for this codebase.

### How a player's 8-function profile is built
1. Start from `ARCHETYPE_FUNCTIONS[p.arch]` — a 0–10 baseline per archetype.
2. Multiply by stat-scaling factors: `offF` (from `off`), `defF` (from `def`),
   `usgF` (from `usg`), via `_scaleAroundAvg`.
3. Apply **floors and ceilings** derived from real stats (see below).
4. Blend in `players-meta.js` values for `perimeterDef` / `shotBlocking` (meta
   weighted 0.6).
5. Apply `PLAYER_FUNCTION_OVERRIDES`, then voice-file `overrides` (absolute).
6. Apply the `GENERATIONAL_RIM_PROTECTORS` floor (14 hand-picked all-time names).

The eight functions: `rimProtect, perimeterD, rebound, shotCreate, spacing,
playmake, finish, ballDominance`.

---

## WHAT WE ALREADY DID (do not re-flag these)

### Audit 1 — two findings, now fixed
- **Richard Hamilton '04 Pistons** was tagged `Off-Ball Sniper` (baseline spacing 9).
  His TS of 52.0 contradicted the "elite efficient catch-and-shoot" implication —
  he was a constant-motion midrange pull-up scorer. Relabeled `Shot Creator`.
  **This is the template for a Category-A finding: the label implies a skill the
  player's real game and real numbers both deny.**
- **`Stretch Big` had a flat `spacing: 9`** across a tag spanning TS 50.0
  (Bargnani) to 64.6 (Porziņģis). Lowered to 6, letting the TS-based floor
  re-elevate the genuinely elite. **This is the template for a Category-B
  finding: one baseline number stretched across a real-performance range it
  cannot honestly represent.**

### Audit 2 — the big sweep. All of this is already applied.

**Baseline changes in `ARCHETYPE_FUNCTIONS`:**

| Archetype | Field | Before → After | Why |
|---|---|---|---|
| `3&D Wing` | spacing / playmake | 8 → 6 / 2 → 3 | n=99, TS 48.0–62.0, 17 rows below TS 52 |
| `Elite 3&D Wing` | spacing / playmake | 9 → 8 / 3 → 4 | holds real secondary creators (PG13, Butler) |
| `Off-Ball Sniper` | spacing | 9 → 7 | n=59, TS 50.0–67.0 |
| `Elite Off-Ball Sniper` | spacing | 10 → 8 | n=21, TS 54.0–69.9 |
| `Two-Way Anchor` | rimProtect | 3 → 5 | every player in the tag has def ≥ 40 |
| `Enforcer` | rebound | 9 → 7 | rpg range 0.8–13.1, the widest in the file |
| `Elite Enforcer` | rebound | 10 → 9 | rpg range 5.8–24.1 |

**Four mechanism changes in `playerFunctionProfile()`:**

1. **The TS spacing floor is now gated three ways.** It previously fired on 176
   player-seasons whose archetype said non-shooter. A big man's TS% is driven by
   *dunk rate*, so less range → higher TS. Daniel Gafford (73.2), DeAndre Jordan
   (71.8) and Rudy Gobert (71.5) all rated spacing 8 — the same as Kyle Korver.
   Now skipped for: the `RIM_TS_ARCHETYPES` set (Rim Runner, Elite Rim Runner,
   Enforcer, Elite Enforcer, Post Scorer, Elite Post Scorer); any frontcourt
   player with `usg < 18`; and a curated `KNOWN_NON_SHOOTERS` name set (built
   the same way as `GENERATIONAL_RIM_PROTECTORS`) that catches guard/wing-tagged
   leftovers like Ben Simmons at TS 62.5.
2. **New APG-based `playmake` floor.** `playmake` previously had *zero*
   connection to real production — the stat-scaling block deliberately skipped
   it. 50 player-seasons averaged 5+ apg on a baseline of 4 or less; Gary Payton
   '94 (7.0 apg, `Lockdown Defender`) rated **playmake 2**. Thresholds:
   `apg ≥ 9 → 9`, `≥ 7.5 → 8`, `≥ 6 → 7`, `≥ 4.5 → 6`, `≥ 3 → 4`.
3. **New RPG-based `rebound` ceiling** (frontcourt only): `rpg < 4 → cap 4`,
   `< 6 → cap 6`, `< 8 → cap 8`. The floor was one-directional, so Royce White
   (0.8 rpg) and Darko Milicic (1.2 rpg) rated as 7+ rebounders. Also added a
   missing bottom rung to the big-man rebound *floor* (`rpg ≥ 5 → 6`) because
   Marc Gasol '19 (6.4 rpg, C) was rating **rebound 2.2**.
4. **New position-gated `rimProtect` floor**: frontcourt and `def ≥ 45 → 7`,
   `def ≥ 40 → 5`. The guard-oriented archetypes hardcode rimProtect 0–1, which
   was catastrophic for the 47 PF/C-listed players wearing those tags.

Added four `spacing: 6` overrides (Embiid '22/'24, Cousins '16/'17) so the
archetype exemption doesn't cost the genuinely perimeter-shooting post scorers.

**28 archetype relabels in `players.js`** (21 findings, several spanning multiple
seasons): Michael Redd '04, Cedric Ceballos '93, Vince Carter '10, Jeff Hornacek
'96+'97, Danny Ainge '86+'87, B.J. Armstrong '95, Antoine Walker '02,
Dwyane Wade '13, Blake Griffin '15, Jamal Mashburn '00+'03, Manu Ginóbili '09,
Larry Bird '86, Magic Johnson '87, Jaren Jackson Jr. '22, Bill Laimbeer '89+'90,
Marcus Camby '06+'07, Andrei Kirilenko '04+'07, Dillon Brooks '22,
Gerald Wallace '07+'09, Stephen Jackson '08, Ron Artest '06.

**2 position-field fixes**: Eric Snow '01 76ers and Chucky Atkins '07 Nuggets
were both listed as `PF`. Both are point guards.

**Verified result:** 631 of 947 profiles changed (66.6%). All 947 produce valid
in-range values. Frontcourt players rating spacing ≥ 8 dropped from a list full
of Gafford/Kornet/DeAndre Jordan to 29 names that are almost entirely legitimate
(Dirk, KAT, Porziņģis, Peja, Myles Turner, Chet, Durant, Kawhi, Tatum, Jokić).

A backup of the pre-audit `players.js` may still exist at
`scratchpad/players.js.bak`; if not, `git` history or the CHANGES.md may help.

---

## OPEN ITEMS — THE ACTUAL WORK FOR THIS SESSION

These are known, measured, and unresolved. Start here.

### 1. The six named synergies are now mis-calibrated (HIGH PRIORITY)

`functionSynergyDetails()` in `scouting-knowledge.js` contains comments stating
its thresholds were tuned against "a 3,000-roster random-legal-draft test" to
match the old archetype-string fire rates. The audit-2 changes moved the spacing
distribution ~60%, so that calibration is stale. Measured over 3,000 random
position-legal fives:

| Synergy | Old fire rate | New fire rate |
|---|--:|--:|
| `heliocentricSpacing` | 5.9% | **0.9%** |
| `paceAndSpace` | 6.8% | **0.9%** |
| `splashZone` | 3.5% | **0.2%** |
| `midrangeGrit` | 16.4% | 14.3% |
| `showtimeTransition` | 3.4% | 3.4% |
| `twinTowers` | 2.5% | 2.8% |

Players per five rating spacing ≥ 7.5 fell from 1.53 to 0.62. Fives containing a
≥ 9.5 spacer fell from 16.3% to 1.0%.

**Swept recommendations (restore old fire rates):**

| Where | Constant | Now → Proposed | Resulting rate |
|---|---|---|--:|
| `heliocentricSpacing` | `countAtLeast('spacing', 8)` | 8 → **7** | 6.0% (target 5.9%) |
| `paceAndSpace` | `countAtLeast('spacing', 7.5)` | 7.5 → **7** | 5.5% (target 6.8%) |
| `splashZone` | `bestOf('spacing') >= 9.5` | 9.5 → **8.5** | 2.9% (target 3.5%) |
| `midrangeGrit` | `bestOf('rebound') >= 10` | 10 → **9.5** | 16.2% (target 16.4%) |

**The judgment call that was never made:** do we restore the old fire rates, or
accept a stingier synergy economy? Ask before applying. Note that the '20 Lakers
losing `paceAndSpace` is *correct* (they genuinely couldn't shoot — the old
engine only granted it because Dwight's 73.2 TS bought phantom spacing 8), while
the '23 Nuggets losing it is a **threshold artifact** — KCP and Michael Porter Jr.
both land at exactly 7.0 against a 7.5 bar. Dropping the bar to 7 fixes Denver
without restoring the Lakers, which is the argument for that specific change.

### 2. Two team principles now fire far too often

Measured over the same 3,000 rosters via `evaluateTeamPrinciples()`:

| Principle | Old | New | |
|---|--:|--:|---|
| `no-spacing` | 18.7% | **58.1%** | +39.4pp |
| `engine-no-spacing` | 32.9% | **60.7%** | +27.8pp |
| `helio-and-shooters` | 19.8% | 5.7% | −14.1pp |
| `elite-spacing` | 4.0% | 0.1% | −3.9pp |
| `no-playmaking` | 47.4% | 33.2% | −14.2pp ✅ intended |
| `no-rim-protection` | 41.6% | 33.5% | −8.1pp ✅ intended |
| `no-rebounding` | 3.6% | 7.0% | +3.3pp ✅ intended |

Six in ten random lineups now get told they can't shoot. `no-spacing` uses
hardcoded `total >= 28` with a credible-spacer bar of 6; `engine-no-spacing` uses
`ctx.spacers` defined as `prof.spacing >= 7`. Rough sweep suggested **22 / 5** and
**6** respectively — but that sweep used a simplified proxy for the principle
tests (the real ones run through intensity scoring and ranked filtering), so
treat those as directional. **Re-sweep them properly against the real
`evaluateTeamPrinciples()` before applying.**

### 3. Rim protection still broken for four specific bigs

The `def ≥ 40` gate can't reach them because their `def` ratings are low:

| Player | Archetype | def | rimProtect now | Reality |
|---|---|--:|--:|---|
| Domantas Sabonis '24 Kings | Floor General | 30 | **0** | genuinely a poor defender — but 0 is still wrong |
| Alperen Şengün '25 Rockets | Floor General | 32 | **0** | same |
| Nikola Jokić '21/'22/'23 | Generational Playmaker | 38 | **1.1** | not a rim protector, but 1.1 is harsh |
| Kristaps Porziņģis '24 Celtics | Stretch Big | 32 | **2.8** | **top-10 shot blocker that season — this one is clearly wrong** |

The user has confirmed Sabonis and Şengün are genuinely poor defenders, so their
low numbers are *directionally* right; the issue is that a starting NBA center
contesting shots for 33 minutes should not read as a literal zero. Porziņģis is
the unambiguous defect. Sabonis at 0 is also why the '24 Kings sit at 3.6 team
rim protection and DR 50.0 against a `drTarget` of 66.

Options to evaluate: lower the floor gate to `def ≥ 36` (sweep for false
positives first), add a small universal frontcourt floor (~2–3), raise the
`def` ratings for the specific players, or add `players-meta.js` `shotBlocking`
entries. Recommend the meta route for Porziņģis specifically.

### 4. The `drTarget` values don't match computed DR

Several are wildly off, and **all of these pre-date the audit** (delta ≈ 0.0):

| Team | drTarget | computed DR | gap |
|---|--:|--:|--:|
| The Hand-Check Era | 77 | 95.5 | **+18.5** |
| '94 Houston Rockets | 84 | 61.0 | **−23.0** |
| '14 San Antonio Spurs | 86 | 66.3 | **−19.7** |
| '24 Sacramento Kings | 66 | 50.0 | **−16.0** |
| '25 New York Knicks | 75 | 60.1 | **−14.9** |
| Vice Grip | 83 | 67.3 | −15.7 |
| The Algorithm | 84 | 68.3 | −15.7 |

This is cosmetic in-game — `simulate7GameSeries()` uses `opponentTeam.drTarget`
for the opponent, not `calcDominanceRating()`. But the number shown on the
banner and the roster's actual computed strength disagree, which will feel wrong
to any player who inspects the roster. Decide whether to retune `drTarget` to
match computed DR, fix the rosters, or accept the divergence deliberately.

### 5. The `'18 Rockets` case — the deepest structural limitation

The '18 Rockets dropped **−3.5 DR**, the largest single-team move. Trevor Ariza
and P.J. Tucker were literal corner-three specialists on the most three-happy
team ever built, and both fell from spacing 8 to ~5.5. Their TS is only 51–55
because they shot *enormous volume* at league-average efficiency.

**The model has no 3PA or 3P% input, so a high-volume/average-efficiency shooter
is indistinguishable from a non-shooter.** This is the biggest remaining
structural weakness in the whole system. Consider:
- Adding `3pa` and `3pp` columns to the CSV (large data-entry effort, but it
  would let `spacing` be derived properly instead of proxied, and would let the
  TS-floor gating hacks be retired).
- Or adding a `shooting` attribute to `players-meta.js` for the ~100 players
  where TS misleads, and having the spacing floor read meta first.

Evaluate both and recommend one with a cost estimate.

### 6. Remaining Tier-2/Tier-3 findings never applied

From the audit-2 report, these were flagged but deliberately left alone:
Scottie Pippen '91/'92/'93/'96 carrying four different archetypes; Gary Payton
'93/'94/'96; Steve Nash '05 (`Elite Transition Maestro`, playmake 8, for an
11.5-apg two-time MVP); Kiki Vandeweghe '88; Darrell Griffith '84; James Harden
'11; Rashard Lewis '09 vs '10 (same role, two archetypes); Zydrunas Ilgauskas
'10; Bill Wennington '96/'98; David West '17; Kenyon Martin '02/'03;
James Worthy '88; Joe Dumars '89/'90; Deron Williams '07; Rodney Hood '19;
Norman Powell '19; Richard Jefferson '02/'03; Jimmy Butler '21/'22/'23;
Michael Redd '06 (still `Elite Off-Ball Sniper` while '04 was relabeled —
now internally inconsistent).

Also unresolved: **Eric Snow '01 76ers' stat line looks wrong beyond the
position field.** The row reads 7.0/3.6/3.4; his real 2000-01 season was roughly
9.5/4.0/7.4. Only the position was fixed. This needs a source check, and it
raises the question of whether other rows have bad stat lines — a systematic
stat-line verification pass has never been done.

---

## THE HARNESS — how to measure anything here in about two minutes

None of the app files are Node modules and there's no test suite, but everything
is loadable in a `vm` context. This pattern worked perfectly and you should
rebuild it immediately rather than reasoning about the code statically:

```js
const fs=require('fs'), vm=require('vm');
const d='/Users/andersonpark/NBA Video Game App/NBA Lineup Builder (GitHub - Active)/';
function boot(scoutingFile, playersFile){
  const ctx={window:{},console,Math,Object,Array,JSON,Set,Map,String,Number,
             Boolean,RegExp,Date,isNaN,parseFloat,parseInt,
             document:{addEventListener(){}}};
  ctx.window.window=ctx.window; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(d+'balance.js','utf8'),ctx);
  ['players-meta.js','players-voice.js'].forEach(f=>
    vm.runInContext(fs.readFileSync(d+f,'utf8'),ctx));
  vm.runInContext(fs.readFileSync(scoutingFile,'utf8'),ctx);
  vm.runInContext(fs.readFileSync(playersFile,'utf8'),ctx);
  // slice the db-building block out of script.js and the DR functions out of
  // gauntlet-engine.js by string index, then run them in the same context
  return ctx;   // ctx.window.playerFunctionProfile, ctx.window.teamFunctionProfile, etc.
}
```

Key gotchas learned the hard way:
- Top-level `const` in a vm script does **not** attach to the context object.
  Append `\n__X = SomeConst;` to the source to export it.
- `scouting-knowledge.js` exports everything via `window.*`, so it's fine as-is.
- `evaluateTeamPrinciples(roster)` returns `{findings, ctx}`, not an array.
- To diff old vs new behavior, reconstruct the old engine by applying reverse
  string replacements to a copy of `scouting-knowledge.js` and verify each
  replacement actually matched (throw if not) — silent no-op replacements will
  give you a fake "no change" result.
- Use the real `buildOpponentRoster()` from `gauntlet-engine.js`, not a
  hand-rolled position assigner. They differ, and the difference moves DR.
- Use a seeded PRNG for the 3,000-roster sweep so results are reproducible
  across runs.

---

## WHAT I WANT FROM THIS SESSION

Work through the open items above in roughly the order listed, but **do not
apply anything to items 1, 2, or 4 without asking me first** — those are game-
balance decisions, not correctness fixes, and I want to make the call. Items 3
and 5 are correctness; propose and we'll go.

Beyond the open list, I want you to keep hunting with the same method. Specific
angles worth a fresh sweep:

- **Every archetype's spread on every one of its eight fields**, not just the
  three we checked (TS/RPG/APG). `finish`, `ballDominance` and `perimeterD`
  have never been examined for the flat-baseline-across-a-wide-range problem.
- **Era normalization.** The DB spans 1962 to 2026. A TS of 52.0 in 1972 and in
  2024 are completely different players, and nothing in the engine adjusts for
  league environment. This may be the single largest unexamined systematic bias.
- **Positional coherence.** We found two guards listed as `PF`. Sweep for other
  position/archetype/stat-line contradictions across all 947 rows.
- **The `off` and `def` ratings themselves.** Everything downstream multiplies
  through `offF`/`defF`/`usgF`. If those hand-set 10–51 numbers are miscalibrated
  for some group (bigs, old-era players, low-minute bench guys), every function
  inherits the error. Nobody has ever audited them.
- **`players-meta.js` coverage is under 7%.** Identify the 50 players where the
  derivation is furthest from reality and would benefit most from a hand-tuned
  entry.
- **Duplicate/near-duplicate seasons** and whether multi-season players have
  coherent progressions (a player shouldn't swing between three archetypes in
  four years unless his role genuinely changed).

Output a report first, grouped by confidence (certain / worth-a-look), with
concrete before-and-after numbers for every claim. Measure, don't assert — if
you say a change affects N players, run it and tell me the real N. Then we'll
decide what to apply together.

Be honest about what you did not check. A short accurate report beats a long
speculative one.
