// ============================================================
// GAUNTLET-CONFIG.JS — Tuning knobs & trait dictionaries
// Part of Gauntlet Mode. Load order (in index.html):
//   players.js → script.js → gauntlet-config.js →
//   gauntlet-teams.js → gauntlet-engine.js → gauntlet.js
// 
// This file holds the two things you tweak to re-balance the mode:
//   • GAUNTLET_DIFFICULTIES — budget / # of rounds per difficulty
//   • TRAIT_* sets         — which players carry which series trait
// 
// A trait is keyed "Player Name|'YY Team" and must match a real
// database entry in players.js exactly. A player may hold several
// traits. These power the 7-game series simulator in the engine.
// ============================================================

// ── Difficulty configs ──────────────────────────────────────
// rerolls: how many times per round the draft pool can be re-dealt.
const GAUNTLET_DIFFICULTIES = {
    legend: {
        name: 'Legend',
        budget: 140,
        rerolls: 3,          // fresh draft pools per round (reset each round)
        rounds: 4,
        description: 'Full war chest. Build your dream team and prove it can run the gauntlet.'
    },
    immortal: {
        name: 'Immortal',
        budget: 120,
        rerolls: 2,          // fresh draft pools per round (reset each round)
        rounds: 4,
        description: 'Real decisions, real tradeoffs. Every pick shapes whether you survive.'
    },
    goat: {
        name: 'GOAT Killer',
        budget: 100,
        rerolls: 1,          // fresh draft pools per round (reset each round)
        rounds: 4,
        description: 'Lean roster, historic opposition. Traits and synergies are your only edge.'
    }
};

// ════════════════════════════════════════════════════════════════════════════
// TRAIT DICTIONARIES
// Keyed by `${name}|${eraTeam}` — only verified database entries are listed.
// A player can carry more than one trait. These drive the series simulator.
// ════════════════════════════════════════════════════════════════════════════

// IRON MAN — neutralizes the Games 5–7 stamina decay (legendary carry jobs).
const TRAIT_IRON_MAN = new Set([
    "LeBron James|'18 Cavs",
    "LeBron James|'16 Cavs",
    "LeBron James|'09 Cavs",
    "Kobe Bryant|'06 Lakers",
    "Allen Iverson|'01 76ers",
    "Allen Iverson|'03 76ers",
    "Jimmy Butler|'23 Heat",
    "Russell Westbrook|'17 Thunder",
    "Damian Lillard|'19 Blazers",
    "Hakeem Olajuwon|'94 Rockets",
]);

// ELITE IQ — "decodes" the opponent: +1 DR per game from Game 3 onward.
const TRAIT_ELITE_IQ = new Set([
    "Kawhi Leonard|'14 Spurs",
    "Boris Diaw|'14 Spurs",
    "Danny Green|'14 Spurs",
    "Patty Mills|'14 Spurs",
    "Tiago Splitter|'14 Spurs",
    "Nikola Jokic|'23 Nuggets",
    "Larry Bird|'86 Celtics",
    "Jason Kidd|'11 Mavericks",
    "Jason Kidd|'03 Nets",
    "Steve Nash|'05 Suns",
    "Steve Nash|'03 Mavericks",
    "Chris Paul|'15 Clippers",
    "Magic Johnson|'87 Lakers",
    "Tim Duncan|'03 Spurs",
    "John Stockton|'97 Jazz",
    "Draymond Green|'17 Warriors",
    "Draymond Green|'16 Warriors",
]);

// BLITZ — high-variance transition engines: +3 DR in Games 1–2 (early sweep
// attempt), but −2 DR in Games 6–7 if the series drags on. Blitz bonus is
// nullified if the opponent has a Survivalist.
const TRAIT_BLITZ = new Set([
    "Stephen Curry|'16 Warriors",
    "Steve Nash|'05 Suns",
    "Magic Johnson|'87 Lakers",
    "Ja Morant|'22 Grizzlies",
    "De'Aaron Fox|'24 Kings",
    "Tyrese Haliburton|'25 Pacers",
    "Russell Westbrook|'12 Thunder",
    "Anthony Edwards|'25 Timberwolves",
]);

// SURVIVALIST / ENFORCER — brutes & psychopaths: neutralize enemy Blitz and
// gain +3 DR in elimination games (Games 6–7).
const TRAIT_SURVIVALIST = new Set([
    "Ron Artest|'04 Pacers",
    "Dennis Rodman|'96 Bulls",
    "Gary Payton|'96 SuperSonics",
    "Ben Wallace|'04 Pistons",
    "Rasheed Wallace|'04 Pistons",
    "Kevin Garnett|'08 Celtics",
    "Kevin Garnett|'04 Timberwolves",
    "Tony Allen|'12 Grizzlies",
    "Tony Allen|'08 Celtics",
    "Draymond Green|'17 Warriors",
    "Patrick Ewing|'94 Knicks",
    "John Starks|'94 Knicks",
    "Jrue Holiday|'24 Celtics",
    "Jrue Holiday|'21 Bucks",
    "Marcus Smart|'22 Celtics",
    "Alex Caruso|'23 Bulls",
    "Alex Caruso|'21 Lakers",
    "Bruce Bowen|'05 Spurs",
    "Metta World Peace|'10 Lakers",
    "Rudy Gobert|'25 Timberwolves",
    "Jaren Jackson Jr.|'22 Grizzlies",
]);

// ICE IN VEINS — elite late-game isolation closers. In a "tight" game, a roster
// WITH ice beats a roster WITHOUT it. Lacking ice = clutch penalty.
const TRAIT_ICE = new Set([
    "Kobe Bryant|'06 Lakers",
    "Kobe Bryant|'01 Lakers",
    "Michael Jordan|'96 Bulls",
    "Michael Jordan|'91 Bulls",
    "Michael Jordan|'92 Bulls",
    "LeBron James|'13 Heat",      // Finals MVP, went 37-12-10 to close it out
    "LeBron James|'16 Cavs",      // chase-down block + Game 7 shots down 3-1
    "LeBron James|'18 Cavs",      // carried a broken roster to Game 7 on sheer will
    "Damian Lillard|'20 Blazers",
    "Damian Lillard|'19 Blazers",
    "Carmelo Anthony|'13 Knicks",
    "Dirk Nowitzki|'11 Mavericks",
    "Larry Bird|'86 Celtics",
    "Kevin Durant|'17 Warriors",
    "Kevin Durant|'14 Thunder",
    "Reggie Miller|'98 Pacers",
    "Kyrie Irving|'24 Mavericks",
    "Kyrie Irving|'16 Cavs",
    "Kawhi Leonard|'19 Raptors",
    "Devin Booker|'25 Suns",
    "Jimmy Butler|'23 Heat",
    "Paul Pierce|'08 Celtics",
    "Ray Allen|'13 Heat",
    "Allen Iverson|'01 76ers",
    "Stephen Curry|'17 Warriors",
]);
