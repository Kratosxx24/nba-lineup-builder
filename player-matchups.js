// ════════════════════════════════════════════════════════════════════════════
// PLAYER-MATCHUPS.JS — curated head-to-head matchup layer for Compare Lineups.
//
// PLAYER_MATCHUPS — ACROSS the two lineups. Directional and BUFF-ONLY: if your
// team has stopper/dueler `a` and the opponent has `b`, YOUR team gains. The
// opponent (holding `b`) is NEVER penalized — the star still schools any normal
// defender; it's that `a` becomes more valuable for having the size/skill to
// take the assignment. e.g. Kawhi's team gains vs a LeBron across the floor;
// LeBron's team is untouched.
//
// Bounded to a couple DR points so it nudges, never dominates — DR is still the
// brain. Player keys match by NAME (any season) or "Name|'YY Team" (one season).
// This is Matchup Ideology, not chemistry — no within-lineup synergy layer here
// by design; the whole point is head-to-head, cross-roster relationships.
//
// Load order (index.html): AFTER players.js, BEFORE lineup-compare.js. Exposes
// window.MatchupEngine (consumed by lineup-compare.js) plus the raw table on
// window.PLAYER_MATCHUPS (satisfies the matchupEdge TODO in lineup-intangibles.js
// if that layer is ever wired in).
// ════════════════════════════════════════════════════════════════════════════
(function () {
    'use strict';
    const SLOTS = ['PG', 'SG', 'SF', 'PF', 'C'];
    const CAP_MATCHUP = 2.0;   // + DR, buff to the team holding the stopper/dueler (no penalty to the other side)

    // ── CROSS-LINEUP MATCHUP — `a` has the edge over `b` (directional) ───────────
    // type 'contain' = a STOPPER who taxes an OP star: doesn't beat him, just claws
    //   back some of his excess (legendary → merely superstar). `a` is NOT the better
    //   player; the edge only reflects how much MORE valuable `a` is for the assignment.
    // type 'duel'    = comparable greats where `a` genuinely OUTPLAYED `b` head-to-head.
    // Either way the effect is a BUFF to `a`'s team only — `b`'s team is never docked.
    const MATCHUPS = [
        // ── True head-to-head duels (a was the better player in the matchup) ──
        { a: 'Hakeem Olajuwon',  b: 'Patrick Ewing',   edge: 1.3, type: 'duel', note: "The Dream genuinely outplayed Ewing head-to-head in the '94 Finals." },
        { a: 'Hakeem Olajuwon',  b: 'David Robinson',  edge: 1.2, type: 'duel', note: "MVP-snub fuel — Hakeem outdueled the Admiral in the '95 WCF." },
        { a: 'Bill Russell',     b: 'Wilt Chamberlain',edge: 1.2, type: 'duel', note: "Russell's teams took 7 of their 8 postseason meetings." },
        // ── Containment (a stopper drags an OP star back toward earth) ──
        { a: 'Kawhi Leonard',    b: 'LeBron James',    edge: 1.0, type: 'contain', note: "One of the few who can drag LeBron from legendary down to merely great — see the '14 Finals." },
        { a: 'Andre Iguodala',   b: 'LeBron James',    edge: 0.8, type: 'contain', note: "The 2015 Finals blueprint: make LeBron earn everything and live with the jumpers." },
        { a: 'Joe Dumars',       b: 'Michael Jordan',  edge: 0.7, type: 'contain', note: "The 'Jordan Rules' enforcer — never stopped MJ, just made him grind." },
        { a: 'Scottie Pippen',   b: 'Magic Johnson',   edge: 0.9, type: 'contain', note: "Pippen full-court on Magic sapped the Showtime engine in the '91 Finals." },
        { a: 'Tony Allen',       b: 'Kobe Bryant',     edge: 0.9, type: 'contain', note: "Kobe's own pick for the toughest defender he ever faced — pure containment." },
        { a: 'Shane Battier',    b: 'Kobe Bryant',     edge: 0.7, type: 'contain', note: "The 'no-stats All-Star' turned every Kobe touch into a grind." },
        { a: 'Bruce Bowen',      b: 'Tracy McGrady',   edge: 0.7, type: 'contain', note: "Bowen wouldn't stop elite wings — he'd make them earn every look." },
        { a: 'Gary Payton',      b: 'John Stockton',   edge: 0.7, type: 'contain', note: "The Glove smothers even the steadiest lead guard." },
        { a: 'Dennis Rodman',    b: 'Karl Malone',     edge: 0.9, type: 'contain', note: "Rodman couldn't outscore the Mailman — he just lived in his head." },
        { a: 'Jrue Holiday',     b: 'Trae Young',      edge: 0.8, type: 'contain', note: "Elite point-of-attack D drags a defense-optional star back to earth." },
        { a: 'Jrue Holiday',     b: 'Damian Lillard',  edge: 0.7, type: 'contain', note: "Jrue hounds ball-handlers 94 feet — enough to cool a flamethrower." },
        { a: 'Dyson Daniels',    b: 'Luka Doncic',     edge: 0.7, type: 'contain', note: "Quick hands and length to slow a heliocentric engine — won't stop it." },
        { a: 'Marcus Smart',     b: 'Kyrie Irving',    edge: 0.6, type: 'contain', note: "A DPOY pest to muck up a shifty shot-creator." },
        { a: 'Kawhi Leonard',    b: 'Kevin Durant',    edge: 0.7, type: 'contain', note: "One of the rare wings long enough to bother KD's pull-up." },
        { a: 'Herbert Jones',    b: 'Shai Gilgeous-Alexander', edge: 0.6, type: 'contain', note: "A modern stopper who lives in a creator's airspace." },
        // ── More true head-to-head duels ──
        { a: 'Bill Russell',     b: 'Elgin Baylor',    edge: 0.6, type: 'duel', note: "Russell's Celtics owned the head-to-head against Baylor's Lakers." },
        { a: 'Alonzo Mourning',  b: 'Patrick Ewing',   edge: 0.6, type: 'duel', note: "The Heat-Knicks brawls were personal — Zo held his own and then some." },
        // ── More containment (buff only to the specialist's side) ──
        { a: 'Ben Wallace',      b: 'Shaquille O\'Neal', edge: 0.9, type: 'contain', note: "The undersized anchor who helped upset a Diesel-led favorite in '04." },
        { a: 'Dikembe Mutombo',  b: 'Shaquille O\'Neal', edge: 0.7, type: 'contain', note: "The finger-wag rim protector who made Shaq work for every bucket." },
        { a: 'Metta World Peace',b: 'Kobe Bryant',      edge: 0.6, type: 'contain', note: "Before they were teammates, few wings threw a body into Kobe like this." },
        { a: 'Ron Artest',       b: 'Tracy McGrady',    edge: 0.7, type: 'contain', note: "A physical, versatile wing built to bother a scoring machine." },
        { a: 'Andrei Kirilenko', b: 'Kobe Bryant',      edge: 0.6, type: 'contain', note: "Length and versatility from a true two-way anchor." },
        { a: 'Scottie Pippen',   b: 'Karl Malone',      edge: 0.7, type: 'contain', note: "Pippen's activity harassed the Mailman in back-to-back Finals." },
        { a: 'Dennis Rodman',    b: 'Shaquille O\'Neal',edge: 0.7, type: 'contain', note: "Nobody wanted to wrestle a prime Shaq for 48 minutes — Rodman did anyway." },
        { a: 'Draymond Green',   b: 'LeBron James',     edge: 0.8, type: 'contain', note: "A small-ball anchor physical enough to body LeBron in the paint." },
        { a: 'Draymond Green',   b: 'James Harden',     edge: 0.7, type: 'contain', note: "The '15 WCF blueprint — disrupt the step-back before it starts." },
        { a: 'Draymond Green',   b: 'Nikola Jokic',     edge: 0.6, type: 'contain', note: "Undersized but strong and smart enough to make a dominant big work for position." },
        { a: 'Avery Bradley',    b: 'Kyrie Irving',     edge: 0.6, type: 'contain', note: "Relentless point-of-attack pressure on a shifty ball-handler." },
        { a: 'Luol Deng',        b: 'LeBron James',     edge: 0.6, type: 'contain', note: "Chicago's primary LeBron assignment for years, night in and night out." },
        { a: 'Trevor Ariza',     b: 'Kevin Durant',     edge: 0.6, type: 'contain', note: "Length and physicality to make a lethal scorer work for it." },
        { a: 'P.J. Tucker',      b: 'Giannis Antetokounmpo', edge: 0.6, type: 'contain', note: "Undersized but strong enough to front the post and hold ground." },
        { a: 'Michael Cooper',   b: 'Larry Bird',       edge: 0.6, type: 'contain', note: "Bird himself called Cooper the toughest defender he faced." },
        // ── Batch 2 — more duels + containment, added to deepen Duel/Compare coverage ──
        { a: 'Michael Jordan',   b: 'Clyde Drexler',    edge: 0.9, type: 'duel', note: "The '92 Finals settled the MVP-caliber comparison decisively in Jordan's favor." },
        { a: 'Dennis Johnson',   b: 'Magic Johnson',    edge: 0.7, type: 'contain', note: "DJ's point-of-attack pressure was the closest thing to a Magic counter in the Celtics-Lakers wars." },
        { a: 'Gary Payton',      b: 'Michael Jordan',   edge: 0.8, type: 'contain', note: "The Glove is the defender Jordan himself said made him work hardest, in the '96 Finals." },
        { a: 'Bruce Bowen',      b: 'Kobe Bryant',      edge: 0.7, type: 'contain', note: "Bowen's closeouts and physicality made every Kobe possession a grind, not just McGrady's." },
        { a: 'Rasheed Wallace',  b: 'Tim Duncan',       edge: 0.6, type: 'contain', note: "Rasheed's length and mobility gave Detroit a rare answer for Duncan's post game." },
        { a: 'Marcus Smart',     b: 'Luka Doncic',      edge: 0.6, type: 'contain', note: "DPOY-level physicality to bump Luka off his spots before he ever gets to his gather." },
        { a: 'Sidney Moncrief',  b: 'Larry Bird',       edge: 0.6, type: 'contain', note: "A two-time DPOY built to grind down Bird's catch-and-shoot rhythm." },
        { a: 'Charles Oakley',   b: 'Michael Jordan',   edge: 0.6, type: 'contain', note: "The Knicks enforcer whose job was making Jordan pay for every drive to the rim." },
        { a: 'Draymond Green',   b: 'Joel Embiid',      edge: 0.6, type: 'contain', note: "Undersized but smart and strong enough to bother a dominant back-to-basket big." },
        { a: 'Kawhi Leonard',    b: 'James Harden',     edge: 0.6, type: 'contain', note: "Length and lateral quickness to bother a step-back-heavy, foul-hunting scorer." },
    ];

    // ── matching ────────────────────────────────────────────────────────────────
    function has(roster, key) {
        if (!roster) return false;
        return SLOTS.some(s => {
            const p = roster[s];
            if (!p) return false;
            return p.name === key || (p.eraTeam && `${p.name}|${p.eraTeam}` === key);
        });
    }
    function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

    // Matchup BUFF for `own` when facing `opp`: for every stopper/dueler `own` holds
    // whose target sits on `opp`, `own` gains. Buff-only and non-negative — the team
    // holding the target is never penalized (the star still schools normal defenders;
    // it's that the specialist becomes more valuable here). Capped so it nudges.
    function matchupBuff(own, opp) {
        let sum = 0;
        MATCHUPS.forEach(m => {
            if (has(own, m.a) && has(opp, m.b)) sum += m.edge;
        });
        return clamp(sum, 0, CAP_MATCHUP);
    }

    // Which head-to-head edges are live, tagged by the side that owns them.
    function matchupReasons(rosterA, rosterB) {
        const out = [];
        MATCHUPS.forEach(m => {
            if (has(rosterA, m.a) && has(rosterB, m.b)) out.push({ side: 'A', edge: m.edge, a: m.a, b: m.b, note: m.note, type: m.type || 'duel' });
            if (has(rosterB, m.a) && has(rosterA, m.b)) out.push({ side: 'B', edge: m.edge, a: m.a, b: m.b, note: m.note, type: m.type || 'duel' });
        });
        return out.sort((x, y) => y.edge - x.edge);
    }

    window.PLAYER_MATCHUPS = MATCHUPS;
    window.MatchupEngine = {
        matchupBuff, matchupReasons,
        _caps: { matchup: CAP_MATCHUP },
    };
})();
