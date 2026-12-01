// ============================================================================
// PLAYOFF SUCCESS LAYER — experimental, additive on top of RAW OVR v2
//
// STATUS: NOT WIRED IN. Not loaded by index.html. Reads players.js/balance.js
// from the parent directory READ-ONLY and writes nothing.
//
//   final = rawOvrV2(player) + playoffSuccess(season)
//
// This layer answers ONE question the raw formula cannot: how far did the team
// go, against whom, and how convincingly. It deliberately contains NO individual
// playoff statistics — no playoff ppg/TS/usage/WS/BPM, no VORP, no All-NBA.
// Those were tried and removed; see "Why only these three" below.
//
// Usage:
//   node playoff-success.js            ranked table
//   node playoff-success.js breakdown  per-component contribution
//   node playoff-success.js csv
// ============================================================================

"use strict";
const fs = require("fs");
const path = require("path");
const os = require("os");
const REPO = path.resolve(__dirname, "..");
const MODE = process.argv[2] || "table";

// ===========================================================================
// THE THREE INPUTS
// ===========================================================================
//
// 1. ROUND — how far the team advanced. The spine of the layer.
//    Missing the playoffs is a real negative; a title is the ceiling.
//
// 2. OPPONENT STRENGTH — who they had to beat to get there. Scales the round
//    term, because reaching the Finals through a gauntlet is not the same
//    achievement as reaching it through a weak bracket.
//
//    IMPORTANT ASYMMETRY: the multiplier is inverted for negative round values.
//    A tough opponent AMPLIFIES a deep run but SOFTENS an early exit — losing
//    in round one to a juggernaut should hurt less than losing to a bad team,
//    not more. (The original version multiplied negatives too, which punished
//    Jokic '22 and AD '15 for the quality of the team that eliminated them.)
//
// 3. W-L — games won / games played across the whole run. Separates a sweep-
//    heavy title from a seven-game grind, and a competitive first-round exit
//    from getting swept. Centred at .550, roughly the mean for a playoff team
//    that wins a round.
//
const ROUND_BASE = {
  missed: -1.6,   // did not make the playoffs
  r1:     -0.9,   // lost in the first round
  semis:   0.0,   // lost in the conference semifinals — the neutral point
  cf:     +0.6,   // lost in the conference finals
  finals: +1.65,  // lost in the Finals
  champ:  +2.15,  // won the title
};

const W_CENTER = 0.550;   // win% that earns zero
const W_WEIGHT = 2.0;     // raw points per 1.000 of win% above/below centre

// ---------------------------------------------------------------------------
// OPPONENT STRENGTH — driven directly by how many games the opponents won.
//
// Expressed in 82-game-equivalent wins so eras with 80- or 81-game schedules
// (and the 1999 / 2012 / 2020 / 2021 short seasons) are comparable.
//
// The response is CONVEX: beating a 73-win field is worth disproportionately
// more than a 67-win field, which in turn is worth disproportionately more than
// a 60-win field. A linear scale treats those steps as equal; they are not.
//
//   q       = (avgOppWins - 41) / 10          0 at a .500 field
//   oppMult = 1 + K * sign(q) * |q| ^ PCONV   PCONV > 1 makes it accelerate
//
// Early exits use the RECIPROCAL of this multiplier rather than (2 - mult), so
// the value can never flip sign no matter how strong the opponent. That is what
// lets the ceiling sit high enough to stop binding on real 70+ win teams.
// ---------------------------------------------------------------------------
const OPP = {
  base:  41.0,   // 82-game-equivalent wins that earns a neutral 1.00
  scale: 10.0,   // wins per unit of q
  K:     0.130,  // multiplier gained at q = 1 (a 51-win field)
  PCONV: 1.35,   // convexity. 1.0 = linear; >1 accelerates at the top.
  lo:    0.70,   // multiplier floor
  hi:    2.20,   // multiplier ceiling — high enough not to bind on real data
                 // (a 73-win opponent lands at 1.61, well clear of it)
};

function oppMultFromWins(avgOppWins) {
  const q = (avgOppWins - OPP.base) / OPP.scale;
  const v = 1 + OPP.K * Math.sign(q) * Math.pow(Math.abs(q), OPP.PCONV);
  return Math.max(OPP.lo, Math.min(OPP.hi, v));
}

// Legacy 1-5 hand-typed scale, kept only for A/B comparison.
const oppMultFromQ = Q => 0.75 + 0.12 * Q;

// SRS -> 82-game-equivalent wins. The standard approximation is ~2.7 wins per
// point of SRS above .500.
//   !! This is a STOPGAP. The oppWins values below are DERIVED from the oppSrs
//   guesses, not sourced. When opponent records are pulled from Basketball-
//   Reference, store real win totals per series and delete this conversion.
const winsFromSrs = srs => OPP.base + srs * 2.7;

const Q_SOURCE = "wins";   // "wins" | "hand"

// Averaging opponent wins across a four-round run regresses everything toward
// ~50, so the mean ALONE cannot distinguish "beat a 73-win juggernaut plus three
// ordinary teams" from "beat four 52-win teams". Beating the juggernaut is the
// harder thing and should read that way.
//
// When per-series opponent wins are available (`opps: [w, w, ...]`), blend the
// mean of the path with the single toughest team faced:
//
//   strength = MEAN_W * mean(opps) + PEAK_W * max(opps)
//
// Without `opps` this falls back to the derived season average, which is all the
// current unsourced data supports.
const MEAN_W = 0.60;
const PEAK_W = 0.40;

// ---------------------------------------------------------------------------
// UPSET — credit for beating teams BETTER than you were, penalty for losing to
// teams WORSE than you were. This is information the opponent multiplier cannot
// see: it knows how good the opponent was, not how good YOU were.
//
// Measured in win differential rather than seed. Seeding is lumpy (division
// winners, conference imbalance, ties) while win totals are continuous and
// era-neutral once normalised to 82 games. Seed is kept in the data as an audit
// field but is not used in the math.
//
// Convex, like the opponent curve: an 8-vs-1 shock is worth far more than
// beating a team two wins better than you.
//
//   up   = max(0, bestBeat - teamWins)     you punched up
//   down = max(0, teamWins - lostTo)       you got upset
//   term = K * (up/10)^P  -  K * (down/10)^P
//
// Both are one-sided. Beating a worse team earns nothing extra (the round bonus
// already paid you for advancing) and losing to a better team costs nothing
// extra (the inverted opponent multiplier already softened it). Only the
// surprising direction scores.
const UPSET = { K: 0.28, P: 1.40 };

// ---------------------------------------------------------------------------
// TEAM STRENGTH — the player's OWN regular-season record, scaled the same
// convex way as opponent strength. Leading a 73-9 team is a different
// achievement from leading a 42-40 team, and nothing else in the model says so:
// the round bonus only knows how far you went, and the upset term only knows
// the DIFFERENCE between you and your opponent, not the level.
//
// Pivots at 41-41 (.500), NOT at 50. A sub-.500 team subtracts; anything above
// .500 earns credit. The two sides are deliberately asymmetric:
//
//   above .500  CONVEX, gentle — each extra win is worth slightly more than the
//               last, same shape as the opponent curve. Kept gentle because
//               almost every season here is above .500 and a steep positive
//               side would just inflate the whole layer.
//
//   below .500  SATURATING (logarithmic-ish), the inverse shape. The penalty
//               drops quickly just below .500 and then flattens out. 41-41 to
//               30-52 is a meaningful decline; 25-57 to 15-67 is not — both are
//               simply "the team was a disaster", and the model should not keep
//               charging the player for how much worse it got.
//               This mirrors the negative side of the rTS curve in raw-ovr-v2.
//
//   q    = (teamWins - 41) / 10
//   term = q >= 0 ?  K_UP * q^P
//                 : -K_DN * (1 - exp(-|q| / S_DN))       asymptote at -K_DN
//
// NOTE: the 51-season sample has NO sub-.500 teams (minimum is 42 wins), so the
// penalty side is untested here. It becomes load-bearing on the full ~969-row
// database, where most seasons belong to .500-or-worse teams and stack with the
// "missed" round value of -1.6.
//
// CAVEAT worth keeping in view: unlike every other term here, this one credits
// the player for the quality of their TEAMMATES. Raw OVR already measures the
// individual; team wins add supporting cast. That is why the positive side is
// kept gentle.
const TEAM = { base: 41.0, scale: 10.0, K_UP: 0.14, P: 1.30,
               K_DN: 0.70, S_DN: 1.20 };

function teamTerm(s) {
  if (s.teamWins == null) return 0;
  const q = (s.teamWins - TEAM.base) / TEAM.scale;
  return q >= 0 ? TEAM.K_UP * Math.pow(q, TEAM.P)
                : -TEAM.K_DN * (1 - Math.exp(-(-q) / TEAM.S_DN));
}

function upsetTerm(s) {
  if (s.teamWins == null) return 0;          // no data -> no adjustment
  const up = s.bestBeat != null ? Math.max(0, s.bestBeat - s.teamWins) : 0;
  const down = s.lostTo != null ? Math.max(0, s.teamWins - s.lostTo) : 0;
  return UPSET.K * Math.pow(up / 10, UPSET.P) - UPSET.K * Math.pow(down / 10, UPSET.P);
}

function opponentStrength(s) {
  if (Array.isArray(s.opps) && s.opps.length) {
    const mean = s.opps.reduce((a, b) => a + b, 0) / s.opps.length;
    return MEAN_W * mean + PEAK_W * Math.max(...s.opps);
  }
  return s.oppWins != null ? s.oppWins : winsFromSrs(s.oppSrs);
}

function playoffSuccess(s) {
  const oppWins = opponentStrength(s);
  const oppX = Q_SOURCE === "wins" ? oppMultFromWins(oppWins) : oppMultFromQ(s.oppQ);
  const base = ROUND_BASE[s.round];
  if (base == null) throw new Error("unknown round: " + s.round);
  // A team that missed the playoffs faced no playoff opponent, so opponent
  // strength is meaningless for them — no multiplier at all.
  const mult = s.round === "missed" ? 1
             : base < 0 ? (1 / oppX)   // tough opponent SOFTENS an early exit
             : oppX;                   // tough opponent AMPLIFIES a deep run
  const runTerm = base * mult;
  const wlTerm = (s.winPct - W_CENTER) * W_WEIGHT;
  const upTerm = upsetTerm(s);
  const tmTerm = teamTerm(s);
  return { oppWins, oppX, base, mult, runTerm, wlTerm, upTerm, tmTerm,
           total: runTerm + wlTerm + upTerm + tmTerm };
}

// ===========================================================================
// SEASON DATA
//
// SOURCED from Wikipedia season/playoff pages (2026-08-05). No longer guesses.
// Basketball-Reference blocks automated fetches; Wikipedia's per-season playoff
// pages carry seeds, full regular-season records, and every series result.
//
//   round     one of the ROUND_BASE keys
//   teamWins  this player's team, normalised to an 82-game equivalent
//   opps      every playoff opponent faced, in round order, 82-game equivalent
//   bestBeat  wins of the strongest team ELIMINATED (null if none)
//   lostTo    wins of the team that eliminated them (null if champion)
//   winPct    playoff games won / played
//
// All win totals are 82-game equivalents: round(W / (W+L) * 82). This matters
// for 1962-67 (80-81 game schedules) and for 2020 (64-75 games) and 2021 (72).
// ===========================================================================
const SEASONS = [
  { key: "Michael Jordan|'96 Bulls", round: "champ", teamWins: 72, opps: [42, 47, 60, 64], bestBeat: 64, lostTo: null, winPct: 0.833 },
  { key: "LeBron James|'13 Heat", round: "champ", teamWins: 66, opps: [38, 45, 50, 58], bestBeat: 58, lostTo: null, winPct: 0.696 },
  { key: "Michael Jordan|'91 Bulls", round: "champ", teamWins: 61, opps: [39, 44, 50, 58], bestBeat: 58, lostTo: null, winPct: 0.882 },
  { key: "Michael Jordan|'92 Bulls", round: "champ", teamWins: 67, opps: [38, 51, 57, 57], bestBeat: 57, lostTo: null, winPct: 0.682 },
  { key: "LeBron James|'09 Cavs", round: "cf", teamWins: 66, opps: [39, 47, 59], bestBeat: 47, lostTo: 59, winPct: 0.714 },
  { key: "Shaquille O'Neal|'00 Lakers", round: "champ", teamWins: 67, opps: [44, 53, 59, 56], bestBeat: 59, lostTo: null, winPct: 0.652 },
  { key: "Wilt Chamberlain|'67 76ers", round: "champ", teamWins: 69, opps: [39, 61, 45], bestBeat: 61, lostTo: null, winPct: 0.733 },
  { key: "Nikola Jokic|'23 Nuggets", round: "champ", teamWins: 53, opps: [42, 45, 43, 44], bestBeat: 45, lostTo: null, winPct: 0.800 },
  { key: "Kareem Abdul-Jabbar|'80 Lakers", round: "champ", teamWins: 60, opps: [55, 56, 59], bestBeat: 59, lostTo: null, winPct: 0.750 },
  { key: "LeBron James|'16 Cavs", round: "champ", teamWins: 57, opps: [44, 48, 56, 73], bestBeat: 73, lostTo: null, winPct: 0.762 },
  { key: "Shaquille O'Neal|'01 Lakers", round: "champ", teamWins: 56, opps: [50, 55, 58, 56], bestBeat: 58, lostTo: null, winPct: 0.938 },
  { key: "Hakeem Olajuwon|'94 Rockets", round: "champ", teamWins: 58, opps: [47, 56, 53, 57], bestBeat: 57, lostTo: null, winPct: 0.652 },
  { key: "LeBron James|'18 Cavs", round: "finals", teamWins: 50, opps: [48, 59, 55, 58], bestBeat: 59, lostTo: 58, winPct: 0.545 },
  { key: "Giannis Antetokounmpo|'21 Bucks", round: "champ", teamWins: 52, opps: [46, 55, 47, 58], bestBeat: 55, lostTo: null, winPct: 0.696 },
  { key: "Larry Bird|'86 Celtics", round: "champ", teamWins: 67, opps: [30, 50, 57, 51], bestBeat: 57, lostTo: null, winPct: 0.833 },
  { key: "Kevin Garnett|'04 Timberwolves", round: "cf", teamWins: 58, opps: [43, 55, 56], bestBeat: 55, lostTo: 56, winPct: 0.556 },
  { key: "Stephen Curry|'16 Warriors", round: "finals", teamWins: 73, opps: [41, 44, 55, 57], bestBeat: 55, lostTo: 57, winPct: 0.625 },
  { key: "Wilt Chamberlain|'64 Warriors", round: "finals", teamWins: 49, opps: [47, 60], bestBeat: 47, lostTo: 60, winPct: 0.417 },
  { key: "Kawhi Leonard|'17 Spurs", round: "cf", teamWins: 61, opps: [43, 55, 67], bestBeat: 55, lostTo: 67, winPct: 0.500 },
  { key: "Kevin Durant|'17 Warriors", round: "champ", teamWins: 67, opps: [41, 51, 61, 51], bestBeat: 61, lostTo: null, winPct: 0.941 },
  { key: "Tim Duncan|'03 Spurs", round: "champ", teamWins: 60, opps: [44, 50, 60, 49], bestBeat: 60, lostTo: null, winPct: 0.667 },
  { key: "Shai Gilgeous-Alexander|'25 Thunder", round: "champ", teamWins: 68, opps: [48, 50, 49, 50], bestBeat: 50, lostTo: null, winPct: 0.696 },
  { key: "Charles Barkley|'93 Suns", round: "finals", teamWins: 62, opps: [39, 49, 55, 57], bestBeat: 55, lostTo: 57, winPct: 0.542 },
  { key: "Kawhi Leonard|'19 Raptors", round: "champ", teamWins: 58, opps: [42, 51, 60, 57], bestBeat: 60, lostTo: null, winPct: 0.667 },
  { key: "Kevin Durant|'14 Thunder", round: "cf", teamWins: 59, opps: [50, 57, 62], bestBeat: 57, lostTo: 62, winPct: 0.526 },
  { key: "Anthony Davis|'20 Lakers", round: "champ", teamWins: 60, opps: [39, 50, 52, 49], bestBeat: 52, lostTo: null, winPct: 0.762 },
  { key: "Shaquille O'Neal|'96 Magic", round: "cf", teamWins: 60, opps: [46, 46, 72], bestBeat: 46, lostTo: 72, winPct: 0.583 },
  { key: "Nikola Jokic|'22 Nuggets", round: "r1", teamWins: 48, opps: [53], bestBeat: null, lostTo: 53, winPct: 0.200 },
  { key: "Chris Paul|'08 Hornets", round: "semis", teamWins: 56, opps: [51, 56], bestBeat: 51, lostTo: 56, winPct: 0.583 },
  { key: "Magic Johnson|'87 Lakers", round: "champ", teamWins: 65, opps: [37, 42, 39, 59], bestBeat: 59, lostTo: null, winPct: 0.833 },
  { key: "Moses Malone|'83 Sixers", round: "champ", teamWins: 65, opps: [44, 51, 58], bestBeat: 58, lostTo: null, winPct: 0.923 },
  { key: "Hakeem Olajuwon|'86 Rockets", round: "finals", teamWins: 51, opps: [37, 47, 62, 67], bestBeat: 62, lostTo: 67, winPct: 0.650 },
  { key: "Jerry West|'70 Lakers", round: "finals", teamWins: 46, opps: [39, 48, 60], bestBeat: 48, lostTo: 60, winPct: 0.611 },
  { key: "Kawhi Leonard|'20 Clippers", round: "semis", teamWins: 56, opps: [47, 52], bestBeat: 47, lostTo: 52, winPct: 0.538 },
  { key: "Giannis Antetokounmpo|'20 Bucks", round: "semis", teamWins: 63, opps: [37, 49], bestBeat: 37, lostTo: 49, winPct: 0.500 },
  { key: "Kobe Bryant|'01 Lakers", round: "champ", teamWins: 56, opps: [50, 55, 58, 56], bestBeat: 58, lostTo: null, winPct: 0.938 },
  { key: "LeBron James|'07 Cavaliers", round: "finals", teamWins: 50, opps: [41, 41, 53, 58], bestBeat: 53, lostTo: 58, winPct: 0.600 },
  { key: "Nikola Jokic|'21 Nuggets", round: "semis", teamWins: 54, opps: [48, 58], bestBeat: 48, lostTo: 58, winPct: 0.400 },
  { key: "Kevin Durant|'21 Nets", round: "semis", teamWins: 55, opps: [41, 52], bestBeat: 41, lostTo: 52, winPct: 0.583 },
  { key: "Anthony Davis|'15 Pelicans", round: "r1", teamWins: 45, opps: [67], bestBeat: null, lostTo: 67, winPct: 0.000 },
  { key: "Joel Embiid|'24 76ers", round: "r1", teamWins: 47, opps: [50], bestBeat: null, lostTo: 50, winPct: 0.333 },
  { key: "Tim Duncan|'01 Spurs", round: "cf", teamWins: 58, opps: [47, 53, 56], bestBeat: 53, lostTo: 56, winPct: 0.538 },
  { key: "Luka Doncic|'24 Mavericks", round: "finals", teamWins: 50, opps: [51, 57, 56, 64], bestBeat: 57, lostTo: 64, winPct: 0.591 },
  { key: "Kobe Bryant|'06 Lakers", round: "r1", teamWins: 45, opps: [54], bestBeat: null, lostTo: 54, winPct: 0.429 },
  { key: "Elgin Baylor|'62 Lakers", round: "finals", teamWins: 55, opps: [38, 62], bestBeat: 38, lostTo: 62, winPct: 0.538 },
  { key: "David Robinson|'95 Spurs", round: "cf", teamWins: 62, opps: [41, 48, 47], bestBeat: 48, lostTo: 47, winPct: 0.600 },
  { key: "Tracy McGrady|'03 Magic", round: "r1", teamWins: 42, opps: [50], bestBeat: null, lostTo: 50, winPct: 0.429 },
  { key: "Joel Embiid|'22 76ers", round: "semis", teamWins: 51, opps: [48, 53], bestBeat: 48, lostTo: 53, winPct: 0.500 },
  { key: "David Robinson|'91 Spurs", round: "r1", teamWins: 55, opps: [44], bestBeat: null, lostTo: 44, winPct: 0.250 },
  { key: "Dirk Nowitzki|'07 Mavericks", round: "r1", teamWins: 67, opps: [42], bestBeat: null, lostTo: 42, winPct: 0.333 },
  { key: "Baron Davis|'07 Warriors", round: "semis", teamWins: 42, opps: [67, 51], bestBeat: 67, lostTo: 51, winPct: 0.455 },
]


// ===========================================================================
// Why only these three
//
// An earlier version of this layer also carried playoff ppg/TS%/usage/WS deltas
// vs the regular season, playoff BPM, regular- and postseason VORP, and an
// All-NBA bonus. All of it was removed:
//
//   - DOUBLE COUNTING. Raw OVR already measures individual production from
//     ppg/usg/TS/WS48. Playoff BPM, VORP and the stat deltas measure the same
//     thing a second time. This is the objection that removed the MVP bonus
//     earlier; it applies just as well to the rest.
//
//   - THE DELTAS PUNISHED GREAT REGULAR SEASONS. Measured across these 49:
//         corr(regular TS%,  tsDelta)   = -0.612
//         corr(regular ppg,  ppgSurge)  = -0.498
//         corr(regular WS48, wsDelta)   = -0.366
//     Fitting the real relationship gives poTS = 23.31 + 0.546 x regTS —
//     playoff performance regresses ~45% toward the mean for EVERYONE. The old
//     terms scored that normal regression as a personal failing, so the better
//     the regular season, the larger the penalty. Curry '16 ranked 48th of 49
//     on the delta block purely for having set an unreachable bar.
//
//   - UNSOURCEABLE AT SCALE. Individual playoff splits plus BPM/VORP/All-NBA
//     for ~969 seasons is not a realistic data job. Round/opponents/W-L is.
//
//   - AT LEAST ONE KNOWN DATA ERROR survived in the old version undetected
//     (Curry '16 playoff TS recorded as 55.4; the full run was ~59.5), which is
//     what a large hand-entered stat table gets you.
//
// If the stat terms are ever revived, score them as RESIDUALS against a fitted
// expectation rather than against the player's own regular season.
// ===========================================================================

// --- RAW OVR v2, kept identical to raw-ovr-v2.js -------------------------
const LEAGUE_TS = {
  62:48.1, 63:48.7, 64:47.8, 65:48.3, 66:48.7, 67:49.1, 68:49.4, 69:49.0,
  70:50.1, 71:49.6, 72:49.6, 73:49.8, 74:49.3, 75:49.6, 76:49.4, 77:51.0,
  78:51.4, 79:52.6, 80:53.5, 81:53.7, 82:54.1, 83:52.8, 84:54.2, 85:54.6,
  86:54.1, 87:54.4, 88:54.3, 89:54.4, 90:54.3, 91:54.1, 92:53.6, 93:54.1,
  94:52.9, 95:53.8, 96:53.5, 97:53.2, 98:52.7, 99:50.9,
   0:51.9,  1:51.8,  2:51.9,  3:51.3,  4:50.2,  5:52.2,  6:53.0,  7:52.7,
   8:53.5,  9:54.1, 10:54.2, 11:54.2, 12:52.7, 13:53.6, 14:54.1, 15:53.7,
  16:54.1, 17:55.5, 18:55.7, 19:56.0, 20:56.6, 21:57.2, 22:56.6, 23:58.3,
  24:58.1, 25:58.0, 26:58.0,
};
const P = { kPos:0.085, pPos:1.55, cap:13, kNeg:0.105, sNeg:8, uLo:0.50, uHi:1.50 };
const OFF_OVERRIDE = { "Kawhi Leonard|'19 Raptors": 47 };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function loadPlayers() {
  const tmp = path.join(os.tmpdir(), "_po_success_extract.js");
  fs.writeFileSync(tmp,
    fs.readFileSync(path.join(REPO, "balance.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(REPO, "players.js"), "utf8") + "\n" +
    "module.exports = { PLAYER_CSV };");
  const { PLAYER_CSV } = require(tmp);
  return PLAYER_CSV.trim().split("\n").map(l => l.trim()).filter(Boolean).map(line => {
    const c = line.split(",");
    const key = c[1] + "|" + c[0], yr = parseInt(c[0].slice(1, 3), 10);
    return { key, eraTeam: c[0], name: c[1], usg: +c[7], ts: +c[8], ws: +c[9],
             off: OFF_OVERRIDE[key] != null ? OFF_OVERRIDE[key] : +c[10],
             offOriginal: +c[10], def: +c[11], yr, lgTs: LEAGUE_TS[yr] };
  }).filter(r => r.lgTs != null && !isNaN(r.off));
}
const tsModV1 = r => Math.pow(r.ts / 56.5, 0.35);
function tsModV2(r, offset) {
  const rTS = r.ts - r.lgTs, u = clamp(r.usg / 22, P.uLo, P.uHi);
  return (rTS >= 0 ? 1 + P.kPos * Math.pow(Math.min(rTS, P.cap) / 10, P.pPos) * u
                   : 1 - P.kNeg * (1 - Math.exp(-Math.abs(rTS) / P.sNeg)) * u) - offset;
}
function rawOvr(r, tsMod, offValue) {
  const off = offValue != null ? offValue : r.off;
  const trueOff = off * Math.pow(r.usg / 22, 0.3) * tsMod;
  const trueDef = r.def * Math.pow(22 / Math.max(r.usg, 12), 0.15);
  const wsShift = (r.ws * (clamp(r.usg, 15, 25) / 20) - 0.140) * 40;
  return trueOff * 0.55 + trueDef * 0.45 + wsShift - 1.0;
}

const players = loadPlayers();
players.forEach(r => { r.v1 = rawOvr(r, tsModV1(r), r.offOriginal); });
let OFFSET = 0;
for (let i = 0; i < 80; i++) {
  const mean = players.reduce((a, r) => a + rawOvr(r, tsModV2(r, OFFSET)) - r.v1, 0) / players.length;
  if (Math.abs(mean) < 0.0005) break;
  OFFSET += mean / 28.0;
}
players.forEach(r => { r.raw = rawOvr(r, tsModV2(r, OFFSET)); });
const byKey = {}; players.forEach(r => { byKey[r.key] = r; });

const rows = SEASONS.map(s => {
  const p = byKey[s.key];
  if (!p) { console.warn("!! no player row for " + s.key); return null; }
  const b = playoffSuccess(s);
  return { s, p, ...b, final: p.raw + b.total };
}).filter(Boolean);

const rawRank = {};
[...rows].sort((a, b) => b.p.raw - a.p.raw).forEach((x, i) => { rawRank[x.s.key] = i + 1; });
rows.sort((a, b) => b.final - a.final);

const LBL = { missed:"missed", r1:"lost R1", semis:"lost semis", cf:"lost CF",
              finals:"lost Finals", champ:"CHAMPION" };
const sgn = (v, w = 5) => ((v >= 0 ? "+" : "") + v.toFixed(2)).padStart(w);

if (MODE === "csv") {
  console.log("rank,name,eraTeam,raw,round,oppWins,oppMult,runTerm,winPct,wlTerm,adj,final,rawRank");
  rows.forEach((x, i) => console.log([i + 1, JSON.stringify(x.p.name), x.p.eraTeam,
    x.p.raw.toFixed(3), x.s.round, x.oppWins.toFixed(1), x.oppX.toFixed(3), x.runTerm.toFixed(3),
    x.s.winPct.toFixed(3), x.wlTerm.toFixed(3), x.total.toFixed(3),
    x.final.toFixed(3), rawRank[x.s.key]].join(",")));

} else if (MODE === "breakdown") {
  const stat = (name, vals) => {
    const m = vals.reduce((a, b) => a + b, 0) / vals.length;
    const sd = Math.sqrt(vals.reduce((a, b) => a + (b - m) ** 2, 0) / vals.length);
    console.log("  " + name.padEnd(26) + "mean " + sgn(m) + "   sd " + sd.toFixed(2) +
      "   min " + sgn(Math.min(...vals)) + "   max " + sgn(Math.max(...vals)) +
      "   range " + (Math.max(...vals) - Math.min(...vals)).toFixed(2));
  };
  console.log("COMPONENT BREAKDOWN across the " + rows.length + " sampled seasons\n");
  stat("1+2 round x opponent", rows.map(x => x.runTerm));
  stat("3   W-L", rows.map(x => x.wlTerm));
  stat("4   upset", rows.map(x => x.upTerm));
  stat("5   own team strength", rows.map(x => x.tmTerm));
  stat("    TOTAL adjustment", rows.map(x => x.total));
  console.log("\n  round term alone, before the opponent multiplier:");
  Object.entries(ROUND_BASE).forEach(([k, v]) => {
    if (k === "missed") {   // no playoff opponent, so no multiplier
      console.log("    " + LBL[k].padEnd(12) + "base " + sgn(v) + "  ->  flat " + sgn(v) + " (no opponent)");
      return;
    }
    const WEAK = 38, STRONG = 62;   // 82-game-equivalent avg opponent wins
    const mw = oppMultFromWins(WEAK), ms = oppMultFromWins(STRONG);
    const at = m => v * (v < 0 ? (1 / m) : m);
    console.log("    " + LBL[k].padEnd(12) + "base " + sgn(v) +
      "  ->  vs " + WEAK + "-win field " + sgn(at(mw)) +
      "   vs " + STRONG + "-win field " + sgn(at(ms)));
  });
  console.log("\n  opponent multiplier by average opponent wins (82-game equivalent):");
  [30, 35, 41, 46, 50, 54, 58, 62, 66, 70].forEach(w =>
    console.log("    " + String(w).padStart(3) + " wins  ->  x" + oppMultFromWins(w).toFixed(3)));
  console.log("\n  W-L term:  (winPct - " + W_CENTER + ") x " + W_WEIGHT);
  [0.0, 0.25, 0.5, 0.55, 0.667, 0.75, 0.875, 1.0].forEach(w =>
    console.log("    winPct " + w.toFixed(3) + "  ->  " + sgn((w - W_CENTER) * W_WEIGHT)));

} else {
  console.log("PLAYOFF SUCCESS LAYER on RAW OVR v2.  NOT WIRED IN.");
  console.log("adj = round x opponentQuality + (winPct - " + W_CENTER + ") x " + W_WEIGHT +
              "   |   Q source: " + Q_SOURCE);
  console.log("All " + rows.length + " playoff rows SOURCED from Wikipedia, 82-game normalised.\n");
  console.log("#   Player (Season)                     RAW  (#)  result   teamW oppW  oppX   round   W-L%   W-L  upset  team     ADJ   FINAL  move");
  console.log("-".repeat(145));
  rows.forEach((x, i) => {
    const mv = rawRank[x.s.key] - (i + 1);
    console.log(String(i + 1).padEnd(3) + " " + `${x.p.name} ${x.p.eraTeam}`.padEnd(34) +
      x.p.raw.toFixed(2).padStart(6) + " (" + String(rawRank[x.s.key]).padStart(2) + ")  " +
      LBL[x.s.round].padEnd(11) + String(x.s.teamWins ?? "--").padStart(4) + " " +
      x.oppWins.toFixed(0).padStart(4) + " " + x.oppX.toFixed(2).padStart(5) +
      " " + sgn(x.runTerm, 6) + "  " + x.s.winPct.toFixed(3).slice(1) + " " + sgn(x.wlTerm, 6) +
      " " + sgn(x.upTerm, 6) + " " + sgn(x.tmTerm, 5) + "  " + sgn(x.total, 6) + " " + x.final.toFixed(2).padStart(6) + "  " +
      (mv === 0 ? "  —" : (mv > 0 ? "+" + mv : String(mv)).padStart(4)));
  });
  console.log("\nrun `node playoff-success.js breakdown` for per-component ranges.");
}
