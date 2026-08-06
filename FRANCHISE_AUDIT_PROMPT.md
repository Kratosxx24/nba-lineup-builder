# Franchise Audit — Reusable Prompt (Deep Version)

Copy everything in the fenced block below, swap in the team name, and send
it. This runs the full workflow: pull the roster, calculate real OVRs off the
live formula, present it two ways (power-ranked and chronological), find
structural gaps, find real players missing entirely, propose additions with
full stat lines + tags, and handle any formula edge cases through the
override system rather than by hacking the global formula.

---

## The prompt

```
Do a full franchise audit for the [TEAM NAME] in this app. Here's the process:

1. ROSTER PULL
   Find every [TEAM NAME] entry in players.js (match on teamKey, not just
   name — some players have multiple season entries). List them with era,
   position, and their raw stat line (ppg, rpg, apg, usg%, ts%, ws/48, off, def).
   Don't summarize or sample — every matching row, no exceptions.

2. CALCULATE REAL OVR
   Don't eyeball it — actually run each player's off/def/usg/ts/ws through
   the live OVR formula in script.js (trueOff/trueDef/wsShift math), apply
   any matching entries from OVR_OVERRIDES, PANTHEON_TIER, and HARD_LOCKS in
   balance.js, and apply the cost<=2 cheap-tier bump if relevant. Give me the
   actual computed OVR, not a guess — write a quick node script against the
   real files if that's faster than hand math, don't reinvent the formula.
   Show your work if any player triggers an override/lock/bump, so I can see
   WHY a number landed where it did, not just the final value.

3. TABLE IT — TWO VIEWS, BOTH FULL, BOTH READABLE
   Give me the roster as two separate markdown tables, not one, since power
   ranking and era coverage answer different questions:

   TABLE A — POWER RANKED (OVR descending)
   Columns: Rank | OVR | Player | Year | Pos | OFF | DEF | Archetype
   Sorted highest OVR to lowest. Bold the #1 and dead-last rows. If there's
   a real gap in the middle of the pack (e.g. a 10+ point cliff between two
   adjacent ranks), call it out under the table — that's usually where a
   roster's actual weak point lives, not just at the bottom.

   TABLE B — CHRONOLOGICAL (Year ascending)
   Columns: Year | Player | Pos | OFF | DEF | OVR | Archetype
   Sorted oldest to newest so era coverage is visible independent of power
   ranking. Group or visually separate distinct eras/title runs if the data
   makes that natural (e.g. a blank line between decades or dynasties).

   Keep both tables using consistent column widths / alignment so they're
   actually scannable in a terminal, not just technically valid markdown.

4. GAP ANALYSIS
   Call out what's structurally missing or thin, referencing specific rows
   from Table A/B where relevant:
   - Real seasons/eras with zero representation (e.g. a championship run with
     half the starting five missing)
   - Positions that are shallow or have no high-OVR option — say which
     position and what the best available OVR at that position actually is
   - Players who only have ONE season logged despite a multi-year real peak
   - Duplicate near-identical entries across adjacent seasons that might be
     redundant rather than intentional differentiation (show the two stat
     lines side by side so I can judge "redundant" vs "meaningfully different"
     myself)
   - Any rank-cliff or era-cliff flagged in step 3

5. MISSING-UNIQUE-PLAYERS CHECK
   Separately from the gap analysis above (which is about thin coverage of
   players already in the file), work through the franchise's actual real
   history — Hall of Famers, All-Stars, retired numbers, key title-run role
   players, franchise cornerstones across every era, not just the famous
   few — and cross-reference against the roster pulled in step 1. List every
   real, notable player who has ZERO entries in players.js at all, as its own
   table:
   Columns: Player | Peak Years w/ Team | Why They'd Matter
   "Why they'd matter" should be specific — fills a positional gap / closes
   an era gap / anchors a title team with no representation / etc, not
   generic "was good."

6. SUGGEST ADDITIONS
   Combine steps 4 and 5 into one ranked recommendation list — real
   players/seasons worth adding to close the gaps you found. Rank by how much
   each would actually improve the roster (fills a missing archetype/position
   > closes a historical/era gap > just "another good player"). Short reason
   per player, and note which gap(s) from step 4/5 each one closes.

7. STAT THE CANDIDATES (once I pick who to add)
   For each player I confirm, pull their real career stats for the specific
   season we're using and build:
   - The players.js CSV line format: eraTeam, name, pos, cost, ppg, rpg, apg,
     usg%, ts%, ws/48, off, def, archetype, teamKey
   - OFF/DEF ratings you assign based on real-world role (compare against
     2-4 EXISTING similar players already in the file — same role/era/usage
     tier — so the scale stays consistent; show me the comparables and your
     reasoning, don't invent numbers in a vacuum)
   - The computed OVR from the actual formula (step 2's process), not a
     hand-waved number
   - A players-meta.js block: shotBlocking, perimeterDef, rebounding,
     passVision, shotCreation, finishing, shooting, postScoring, ballHandling,
     athleticism, motor, iq, clutch (all 0-10, scale per the comments at the
     top of players-meta.js), plus elasticity/usageZone/transitionGear and
     any flags (noOffball, reboundCrasher, generationalRimProtector,
     noOverlook) if they apply.
   - Flag explicitly which real stats (usg%/ts%/ws-48 especially, for
     pre-1970s or otherwise sparsely-tracked eras) are estimates rather than
     recorded numbers, so I know what to spot-check before approving.
   Present all candidates as one combined table (same columns as Table A)
   before the per-player meta-tag detail, so I can compare them against the
   existing roster at a glance.

8. HANDLE FORMULA EDGE CASES CORRECTLY
   If a player's calculated OVR looks obviously wrong for their real-world
   impact (usually low-usage facilitators/glue guys/rim protectors getting
   crushed by the usage-scaling term, or high-usage empty-stat guys getting
   overrated) — do NOT go patch the global formula in script.js for one
   player. Look at how similar cases were already solved via OVR_OVERRIDES
   in balance.js (cap or floor, with a one-line reason) and propose the same
   pattern. Show me comparable players already in the data (same role, similar
   usage/TS%) so I have a reference point for what number makes sense, and
   let me pick the final number before you write it.

9. IF I ASK FOR A FORMULA-LEVEL CHANGE (not just one player)
   Before touching script.js, simulate the change against the FULL database
   (all teams, ~900+ players), not just the team in question. Show me:
   - How many players change at all, and by how much (min/max delta)
   - The biggest gainers and losers, named, in a table
   - Whether the change is symmetric (some up, some down) or one-directional
     (everyone gains = power creep, not rebalancing)
   - A recommendation on the least disruptive version of the change that
     still solves my actual complaint
   Do not apply it to script.js until I say so explicitly — show me the
   blast radius first.

10. WAIT FOR APPROVAL BEFORE WRITING
    Don't touch players.js, players-meta.js, or balance.js until I've looked
    at the proposed stat lines/tags/OVRs and said they're good. I'll likely
    want to tweak specific numbers (usually OFF, sometimes an override) before
    anything gets written. Once I approve, add the CSV line(s) to players.js,
    the meta block(s) to players-meta.js, and any override entries to
    balance.js, matching the existing formatting/comment style in each file,
    inserted at the correct chronological position (not just appended at the
    end).

Start with steps 1-6 (roster pull, both tables, gap analysis, missing-players
check, and ranked suggestions) and wait for me before stating out any specific
players.
```

---

## Notes on using this

- Swap `[TEAM NAME]` for the real team (e.g. "Boston Celtics", "Lakers") —
  match however the data's `teamKey` actually spells it, not necessarily the
  full city name.
- If you already know specific players you want stat-lined (skip the
  suggestion step), just say so up front: *"Do the [TEAM] audit, and also
  stat out [Player A], [Player B] for me — skip straight to step 7 for those
  once the roster pull/tables are done."*
- The two-table format (power-ranked + chronological) is the whole point of
  this version — one table answers "who's actually strong/weak," the other
  answers "which eras are covered." Always ask for both; a single
  chronological-only table hides the power spread, and a single OVR-only
  table hides era gaps.
- The missing-unique-players check (step 5) is a different question from
  the gap analysis (step 4) — gap analysis is about players already in the
  file being underrepresented; missing-players is about real, notable people
  who aren't in the file AT ALL. Keep them as separate tables so nothing gets
  conflated.
- The formula lives in `script.js` (search for `trueOff`/`trueDef`/`wsShift`)
  and the override tables live in `balance.js` (`OVR_OVERRIDES`,
  `PANTHEON_TIER`, `HARD_LOCKS`). Point the agent there directly if it seems
  to be guessing instead of reading them.
- Estimates matter: pre-1970s and some 1980s/90s seasons don't have official
  usg%/ts%/ws-48 — always have the agent flag which numbers are estimated
  reconstructions vs recorded stats, so you know what's worth a
  Basketball-Reference spot-check before approving a write.
