# POSITIONAL GROUPING BREAKDOWN — reusable prompt template

Fill in the two blanks at the top, then paste this whole file as your prompt.

```
OVR RANGE:            [e.g. 42-46]
POSITION / ARCHETYPE:  [e.g. PG/SG, or "Elite Off-Ball Sniper", or a specific
                        meta attribute like elasticity]
```

---

## WHAT YOU'RE DOING

You're pulling a cross-comparison table from the player database at
`/Users/andersonpark/NBA Video Game App/NBA Lineup Builder (GitHub - Active)`.
Three files matter, in this order:

- `players.js` — the raw CSV (`PLAYER_CSV`). Real stats: ppg/rpg/apg/usg/ts/ws,
  hand-set `off`/`def`, archetype tag, teamKey. OVR is NOT stored here — it's
  derived.
- `balance.js` — `OVR_OVERRIDES`, `PANTHEON_TIER`, `HARD_LOCKS`. Named-player
  caps/floors that get applied after the formula runs.
- `players-meta.js` — `PLAYERS_META`. Hand-authored SCOUT JUDGMENTS (1-10
  skill ratings + behavioral attributes like `elasticity`, `usageZone`,
  `transitionGear`, and boolean `flags`). Keyed by exact name (career
  wildcard) or `"Name|'YY Team"` (season override — only lists what's
  DIFFERENT from the wildcard). **This file has real coverage gaps** — most
  players have no entry at all, meaning every attribute silently falls back
  to stat/archetype derivation. Absence of a rating is not the same as a
  confirmed low rating — always distinguish the two.

Compute OVR yourself using the exact formula in `script.js` (search
`const db = PLAYER_CSV.trim()`) — don't estimate it. Then apply overrides in
this order: OVR_OVERRIDES caps/floors → cheap-tier (+2 if cost ≤ 2) →
PANTHEON_TIER (forces 50) → HARD_LOCKS (absolute final word).

## THE FILTER

1. Filter the full player-season list to OVR RANGE.
2. Within that, filter to POSITION / ARCHETYPE. This can be a position
   (`pos === 'PG'`), an archetype substring match, or a meta attribute
   threshold (e.g. `elasticity >= 0.7`). If it's an attribute threshold,
   **only include players who have an explicit rating for that attribute** —
   never treat a missing value as passing or failing a numeric cutoff.

## WHAT THE TABLE MUST SHOW

One row per player-season (not per player — different eras/teams are
different cards). Default columns, drop what's irrelevant to the specific
ask, keep it scannable:

`Player | Era/Team | Pos | OVR | Archetype | [the meta attribute(s) in
question] | TS% | PPG | Usage zone | Elasticity | Clutch`

Use `—` for players with no meta entry for a shown column — never 0, never
blank. Sort by the attribute the ask is actually about (usually descending),
tiebreak on OVR descending.

## WHAT TO SURFACE, UNPROMPTED

Every time you run this, call out:

- **Coverage gaps** — how many qualifying players have zero `players-meta.js`
  entry vs. a real rating. If a numeric filter is involved, name the players
  excluded purely for lack of data, separately from those excluded because
  their actual rating failed the cutoff.
- **Overloaded/ambiguous tags** — if the archetype string is doing double
  duty (e.g. "Elite Shot Creator" covering both true shooters and
  non-shooting isolation scorers), flag which rows look miscategorized.
- **Suspicious duplicates** — same player, multiple seasons, identical OVR
  and identical meta ratings despite different real stat lines. That usually
  means a season-override key is missing and the wildcard is being reused
  unchanged.
- **Outliers worth a second look** — a rating that reads inconsistent with
  the player's real-world reputation (this is exactly how the Curry
  elasticity conversation started — trust your basketball judgment, not just
  the number on the page).

## HOW TO END THE RESPONSE

Table first. Then 3-5 bullets of what you noticed (per "WHAT TO SURFACE"
above). Then, if there's an obvious next tightening of the filter or an
obvious data gap worth closing, offer it as a one-line question — don't
just do it unasked, this is an audit step, not an edit step.
