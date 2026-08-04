// ============================================================
// LINEUP-INTANGIBLES.JS — the shared "beyond DR" layer.
//
// One brain for the small, bounded nudges that sit ON TOP of DR in
// BOTH Draft Duel and Compare Lineups. DR is never touched and stays
// central; this only adds what DR structurally can't see — the
// human/series stuff: clutch, basketball IQ, motor, playoff trait
// pedigree, and head-to-head matchups.
//
// Load order (index.html): AFTER players-meta.js AND gauntlet-config.js
// (reads window.PLAYERS_META + the TRAIT_* sets), and BEFORE duel.js
// and lineup-compare.js (the two consumers). Concretely, drop the tag
// right before duel.js:
//   ... gauntlet files -> lineup-intangibles.js -> duel.js -> lineup-compare.js
//
// HARD RULE: everything here is capped to a few DR points. If you're
// ever tempted to make it swing more, don't — that's DR's job, and DR
// is the thing we trust.
//
// Division of labor (so nothing double-counts):
//   * DR owns: offense, defense, usage, fit, era chemistry, synergy.
//   * The Duel series engine owns: game-to-game TRAIT swings
//     (Ice / Iron Man / Survivalist / Elite IQ / Blitz).
//   * THIS layer owns: the continuous meta read (clutch/iq/motor), usage-
//     zone chemistry friction, and head-to-head matchups. In Compare (no
//     live engine) it ALSO supplies a static "trait mettle" stand-in for
//     the series the engine would otherwise simulate.
// ============================================================
(function () {
    'use strict';
    const SLOTS = ['PG', 'SG', 'SF', 'PF', 'C'];

    // ── TUNING — the only knobs. All in DR units. ────────────────
    const CAPS = {
        meta:      2.0,   // clutch/iq/motor read, +/- DR
        mettle:    2.0,   // trait-based series toughness (Compare only), + DR
        matchup:   1.5,   // head-to-head counters, +/- DR
        chemistry: 2.0,   // usage-zone friction penalty, 0 to -DR (never a bonus)
        total:     4.0    // hard ceiling on the combined net edge
    };
    const META_BASELINE = 5.5;   // a "neutral" 1-10 meta value

    function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

    // ── meta lookup (season key overrides name wildcard) ─────────
    function meta(p) {
        const M = (typeof window !== 'undefined' && window.PLAYERS_META) ? window.PLAYERS_META : null;
        if (!M || !p) return {};
        return Object.assign({}, M[p.name] || {}, M[`${p.name}|${p.eraTeam}`] || {});
    }
    function avgMeta(roster, attr) {
        let s = 0, n = 0;
        SLOTS.forEach(slot => {
            const p = roster[slot]; if (!p) return;
            const v = meta(p)[attr];
            s += (typeof v === 'number' ? v : META_BASELINE); n++;
        });
        return n ? s / n : META_BASELINE;
    }

    // ── META EDGE (+/- DR): clutch + IQ + motor — the things neither
    // DR nor a box score can see. Relative to a neutral five, so an
    // average roster reads ~0 and only genuine outliers move it. ──
    function metaEdge(roster) {
        const blended = avgMeta(roster, 'clutch') * 0.45
                      + avgMeta(roster, 'iq')     * 0.35
                      + avgMeta(roster, 'motor')  * 0.20;   // 1-10
        const norm = (blended - META_BASELINE) / 4.5;        // ~ -1..+1
        return clamp(norm * CAPS.meta, -CAPS.meta, CAPS.meta);
    }

    // ── TRAIT PROFILE (gauntlet sets) ────────────────────────────
    function traitProfile(roster) {
        const prof = { ice: 0, ironMan: 0, survivalist: 0, eliteIQ: 0, blitz: 0 };
        const has = (set, k) => (set && set.has && set.has(k));
        SLOTS.forEach(slot => {
            const p = roster[slot]; if (!p) return;
            const k = `${p.name}|${p.eraTeam}`;
            if (has(typeof TRAIT_ICE         !== 'undefined' ? TRAIT_ICE         : null, k)) prof.ice++;
            if (has(typeof TRAIT_IRON_MAN    !== 'undefined' ? TRAIT_IRON_MAN    : null, k)) prof.ironMan++;
            if (has(typeof TRAIT_SURVIVALIST !== 'undefined' ? TRAIT_SURVIVALIST : null, k)) prof.survivalist++;
            if (has(typeof TRAIT_ELITE_IQ    !== 'undefined' ? TRAIT_ELITE_IQ    : null, k)) prof.eliteIQ++;
            if (has(typeof TRAIT_BLITZ       !== 'undefined' ? TRAIT_BLITZ       : null, k)) prof.blitz++;
        });
        return prof;
    }

    // ── TRAIT METTLE (+ DR, COMPARE ONLY) ────────────────────────
    // Static stand-in for the series the engine would simulate: closers
    // + dogs + workhorses + smarts make a roster tougher over seven
    // games. Diminishing returns; upside only. Duel does NOT use this —
    // its engine swings these live, so folding it in there would
    // double-count.
    function traitMettle(roster) {
        const t = traitProfile(roster);
        const dim = n => (n <= 0 ? 0 : 1 + Math.log2(n));   // 1, 2, 2.58, 3 ...
        const raw = dim(t.ice) * 9 + dim(t.survivalist) * 7
                  + dim(t.ironMan) * 6 + dim(t.eliteIQ) * 6 + dim(t.blitz) * 3;
        return clamp(raw / 40 * CAPS.mettle, 0, CAPS.mettle);  // raw ~0..40
    }

    // ── CHEMISTRY EDGE (0 to -CAPS.chemistry, never a bonus) ─────
    // Usage-zone friction: two ball-needy players fighting over the same
    // usage zone (Kobe+Iverson) drag a lineup down; a clean-fitting five
    // costs nothing. Sourced from scouting-knowledge.js's teamUsageFriction/
    // usageFrictionDrDelta — that signal was already fully built (it powers
    // the Report Card's overlap callouts) but was never actually folded into
    // DR/Duel/Compare's numbers. This is the one place that now happens.
    function chemistryEdge(roster) {
        const fn = (typeof window !== 'undefined') ? window.usageFrictionDrDelta : null;
        if (typeof fn !== 'function' || !roster) return 0;
        return clamp(fn(roster), -CAPS.chemistry, 0);   // fn already returns -2..0
    }

    // ── HEAD-TO-HEAD MATCHUP EDGE (+/- DR) ───────────────────────
    // "Plays well against / struggles with" relationships, sourced from
    // window.MatchupEngine (player-matchups.js). Each side's buff is
    // one-directional and non-negative (stoppers/duelers only help their
    // own team); the net edge FOR rosterA is its buff minus rosterB's.
    function matchupEdge(rosterA, rosterB) {
        const ME = (typeof window !== 'undefined') ? window.MatchupEngine : null;
        if (!ME || !rosterA || !rosterB) return 0;
        const net = ME.matchupBuff(rosterA, rosterB) - ME.matchupBuff(rosterB, rosterA);
        return clamp(net, -CAPS.matchup, CAPS.matchup);
    }

    // ── PUBLIC: the two consumers ────────────────────────────────

    // DUEL: net edge for `user` vs `opp`, in DR units, to fold into the
    // opponent's drTarget. Traits EXCLUDED (engine simulates them).
    // Positive = user favored.
    function duelEdge(userRoster, oppRoster) {
        const net = (metaEdge(userRoster) - metaEdge(oppRoster))
                  + (chemistryEdge(userRoster) - chemistryEdge(oppRoster))
                  + matchupEdge(userRoster, oppRoster);
        return clamp(net, -CAPS.total, CAPS.total);
    }

    // COMPARE: one lineup's full intangible rating (+DR units), INCLUDING
    // trait mettle (no live engine here). Opponent is optional (matchup).
    function compareRating(roster, oppRoster) {
        return metaEdge(roster) + traitMettle(roster) + chemistryEdge(roster)
             + (oppRoster ? matchupEdge(roster, oppRoster) : 0);
    }

    window.LineupIntangibles = {
        duelEdge, compareRating,
        metaEdge, traitMettle, traitProfile, matchupEdge, chemistryEdge,
        _caps: CAPS
    };
})();
