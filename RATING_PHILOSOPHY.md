# Rating Philosophy — Why the Numbers Look the Way They Look

This doc exists so future edits to `players.js` / `balance.js` don't accidentally
"fix" something that was actually working as intended. Read this before nuking
a number that looks weird — check if it's a documented design choice first.

## 1. Cross-era flatness is a FEATURE, not a bug

Every decade in the file lands in roughly the same OFF/DEF/OVR band (see the
'70s-'10s all sitting at ~35 combined OFF+DEF average). That is **intentional**.

The goal is NOT historical stat purity — it's rating players relative to
basketball as a whole, so a great defender from 1978 and a great defender from
2018 land in comparable territory even though they played in completely
different rule/pace/spacing contexts. If we discounted the '70s for playing in
a no-3pt, illegal-defense-era league, classic legends would become unusable in
a lineup builder that's supposed to let you mix eras freely. Flat cross-era
averages mean the ratings are doing their job: measuring greatness relative to
peers across the whole sport, not relative to that specific season's league
context.

**Rule of thumb:** don't try to "correct" a decade's averages toward
league-average-of-that-year stats. The flatness is the point.

## 2. Offense is weighted slightly higher than defense — on purpose

The OVR formula weights 55% offense / 45% defense. This isn't a bug to patch
toward 50/50. The philosophy: **an elite offensive engine is inherently more
valuable than an elite defensive anchor, but only slightly** — not
dramatically. A player who maxes out DEF (e.g. 50) but has a modest OFF will
always land a bit below a player who maxes out OFF with a modest DEF, even if
both are "maxed" on their one specialty. That gap should stay small, not huge
— defense still matters a lot, it's just not quite offense's equal in this
system.

Examples that are WORKING AS INTENDED under this philosophy:
- **Dikembe Mutombo, '01 76ers** — DEF 50 (the max), OFF 28. Lands well below
  the OVR-49 tier. This is correct: a 50 OFF / 36 DEF profile is worth more
  than a 28 OFF / 50 DEF profile, because offense carries slightly more
  weight. Do not "fix" his OVR upward — his card is doing exactly what the
  philosophy says it should.
- **Mark Eaton, '85 Jazz** — DEF 50 (maxed), locked to a modest OVR. Same
  logic. He's "maxed out on that metric" and stays there — the low OVR
  reflects that DEF alone (even maxed) doesn't carry a card the way offense
  does. Leave as-is.

## 3. Hard locks and Pantheon Tier are gut-check overrides, not formula bugs

The formula is a strong prior, not gospel. When a season is a known outlier
that math can't capture (a genuinely historic year, or a player whose
real-world impact the formula structurally can't see — no blocks/steals input,
no "he was just insane" input), `HARD_LOCKS` or `PANTHEON_TIER` step in and
have the final word.

- **`PANTHEON_TIER`** (LeBron '09/'13/'18, Jordan '92/'96, Shaq '01, Curry
  '16) is a short, deliberately curated list of the only seasons allowed to
  hit true 50. It is NOT triggered by raw OFF/DEF hitting the max — Kareem
  '80, Jordan '91, and Shaq '00 all have OFF=50 too and are still capped at
  49, because Pantheon is a judgment call about peak-of-peak seasons, not a
  stat threshold. Adding someone to Pantheon should be a deliberate,
  discussed decision — not a side effect of buffing their raw stats.
- **`HARD_LOCKS`** pins an exact OVR and wins over everything, including
  raw stat edits. If a player is hard-locked, changing their OFF/DEF in
  `players.js` will NOT move their in-game OVR — check `HARD_LOCKS` before
  "fixing" a locked player's raw stats, or the edit will be cosmetic only.

**LeBron James '18 Cavs** is a good example of a lock overriding a stat
opinion on purpose: his real-time reputation that season was "coasting
defensively," which the raw DEF number can reflect — but he's Pantheon-locked
to 50 regardless, because "he was just insane anyway" and the card is meant to
represent that, not his regular-season defensive engagement specifically.

## 4. Occasional "broken-looking" numbers are deliberate flavor, not typos

Two known exceptions to the "everything tops out at 50" rule are intentional:

- **Bill Russell, '64 Celtics — DEF 51.** The only DEF value in the whole
  file above 50. Purposeful: it signals his defensive impact sits a tier
  above every other maxed-DEF player in the database (Gobert, Mutombo,
  Wallace, Eaton all cap at 50). Not a data-entry error — leave it.
- **Victor Wembanyama, '26 Spurs — archetype "Defensive Unicorn."** Not in
  the documented `ARCHETYPES` list at the top of `players.js`, and that's
  purposeful — his card is meant to read as something genuinely without
  precedent in the archetype system, not get filed under an existing
  category. Leave it.

## 5. Internal consistency still matters — same player, similar profile, similar rating

Outside the deliberate exceptions above, if the same player appears in
multiple rows with a similar role/usage/efficiency, their OFF/DEF/archetype
should track consistently across those rows. Unexplained swings (e.g. a def
rating jumping 5 points between two adjacent seasons with no real change in
role) are bugs, not philosophy — fix those when found.

## 6. Roster completeness matters for marquee eraTeams

Because this is a lineup builder, a featured championship eraTeam (one that
appears in `CHAMPIONSHIP_TEAMS` / `REAL_LIFE_RECORDS`) should actually contain
its real stars. A title team's card being playable with none of the players
who won that title is a completeness bug, not a rating-calibration issue —
treat "missing marquee player from a flagged title season" as a straight
data-gap fix, separate from OFF/DEF calibration work.
