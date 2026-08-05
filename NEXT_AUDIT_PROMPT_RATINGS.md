# NEXT AUDIT — OFF/DEF RATINGS + 8-FUNCTION TAGS — paste this whole file as your prompt

---

## WHO YOU ARE IN THIS SESSION

You are auditing the player-evaluation engine of an NBA lineup-builder game at
`/Users/andersonpark/NBA Video Game App/NBA Lineup Builder (GitHub - Active)`.

Prior sessions did two rounds of engine auditing and one round of raw-data
auditing (`players.js` parsing). Read `NEXT_AUDIT_PROMPT.md` for that full
history before you start — several "obvious" issues in this codebase are
deliberate, and re-flagging solved problems wastes the session. **This prompt
narrows the scope to the two inputs that have never been directly audited:
the hand-set `off`/`def` ratings on every player-season, and the calibration
of the eight per-player function tags (`rimProtect, perimeterD, rebound,
shotCreate, spacing, playmake, finish, ballDominance`) that those ratings
feed into.**

The goal is not "find bugs." The goal is a model where, for any player, you
could explain to someone who watched them play *why* their off/def numbers
and their 8-tag profile look the way they do — and have that explanation
survive contact with what actually happened on the court that season.

---

## WHY THIS SCOPE, SPECIFICALLY

`NEXT_AUDIT_PROMPT.md`'s open-items list flagged but never executed:

> **The `off` and `def` ratings themselves.** Everything downstream multiplies
> through `offF`/`defF`/`usgF`. If those hand-set 10–51 numbers are
> miscalibrated for some group (bigs, old-era players, low-minute bench guys),
> every function inherits the error. Nobody has ever audited them.

That's the root of this session. `off` and `def` are the two numbers every one
of the eight function tags is *scaled around* (`_scaleAroundAvg` in
`scouting-knowledge.js`). If those two inputs are wrong for a specific group of
players, the error doesn't stay contained — it propagates into every synergy,
every team principle, every Dominance Rating calc, and every displayed OVR.
This is upstream of all three prior audit rounds' findings, not parallel to
them.

At the same time, the eight tags themselves have never gotten a full-field
sweep. Round 2 checked `spacing` (against TS%), `rebound` (against RPG), and
`playmake` (against APG) — and found real problems in all three. `finish`,
`ballDominance`, `rimProtect`, `perimeterD`, and `shotCreate` have **never**
been checked against any real stat. This session closes that gap.

---

## THE ARCHITECTURE YOU NEED

| File | Role |
|---|---|
| `players.js` | ~947 player-seasons, CSV string: `eraTeam, name, pos, cost, ppg, rpg, apg, usg%, ts%, ws/48, off, def, archetype, teamKey` |
| `players-meta.js` | Hand-tuned attributes (1–10) for ~59 players — under 7% coverage |
| `players-voice.js` | Prose + per-player function `overrides` (absolute, applied last) |
| `scouting-knowledge.js` | `playerFunctionProfile()`, `ARCHETYPE_FUNCTIONS`, `_scaleAroundAvg`, stat-derived floors/ceilings, the six synergies, `TEAM_PRINCIPLES` |
| `script.js` | Builds `db`; the displayed OVR calculation lives at the top and reads `off`/`def` directly |
| `balance.js` | `OVR_OVERRIDES`, `PANTHEON_TIER`, `HARD_LOCKS` |

**Critical fact about the CSV**: there is no 3PA, 3P%, BLK, STL, TOV, MPG, or
FTr. `off` and `def` are the *only* hand-authored per-season ratings in the
whole system — everything else downstream is either a raw box-score stat or a
formula built from these two numbers plus the box score. That makes `off`/`def`
miscalibration the highest-leverage possible bug class here: fixing one wrong
number in the CSV can be more impactful than fixing a whole archetype baseline.

### How `off`/`def` flow into the 8 tags (read `playerFunctionProfile()` first)
1. `ARCHETYPE_FUNCTIONS[p.arch]` gives a 0–10 baseline per function.
2. `offF` and `defF` are derived from `off`/`def` via `_scaleAroundAvg` (check
   the exact formula and the population mean/stdev it scales around — confirm
   whether that population is "all 947 rows" or something narrower).
3. `usgF` from `usg%` adjusts further.
4. Stat-derived floors/ceilings apply (TS floor for spacing, APG floor for
   playmake, RPG floor/ceiling for rebound, def-gated floor for rimProtect —
   all added in round 2, see `NEXT_AUDIT_PROMPT.md`).
5. `players-meta.js` blends in at weight 0.6 for `perimeterDef`/`shotBlocking`
   only.
6. `PLAYER_FUNCTION_OVERRIDES`, then voice-file overrides, apply absolutely.
7. `GENERATIONAL_RIM_PROTECTORS` floor (14 hardcoded names) applies last.

---

## PART A — AUDIT THE `off`/`def` RATINGS THEMSELVES

These are hand-set integers (roughly 10–51 based on the range cited in
`NEXT_AUDIT_PROMPT.md`) with no documented formula. Your job is to find where
they systematically diverge from what the player's real stat line and era
support. Concretely:

1. **Pull the full distribution.** For all 947 rows, tabulate `off` and `def`
   against `ppg, usg%, ts%, ws/48` (offense) and against `rpg, ws/48, position,
   archetype` (defense — the closest defensive proxies this CSV has). Fit or
   eyeball the expected relationship, then find the players who are furthest
   off that line in either direction. Report actual numbers, not vibes — "top
   30 residuals" with real stat lines attached.

2. **Check for group-level bias, not just individual outliers.** Specifically
   test:
   - **Era bias**: do `off`/`def` trend up or down by decade independent of
     real production? (A TS of 54 meant something different in 1975 than in
     2015 — does the rating reflect that, or is it blind to era the same way
     the rest of the engine is?)
   - **Position bias**: do centers/PFs get systematically lower `off` than
     guards at equivalent scoring efficiency and usage? Does `def` correlate
     with anything at all for guards, given the CSV has no STL/BLK to justify
     it?
   - **Low-minute/role-player compression**: are bench and low-usage players'
     `off`/`def` compressed toward a bland middle regardless of how good they
     actually were in their role, versus stars getting the full range?
   - **Archetype-label bias**: within a single archetype (e.g. `3&D Wing`), is
     there a real spread of `off`/`def` that tracks real performance, or did
     whoever hand-set these just assign the archetype's "typical" number to
     everyone in it? (This is the same flat-baseline failure mode round 2
     found in `ARCHETYPE_FUNCTIONS` — check whether it also infected the raw
     `off`/`def` column.)

3. **Spot-check with real basketball knowledge.** Pick ~15–20 players you have
   high confidence about (all-time greats, famously one-way players, famously
   empty-stat-line players) and sanity-check their `off`/`def` against what
   actually happened. Examples of the kind of contradiction to hunt for: a
   plus defender with mediocre `def`, a well-known offense-only player with
   `def` too close to a two-way player's, a player whose `off` doesn't move
   across seasons where his real role/efficiency clearly changed.

4. **Quantify downstream impact before proposing fixes.** For any group-level
   bias you find, use the `vm` harness (below) to actually run
   `playerFunctionProfile()` before/after a proposed correction and report how
   many of the 947 profiles change and by how much — the same standard round 2
   held itself to ("631 of 947 profiles changed"). Don't assert impact, measure
   it.

---

## PART B — AUDIT THE FIVE UNEXAMINED FUNCTION TAGS

Round 2 already validated/fixed `spacing` (vs TS%), `rebound` (vs RPG), and
`playmake` (vs APG). Apply the identical method to the remaining five:

- **`rimProtect`** — partially addressed (def-gated floor exists, see open
  item 3 in `NEXT_AUDIT_PROMPT.md` re: Sabonis/Şengün/Jokić/Porziņģis), but
  never swept archetype-by-archetype the way `rebound`/`spacing` were. Cross
  against position + `def` + any available shot-blocking signal (only the ~59
  `players-meta.js` entries have real `shotBlocking`).
- **`perimeterD`** — never checked at all. What real signal does this even
  correlate against, given no STL/BLK/opponent-FG%? Identify what proxy (if
  any) is defensible, or whether this tag is currently just an archetype
  baseline with zero stat grounding — which would be a finding in itself.
- **`finish`** — never checked. Candidate proxy: TS% for high-usage
  finish-at-rim archetypes (Rim Runner, Slasher-type tags), maybe combined
  with `ppg`/`usg` to separate "efficient because low volume" from "efficient
  at high volume." Check for the same flat-baseline-across-a-range failure
  mode found in `Stretch Big` spacing and `Enforcer` rebound.
- **`ballDominance`** — never checked. Candidate proxy: `usg%` combined with
  `apg` (high usage + low assists = scores it themselves; high usage + high
  assists = true offensive hub). Check whether the current baseline
  distinguishes those two player types at all.
- **`shotCreate`** — never checked. Candidate proxies: `usg%` and `ts%`
  together (shot creation under pressure vs. gifted efficient looks), maybe
  `ppg` per usage. This tag was central to the Richard Hamilton fix in audit 1
  — check whether other `Shot Creator`-archetype players have the same
  mislabel risk in the opposite direction (someone whose TS is *too high* to
  be a real shot-creator, more likely just a beneficiary of a great offense).

For each of these five, follow the exact template round 2 used for
`spacing`/`rebound`/`playmake`:
1. Find the real-stat proxy (or proxies) that should predict the tag.
2. Pull the archetype's full range on that proxy (n, min, max, distribution).
3. Flag archetypes with a flat baseline spanning a wide real-performance range
   (Category B) and individual players whose label contradicts their real
   numbers (Category A).
4. Propose a fix (baseline change, new floor/ceiling, or override) and run it
   through the `vm` harness to report the actual before/after impact.

---

## THE HARNESS

None of these files are Node modules; everything loads fine in a `vm`
context. Rebuild this rather than reasoning about the code statically:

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
  return ctx;   // ctx.window.playerFunctionProfile, ctx.window.teamFunctionProfile, etc.
}
```

Gotchas learned the hard way (from round 2):
- Top-level `const` in a vm script does **not** attach to the context object.
  Append `\n__X = SomeConst;` to the source to pull it out for inspection.
- `scouting-knowledge.js` exports everything via `window.*`, so it's fine as-is.
- To diff old vs. new behavior, apply reverse string replacements to a copy of
  the file and **throw if a replacement doesn't actually match** — a silent
  no-op replacement gives you a fake "no change" result.
- When testing OVR-level impact (not just the 8-tag profile), you'll need to
  slice the `db`-building block out of `script.js` by string index and run it
  in the same context, since `off`/`def` feed OVR directly there too.

---

## WHAT I WANT FROM THIS SESSION

1. **Report first, apply second** — same standing rule as always. Balance
   calls (how aggressive a correction, where to draw a threshold) are mine;
   correctness fixes (a rating that's flatly inconsistent with the player's
   real stat line) can be proposed and applied together.
2. **Measure everything.** If you claim a change affects N players or moves a
   synergy fire rate by X points, run it and report the real number.
3. **Group findings by confidence**: certain (stat line flatly contradicts the
   rating) vs. worth-a-look (plausible bias, needs a judgment call) vs. no
   defensible proxy exists (flag and explain why, don't force a fix).
4. **Be explicit about what's out of scope for this pass** if you find
   something that belongs to a different part of the system (e.g. an
   archetype relabel that's really a `players.js` data-entry issue, not an
   `off`/`def` or tag-calibration issue) — note it for a future round rather
   than fixing it here, to keep this session's diff reviewable.
5. **Watch for era bias specifically.** `NEXT_AUDIT_PROMPT.md` flags era
   normalization as "the single largest unexamined systematic bias" in the
   whole engine, and `off`/`def` are exactly the kind of hand-set number where
   a rater's era-blindness would hide easily. Don't let this pass skip it just
   because it's hard to quantify — even a rough decade-bucketed mean/stdev
   comparison is better than nothing.

Be honest about what you did not check. A short, accurate report beats a long,
speculative one.
