#!/usr/bin/env node
// How easy is a great record? Plays the modes with a sensible "good player"
// policy and reports the record distribution.
//   node tools/balance-sim.js [runs=4000]
// Dynasty Roulette mirrors conference.js: decade-weighted spins over fillable
// team-decade combos, top 5 per open slot, one team switch + one decade re-roll.
// Builder: a strong-but-not-exhaustive search for the best five under each cap
// (pools re-roll freely by reopening a slot, so the best five is reachable).
const E = require('./load-engine')();
const RUNS = +process.argv[2] || 4000;
const POS = ['PG', 'SG', 'SF', 'PF', 'C'];

// ── seeded RNG so runs are comparable between formula tweaks ──
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ── Dynasty Roulette model (mirrors conference.js) ──
const ALIAS = { Mavs: 'Mavericks', Sixers: '76ers', Sonics: 'Thunder', Royals: 'Kings' };
const DECADE_WEIGHT = { 1950: 0.10, 1960: 0.15, 1970: 0.35, 1980: 1.00, 1990: 1.35, 2000: 1.35, 2010: 1.30, 2020: 1.20 };
const yearOf = et => { const m = String(et).match(/'(\d{2})/); if (!m) return null; const n = +m[1]; return n >= 50 ? 1900 + n : 2000 + n; };
const combos = {};
E.db.forEach(p => {
    const y = yearOf(p.eraTeam); if (y == null) return;
    const k = (ALIAS[p.teamKey] || p.teamKey) + '|' + Math.floor(y / 10) * 10;
    (combos[k] = combos[k] || { key: k, decade: Math.floor(y / 10) * 10, players: [] }).players.push(p);
});
const comboList = Object.values(combos);

function eligible(combo, open, used) {
    const out = [];
    combo.players.forEach(p => { if (used.has(p.name)) return; p.positions.forEach(pos => { if (open.includes(pos)) out.push({ p, pos }); }); });
    // conference.js shows the top 5 per position (capPool: every different
    // player's best season first, then extra seasons). Only the best season of a
    // player can matter to this policy, so model it as the top 5 different players.
    const byPos = {};
    out.sort((a, b) => b.p.ovr - a.p.ovr).forEach(x => { const l = byPos[x.pos] = byPos[x.pos] || []; if (l.length < 5 && !l.some(y => y.p.name === x.p.name)) l.push(x); });
    return Object.values(byPos).flat();
}
function pickWeighted(list) {
    let t = 0; list.forEach(c => t += DECADE_WEIGHT[c.decade] ?? 1);
    let r = rnd() * t;
    for (const c of list) { r -= DECADE_WEIGHT[c.decade] ?? 1; if (r <= 0) return c; }
    return list[list.length - 1];
}
// "Good player" value of a candidate: OVR first, with a nudge toward the slot
// that is hardest to fill (fewer open options later) and toward defense.
const value = x => x.p.ovr + x.p.def * 0.02;

function rouletteRun() {
    const roster = { PG: null, SG: null, SF: null, PF: null, C: null };
    let teamReroll = true, decadeReroll = true;
    const seen = new Set();   // no team-decade twice in a run
    const fresh = l => { const f = l.filter(c => !seen.has(c.key)); return f.length ? f : l; };
    while (true) {
        const open = POS.filter(p => !roster[p]); if (!open.length) break;
        const used = new Set(Object.values(roster).filter(Boolean).map(p => p.name));
        const fillable = comboList.filter(c => eligible(c, open, used).length);
        let combo = pickWeighted(fresh(fillable)); seen.add(combo.key);
        const best = c => Math.max(...eligible(c, open, used).map(value));
        // Re-roll when the spin is weak (a real player would).
        if (best(combo) < 44 && decadeReroll) {
            const opts = fillable.filter(c => c.key.split('|')[0] === combo.key.split('|')[0] && c !== combo);
            if (opts.length) { decadeReroll = false; const c2 = pickWeighted(opts); if (best(c2) > best(combo)) combo = c2; }
        }
        if (best(combo) < 44 && teamReroll) {
            const opts = fillable.filter(c => c.decade === combo.decade && c !== combo);
            if (opts.length) { teamReroll = false; const c2 = opts[Math.floor(rnd() * opts.length)]; if (best(c2) > best(combo)) combo = c2; }
        }
        // Pick: try every candidate, keep the one that maximises
        // value now (greedy) — tiebreak by projected record if this is the last pick.
        const cands = eligible(combo, open, used);
        let pick;
        if (open.length === 1) {
            pick = cands.map(x => ({ x, w: E.projectRecord({ ...roster, [x.pos]: { ...x.p, pos: x.pos } }).wins })).sort((a, b) => b.w - a.w)[0].x;
        } else pick = cands.sort((a, b) => value(b) - value(a))[0];
        roster[pick.pos] = { ...pick.p, pos: pick.pos };
    }
    return { roster, ...E.projectRecord(roster) };
}

function histogram(results, label) {
    const w = results.map(r => r.wins).sort((a, b) => a - b);
    const pct = f => (100 * w.filter(f).length / w.length).toFixed(1) + '%';
    const q = p => w[Math.floor(p * (w.length - 1))];
    console.log(`\n${label}  (n=${w.length})`);
    console.log(`  median ${q(0.5)}  p75 ${q(0.75)}  p90 ${q(0.9)}  p99 ${q(0.99)}  max ${w[w.length - 1]}`);
    console.log(`  82-0: ${pct(x => x >= 82)}   78+: ${pct(x => x >= 78)}   73+: ${pct(x => x >= 73)}   65+: ${pct(x => x >= 65)}   <41: ${pct(x => x < 41)}`);
    const bins = {}; w.forEach(x => { const b = Math.min(80, Math.floor(x / 5) * 5); bins[b] = (bins[b] || 0) + 1; });
    Object.keys(bins).sort((a, b) => a - b).forEach(b => console.log(`  ${String(b).padStart(2)}${b == 80 ? '+  ' : '-' + String(+b + 4).padStart(2)} ${'#'.repeat(Math.round(60 * bins[b] / w.length))} ${bins[b]}`));
}

// ── Builder: best five under a cap (beam search over slots) ──
function bestUnderCap(cap, beam = 400) {
    // keep only each player's best season per (pos) to shrink the space
    const byPos = {};
    POS.forEach(pos => {
        const seen = {};
        E.db.filter(p => p.positions.includes(pos)).forEach(p => { (seen[p.name] = seen[p.name] || []).push(p); });
        byPos[pos] = Object.values(seen).flat().filter(p => p.ovr >= 40 || p.cost <= 8);
    });
    let states = [{ roster: {}, cost: 0, names: new Set(), score: 0 }];
    POS.forEach((pos, i) => {
        const next = [];
        states.forEach(s => byPos[pos].forEach(p => {
            if (s.names.has(p.name) || s.cost + p.cost > cap) return;
            const minRest = (4 - i) * 1;   // cheapest card is $1
            if (s.cost + p.cost + minRest > cap) return;
            const roster = { ...s.roster, [pos]: p };
            next.push({ roster, cost: s.cost + p.cost, names: new Set([...s.names, p.name]), score: s.score + p.ovr + p.def * 0.05 });
        }));
        next.sort((a, b) => b.score - a.score);
        states = next.slice(0, i === 4 ? 4000 : beam);
    });
    const scored = states.map(s => ({ ...s, ...E.projectRecord(s.roster) })).sort((a, b) => b.raw - a.raw);
    return scored;
}

if (require.main === module) {
    const t0 = Date.now();
    const runs = []; for (let i = 0; i < RUNS; i++) runs.push(rouletteRun());
    histogram(runs, 'DYNASTY ROULETTE — good-player policy');
    const top = runs.slice().sort((a, b) => b.raw - a.raw)[0];
    console.log('  best run:', POS.map(p => top.roster[p].eraTeam + ' ' + top.roster[p].name + ' ' + top.roster[p].ovr).join(' | '), 'raw', top.raw.toFixed(1));

    [90, 100, 115, 135].forEach(cap => {
        const s = bestUnderCap(cap);
        const n82 = s.filter(x => x.wins >= 82).length;
        console.log(`\nBUILDER $${cap}: best raw ${s[0].raw.toFixed(1)} → ${s[0].wins}-${82 - s[0].wins}; ${n82} of top ${s.length} fives go 82-0`);
        console.log('  ', POS.map(p => s[0].roster[p].eraTeam + ' ' + s[0].roster[p].name + ' $' + s[0].roster[p].cost).join(' | '));
    });
    console.log(`\n(${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}
module.exports = { rouletteRun, bestUnderCap, histogram, E };
