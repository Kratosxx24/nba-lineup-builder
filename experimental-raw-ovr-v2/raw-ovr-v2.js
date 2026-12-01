// ============================================================================
// RAW OVR v2 — experimental era-relative TS curve
//
// STATUS: NOT WIRED IN. Not loaded by index.html. Reads players.js and
// balance.js from the parent directory READ-ONLY and writes nothing.
// script.js / players.js / balance.js are untouched by this file.
//
// See README.md in this folder for rationale, validation status, and open items.
//
// Usage:
//   node raw-ovr-v2.js            top 50, table
//   node raw-ovr-v2.js 100        top 100
//   node raw-ovr-v2.js 50 csv     CSV to stdout
// ============================================================================

"use strict";
const fs = require("fs");
const path = require("path");
const os = require("os");

const REPO = path.resolve(__dirname, "..");
const LIMIT = parseInt(process.argv[2] || "50", 10);
const AS_CSV = process.argv[3] === "csv";

// ---------------------------------------------------------------------------
// League-average TS% by season, in percentage points.
//
// !! FROM MEMORY — NOT SOURCED. Every rating below depends on this table.
// Basketball-Reference publishes league-average TS% per season on its
// league-index pages. Sourcing this is the highest-value open task.
// Keys are 2-digit years matching the "'YY Team" prefix in players.js.
// ---------------------------------------------------------------------------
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

// Curve parameters. See README for the rationale behind each.
const P = {
  kPos: 0.085,  // reward scale
  pPos: 1.55,   // convexity of the reward side (>1 = accelerating tail)
  cap:  13,     // caps rTS input on the positive side (targets Wilt '67, +19.2)
  kNeg: 0.105,  // asymptotic maximum penalty
  sNeg: 8,      // saturation rate of the penalty
  uLo:  0.50,   // usage-scaling clamp, low
  uHi:  1.50,   // usage-scaling clamp, high
};

// Sandbox-only base-rating edits. Deliberately NOT in players.js.
// Kawhi '19: 26.6ppg / 31usg / 60.6 TS outproduces multiple OFF-48 seasons.
const OFF_OVERRIDE = {
  "Kawhi Leonard|'19 Raptors": 47,
};

// ---------------------------------------------------------------------------
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function loadPlayers() {
  const tmp = path.join(os.tmpdir(), "_raw_ovr_v2_extract.js");
  fs.writeFileSync(tmp,
    fs.readFileSync(path.join(REPO, "balance.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(REPO, "players.js"), "utf8") + "\n" +
    "module.exports = { PLAYER_CSV };");
  const { PLAYER_CSV } = require(tmp);
  // players.js column order:
  //   eraTeam, name, pos, cost, ppg, rpg, apg, usg%, ts%, ws/48, off, def, archetype, teamKey
  return PLAYER_CSV.trim().split("\n").map(l => l.trim()).filter(Boolean).map(line => {
    const c = line.split(",");
    const key = c[1] + "|" + c[0];
    const yr = parseInt(c[0].slice(1, 3), 10);
    return {
      key, eraTeam: c[0], name: c[1], pos: c[2], cost: +c[3],
      ppg: +c[4], rpg: +c[5], apg: +c[6], usg: +c[7], ts: +c[8], ws: +c[9],
      off: OFF_OVERRIDE[key] != null ? OFF_OVERRIDE[key] : +c[10],
      offOriginal: +c[10], def: +c[11], arch: c[12], team: c[13],
      yr, lgTs: LEAGUE_TS[yr],
    };
  }).filter(r => r.lgTs != null && !isNaN(r.off) && !isNaN(r.def));
}

// --- v1 tsMod: the term currently live in script.js line ~18 ---
const tsModV1 = r => Math.pow(r.ts / 56.5, 0.35);

// --- v2 tsMod: era-relative, asymmetric, usage-conditioned ---
// `offset` is solved at runtime by solveOffset() so the DB mean change is zero.
function tsModV2(r, offset) {
  const rTS = r.ts - r.lgTs;
  const u = clamp(r.usg / 22, P.uLo, P.uHi);
  const v = rTS >= 0
    ? 1 + P.kPos * Math.pow(Math.min(rTS, P.cap) / 10, P.pPos) * u
    : 1 - P.kNeg * (1 - Math.exp(-Math.abs(rTS) / P.sNeg)) * u;
  return v - offset;
}

// Everything below this line is IDENTICAL to script.js lines 17-82 except that
// tsMod is passed in rather than computed inline. Do not "improve" it here —
// divergence from the live formula is the thing this file exists to avoid.
function rawOvr(r, tsMod, offValue) {
  const off = offValue != null ? offValue : r.off;
  const usgMod = Math.pow(r.usg / 22, 0.3);
  const trueOff = off * usgMod * tsMod;
  const defMod = Math.pow(22 / Math.max(r.usg, 12), 0.15);
  const trueDef = r.def * defMod;
  const adjustedWs = r.ws * (clamp(r.usg, 15, 25) / 20);
  const wsShift = (adjustedWs - 0.140) * 40;
  return (trueOff * 0.55) + (trueDef * 0.45) + wsShift - 1.0;
}

// The offset is NOT a constant — it is valid only for this database, these
// OFF/DEF ratings, and this LEAGUE_TS table. Re-solved on every run.
function solveOffset(rows) {
  let offset = 0;
  for (let i = 0; i < 80; i++) {
    let sum = 0;
    for (const r of rows) sum += rawOvr(r, tsModV2(r, offset)) - r.v1;
    const mean = sum / rows.length;
    if (Math.abs(mean) < 0.0005) break;
    offset += mean / 28.0;   // ~d(rawOvr)/d(tsMod) for a typical star
  }
  return offset;
}

// ---------------------------------------------------------------------------
const rows = loadPlayers();
rows.forEach(r => { r.v1 = rawOvr(r, tsModV1(r), r.offOriginal); });
const OFFSET = solveOffset(rows);
rows.forEach(r => {
  r.rts = r.ts - r.lgTs;
  r.v2 = rawOvr(r, tsModV2(r, OFFSET));
  r.delta = r.v2 - r.v1;
});

const rankV1 = {};
[...rows].sort((a, b) => b.v1 - a.v1).forEach((r, i) => { rankV1[r.key] = i + 1; });
rows.sort((a, b) => b.v2 - a.v2);
rows.forEach((r, i) => { r.rank = i + 1; r.move = rankV1[r.key] - r.rank; });

if (AS_CSV) {
  console.log("rank,name,eraTeam,pos,ppg,usg,ts,lgTs,rTS,ws48,off,def,rawV1,rawV2,delta,rankMove");
  rows.slice(0, LIMIT).forEach(r => console.log([
    r.rank, JSON.stringify(r.name), r.eraTeam, r.pos, r.ppg, r.usg, r.ts,
    r.lgTs, r.rts.toFixed(1), r.ws, r.off, r.def,
    r.v1.toFixed(3), r.v2.toFixed(3), r.delta.toFixed(3), r.move,
  ].join(",")));
} else {
  const up = rows.filter(r => r.delta > 0).length;
  const down = rows.filter(r => r.delta < 0).length;
  const mean = rows.reduce((a, b) => a + b.delta, 0) / rows.length;
  console.log("RAW OVR v2 — era-relative TS curve.  NOT WIRED IN; players.js/script.js untouched.");
  console.log(`${rows.length} seasons | solved offset ${OFFSET.toFixed(4)} | ` +
              `mean change ${mean >= 0 ? "+" : ""}${mean.toFixed(4)} | ${up} up / ${down} down`);
  console.log("LEAGUE_TS table is FROM MEMORY and unsourced — see README.\n");
  console.log("#    Player (Season)                    pos      ppg  usg    TS    rTS   WS48  OFF DEF |    v1     v2      Δ   move");
  console.log("-".repeat(124));
  rows.slice(0, LIMIT).forEach(r => {
    const offCell = r.off !== r.offOriginal ? `${r.off}*` : `${r.off}`;
    console.log(
      String(r.rank).padEnd(4) + " " +
      `${r.name} ${r.eraTeam}`.padEnd(34) + r.pos.padEnd(8) +
      String(r.ppg).padStart(4) + " " + String(r.usg).padStart(4) + " " +
      String(r.ts).padStart(5) + " " +
      ((r.rts >= 0 ? "+" : "") + r.rts.toFixed(1)).padStart(6) + " " +
      r.ws.toFixed(3).padStart(6) + "  " +
      offCell.padStart(3) + " " + String(r.def).padStart(3) + " | " +
      r.v1.toFixed(2).padStart(5) + " " + r.v2.toFixed(2).padStart(6) + " " +
      ((r.delta >= 0 ? "+" : "") + r.delta.toFixed(2)).padStart(6) + "  " +
      (r.move === 0 ? "  —" : (r.move > 0 ? "+" + r.move : String(r.move)).padStart(4))
    );
  });
  console.log("\n* = OFF_OVERRIDE applied in this file only (not in players.js).");
}
