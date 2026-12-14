#!/usr/bin/env node
// Rating audit: flags player-seasons whose ratings look out of place.
//   node tools/rating-audit.js            → markdown report on stdout
// Read-only. Each flag is a lead for a human to check, not an automatic fix:
// RATING_PHILOSOPHY.md documents deliberate exceptions, which are skipped here.
const E = require('./load-engine')();
const M = require('./rating-model')(E);
const rows = M.parseRows(E.PLAYER_CSV);
const byKey = {}; E.db.forEach(p => byKey[p.name + '|' + p.eraTeam] = p);
const yearOf = et => { const n = +et.match(/'(\d{2})/)[1]; return n >= 50 ? 1900 + n : 2000 + n; };
const fmt = r => `${r.eraTeam} ${r.name}`;
const statline = r => `${r.ppg}/${r.rpg}/${r.apg}, USG ${r.usg}, TS ${r.ts}, WS/48 ${r.ws}, ${r.stl} stl ${r.blk} blk`;
// Documented, deliberate (RATING_PHILOSOPHY.md) — never flag these.
const DELIBERATE = new Set(["Bill Russell|'64 Celtics", "Dikembe Mutombo|'01 76ers", "Mark Eaton|'85 Jazz", "Victor Wembanyama|'26 Spurs"]);
const skip = r => DELIBERATE.has(r.name + '|' + r.eraTeam);

const sections = [];
const add = (title, why, items) => sections.push({ title, why, items });

// 1 & 2 — OFF / DEF far from what the stat line predicts
const offOut = [], defOut = [];
rows.forEach(r => {
    if (skip(r) || isNaN(r.stl)) return;
    const po = M.predictOff(r), pd = M.predictDef(r);
    const zo = (r.off - po) / M.offSd, zd = (r.def - pd) / M.defSd;
    if (Math.abs(zo) >= 2.5) offOut.push({ r, z: zo, msg: `OFF ${r.off}, stats say ~${Math.round(po)} (${zo > 0 ? '+' : ''}${(r.off - po).toFixed(1)}) — ${statline(r)}` });
    if (Math.abs(zd) >= 2.5) defOut.push({ r, z: zd, msg: `DEF ${r.def}, stats say ~${Math.round(pd)} (${zd > 0 ? '+' : ''}${(r.def - pd).toFixed(1)}) — ${statline(r)}, ${r.arch}` });
});
add('OFF far from the stat line', `|OFF − model| ≥ 2.5 SD (model fitted on all rows: ppg, apg, TS, WS/48, USG; SD ${M.offSd.toFixed(1)}).`, offOut.sort((a, b) => Math.abs(b.z) - Math.abs(a.z)));
add('DEF far from the stat line', `|DEF − model| ≥ 2.5 SD (stl, blk, rpg, WS/48, big/wing, defensive archetype; SD ${M.defSd.toFixed(1)}). Box scores undersell some defenders, so a + here is often fine — a − on a known stopper is the more likely bug.`, defOut.sort((a, b) => Math.abs(b.z) - Math.abs(a.z)));

// 3 — cost out of line with OVR (bargains break the budget modes)
const costOut = [];
E.db.forEach(p => {
    const med = M.costFor(p.ovr), d = p.cost - med;
    if (p.cost <= 2) return;                      // deliberate $1–2 bust tier
    if (Math.abs(d) >= 7) costOut.push({ r: p, z: d, msg: `$${p.cost} at OVR ${p.ovr} — cards at that OVR usually cost ~$${med} (${d > 0 ? 'overpriced' : 'BARGAIN'} by $${Math.abs(d)})` });
});
add('Cost out of line with OVR', 'Cost differs from the median cost of same-OVR cards by $7+. Bargains matter most: they are what make the $100 / $135 budgets easy.', costOut.sort((a, b) => a.z - b.z));

// 4 — same player, adjacent seasons, ratings jump without the stats moving
const byName = {}; rows.forEach(r => (byName[r.name] = byName[r.name] || []).push(r));
const swings = [];
Object.values(byName).forEach(list => {
    list.sort((a, b) => yearOf(a.eraTeam) - yearOf(b.eraTeam));
    for (let i = 1; i < list.length; i++) {
        const a = list[i - 1], b = list[i];
        if (yearOf(b.eraTeam) - yearOf(a.eraTeam) > 2) continue;
        const statsClose = Math.abs(a.ppg - b.ppg) < 4 && Math.abs(a.ts - b.ts) < 3 && Math.abs(a.usg - b.usg) < 4;
        const dOff = b.off - a.off, dDef = b.def - a.def;
        const offJump = statsClose && Math.abs(dOff) >= 5;
        const defJump = Math.abs(a.rpg - b.rpg) < 2 && Math.abs(a.blk - b.blk) < 0.6 && Math.abs(a.stl - b.stl) < 0.5 && Math.abs(dDef) >= 5;
        if (offJump || defJump) swings.push({ r: b, z: Math.max(Math.abs(dOff), Math.abs(dDef)), msg: `${a.eraTeam} → ${b.eraTeam}: OFF ${a.off}→${b.off}, DEF ${a.def}→${b.def}; stats ${a.ppg}/${a.rpg}/${a.apg} TS ${a.ts} → ${b.ppg}/${b.rpg}/${b.apg} TS ${b.ts}` });
    }
});
add('Same player, similar seasons, big rating swing', 'Seasons ≤2 years apart where the stats barely move but OFF or DEF jumps 5+ (RATING_PHILOSOPHY §5).', swings.sort((a, b) => b.z - a.z));

// 5 — archetype vs stat line
const archOut = [];
rows.forEach(r => {
    if (skip(r) || isNaN(r.blk)) return;
    const a = r.arch, why = [];
    if (/Rim Protector|Defensive Unicorn/.test(a) && r.blk < 1.2) why.push(`${a} with ${r.blk} blk`);
    if (/Off-Ball Sniper/.test(a) && r.ts < 53) why.push(`${a} with TS ${r.ts}`);
    if (/Generational Playmaker|Heliocentric Playmaker|Elite Playmaker|Floor General/.test(a) && r.apg < 4.5) why.push(`${a} with ${r.apg} apg`);
    if (/Elite Lockdown|Lockdown Defender/.test(a) && r.def < 36) why.push(`${a} with DEF ${r.def}`);
    if (/Elite Post Scorer|Post Scorer/.test(a) && ['PG', 'SG'].includes(r.pos)) why.push(`${a} at ${r.pos}`);
    if (/Elite Rim Runner|Rim Runner/.test(a) && r.ts < 54) why.push(`${a} with TS ${r.ts}`);
    if (/^Elite /.test(a) && Math.max(r.off, r.def) < 34) why.push(`"${a}" but OFF ${r.off} / DEF ${r.def}`);
    if (why.length) archOut.push({ r, z: 0, msg: why.join('; ') });
});
add('Archetype contradicts the stat line', 'Label vs numbers: rim protectors without blocks, snipers who can\'t shoot, playmakers without assists, "Elite" labels on modest cards.', archOut);

// 6 — overrides fighting the formula
const formulaOvr = r => {
    const tsMod = Math.pow(r.ts / 56.5, 0.35), usgMod = Math.pow(r.usg / 22, 0.3);
    const defMod = Math.pow(22 / Math.max(r.usg, 12), 0.15);
    const ws = (r.ws * (Math.min(25, Math.max(15, r.usg)) / 20) - 0.140) * 40;
    return Math.max(10, Math.min(49, Math.round(r.off * usgMod * tsMod * 0.55 + r.def * defMod * 0.45 + ws - 1)));
};
const lockOut = [];
rows.forEach(r => {
    const p = byKey[r.name + '|' + r.eraTeam]; if (!p) return;
    const f = formulaOvr(r) + (r.cost <= 2 ? 2 : 0);
    const locked = E.HARD_LOCKS[r.name + '|' + r.eraTeam] != null;
    const overridden = E.OVR_OVERRIDES.some(o => o.name === r.name && (!o.eraTeam || o.eraTeam === r.eraTeam));
    if ((locked || overridden) && Math.abs(p.ovr - f) >= 5) lockOut.push({ r, z: p.ovr - f, msg: `${locked ? 'HARD_LOCK' : 'OVR_OVERRIDE'} puts OVR at ${p.ovr}; the formula gives ${f} (${p.ovr - f > 0 ? '+' : ''}${p.ovr - f})` });
});
add('Overrides far from the formula', 'A HARD_LOCK or OVR cap/floor moves the card 5+ OVR from its formula value. Often deliberate — worth a glance that the lock is still wanted.', lockOut.sort((a, b) => Math.abs(b.z) - Math.abs(a.z)));

// 7 — impossible / suspicious raw numbers
const sanity = [];
rows.forEach(r => {
    const why = [];
    if (r.ts < 42 || r.ts > 76) why.push(`TS ${r.ts}`);
    if (r.usg < 8 || r.usg > 42) why.push(`USG ${r.usg}`);
    if (r.ws > 0.33 || r.ws < -0.08) why.push(`WS/48 ${r.ws}`);
    if (r.ppg > 18 && r.usg < 18) why.push(`${r.ppg} ppg on USG ${r.usg}`);
    if (r.ppg < 8 && r.usg > 26) why.push(`${r.ppg} ppg on USG ${r.usg}`);
    if (r.blk > 5.8 || r.stl > 3.8) why.push(`${r.stl} stl / ${r.blk} blk`);
    if (r.def > 50 && !skip(r)) why.push(`DEF ${r.def} > 50`);
    if (why.length) sanity.push({ r, z: 0, msg: why.join('; ') + ` — ${statline(r)}` });
});
const seen = {}; rows.forEach(r => { const k = r.name + '|' + r.eraTeam; if (seen[k]) sanity.push({ r, z: 0, msg: 'DUPLICATE row' }); seen[k] = 1; });
add('Suspicious raw numbers', 'Values outside what a real NBA rotation season produces, or ppg and usage that disagree — likely typos in the stat line.', sanity);

// ── report ──
const total = sections.reduce((s, x) => s + x.items.length, 0);
console.log(`# Rating audit — ${rows.length} player-seasons, ${total} flags\n`);
console.log('Generated by `node tools/rating-audit.js`. Leads for a human, not fixes; deliberate exceptions from RATING_PHILOSOPHY.md are skipped.\n');
sections.forEach(s => {
    console.log(`## ${s.title} (${s.items.length})\n\n${s.why}\n`);
    s.items.forEach(x => console.log(`- **${fmt(x.r)}** (OVR ${(byKey[x.r.name + '|' + x.r.eraTeam] || x.r).ovr}, $${x.r.cost}): ${x.msg}`));
    console.log('');
});
