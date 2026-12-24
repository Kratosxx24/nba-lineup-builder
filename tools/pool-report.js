#!/usr/bin/env node
// Dynasty Roulette pool depth: unique players per franchise-decade and per slot.
//   node tools/pool-report.js [minUnique=8]
const E = require('./load-engine')();
const MIN = +process.argv[2] || 8;
const POS = ['PG', 'SG', 'SF', 'PF', 'C'];
const ALIAS = { Mavs: 'Mavericks', Sixers: '76ers', Sonics: 'Thunder', Royals: 'Kings' };
const W = { 1950: 0.10, 1960: 0.15, 1970: 0.35, 1980: 1.00, 1990: 1.35, 2000: 1.35, 2010: 1.30, 2020: 1.20 };
const yearOf = et => { const m = String(et).match(/'(\d{2})/); const n = +m[1]; return n >= 50 ? 1900 + n : 2000 + n; };
const combos = {};
E.db.forEach(p => {
    const d = Math.floor(yearOf(p.eraTeam) / 10) * 10, t = ALIAS[p.teamKey] || p.teamKey;
    (combos[t + '|' + d] = combos[t + '|' + d] || { team: t, decade: d, players: [] }).players.push(p);
});
const rows = Object.values(combos).map(c => {
    const names = new Set(c.players.map(p => p.name));
    const per = {}; POS.forEach(pos => per[pos] = new Set(c.players.filter(p => p.positions.includes(pos)).map(p => p.name)).size);
    return { ...c, unique: names.size, seasons: new Set(c.players.map(p => p.eraTeam)).size, per, w: W[c.decade] ?? 1 };
});
const thin = rows.filter(r => r.unique < MIN || Math.min(...Object.values(r.per)) < 2).sort((a, b) => b.w - a.w || a.unique - b.unique);
console.log(`${rows.length} franchise-decades; ${thin.length} thin (<${MIN} unique players or a slot with <2 options)\n`);
console.log('franchise-decade        weight unique seasons  PG SG SF PF  C');
thin.forEach(r => console.log(`${(r.team + ' ' + r.decade + 's').padEnd(24)}${String(r.w).padStart(5)}${String(r.unique).padStart(7)}${String(r.seasons).padStart(8)}  ${POS.map(p => String(r.per[p]).padStart(2)).join(' ')}`));
const teams = [...new Set(rows.map(r => r.team))].sort();
const decs = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
console.log('\nunique players grid (· = combo absent)\n' + 'team'.padEnd(14) + decs.map(d => String(d).slice(2) + 's').map(s => s.padStart(5)).join(''));
teams.forEach(t => console.log(t.padEnd(14) + decs.map(d => { const r = combos[t + '|' + d]; return String(r ? new Set(r.players.map(p => p.name)).size : '·').padStart(5); }).join('')));
