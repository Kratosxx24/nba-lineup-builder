# Franchise Audit — Reusable Prompt

Copy everything in the fenced block below, swap in the team name, and send it.
This runs the same workflow we used for the Knicks: pull the roster, calculate
real OVRs off the live formula, find gaps, propose additions with full stat
lines + tags, and handle any formula edge cases through the override system
rather than by hacking the global formula.

---

## The prompt

```
Do a full franchise audit for the [TEAM NAME] in this app. Here's the process:

1. ROSTER PULL
   Find every [TEAM NAME] entry in players.js (match on teamKey, not just
   name — some players have multiple season entries). List them with era,
   position, and their raw stat line (ppg, rpg, apg, usg%, ts%, ws/48, off, def).

2. CALCULATE REAL OVR
   Don't eyeball it — actually run each player's off/def/usg/ts/ws through
   the live OVR formula in script.js (trueOff/trueDef/wsShift math), apply
   any matching entries from OVR_OVERRIDES, PANTHEON_TIER, and HARD_LOCKS in
   balance.js, and apply the cost<=2 cheap-tier bump if relevant. Give me the
   actual computed OVR, not a guess — write a quick node script against the
   real files if that's faster than hand math, don't reinvent the formula.

3. TABLE IT
   Give me one table, sorted chronologically, with: Year, Player, Pos, OFF,
   DEF, OVR, Archetype. Flag the top-OVR and bottom-OVR players so I can see
   the spread at a glance.

4. GAP ANALYSIS
   Call out what's structurally missing or thin:
   - Real seasons/eras with zero representation (e.g. a championship run with
     half the starting five missing)
   - Positions that are shallow or have no high-OVR option
   - Players who only have ONE season logged despite a multi-year real peak
   - Duplicate near-identical entries across adjacent seasons that might be
     redundant rather than intentional differentiation

5. SUGGEST ADDITIONS
   Recommend real players/seasons worth adding to close those gaps. Rank
   them by how much they'd actually improve the roster (fills a missing
   archetype > closes a historical gap > just "another good player"). Give
   me a short reason for each.

6. STAT THE CANDIDATES (once I pick who to add)
   For each player I confirm, pull their real career stats for the specific
   season we're using and build:
   - The players.js CSV line format: eraTeam, name, pos, cost, ppg, rpg, apg,
     usg%, ts%, ws/48, off, def, archetype, teamKey
   - OFF/DEF ratings you assign based on real-world role (compare against
     existing similar players already in the file so the scale stays
     consistent — don't invent numbers in a vacuum)
   - The computed OVR from the actual formula (step 2's process), not a
     hand-waved number
   - A players-meta.js block: shotBlocking, perimeterDef, rebounding,
     passVision, shotCreation, finishing, shooting, postScoring, ballHandling,
     athleticism, motor, iq, clutch (all 0-10, scale per the comments at the
     top of players-meta.js), plus elasticity/usageZone/transitionGear and
     any flags (noOffball, reboundCrasher, generationalRimProtector,
     noOverlook) if they apply.

7. HANDLE FORMULA EDGE CASES CORRECTLY
   If a player's calculated OVR looks obviously wrong for their real-world
   impact (usually low-usage facilitators/glue guys/rim protectors getting
   crushed by the usage-scaling term, or high-usage empty-stat guys getting
   overrated) — do NOT go patch the global formula in script.js for one
   player. Look at how similar cases were already solved via OVR_OVERRIDES
   in balance.js (cap or floor, with a one-line reason) and propose the same
   pattern. Show me comparable players already in the data (same role, similar
   usage/TS%) so I have a reference point for what number makes sense, and
   let me pick the final number before you write it.

8. IF I ASK FOR A FORMULA-LEVEL CHANGE (not just one player)
   Before touching script.js, simulate the change against the FULL database
   (all teams, ~900+ players), not just the team in question. Show me:
   - How many players change at all, and by how much (min/max delta)
   - The biggest gainers and losers, named
   - Whether the change is symmetric (some up, some down) or one-directional
     (everyone gains = power creep, not rebalancing)
   - A recommendation on the least disruptive version of the change that
     still solves my actual complaint
   Do not apply it to script.js until I say so explicitly — show me the
   blast radius first.

9. WAIT FOR APPROVAL BEFORE WRITING
   Don't touch players.js, players-meta.js, or balance.js until I've looked
   at the proposed stat lines/tags/OVRs and said they're good. I'll likely
   want to tweak specific numbers (usually OFF, sometimes an override) before
   anything gets written. Once I approve, add the CSV line(s) to players.js,
   the meta block(s) to players-meta.js, and any override entries to
   balance.js, matching the existing formatting/comment style in each file.

Start with steps 1-4 (roster pull + gap analysis) and wait for me before
suggesting specific players to add.
```

---

## Notes on using this

- Swap `[TEAM NAME]` for the real team (e.g. "Boston Celtics", "Lakers") —
  match however the data's `teamKey` actually spells it, not necessarily the
  full city name.
- If you already know specific players you want stat-lined (skip the
  suggestion step), just say so up front: *"Do the [TEAM] audit, and also
  stat out [Player A], [Player B] for me — skip straight to step 6 for those
  once the roster pull is done."*
- The formula lives in `script.js` (search for `trueOff`/`trueDef`/`wsShift`)
  and the override tables live in `balance.js` (`OVR_OVERRIDES`,
  `PANTHEON_TIER`, `HARD_LOCKS`). Point the agent there directly if it seems
  to be guessing instead of reading them.
