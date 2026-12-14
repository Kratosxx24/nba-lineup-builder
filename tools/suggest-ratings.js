#!/usr/bin/env node
// Calibrate candidate rows before adding them to players.js.
//   node tools/suggest-ratings.js candidates.csv [--fill]
// Rows use the players.js format (16 fields). off, def and cost may be "?":
// they're filled from the stat model fitted on the existing database.
// For each row prints: model off/def, the card's resulting OVR and the cost
// existing cards at that OVR carry, plus the 3 closest existing comps.
// --fill prints the finished CSV lines (model values wherever "?" was given).
// Also validates: field count, teamKey, archetype, position, duplicates.
const fs = require('fs');
const loadEngine = require('./load-engine');
const E0 = loadEngine();
const M = require('./rating-model')(E0);
const file = process.argv[2]; const FILL = process.argv.includes('--fill');
const ARCHS = new Set(fs.readFileSync(__dirname + '/../players.js', 'utf8').match(/\/\/ ARCHETYPES:([\s\S]*?)\/\/\s*\n\/\/ OVR/)[1].replace(/\/\//g, '').split(/[|\n]/).map(s => s.trim()).filter(Boolean));
const TEAMKEYS = new Set(M.parseRows(E0.PLAYER_CSV).map(r => r.teamKey));
const EXIST = new Set(M.parseRows(E0.PLAYER_CSV).map(r => r.name + '|' + r.eraTeam));
const POSOK = new Set(['PG', 'SG', 'SF', 'PF', 'C']);

const lines = fs.readFileSync(file, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
const out = [], problems = [];
lines.forEach(line => {
    const c = line.split(',');
    const tag = c[0] + ' ' + c[1];
    if (c.length !== 16) { problems.push(`${tag}: ${c.length} fields (need 16)`); return; }
    if (!/^'\d{2} \S/.test(c[0])) problems.push(`${tag}: eraTeam should look like "'08 Hornets"`);
    if (!TEAMKEYS.has(c[13])) problems.push(`${tag}: unknown teamKey "${c[13]}"`);
    if (!ARCHS.has(c[12])) problems.push(`${tag}: archetype "${c[12]}" not in the ARCHETYPES list`);
    if (!c[2].split('/').every(p => POSOK.has(p))) problems.push(`${tag}: bad position "${c[2]}"`);
    if (EXIST.has(c[1] + '|' + c[0])) problems.push(`${tag}: already in players.js`);
    [4, 5, 6, 7, 8, 9, 14, 15].forEach(i => { if (isNaN(+c[i])) problems.push(`${tag}: field ${i + 1} not a number ("${c[i]}")`); });
    const r = { pos: c[2].split('/')[0], ppg: +c[4], rpg: +c[5], apg: +c[6], usg: +c[7], ts: +c[8], ws: +c[9], arch: c[12], stl: +c[14], blk: +c[15] };
    const pr = M.predict(r);
    if (c[10] === '?') c[10] = pr.off;
    if (c[11] === '?') c[11] = pr.def;
    const probe = c.slice(); probe[3] = 15;
    const E = loadEngine({ extraCsv: probe.join(',') });
    const me = E.db[E.db.length - 1];
    const sugCost = M.costFor(me.ovr);
    if (c[3] === '?') c[3] = sugCost;
    // the $1–2 smidge in script.js lifts OVR for very cheap cards; recheck at the final cost
    const comps = E0.db.filter(p => p.pos === r.pos).map(p => ({ p, d: Math.abs(p.ppg - r.ppg) / 4 + Math.abs(p.rpg - r.rpg) / 2.5 + Math.abs(p.apg - r.apg) / 2 + Math.abs(p.ts - r.ts) / 4 + Math.abs(p.ws - r.ws) / 0.04 }))
        .sort((a, b) => a.d - b.d).slice(0, 3).map(({ p }) => `${p.eraTeam} ${p.name} ${p.off}/${p.def} ovr${p.ovr} $${p.cost} ${p.arch}`);
    out.push(c.join(','));
    if (!FILL) console.log(`${tag}  model off ${pr.off} def ${pr.def} | using ${c[10]}/${c[11]} → OVR ${me.ovr}, cost ~$${sugCost} (row: $${c[3]})\n    comps: ${comps.join(' · ')}`);
});
if (FILL) console.log(out.join('\n'));
if (problems.length) { console.error('\nPROBLEMS:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
