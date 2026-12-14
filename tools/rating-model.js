// Stat → rating model fitted on the current players.js, so new rows and the
// rating audit use the same yardstick as the existing 1,300 player-seasons.
//   const M = require('./rating-model')(E);  M.predict(row) → {off, def, cost}
// Rows: { pos, ppg, rpg, apg, usg, ts, ws, stl, blk, arch, ovr? }
const BIG = new Set(['PF', 'C']);
const DEF_ARCH = /Lockdown|3&D|Two-Way|Enforcer|Rim Protector|Defensive Unicorn/;

function parseRows(csv) {
    return csv.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const c = l.split(',');
        return { eraTeam: c[0], name: c[1], posField: c[2], pos: c[2].split('/')[0], cost: +c[3], ppg: +c[4], rpg: +c[5], apg: +c[6], usg: +c[7], ts: +c[8], ws: +c[9], off: +c[10], def: +c[11], arch: c[12], teamKey: c[13], stl: c[14] === undefined ? NaN : +c[14], blk: c[15] === undefined ? NaN : +c[15], line: l };
    });
}
const offX = r => [1, r.ppg, r.apg, r.ts, r.ws * 100, r.usg];
const defX = r => [1, r.stl, r.blk, r.rpg, r.ws * 100, BIG.has(r.pos) ? 1 : 0, DEF_ARCH.test(r.arch) ? 1 : 0, r.usg];

function ols(X, y) {
    const n = X[0].length, A = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0);
    X.forEach((x, i) => { for (let j = 0; j < n; j++) { b[j] += x[j] * y[i]; for (let k = 0; k < n; k++) A[j][k] += x[j] * x[k]; } });
    for (let i = 0; i < n; i++) {
        let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
        [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
        for (let r = 0; r < n; r++) { if (r === i) continue; const f = A[r][i] / A[i][i]; for (let k = i; k < n; k++) A[r][k] -= f * A[i][k]; b[r] -= f * b[i]; }
    }
    return b.map((v, i) => v / A[i][i]);
}
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

module.exports = function (E) {
    const rows = parseRows(E.PLAYER_CSV).filter(r => !isNaN(r.stl) && !isNaN(r.blk));
    const offC = ols(rows.map(offX), rows.map(r => r.off));
    const defC = ols(rows.map(defX), rows.map(r => r.def));
    const sd = (f, c, key) => Math.sqrt(rows.reduce((s, r) => s + (r[key] - dot(f(r), c)) ** 2, 0) / rows.length);
    const offSd = sd(offX, offC, 'off'), defSd = sd(defX, defC, 'def');
    // cost by OVR: median of existing cards at that OVR
    const byOvr = {};
    E.db.forEach(p => (byOvr[p.ovr] = byOvr[p.ovr] || []).push(p.cost));
    const costFor = ovr => {
        for (let d = 0; d < 5; d++) for (const o of [ovr - d, ovr + d]) if (byOvr[o]) { const c = byOvr[o].slice().sort((a, b) => a - b); return c[c.length >> 1]; }
        return 10;
    };
    const clamp = v => Math.max(10, Math.min(50, Math.round(v)));
    return {
        parseRows, offSd, defSd, costFor, byOvr,
        predictOff: r => dot(offX(r), offC),
        predictDef: r => dot(defX(r), defC),
        predict(r) { return { off: clamp(dot(offX(r), offC)), def: clamp(dot(defX(r), defC)) }; },
    };
};
