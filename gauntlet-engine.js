// ============================================================
// GAUNTLET-ENGINE.JS — Dominance Rating + 7-game series math
// Part of Gauntlet Mode. The "brain": no UI, no DOM, pure logic.
// Depends on: players.js (db, player.ovr/off/def/usg), and the
// TRAIT_* sets + GAUNTLET_DIFFICULTIES from gauntlet-config.js.
// 
//   • calcDominanceRating(roster) → 0–100 team strength
//   • detectTraits / traitLabels   → trait scouting
//   • buildOpponentRoster          → turns a teams.js entry into a roster
//   • simulate7GameSeries          → runs the best-of-7 with trait swings
// 
// You normally won't touch this file to add teams — edit
// gauntlet-teams.js instead. Tweak this only to change the MATH.
// ============================================================

function traitKey(p) { return `${p.name}|${p.eraTeam}`; }

// Detect which traits a roster (array of {name,eraTeam,...} or db objects) carries.
function detectTraits(players) {
    const t = { ironMan: false, eliteIQ: 0, blitz: false, survivalist: false, ice: false };
    players.forEach(p => {
        const k = traitKey(p);
        if (TRAIT_IRON_MAN.has(k)) t.ironMan = true;
        if (TRAIT_ELITE_IQ.has(k)) t.eliteIQ++;        // stacks: more IQ = stronger adaptation
        if (TRAIT_BLITZ.has(k)) t.blitz = true;
        if (TRAIT_SURVIVALIST.has(k)) t.survivalist = true;
        if (TRAIT_ICE.has(k)) t.ice = true;
    });
    return t;
}

// Human-readable trait list for the UI scouting report.
function traitLabels(t) {
    const out = [];
    if (t.ironMan) out.push({ icon: '🔋', name: 'Iron Man', desc: 'No late-series fatigue' });
    if (t.eliteIQ) out.push({ icon: '🧠', name: 'Elite IQ', desc: 'Adapts as the series extends' });
    if (t.blitz) out.push({ icon: '⚡', name: 'Blitz', desc: 'Explosive early, fades late' });
    if (t.survivalist) out.push({ icon: '🛡️', name: 'Survivalist', desc: 'Owns elimination games' });
    if (t.ice) out.push({ icon: '🧊', name: 'Ice in Veins', desc: 'Wins the close ones' });
    return out;
}

// ════════════════════════════════════════════════════════════════════════════
// DOMINANCE RATING (DR)  — 0 to 100
// 50 = lottery team · 80 = championship contender · 90–98 = historical juggernaut
// 100 = a perfect, fully-maxed apex roster (the ceiling).
// Built off the aggregate ovr / off / def / usg of the 5 cards, plus synergies
// converted from "+Wins" into "+DR points".
// ════════════════════════════════════════════════════════════════════════════
// Positional-fit profiles for the continuous fit term (the resolution layer).
// Each slot lists where its value SHOULD come from. Only a player's stat
// *distribution* (their tilt) is scored, never their raw level — talent already
// lives in totalOvr. This is what separates two same-OVR players by how well
// their strengths match the slot, instead of giving them an identical DR.
const SLOT_FIT = {
    PG: { off: 0.45, def: 0.10, usg: 0.45 },  // initiator: scoring + on-ball load
    SG: { off: 0.55, def: 0.20, usg: 0.25 },  // scorer
    SF: { off: 0.35, def: 0.40, usg: 0.25 },  // two-way wing
    PF: { off: 0.25, def: 0.55, usg: 0.20 },  // defense-leaning forward
    C:  { off: 0.20, def: 0.65, usg: 0.15 },  // rim protector
};

// ════════════════════════════════════════════════════════════════════════════
// DOMINANCE RATING (DR) — a single-possession TALENT SNAPSHOT, not a season sim.
//
// DR answers "how good are these 5 players, right now, on paper" — it powers
// Gauntlet opponent strength, Duel/Compare's head-to-head number, and the DB's
// per-lineup power read. It is DELIBERATELY more forgiving of structural flaws
// (weak team defense, extreme usage concentration, low shot creation) than the
// Win-Loss projection in script.js's updateDashboard() is. That gap is BY
// DESIGN, not drift — see the header comment there for the full reasoning.
// Concretely, where the two formulas dock the same flaw, DR's penalty is
// consistently softer:
//   • totalDef < 160 ("can't defend"):  DR −6   vs  Win-Loss −15
//   • usage over the soft cap:          DR coefficient 0.004  vs  Win-Loss 0.016
//   • usage under the 90 floor:         DR ×0.2  vs  Win-Loss ×0.5
// A roster CAN legitimately score a high DR ("elite five on paper") while
// projecting a mediocre Win-Loss record ("a real season would expose the
// defense/shot-creation hole") — that's intentional, not a bug. See real test
// case: Curry/Booker/KD/Love/Sabonis → DR 83.1 (near the top-end ceiling) but
// only a 55-27 projected record, because totalDef=157 and totalUsg=142 barely
// dent DR but hit Win-Loss hard.
//
// If you're tuning either formula, preserve this asymmetry — don't "fix" it
// into matching the other one's constants; that would erase the reason both
// numbers are worth showing side by side.
// ════════════════════════════════════════════════════════════════════════════
function calcDominanceRating(roster) {
    const players = Object.values(roster).filter(Boolean);
    if (players.length < 5) return 0;

    let totalOvr = 0, totalOff = 0, totalDef = 0, totalUsg = 0;
    players.forEach(p => {
        totalOvr += p.ovr;
        totalOff += p.off;
        totalDef += p.def;
        totalUsg += p.usg;
    });

    // ── Base curve from aggregate talent ───────────────────────
    // totalOvr 155 → ~50 DR · 218 → ~83 DR · 250+ → ~98 pre-compression
    // Slope from 0.58 (original, too easy) dialed to 0.55 — meaningful
    // resistance without feeling punishing. Compression above 86 handles
    // the ceiling. A strong team should land 82–90; historic builds 92–97.
    let dr = 50 + (totalOvr - 155) * 0.55;

    // ── Elite player premium (true superstars punch above linear) ──
    players.forEach(p => {
        if (p.ovr === 50) dr += 2.2;
        else if (p.ovr === 49) dr += 1.5;
        else if (p.ovr === 48) dr += 0.9;
    });

    // ── Two-way excellence (smooth ramp) / fatal flaw ─────────
    // Old: hard step — 219 def got nothing, 220 got +1.5. Now it ramps
    // from 200, hits the old +1.5 exactly at 220, eases to ~+1.9 by 240.
    // So a 205-def team and a 218-def team finally read differently.
    dr += Math.min(1.9, Math.max(0, (totalDef - 200) * 0.075));
    dr += Math.min(1.9, Math.max(0, (totalOff - 200) * 0.075));
    if (totalDef < 160) dr -= 6;        // can't defend → eliminated in May (kept as a hard fatal flaw)

    // ── Usage harmony (smooth curve) ───────────────────────────
    // Ramps from 132 (raised from 126), scaled below the win-projection curve.
    // A well-built superteam sacrifices usage, so real star stacks shouldn't be
    // taxed as if all five demand the ball — the cap grants a healthy band of
    // star usage before friction starts, and the softer 0.004 slope keeps genuine
    // 155+ chuck-stacks docked without nuking them. NOTE: intentionally diverges
    // from the win-projection curve in script.js (still 126 / 0.016) — this knob
    // is Gauntlet-only. ~−0.6 DR at 145, −2.4 at 156, −5.8 at 170, capped at −12.
    const USAGE_SOFT_CAP = 132;
    if (totalUsg > USAGE_SOFT_CAP) {
        const over = totalUsg - USAGE_SOFT_CAP;
        dr -= Math.min(12, 0.004 * over * over);
    }
    if (totalUsg < 90) dr -= (90 - totalUsg) * 0.2;

    // ── Arch helpers scoped to this roster ─────────────────────
    const archCount = a => players.filter(p => p.arch.includes(a)).length;

    // ── Championship DNA (shared eras — champions only) ────────
    // Bonus only fires for teams that actually won the Finals.
    // Non-champion era stacks (e.g. '25 Wolves, '18 Rockets, '05 Suns)
    // get no bonus regardless of how many players you stack from them.
    const CHAMPION_ERAS = new Set([
        "'86 Celtics", "'87 Lakers", "'88 Lakers", "'89 Pistons", "'90 Pistons",
        "'91 Bulls",   "'92 Bulls",  "'93 Bulls",  "'94 Rockets","'95 Rockets",
        "'96 Bulls",   "'97 Bulls",  "'98 Bulls",
        "'99 Spurs",   "'00 Lakers", "'01 Lakers", "'02 Lakers",
        "'03 Spurs",   "'04 Pistons","'05 Spurs",  "'06 Heat",
        "'07 Spurs",   "'08 Celtics","'09 Lakers", "'10 Lakers",
        "'11 Mavericks","'12 Heat",  "'13 Heat",   "'14 Spurs",
        "'15 Warriors","'16 Cavs",   "'17 Warriors","'18 Warriors",
        "'19 Raptors", "'20 Lakers", "'21 Bucks",  "'22 Warriors",
        "'23 Nuggets",  "'24 Celtics",
    ]);
    const teamCounts = {};
    players.forEach(p => {
        if (CHAMPION_ERAS.has(p.eraTeam))
            teamCounts[p.eraTeam] = (teamCounts[p.eraTeam] || 0) + 1;
    });
    for (const c of Object.values(teamCounts)) {
        if (c === 2) dr += 0.6;
        else if (c === 3) dr += 1.2;
        else if (c === 4) dr += 2;
        else if (c === 5) dr += 5;   // bumped from +3: the real team, fully assembled, earns it
    }

    // ── Negative synergies (converted from −Wins) ──────────────
    if (archCount("Heliocentric Playmaker") >= 2) dr -= 2;
    const TEAM_PLAYERS_DR = new Set([
        "Pau Gasol|'10 Lakers",
        "Stephen Curry|'16 Warriors",
        "Stephen Curry|'17 Warriors",
        "Danny Green|'20 Lakers",
        "Danny Green|'14 Spurs",
        "DeAndre Jordan|'15 Clippers",
    ]);
    const hasGlue = players.some(p => TEAM_PLAYERS_DR.has(p.name + "|" + p.eraTeam));
    const highUsgPerim = players.filter(p => ['PG', 'SG', 'SF'].includes(p.pos) && p.usg >= 29 && p.name !== "Stephen Curry");
    if (highUsgPerim.length >= (hasGlue ? 4 : 3)) dr -= 1.5;

    // ── Role redundancy micro-penalty ──────────────────────────
    // Stacking 3+ players in the same functional role hurts construction
    // even if individual OVR is high. Grouped by role family:
    //   Scorers  — ball-dominant offensive archetypes
    //   Defenders — lockdown/enforcer types
    //   Bigs     — interior archetypes
    // 2 of the same = healthy depth, no penalty.
    // 3 = mild (-0.5), 4+ = noticeable (-1.2).
    // Rewards positional diversity; punishes lazy star-stacking.
    const ROLE_FAMILIES = [
        ['Shot Creator', 'Elite Shot Creator', 'Heliocentric Playmaker', 'Playmaker'],
        ['Lockdown Defender', 'Elite Lockdown Defender', 'Enforcer'],
        ['Post Scorer', 'Two-Way Anchor', 'Rim Runner', 'Stretch Big'],
    ];
    for (const family of ROLE_FAMILIES) {
        const count = players.filter(p => family.some(a => p.arch.includes(a))).length;
        if (count === 3) dr -= 0.5;
        else if (count >= 4) dr -= 1.2;
    }

    // ── Named synergies + function coverage (the 8-tag system: rimProtect/
    // perimeterD/rebound/shotCreate/spacing/playmake/finish) ────────────
    // Both read scouting-knowledge.js's real player-function profiles instead
    // of archetype-string matching. The six named bonuses (Heliocentric
    // Spacing, Showtime Transition, Midrange Grit, Twin Towers, Pace & Space,
    // Splash Zone) used to fire off crude archetype-label matches, which meant
    // a roster with genuinely elite spacing/shooting synergy could get NOTHING
    // if its archetypes didn't happen to spell one of the six hand-picked
    // patterns (this is exactly what happened to the '17 Hamptons Five).
    // functionSynergyDrDelta detects the same six patterns off what players
    // actually DO (playerFunctionProfile) — same point values as before, just
    // real triggers. Archetype strings are untouched everywhere else; this only
    // changes how these bonuses decide to fire. functionCoverageDrDelta was
    // stress-tested standalone (3,000+ random legal rosters, 20 historical
    // fives) before being wired in — gentle on purpose, since DR is a talent
    // snapshot; Win-Loss (script.js) applies harsher season-long versions of
    // both.
    if (typeof window !== 'undefined') {
        if (typeof window.functionSynergyDrDelta === 'function') dr += window.functionSynergyDrDelta(roster);
        if (typeof window.functionCoverageDrDelta === 'function') dr += window.functionCoverageDrDelta(roster);
    }

    // ── Continuous positional fit (the sub-point resolution layer) ─────
    // Scores how well each starter's stat *distribution* matches their slot's
    // needs. A flat/average player scores exactly 0; deliberate tilt that fits
    // the slot adds tenths, a misfit subtracts them. This is the term that
    // makes two near-identical rosters land on 72.7 vs 73.5 instead of both
    // collapsing onto 73. Capped per-slot and overall so it sharpens the
    // ordering without ever overturning real talent.
    let fit = 0;
    for (const pos of ['PG', 'SG', 'SF', 'PF', 'C']) {
        const p = roster[pos];
        if (!p) continue;
        const w   = SLOT_FIT[pos];
        const sum = (p.off + p.def + p.usg) || 1;
        const align =
            w.off * (p.off / sum) +
            w.def * (p.def / sum) +
            w.usg * (p.usg / sum);
        const baseline = (w.off + w.def + w.usg) / 3;   // perfectly flat player → 0
        fit += Math.max(-0.5, Math.min(0.5, (align - baseline) * 6));
    }
    dr += Math.max(-2, Math.min(2, fit));

    // ── Roster balance (smooth) ────────────────────────────────
    // Well-rounded teams edge out lopsided ones, continuously — no cliff
    // between "balanced" and not. The 0.75 recenters so a TYPICAL off/def
    // gap nets ~0; this constant is the one knob to nudge if overall DRs
    // drift up or down after these changes.
    dr += 0.75 - Math.abs(totalOff - totalDef) / 40;

    // ── Top-end compression ────────────────────────────────────
    // Above DR 86, gains are worth 65 cents on the dollar — still a
    // meaningful brake but not suffocating. Crossing 90+ should feel
    // earned, not impossible.
    if (dr > 86) {
        const overage = dr - 86;
        dr = 86 + overage * 0.65;
    }

    // The ceiling is 100 — apex builds can now top out at a perfect score.
    // Two decimals of resolution survive to the return; the UI rounds to one.
    return Math.max(20, Math.min(100, Math.round(dr * 100) / 100));
}

// Build a positional roster object from an opponent's player list.
// Two passes: everyone lands on their true position first; collisions then
// spill into the NEAREST open slot (a PG overflows to SG, a C to PF — never
// a guard getting parked at center).
function buildOpponentRoster(opponentDef) {
    const ORDER = ['PG', 'SG', 'SF', 'PF', 'C'];
    const roster = { PG: null, SG: null, SF: null, PF: null, C: null };
    const found = opponentDef.players
        .map(({ name, eraTeam }) => db.find(p => p.name === name && p.eraTeam === eraTeam))
        .filter(Boolean);

    const overflow = [];
    found.forEach(player => {
        if (!roster[player.pos]) roster[player.pos] = player;
        else overflow.push(player);
    });
    overflow.forEach(player => {
        const home = ORDER.indexOf(player.pos);
        const slot = ORDER
            .filter(pos => !roster[pos])
            .sort((a, b) => Math.abs(ORDER.indexOf(a) - home) - Math.abs(ORDER.indexOf(b) - home))[0];
        if (slot) roster[slot] = player;
    });
    return roster;
}

// ════════════════════════════════════════════════════════════════════════════
// THE 7-GAME SERIES SIMULATOR
// Win 4 games to advance. DR shifts game-by-game based on traits.
// ════════════════════════════════════════════════════════════════════════════
function randInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }

// Elo-style win probability from a DR differential (positive = user favored).
function gameWinProb(diff) {
    return 1 / (1 + Math.pow(10, -diff / 9));
}

function simulate7GameSeries(userRoster, opponentTeam) {
    const userBaseDR = calcDominanceRating(userRoster);
    const oppBaseDR = opponentTeam.drTarget;

    const userPlayers = Object.values(userRoster).filter(Boolean);
    const userT = detectTraits(userPlayers);
    const oppT = detectTraits(opponentTeam.players);

    const games = [];
    let userWins = 0, oppWins = 0;

    for (let g = 1; g <= 7; g++) {
        if (userWins === 4 || oppWins === 4) break;

        let uDR = userBaseDR;
        let oDR = oppBaseDR;
        const tags = [];        // narrative tags for the UI

        // ── A. Stamina decay & Iron Man override (Games 5–7) ──
        if (g >= 5) {
            if (!userT.ironMan) { uDR -= randInt(2, 4); }
            else if (g === 5) { tags.push({ side: 'user', t: 'iron' }); }   // surface the edge once
            if (!oppT.ironMan) { oDR -= randInt(2, 4); }
        }

        // ── B. BBIQ adaptation (Games 3–7): +1 per extended game ──
        if (g >= 3) {
            const ext = g - 2;
            if (userT.eliteIQ) { uDR += ext; if (g === 3) tags.push({ side: 'user', t: 'iq' }); }
            if (oppT.eliteIQ)  { oDR += ext; }
        }

        // ── C. Blitz vs. Survivalist (pace & physicality) ──
        if (g <= 2) {
            if (userT.blitz && !oppT.survivalist) { uDR += 3; if (g === 1) tags.push({ side: 'user', t: 'blitz' }); }
            if (oppT.blitz && !userT.survivalist) { oDR += 3; }
        }
        if (g >= 6) {
            if (userT.blitz) uDR -= 2;   // ran out of gas
            if (oppT.blitz)  oDR -= 2;
            if (userT.survivalist) { uDR += 3; if (g === 6) tags.push({ side: 'user', t: 'survive' }); }
            if (oppT.survivalist)  oDR += 3;
        }

        // ── Decide the game ──
        // Per-game shooting variance: sum of 3 uniforms ≈ normal, mean 0, ~±9 swing.
        // This is what makes any single game live — two evenly-matched teams trade
        // games rather than the higher DR sweeping every time.
        const noise = (Math.random() + Math.random() + Math.random() - 1.5) * 6;
        const diff = uDR - oDR;
        const effectiveDiff = diff + noise;
        const tight = Math.abs(effectiveDiff) <= 3;
        let userWon;

        if (tight) {
            // ── D. Late-game clutch check ──
            // A tight game is a coin-flip, but an elite closer tilts it. Ice is an
            // EDGE, not a guarantee — even a team without one can steal a close one.
            tags.push({ side: 'neutral', t: 'tight' });
            if (userT.ice && !oppT.ice) {
                userWon = Math.random() < 0.78;
                tags.push({ side: 'user', t: userWon ? 'clutch' : 'noclutch' });
            } else if (!userT.ice && oppT.ice) {
                userWon = Math.random() < 0.22;
                tags.push({ side: 'user', t: userWon ? 'clutch' : 'noclutch' });
            } else {
                // both have ice, or neither does → lean on the (noisy) DR edge
                userWon = Math.random() < gameWinProb(effectiveDiff);
            }
        } else {
            userWon = Math.random() < gameWinProb(effectiveDiff);
            if (Math.abs(effectiveDiff) >= 12) tags.push({ side: 'neutral', t: 'blowout' });
        }

        if (userWon) userWins++; else oppWins++;

        games.push({
            game: g,
            userDR: Math.round(uDR * 10) / 10,
            oppDR: Math.round(oDR * 10) / 10,
            userWon,
            tags,
            score: `${userWins}-${oppWins}`
        });
    }

    return {
        seriesWon: userWins === 4,
        userWins,
        oppWins,
        games,
        userBaseDR,
        oppBaseDR,
        userTraits: userT,
        oppTraits: oppT
    };
}

// ════════════════════════════════════════════════════════════════════════════
// FORMULA-DRIVEN RE-TIERING  (reversed tiers: Tier 1 = ELITE, Tier 4 = weakest)
// ────────────────────────────────────────────────────────────────────────────
// Runs once at load. Replaces every opponent's hand-set drTarget with its LIVE
// calcDominanceRating(), then splits the pool into quartiles by that DR:
//   Tier 1 = top quarter (best) · Tier 2 · Tier 3 · Tier 4 = bottom quarter.
// This inverts the old convention (where Tier 4 was the final boss). The round
// builder in gauntlet.js was flipped to match (samples weak→elite) and still
// sorts each run by drTarget ascending, so the difficulty climb is preserved —
// the last series is still the strongest team, now labelled Tier 1.
//
// Because drTarget is derived here, the hand-set drTarget/tier values in
// gauntlet-teams.js are only seeds — edit players.js ratings to move a team.
// Depends on: db (script.js), GAUNTLET_OPPONENTS (gauntlet-teams.js),
// buildOpponentRoster + calcDominanceRating (above), and the synergy/coverage
// terms calcDominanceRating reads from scouting-knowledge.js. That file loads
// later, so index.html calls this once after it, not this file at load.
function recalibrateGauntletOpponents() {
    if (typeof GAUNTLET_OPPONENTS === 'undefined' || typeof db === 'undefined') return;

    // 1. Live DR for every team (short-handed rosters sink to the floor).
    GAUNTLET_OPPONENTS.forEach(o => {
        const roster = buildOpponentRoster(o);
        const filled = Object.values(roster).filter(Boolean).length;
        o.drTarget = filled === 5 ? Math.round(calcDominanceRating(roster)) : 20;
    });

    // 2. Rank by DR (desc) and cut into even quartiles → reversed tier numbers.
    const ranked = [...GAUNTLET_OPPONENTS].sort((a, b) => b.drTarget - a.drTarget);
    const n = ranked.length;
    ranked.forEach((o, i) => {
        o.tier = Math.min(4, Math.floor((i / n) * 4) + 1);   // 0–¼→1, ¼–½→2, ½–¾→3, ¾–1→4
    });
}
