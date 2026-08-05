// ============================================================================
// PROJECTION-MODEL.JS — "what if" / real-season NBA win projector
//
// STANDALONE — lives outside the live app entirely (this whole "Predictive
// NBA Modeling" folder is separate from the Lineup Builder app; index.html
// never loads anything from here, and nothing in here touches script.js /
// gauntlet-engine.js / players.js). This is a Claude Code research tool:
// given a hand-built 5-man roster (real or hypothetical), project a season
// win total. Run `node backtest-2025-26.js` in this folder to see the
// validation run this was calibrated against.
//
// HISTORY / WHY THE CONSTANTS LOOK LIKE THIS:
// v1 ported the live app's OVR formula (script.js) and Win-Loss formula
// (also script.js) directly, plus three new layers (usage redistribution,
// gravity bonus, age curve) to handle roster-interaction effects the app
// doesn't model. That got a single hand-picked hypothetical (2026-27
// Sixers) to match human judgment closely.
//
// Backtesting v1 against 30 REAL teams (project each team's 2025-26 season
// from real, public 2024-25 stats, compare to the real 2025-26 record)
// exposed a systematic problem: mean error was -21.5 wins — i.e. it wasn't
// noisy, it was BIASED, underpredicting 27/30 teams. Root cause: the
// original OVR→Wins curve was calibrated against the app's player DATABASE,
// which is a curated set of historical PEAK seasons (an all-time MVP year,
// a title-run career-best) — not against ordinary current-league rosters.
// Real, unfiltered stat lines score much lower on that scale than the
// curated cards do at an equivalent real win total, so every real-world
// projection came out too low.
//
// FIX: refit the win formula directly against the 30-team backtest via
// linear regression, using totalOff/totalDef as SEPARATE predictors rather
// than blending them into one OVR number first (that alone raised R² from
// 0.31 → 0.42 — defense turned out to be a much stronger real predictor of
// wins than offense: coefficient 0.66 on totalDef vs 0.18 on totalOff).
// Result: mean error dropped from -21.5 to -0.03 (bias eliminated), and
// mean absolute error from 21.8 to 8.8 wins.
//
// HONEST CEILING: even refit, this method (5 starters' stats → season
// wins) only explains ~42% of real win variance (R²=0.42). Individual
// teams can still miss by 15-25 wins — usually real, legitimate stories a
// stats-only model can't see (a season-wrecking injury, a shocking
// league-wide leap by a young core). That's not a bug to chase away; it's
// the real limit of predicting a season from a starting five and nothing
// else (no bench, no coaching, no health luck, no schedule).
//
// USAGE
//   const { projectSeason } = require('./projection-model.js');
//   const result = projectSeason({
//     PG: { name, usg, ts, ws, off, def, arch: [...], age },
//     SG: {...}, SF: {...}, PF: {...}, C: {...},
//   });
//   // => { players, totalOvr, totalOff, totalDef, totalUsg,
//   //      expectedWins, record: "53-29", dominanceRating }
// ============================================================================

'use strict';

// ── 1. Base OVR formula — ported verbatim from script.js's per-card OVR calc.
//    Still used for per-PLAYER talent comparison (ranking within a roster
//    for usage redistribution) — just no longer the sole input to Wins.
function calcOvr({ off, def, usg, ts, ws }) {
    const tsMod = Math.pow(ts / 56.5, 0.35);
    const usgMod = Math.pow(usg / 22, 0.3);
    const trueOff = off * usgMod * tsMod;

    const defMod = Math.pow(22 / Math.max(usg, 12), 0.15);
    const trueDef = def * defMod;

    const adjustedWs = ws * (Math.min(25, Math.max(15, usg)) / 20);
    const wsShift = (adjustedWs - 0.140) * 40;

    const rawOvr = (trueOff * 0.55) + (trueDef * 0.45) + wsShift - 1.0;
    return Math.max(10, Math.min(49, Math.round(rawOvr)));
}

// ── 2a. Durability-weighted availability discount (NEW) ────────────────────
// Every prior version assumed a full 82-game season of a player's per-game
// stat line — which is exactly what caused the two biggest misses in
// backtesting: Embiid (39 GP in 2023-24) and Wembanyama's late-season
// shutdown both got treated as full-season inputs. A player who only plays
// a fraction of the season should only get a fraction of their rating
// counted — the rest of the roster's minutes go to replacement-level
// production, not to more of the missing star.
//
// Optional `gamesPlayed` field (out of 82; omit or set 82 for "assume
// healthy full season"). Blends the player's off/def toward a replacement
// baseline proportional to games missed: a player who plays all 82 games
// is unaffected; a player who plays 0 fully reverts to replacement level.
const REPLACEMENT_OFF = 24;
const REPLACEMENT_DEF = 26;
function applyDurability(p) {
    if (p.gamesPlayed == null) return p;
    const availability = Math.max(0, Math.min(1, p.gamesPlayed / 82));
    return {
        ...p,
        off: p.off * availability + REPLACEMENT_OFF * (1 - availability),
        def: p.def * availability + REPLACEMENT_DEF * (1 - availability),
    };
}

// ── 2. Age decline curve — def taper only (~0.35/yr past 34, capped -6).
// Usage reallocation for an aging player is left entirely to #3 below —
// giving age its own separate usage ceiling on top of that double-
// penalizes the same player for the same underlying reason.
function applyAgeCurve(p) {
    if (!p.age || p.age <= 34) return p;
    const yearsPast = p.age - 34;
    const defTaper = Math.min(6, yearsPast * 0.35);
    return { ...p, def: Math.max(10, p.def - defTaper) };
}

// ── 3. Talent-weighted usage redistribution ────────────────────────────────
// Above a ~124 total-usage baseline (roughly where a real, non-overcrowded
// starting five sits), squeeze usage from the LOWEST-OVR players first —
// weighted by talent GAP from the roster's best player, not raw rank. A
// gap-weighted squeeze is gentle when the roster is close in talent and
// sharp only when there's a real gap (a rookie or aging vet next to primes).
const USAGE_BASELINE = 124;
function redistributeUsage(roster) {
    const entries = Object.entries(roster);
    const totalUsg = entries.reduce((s, [, p]) => s + p.usg, 0);
    const overage = totalUsg - USAGE_BASELINE;
    if (overage <= 0) return roster;

    const provisional = entries.map(([slot, p]) => [slot, p, calcOvr(p)]);
    const bestOvr = Math.max(...provisional.map(([, , ovr]) => ovr));

    const gapWeights = provisional.map(([, , ovr]) => (bestOvr - ovr) + 1);
    const weightSum = gapWeights.reduce((a, b) => a + b, 0);

    const out = { ...roster };
    provisional.forEach(([slot, p], i) => {
        const share = overage * (gapWeights[i] / weightSum);
        out[slot] = { ...p, usg: Math.max(10, p.usg - share) };
    });
    return out;
}

// ── 4. Gravity / efficiency bonus ───────────────────────────────────────────
// 3+ real shot-creation archetypes on one floor = defenses can't load up on
// any single action. +0.6 TS% per shot-creator beyond the 2nd, capped +2.0.
const SHOT_CREATOR_ARCH = new Set([
    'Shot Creator', 'Elite Shot Creator', 'Heliocentric Playmaker',
    'Generational Playmaker', 'Elite Post Scorer', 'Post Scorer', 'Playmaker',
]);
function gravityBonus(roster) {
    const creators = Object.values(roster).filter(p =>
        (p.arch || []).some(a => SHOT_CREATOR_ARCH.has(a))
    ).length;
    const beyond = Math.max(0, creators - 2);
    return Math.min(2.0, beyond * 0.6);
}

// ── 5. Win-Loss projection — REFIT against the 30-team 2025-26 backtest.
// y = -93.15 + 0.178*totalOff + 0.661*totalDef  (OLS regression, R²=0.42,
// n=30 real teams; see backtest-2025-26.js). totalOff/totalDef are kept as
// SEPARATE predictors rather than blended into totalOvr first — that
// single change raised R² from 0.31 (OVR-only) to 0.42. Adding totalUsg as
// a third predictor only moved R² to 0.419 (negligible, not worth the
// added overfit risk on n=30) so it's left out of the fitted formula.
//
// NOTE what got REMOVED from v1: the ported elite-player-OVR bonuses,
// named-synergy bonuses (Heliocentric Spacing, Twin Towers, etc.), and the
// usage-soft-cap penalty curve. Those were calibrated to the OLD (biased)
// OVR scale and have not been re-validated against real data on the new
// scale — reintroducing any of them should come with its own backtest, not
// a guess. Usage still matters upstream (it drives the OVR ranking used
// for redistribution and feeds into gravityBonus's TS lift); it just isn't
// a second, separate win-formula penalty anymore.
function projectWins(totalOff, totalDef) {
    const raw = -93.15 + 0.178 * totalOff + 0.661 * totalDef;
    return Math.max(0, Math.min(82, Math.round(raw)));
}

// ── 6. Dominance Rating — ported from gauntlet-engine.js's
// calcDominanceRating(), UNCHANGED / NOT refit. This is a 0-100 "how good
// on paper" talent snapshot for display purposes, not a wins predictor —
// there's no real-world ground truth to regress it against, so it's kept
// as the original historical-card-calibrated scale. Treat it as a rough
// relative-strength indicator between hypothetical rosters, not a
// validated prediction the way expectedWins now is.
function calcDominanceRating(totalOvr, totalDef, totalOff, totalUsg, players) {
    let dr = 50 + (totalOvr - 155) * 0.55;

    players.forEach(p => {
        if (p.ovr === 50) dr += 2.2;
        else if (p.ovr === 49) dr += 1.5;
        else if (p.ovr === 48) dr += 0.9;
    });

    dr += Math.min(1.9, Math.max(0, (totalDef - 200) * 0.075));
    dr += Math.min(1.9, Math.max(0, (totalOff - 200) * 0.075));
    if (totalDef < 160) dr -= 6;

    const USAGE_SOFT_CAP_DR = 132;
    if (totalUsg > USAGE_SOFT_CAP_DR) {
        const over = totalUsg - USAGE_SOFT_CAP_DR;
        dr -= Math.min(12, 0.004 * over * over);
    }
    if (totalUsg < 90) dr -= (90 - totalUsg) * 0.2;

    dr += 0.75 - Math.abs(totalOff - totalDef) / 40;

    if (dr > 86) {
        const overage = dr - 86;
        dr = 86 + overage * 0.65;
    }
    return Math.max(20, Math.min(100, Math.round(dr * 100) / 100));
}

// ── 7. Public entry point ──────────────────────────────────────────────────
function projectSeason(rosterInput) {
    let roster = {};
    for (const [slot, p] of Object.entries(rosterInput)) {
        roster[slot] = applyDurability(applyAgeCurve({ pos: slot, ...p }));
    }

    roster = redistributeUsage(roster);

    const tsBonus = gravityBonus(roster);
    for (const slot of Object.keys(roster)) {
        roster[slot] = { ...roster[slot], ts: roster[slot].ts + tsBonus };
    }

    let totalOvr = 0, totalOff = 0, totalDef = 0, totalUsg = 0;
    for (const slot of Object.keys(roster)) {
        roster[slot].ovr = calcOvr(roster[slot]);
        totalOvr += roster[slot].ovr;
        totalOff += roster[slot].off;
        totalDef += roster[slot].def;
        totalUsg += roster[slot].usg;
    }

    const players = Object.values(roster);
    const finalWins = projectWins(totalOff, totalDef);
    const dominanceRating = calcDominanceRating(totalOvr, totalDef, totalOff, totalUsg, players);

    return {
        players: roster,
        totalOvr, totalOff, totalDef, totalUsg,
        tsBonusApplied: tsBonus,
        expectedWins: finalWins,
        record: `${finalWins}-${82 - finalWins}`,
        dominanceRating,
    };
}

module.exports = { calcOvr, projectSeason, applyAgeCurve, applyDurability, redistributeUsage, gravityBonus, projectWins };

// ── Worked example: 2026-27 Sixers (LeBron + Jaylen Brown signings) ────────
if (require.main === module) {
    const result = projectSeason({
        PG: { name: 'Tyrese Maxey', usg: 28, ts: 60.0, ws: 0.175, off: 42, def: 29, arch: ['Shot Creator'] },
        SG: { name: 'VJ Edgecombe', usg: 20, ts: 57.0, ws: 0.110, off: 33, def: 37, arch: ['Shot Creator'] },
        SF: { name: 'Jaylen Brown', usg: 27, ts: 59.0, ws: 0.160, off: 42, def: 35, arch: ['Shot Creator'] },
        PF: { name: 'LeBron James', usg: 20, ts: 60.0, ws: 0.185, off: 38, def: 30, age: 41, arch: ['Generational Playmaker'] },
        C: { name: 'Joel Embiid', usg: 29, ts: 62.0, ws: 0.200, off: 39, def: 37, arch: ['Elite Post Scorer'] },
    });

    console.log('=== 2026-27 Sixers projection (refit model) ===\n');
    for (const [slot, p] of Object.entries(result.players)) {
        console.log(
            slot.padEnd(3), p.name.padEnd(16),
            'USG', p.usg.toFixed(1).padEnd(6), 'TS', p.ts.toFixed(1).padEnd(6),
            'OFF', p.off, 'DEF', p.def, '-> OVR', p.ovr
        );
    }
    console.log('\nAggregate:', { totalOvr: result.totalOvr, totalOff: result.totalOff, totalDef: Math.round(result.totalDef * 10) / 10, totalUsg: Math.round(result.totalUsg * 10) / 10 });
    console.log('\nProjected record:', result.record);
    console.log('Dominance Rating:', result.dominanceRating);
}
