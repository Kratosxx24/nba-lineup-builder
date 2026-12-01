# RAW OVR v2 — experimental era-relative TS curve

**STATUS: NOT WIRED IN.** Nothing in this folder is loaded by `index.html`, and
`script.js` / `players.js` / `balance.js` are untouched. This is a held prototype.

Dated: 2026-08-05.

---

## TL;DR — what actually changed

Exactly **one term** of the raw OVR formula: `tsMod`.

Everything else is byte-identical to `script.js` lines 17–82 — `usgMod`, `defMod`,
`adjustedWs` / `wsShift`, the 0.55 / 0.45 offense-defense split, and the trailing `−1.0`.
OFF and DEF inputs are unchanged except for a single data edit (below).

### Before

```js
tsMod = Math.pow(ts / 56.5, 0.35);
```

`56.5` is a fixed baseline, so every player is measured against a roughly *modern*
league-average TS%. A 66.9 TS in 1996 (league 53.5) scores the same as a 66.9 in
2023 (league 58.3), even though the first is far more dominant. It also damps TS
so hard — the ^0.35 exponent — that even an all-time-great efficiency season is
worth only ~0.4 raw points.

### After

```js
const rTS = ts - LEAGUE_TS[season];              // efficiency above his OWN league
const u   = clamp(usg / 22, 0.50, 1.50);         // usage conditioning

let tsMod = rTS >= 0
  ? 1 + 0.085 * Math.pow(Math.min(rTS, 13) / 10, 1.55) * u   // convex reward
  : 1 - 0.105 * (1 - Math.exp(-Math.abs(rTS) / 8)) * u;      // saturating penalty

tsMod -= 0.0131;                                  // zero-mean normalisation
```

Three properties, all deliberate:

- **Era-relative.** `rTS` replaces absolute TS, so a player is judged against the
  league he actually played in. This is what lifts the pre-1980 seasons.
- **Asymmetric.** The positive side is convex (accelerating — elite efficiency
  pulls away); the negative side saturates (a penalty that grows then flattens,
  so nobody gets nuked). See the shape table below.
- **Usage-conditioned.** Both sides scale with usage. If you aren't taking the
  shots, your efficiency — good or bad — shouldn't swing your rating much. This
  is what separates Westbrook '19 (usg 41, −1.59) from Draymond '19 (usg 14,
  +0.09) despite nearly identical rTS of −9.0 and −9.5.

### Response curve, in raw points

| rTS | usg 33 (lead) | usg 24 (starter) | usg 15 (role) |
|----:|--------------:|-----------------:|--------------:|
| −12 | −3.47 | −2.53 | −1.58 |
|  −9 | −3.02 | −2.20 | −1.37 |
|  −6 | −2.36 | −1.72 | −1.07 |
|  −3 | −1.40 | −1.02 | −0.64 |
|   0 |  0.00 |  0.00 |  0.00 |
|  +3 | +0.56 | +0.41 | +0.25 |
|  +6 | +1.64 | +1.19 | +0.75 |
|  +9 | +3.08 | +2.24 | +1.40 |
| +12 | +4.80 | +3.49 | +2.18 |
| +15 | +6.79 | +4.94 | +3.09 |
| +19 | +6.79 | +4.94 | +3.09 |

`+15` and `+19` are identical because of the `cap: 13` — see the parameter notes.

### Aggregate effect

```
969 seasons:  482 up / 487 down,  mean change +0.000
```

Zero-sum by construction. This redistributes; it does not inflate.

---

## The one data edit

**Kawhi Leonard '19 Raptors: OFF 46 → 47.**

Not a formula change. His 26.6 ppg / 31 usg / 60.6 TS outproduces several seasons
sitting at OFF 48 (LeBron '07 27.3/31/58.5, Barkley '93 25.6/26/59.6, Shaq '96
26.6/28/59.3) and every OFF 47 (KD '14, Giannis '21, Dirk '11). 47 is the
conservative pick; 48 is defensible and produces the same rank.

This lives in `OFF_OVERRIDE` in `raw-ovr-v2.js`, **not** in `players.js`.

---

## Parameters and why they are what they are

| param | value | rationale |
|---|---|---|
| `kPos` | 0.085 | scale of the reward side |
| `pPos` | 1.55 | convexity. >1 makes the elite tail accelerate. |
| `cap` | **13** | caps the rTS input on the positive side. Wilt '67 is +19.2, seven points clear of anyone else; uncapped he ran to #2 overall. Curry '16 is +12.8, just under, so the cap targets Wilt without touching him. Started at 15, lowered to 13. |
| `kNeg` | 0.105 | asymptotic maximum penalty |
| `sNeg` | 8 | saturation rate — how fast the penalty flattens |
| `uLo`/`uHi` | 0.50 / 1.50 | usage-scaling clamp |
| offset | **0.0131** | solved numerically so the DB-wide mean change is zero |

### The offset is not a constant

`0.0131` was solved against *this* database with *these* OFF/DEF ratings and
*this* league-TS table. Change any of them in bulk and it must be re-solved or
the zero-mean property drifts. `raw-ovr-v2.js` re-solves it on every run — do not
hardcode it.

---

## Things already tried and rejected

Recording these so they don't get re-litigated.

- **Plain exponent bump** (`ts/56.5` → `^0.70`, era-relative but symmetric).
  Worked directionally but inflated everything (mean +0.51) and nuked
  low-usage defenders. Rejected.
- **Soft ceiling / asymptotic curve toward ~52.** Rejected earlier as too much
  nerfing. Still rejected — it crushes exactly the tier you want to separate.
- **Additive `LOAD` term** (`rTS × usg/22` as a separate bonus). Produced nearly
  the same ordering as fixing `tsMod`, but double-counts TS and usg, which
  already feed `tsMod` and `usgMod`. Fixing the dead channel beat bolting a
  second copy on top.
- **Hand-typed 1–5 opponent-quality scores → SRS-derived.** Correct in principle
  and more sourceable, but worth only ~0.04 points because `oppMult` touches
  only the round bonus. Infrastructure change, not a tuning lever.
- **MVP bonus (flat +1.2).** Removed earlier: too blunt, and too correlated with
  the regular-season production `vorpReg` already captures.

---

## VALIDATION STATUS — read before using any of this

| input | status |
|---|---|
| `LEAGUE_TS` table (65 seasons) | **FROM MEMORY.** Not sourced. Every rating now depends on it. |
| Kawhi '19 OFF 47 | judgment call from peer comparison, not a source |
| curve parameters | tuned against qualitative review, not against ground truth |
| OFF / DEF ratings generally | hand-set; see open items |

**The single highest-value next step is sourcing `LEAGUE_TS` from
Basketball-Reference.** It's one number per season on the league-index pages —
far cheaper than the playoff sourcing job — and it is now load-bearing for all
969 ratings.

---

## Open items

1. **Source `LEAGUE_TS`.** See above. Blocks everything else.
2. **Karl Malone.** OFF 41 ('97), 42 ('91), 42 ('93). Malone '97 posts 27.4 ppg /
   31 usg / 60.0 TS / .268 WS48 and outproduces Barkley '93 (OFF 48), Moses '83
   (OFF 46), and Shaq '96 (OFF 48) in *every* column. Largest single error found
   in the database; worth roughly +3 to +4 raw. Not yet applied.
3. **Jimmy Butler.** Four seasons at OFF 38–40 on 60.5–64.7 TS. Same direction,
   smaller magnitude.
4. **Wembanyama '26.** OFF 41 flags low; DEF 50 is joint-highest in the database.
   Also the one season with no playoff data (beyond the Jan-2026 knowledge
   cutoff). Both numbers deserve a second look from someone with 2025-26 data.
5. **DEF is unauditable from this CSV.** No steals/blocks/DBPM, so a DEF model
   only reaches R² ≈ 0.41. Needs DBPM/DWS from Basketball-Reference before any
   systematic DEF pass.
6. **Curry '16 DEF 31** is the lowest in the raw top 50 by nine points and costs
   him ~1.7 raw. Possibly correct, possibly harsh.

---

## Leverage note

For calibration context — one point of hand-set OFF is worth ~0.61 raw, one point
of DEF ~0.43. Across the elite cohort OFF spans 7.9 raw points and DEF spans 9.9.
**The hand-set ratings have more authority over the final ordering than any
formula term.** Tune data before tuning weights.

---

## Running it

```bash
node experimental-raw-ovr-v2/raw-ovr-v2.js          # top 50
node experimental-raw-ovr-v2/raw-ovr-v2.js 100      # top 100
node experimental-raw-ovr-v2/raw-ovr-v2.js 50 csv   # CSV out
```

Reads `players.js` and `balance.js` from the parent directory read-only. Writes
nothing.

---

## Not included here: the playoff layer

The playoff-performance layer explored alongside this (round bonus, opponent
quality, playoff stat deltas, playoff BPM, All-NBA, VORP, series dominance) is
**separate and additive** — `final = raw + adj` — and touches none of the above.
It is deliberately not in this folder because it is far less validated: every
playoff stat behind it came from memory rather than a source, and at least one
known error surfaced (Curry '16 playoff TS recorded as 55.4, when the full run
was ~59.5). It also only covers 49 hand-picked seasons, which makes any
whole-database comparison invalid until the remaining ~920 are filled in.

Two findings from that work are worth carrying forward regardless:

- The playoff delta terms as originally written **tax you for having had a great
  regular season** — corr(regular TS, tsDelta) = −0.612, corr(regular ppg,
  ppgSurge) = −0.498. Fitting the real relationship on the sample gives
  `poTS = 23.31 + 0.546 × regTS`; playoff performance regresses ~45% toward the
  mean for everyone. Scoring deltas against a *fitted expectation* rather than
  against the player's own regular season removes the bias.
- `oppMult` multiplies negative round bonuses too, so losing early to a juggernaut
  was punished *harder* than losing early to a bad team. Sign bug.
