// ============================================================================
// BALANCE.JS — Tuning config for the NBA Ultimate Lineup Builder
//
// This is the ONLY file you need to edit for:
//   • Locking a player to an exact OVR    → HARD_LOCKS
//   • Marking a player as a "glue" star   → TEAM_PLAYERS
//   • Listing which eraTeams won titles   → CHAMPIONSHIP_TEAMS
//   • Restoring a real-life team record   → REAL_LIFE_RECORDS
//
// Loaded BEFORE script.js in index.html. All objects are globals that
// script.js reads directly — no function calls, no imports, just edit and save.
//
// HOW TO USE EACH SECTION:
// ─────────────────────────────────────────────────────────────────────────────
// HARD_LOCKS  key = "Player Name|'YY EraTeam"  (must match players.js exactly)
//             value = the OVR you want, as a plain integer
//             This wins over the formula, the 49 mortal ceiling, soft caps,
//             and even the Pantheon block. It is the absolute final word.
//             When to use: the formula produces a number you disagree with and
//             nudging OFF/DEF in players.js won't cleanly get you there.
//
// TEAM_PLAYERS  key = "Player Name|'YY EraTeam"
//             Marks a star as "unselfish" — absorbs a ball-dominant slot without
//             triggering the Too Many Cooks penalty. Add any player whose game
//             is about making teammates better, not iso-ing for shots.
//
// REAL_LIFE_RECORDS  key = "'YY EraTeam"  (the exact eraTeam string)
//             value = the real record as a string, e.g. "72-10"
//             When all 5 roster slots are filled with players from this exact
//             era-team, the game replaces the projected record with this string
//             and triggers the "Historic Recreation" achievement banner.
// ============================================================================


// ── HARD LOCKS ───────────────────────────────────────────────────────────────
// One entry per player-season that needs to be pinned.
// Key format:  "Name|'YY Team"
// Value:       exact OVR integer (20–50)
const HARD_LOCKS = {
    "Anthony Davis|'20 Lakers":         48,
    "Anthony Davis|'15 Pelicans":       47,
    "Victor Oladipo|'18 Pacers":        40,
    "Gary Payton|'96 SuperSonics":      46,
    "Kevin Durant|'21 Nets":            48,
    "Kevin Durant|'24 Suns":            47,
    "Joe Dumars|'89 Pistons":           42,
    "Devin Booker|'25 Suns":            42,
    "Devin Booker|'20 Suns":            40,
    "Paul George|'21 Clippers":         42,
    "Paul George|'14 Pacers":           43,
    "Kyrie Irving|'17 Cavs":            41,
    "Kyrie Irving|'16 Cavs":            43,
    "Kyrie Irving|'24 Mavericks":       43,
    "Kyrie Irving|'15 Cavaliers":       40,
    "Bill Russell|'64 Celtics":         49,
    "DeMarcus Cousins|'17 Pelicans":    41,
    "Joel Embiid|'24 76ers":            48,
    "Joel Embiid|'22 76ers":            46,
    "Elton Brand|'06 Clippers":         44,
    "Reggie Miller|'98 Pacers":         43,
    "Ron Artest|'04 Pacers":            42,
    "Tim Hardaway|'97 Heat":            40,
    "George Gervin|'80 Spurs":          46,
    "Kawhi Leonard|'20 Clippers":       47,
    "Jimmy Butler|'22 Heat":            45,
    "Jimmy Butler|'23 Heat":            46,
    "Chris Bosh|'13 Heat":              43,
    "Chris Bosh|'10 Raptors":           43,
    "Steve Nash|'05 Suns":              47,
    "Jerry West|'70 Lakers":            48,
    "Elgin Baylor|'62 Lakers":          47,
    "Victor Wembanyama|'26 Spurs":      47,
    "Sidney Moncrief|'86 Bucks":        41,
    "Jrue Holiday|'24 Celtics":         38,
    "Derrick White|'24 Celtics":        38,
    "OG Anunoby|'26 Knicks":            41,
    "Karl-Anthony Towns|'26 Knicks":    41,
    "Jalen Brunson|'26 Knicks":         46,
    "Kevin Garnett|'08 Celtics":        47,
    "Chris Paul|'11 Hornets":           47,
    "Goran Dragic|'14 Suns":            39,
    "Goran Dragic|'13 Suns":            36,
    "Goran Dragic|'15 Suns":            36,
    "Terry Porter|'91 Blazers":         40,
    "Terry Porter|'90 Blazers":         38,
    "Oscar Robertson|'62 Kings":        49,
    "Oscar Robertson|'64 Royals":      48,
    "Chris Paul|'08 Hornets":           48,
    "Jimmy Butler|'18 Timberwolves":    43,
    "Al Horford|'24 Celtics":           40,
    "Tyrese Haliburton|'25 Pacers":     44,
    "Devin Booker|'21 Suns":            42,
    "Chris Webber|'01 Kings":           45,
    // The formula reads his 9.7 ppg on .502 TS and prices him as a bench big.
    // It has no input for 5.6 blocks a game — still the single-season record —
    // so the rim protection that defined the card has to be pinned by hand.
    "Mark Eaton|'85 Jazz":              39,
};


// ── OVR OVERRIDES (caps/floors — the formula's opinion, softly corrected) ────
// Unlike HARD_LOCKS (which pins an exact number and wins outright), these just
// clamp the formula's own output: a `cap` stops it from going higher than X, a
// `floor` stops it from going lower than X. The formula still decides the exact
// value up to that limit. Applied in script.js BEFORE the cheap-tier bump and
// the Pantheon override, so both still layer on top; HARD_LOCKS still wins over
// everything here.
// Match by `name` alone (every season of that player) or `name` + `eraTeam`
// (that season only, checked first — a season-specific entry AND a name-wide
// entry can both exist; season-specific fires in addition since both apply,
// so keep them non-conflicting rather than relying on one overriding the other).
// This table exists so "everything special-cased about a player" is in ONE
// place you can grep/read, instead of buried in script.js's data map — see
// player-audit.js for a tool that reads this table (and the others below) back
// out per-player.
const OVR_OVERRIDES = [
    { name: "Luka Doncic",              cap: 48, reason: "Formula over-rewards the usage/efficiency combo; flattens high-40s clutter." },
    { name: "Shai Gilgeous-Alexander",  cap: 48, reason: "Same high-40s clutter fix as Luka." },
    { name: "Kevin Garnett", eraTeam: "'04 Timberwolves", cap: 49, reason: "MVP two-way season earns the non-Pantheon ceiling, not the 50 Pantheon slot." },
    { name: "Alonzo Mourning", eraTeam: "'99 Heat",       cap: 46, reason: "Formula over-rewards this defensive-anchor profile." },
    { name: "Tracy McGrady",  eraTeam: "'03 Magic",       cap: 46, reason: "Formula over-rewards this high-usage/low-support profile." },
    { name: "Elton Brand",    eraTeam: "'06 Clippers",    cap: 44, reason: "Formula over-rewards this profile." },
    { name: "Amar'e Stoudemire", eraTeam: "'05 Suns",     cap: 46, reason: "Formula over-rewards this profile." },
    { name: "Shaquille O'Neal", eraTeam: "'06 Heat",      cap: 46, reason: "Formula over-rewards this profile." },
    { name: "Jermaine O'Neal", cap: 41, reason: "Formula over-rewards this profile across every season." },
    { name: "Tim Duncan", eraTeam: "'07 Spurs",        cap: 48, reason: "Title season, but a step below his '03 MVP year (49)." },
    { name: "Dennis Rodman", eraTeam: "'96 Bulls", floor: 43, reason: "Formula under-rewards a rebounding/defense-only impact profile — WS/48 alone undersells him." },
    { name: "Mark Jackson", eraTeam: "'88 Knicks", floor: 33, reason: "Formula crushes elite-but-low-usage/low-scoring facilitators (led league in assists, ROY); raw calc landed at 29." },
    { name: "DeAndre Jordan", eraTeam: "'15 Clippers", floor: 36, reason: "Historically elite lob-finisher/rim-runner (71.8 TS%, 15.0 RPG) undersold by the formula's shot-creation blindness; comparable finishers (Capela '18, Gobert '21, Chandler '11, Adams '19) sit at 32-36 OFF despite lower TS%." },
];

// ── PANTHEON TIER (the only anomaly seasons allowed to hit the 50 ceiling) ───
// Applied AFTER OVR_OVERRIDES and the cheap-tier bump, BEFORE HARD_LOCKS.
// Match is name + exact eraTeam (no name-wide entries — Pantheon is season-
// specific by design; a legend's other seasons still cap at 49).
const PANTHEON_TIER = [
    { name: "LeBron James",     eraTeam: "'13 Heat" },
    { name: "LeBron James",     eraTeam: "'09 Cavs" },
    { name: "LeBron James",     eraTeam: "'18 Cavs" },
    { name: "Michael Jordan",   eraTeam: "'96 Bulls" },
    { name: "Michael Jordan",   eraTeam: "'92 Bulls" },
    { name: "Michael Jordan",   eraTeam: "'91 Bulls" },
    { name: "Shaquille O'Neal", eraTeam: "'01 Lakers" },
    { name: "Stephen Curry",    eraTeam: "'16 Warriors" },
];


// ── TEAM PLAYERS (glue stars / unselfish facilitators) ───────────────────────
// Stars whose off-ball gravity or playmaking style means they don't actually
// clash with other high-usage players. Having one on the roster raises the
// Too Many Cooks threshold from 3 high-usage perimeter players to 4.
// Key format:  "Name|'YY Team"
const TEAM_PLAYERS = new Set([
    "Pau Gasol|'10 Lakers",
    "Stephen Curry|'16 Warriors",
    "Stephen Curry|'17 Warriors",
    "Danny Green|'20 Lakers",
    "Danny Green|'14 Spurs",
    "DeAndre Jordan|'15 Clippers",
]);


// ── CHAMPIONSHIP TEAMS ───────────────────────────────────────────────────────
// The set of eraTeam strings that actually won the NBA title that year.
// Championship DNA synergy only fires for teams in this set — so stacking
// three '93 Suns players (Finals losers) doesn't get the bonus.
// Key format:  "'YY EraTeam"  (exact match to the eraTeam field in players.js)
// The ONE champion list: the builder's Championship DNA (script.js) and the
// Dominance Rating's (gauntlet-engine.js) both read it.
const CHAMPIONSHIP_TEAMS = new Set([
    "'64 Celtics",
    "'67 76ers",
    "'70 Knicks",
    "'71 Bucks",
    "'72 Lakers",
    "'73 Knicks",
    "'74 Celtics",
    "'75 Warriors",
    "'76 Celtics",
    "'77 Blazers",
    "'78 Bullets",
    "'79 Sonics",
    "'79 SuperSonics",  // both eraTeam variants for the same team
    "'80 Lakers",
    "'81 Celtics",
    "'83 Sixers",
    "'83 76ers",     // both eraTeam variants for the same team
    "'86 Celtics",
    "'87 Lakers",
    "'88 Lakers",
    "'89 Pistons",
    "'90 Pistons",
    "'91 Bulls",
    "'92 Bulls",
    "'93 Bulls",
    "'94 Rockets",
    "'95 Rockets",
    "'96 Bulls",
    "'97 Bulls",
    "'98 Bulls",
    "'99 Spurs",
    "'00 Lakers",
    "'01 Lakers",
    "'02 Lakers",
    "'03 Spurs",
    "'04 Pistons",
    "'05 Spurs",
    "'06 Heat",
    "'07 Spurs",
    "'08 Celtics",
    "'09 Lakers",
    "'10 Lakers",
    "'11 Mavericks",
    "'11 Mavs",       // both eraTeam variants for the same team
    "'12 Heat",
    "'13 Heat",
    "'14 Spurs",
    "'15 Warriors",
    "'16 Cavs",
    "'17 Warriors",
    "'18 Warriors",
    "'19 Raptors",
    "'20 Lakers",
    "'21 Bucks",
    "'22 Warriors",
    "'23 Nuggets",
    "'24 Celtics",
    "'25 Thunder",
    "'26 Knicks",
]);


// ── REAL-LIFE RECORDS (Historic Recreation trigger) ──────────────────────────
// When all 5 starters are from the same era-team listed here, the app swaps
// the projected record for this real one and pops the achievement banner.
// Key format:  "'YY EraTeam"  (exact match to the eraTeam field in players.js)
// The ONE champion list: the builder's Championship DNA (script.js) and the
// Dominance Rating's (gauntlet-engine.js) both read it.
const REAL_LIFE_RECORDS = {
    // Classic era
    "'64 Celtics":    "59-21",
    "'67 76ers":      "68-13",
    "'70 Knicks":     "60-22",
    "'71 Celtics":    "44-38",
    "'73 Knicks":     "57-25",
    "'75 Warriors":   "48-34",
    "'80 Lakers":     "60-22",
    "'83 Sixers":     "65-17",
    "'86 Celtics":    "67-15",
    "'87 Lakers":     "65-17",
    "'88 Lakers":     "62-20",
    // Bad Boy Pistons
    "'89 Pistons":    "63-19",
    "'90 Pistons":    "59-23",
    // Bulls dynasty
    "'91 Bulls":      "61-21",
    "'92 Bulls":      "67-15",
    "'93 Bulls":      "57-25",
    "'96 Bulls":      "72-10",
    "'97 Bulls":      "69-13",
    "'98 Bulls":      "62-20",
    // 90s–00s champions
    "'94 Rockets":    "58-24",
    "'95 Rockets":    "47-35",
    "'99 Spurs":      "37-13",   // lockout-shortened season
    "'00 Lakers":     "67-15",
    "'01 Lakers":     "56-26",
    "'02 Lakers":     "58-24",
    "'03 Spurs":      "60-22",
    "'04 Pistons":    "54-28",
    "'05 Spurs":      "59-23",
    "'06 Heat":       "52-30",
    "'07 Spurs":      "58-24",
    // Modern era
    "'08 Celtics":    "66-16",
    "'09 Lakers":     "65-17",
    "'10 Lakers":     "57-25",
    "'11 Mavericks":  "57-25",
    "'11 Mavs":       "57-25",
    "'12 Heat":       "46-20",   // lockout-shortened season
    "'13 Heat":       "66-16",
    "'14 Spurs":      "62-20",
    "'15 Warriors":   "67-15",
    "'16 Cavs":       "57-25",
    "'17 Warriors":   "67-15",
    "'19 Raptors":    "58-24",
    "'20 Lakers":     "52-19",   // bubble season
    "'21 Bucks":      "46-26",
    "'22 Warriors":   "53-29",
    "'23 Nuggets":    "53-29",
    "'24 Celtics":    "64-18",
    "'26 Knicks":    "58-24",
};
