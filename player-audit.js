// ============================================================================
// PLAYER-AUDIT.JS — read-only consistency tool for "everything special-cased
// about a player," pulled from every layer into one place.
//
// A player's special-casing is scattered across four files by design (each
// layer has a reason to be separate — see each file's own header comment):
//   balance.js            → OVR_OVERRIDES, PANTHEON_TIER, HARD_LOCKS, TEAM_PLAYERS
//   players-meta.js        → PLAYERS_META (analytical attributes)
//   players-voice.js       → PLAYERS_VOICE (flags, elasticity/usageZone overrides)
//   scouting-knowledge.js  → OFFBALL_STARS / ONBALL_MAESTROS hard-knowledge sets
//   player-matchups.js     → PLAYER_MATCHUPS (cross-roster head-to-head buffs)
// This file doesn't change any of that — it's a READ-ONLY aggregator so you
// can sanity-check a player (or the whole roster) is consistent across all
// five before/after a tuning pass, without hunting through every file.
//
// Load order (index.html): LAST — after script.js (db), balance.js, players-
// meta.js, players-voice.js, scouting-knowledge.js, and player-matchups.js,
// since it only reads what those expose on window.
//
// USAGE (browser console):
//   PlayerAudit.inspect('LeBron James')        → every season on the roster
//   PlayerAudit.inspect("LeBron James|'13 Heat") → just that season
//   PlayerAudit.print('LeBron James')          → same, as a console.table
//   PlayerAudit.checkConsistency()             → scan the WHOLE roster for
//                                                 cross-layer contradictions
// ============================================================================
(function () {
    'use strict';

    function findSeasons(nameOrKey) {
        if (typeof db === 'undefined' || !Array.isArray(db)) return [];
        if (nameOrKey.indexOf('|') !== -1) {
            return db.filter(function (p) { return (p.name + '|' + p.eraTeam) === nameOrKey; });
        }
        return db.filter(function (p) { return p.name === nameOrKey; });
    }

    function lastName(name) {
        return String(name).split(' ').slice(-1)[0];
    }

    function auditOne(p) {
        const key = p.name + '|' + p.eraTeam;
        const last = lastName(p.name);

        const overrides = (typeof OVR_OVERRIDES !== 'undefined' ? OVR_OVERRIDES : [])
            .filter(function (o) { return o.name === p.name && (!o.eraTeam || o.eraTeam === p.eraTeam); });
        const pantheon = (typeof PANTHEON_TIER !== 'undefined' ? PANTHEON_TIER : [])
            .some(function (o) { return o.name === p.name && o.eraTeam === p.eraTeam; });
        const hardLock = (typeof HARD_LOCKS !== 'undefined' && HARD_LOCKS.hasOwnProperty(key)) ? HARD_LOCKS[key] : null;
        const teamPlayer = (typeof TEAM_PLAYERS !== 'undefined') && TEAM_PLAYERS.has(key);

        const offballStar = (typeof window.OFFBALL_STARS !== 'undefined')
            && (window.OFFBALL_STARS.has(last) || window.OFFBALL_STARS.has(p.name));
        const onballMaestro = (typeof window.ONBALL_MAESTROS !== 'undefined')
            && (window.ONBALL_MAESTROS.has(last) || window.ONBALL_MAESTROS.has(p.name));

        const meta = (typeof window._metaAttrs === 'function') ? window._metaAttrs(p) : {};
        const voice = (typeof window._playerVoice === 'function') ? window._playerVoice(p) : null;

        const elasticity = (typeof window._elasticity === 'function') ? window._elasticity(p) : null;
        const offBallFitness = (typeof window._offBallFitness === 'function') ? window._offBallFitness(p) : null;
        const usageZone = (typeof window._usageZone === 'function') ? window._usageZone(p) : null;
        const functionProfile = (typeof window.playerFunctionProfile === 'function') ? window.playerFunctionProfile(p) : null;

        const matchups = (typeof window.PLAYER_MATCHUPS !== 'undefined') ? window.PLAYER_MATCHUPS : [];
        const matchupsAsA = matchups.filter(function (m) { return m.a === p.name; });
        const matchupsAsB = matchups.filter(function (m) { return m.b === p.name; });

        return {
            name: p.name, eraTeam: p.eraTeam, key: key,
            cost: p.cost, ovr: p.ovr, off: p.off, def: p.def, usg: p.usg, ts: p.ts, ws: p.ws, arch: p.arch,
            ovrOverrides: overrides, pantheon: pantheon, hardLock: hardLock, cheapTierBump: p.cost <= 2,
            teamPlayer: teamPlayer,
            offballStar: offballStar, onballMaestro: onballMaestro,
            elasticity: elasticity, offBallFitness: offBallFitness, usageZone: usageZone,
            meta: meta, voice: voice, functionProfile: functionProfile,
            matchupsAsA: matchupsAsA, matchupsAsB: matchupsAsB,
        };
    }

    function inspect(nameOrKey) {
        return findSeasons(nameOrKey).map(auditOne);
    }

    function print(nameOrKey) {
        const rows = inspect(nameOrKey);
        if (!rows.length) { console.warn('No matching player/season for', nameOrKey); return rows; }
        console.table(rows.map(function (r) {
            return {
                eraTeam: r.eraTeam, ovr: r.ovr, cap: r.ovrOverrides.map(function (o) { return o.cap; }).filter(function (v) { return v != null; })[0],
                floor: r.ovrOverrides.map(function (o) { return o.floor; }).filter(function (v) { return v != null; })[0],
                pantheon: r.pantheon, hardLock: r.hardLock,
                offballStar: r.offballStar, onballMaestro: r.onballMaestro,
                elasticity: r.elasticity != null ? r.elasticity.toFixed(2) : null,
                offBallFitness: r.offBallFitness != null ? r.offBallFitness.toFixed(1) : null,
                usageZone: r.usageZone, noOffballFlag: !!(r.voice && r.voice.flags && r.voice.flags.noOffball),
                matchupsAsA: r.matchupsAsA.length, matchupsAsB: r.matchupsAsB.length,
            };
        }));
        return rows;
    }

    // Scan the WHOLE roster for cross-layer contradictions worth a look before
    // adding/tuning a player. Read-only — reports, never fixes.
    function checkConsistency() {
        if (typeof db === 'undefined' || !Array.isArray(db)) { console.warn('db not loaded yet'); return []; }
        const issues = [];
        const seen = new Set();

        db.forEach(function (p) {
            if (seen.has(p.name)) return;   // hard-knowledge sets are name-level; audit each player once
            seen.add(p.name);
            const a = auditOne(p);

            if (a.offballStar && a.onballMaestro) {
                issues.push({ player: p.name, type: 'contradiction', detail: 'In BOTH OFFBALL_STARS and ONBALL_MAESTROS (scouting-knowledge.js).' });
            }
            if (a.offballStar && a.voice && a.voice.flags && a.voice.flags.noOffball) {
                issues.push({ player: p.name, type: 'contradiction', detail: 'OFFBALL_STARS says he thrives off-ball, but players-voice.js flags noOffball:true.' });
            }
            if (a.onballMaestro && a.voice && typeof a.voice.elasticity === 'number' && a.voice.elasticity >= 0.7) {
                issues.push({ player: p.name, type: 'contradiction', detail: 'ONBALL_MAESTROS says the offense runs through him, but players-voice.js elasticity=' + a.voice.elasticity + ' says he scales down off-ball easily.' });
            }
        });

        // Season-level checks: HARD_LOCKS silently overriding an OVR_OVERRIDES cap/floor.
        db.forEach(function (p) {
            const key = p.name + '|' + p.eraTeam;
            if (typeof HARD_LOCKS === 'undefined' || !HARD_LOCKS.hasOwnProperty(key)) return;
            const lockVal = HARD_LOCKS[key];
            (typeof OVR_OVERRIDES !== 'undefined' ? OVR_OVERRIDES : [])
                .filter(function (o) { return o.name === p.name && (!o.eraTeam || o.eraTeam === p.eraTeam); })
                .forEach(function (o) {
                    if (o.cap != null && lockVal > o.cap) {
                        issues.push({ player: key, type: 'overridden', detail: 'HARD_LOCKS=' + lockVal + ' exceeds its own OVR_OVERRIDES cap=' + o.cap + ' — the lock wins, but the cap entry is now misleading dead weight.' });
                    }
                    if (o.floor != null && lockVal < o.floor) {
                        issues.push({ player: key, type: 'overridden', detail: 'HARD_LOCKS=' + lockVal + ' undercuts its own OVR_OVERRIDES floor=' + o.floor + ' — the lock wins, but the floor entry is now misleading dead weight.' });
                    }
                });
        });

        if (issues.length) {
            console.table(issues);
        } else {
            console.log('PlayerAudit.checkConsistency(): no contradictions found across ' + seen.size + ' players.');
        }
        return issues;
    }

    window.PlayerAudit = { inspect: inspect, print: print, checkConsistency: checkConsistency };
})();
