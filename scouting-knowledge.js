// ============================================================================
// SCOUTING-KNOWLEDGE.JS — Basketball IQ layer for the Lineup Report Card
//
// This is the dedicated CONFIG layer for "what makes a good NBA team." Edit
// THIS file to tune the report card's basketball intelligence — never script.js.
// Mirrors the balance.js philosophy: pure data + small pure helpers, no DOM.
//
// Load order in index.html: AFTER players.js / script.js, BEFORE (or alongside)
// the report-card logic that consumes it. It reads nothing global except the
// player object shape produced by script.js (name, eraTeam, pos, off, def, usg,
// ovr, arch). Everything it exports is a global the report card can read.
//
// ─────────────────────────────────────────────────────────────────────────────
// WHAT IT PROVIDES
//
//   playerFunctionProfile(p)   → { rimProtect, perimeterD, rebound, shotCreate,
//                                  spacing, playmake, finish, ballDominance } (0–10)
//   teamFunctionProfile(roster)→ aggregate + per-function totals/coverage
//   evaluateTeamPrinciples(...) → fires TEAM_PRINCIPLES, returns ranked findings
//
// HOW THE PROFILE IS BUILT (so you can reason about edits)
//   1. Start from the archetype's baseline profile (ARCHETYPE_FUNCTIONS).
//   2. Scale a few functions by the player's actual off/def/usg so two players
//      of the same archetype still differ (an OFF 48 Shot Creator out-creates an
//      OFF 38 one). This keeps the data honest to the box score.
//   3. Apply any PLAYER_FUNCTION_OVERRIDES (exact "Name|'YY Team" key) — the
//      hand-tuned exceptions whose game doesn't match their archetype label.
//
// TUNING TIPS
//   • To make the report card value spacing more, raise the spacing weights in
//     ARCHETYPE_FUNCTIONS and/or the SPACING principle's severity.
//   • To add a brand-new insight (e.g. "no transition threat"), add one entry to
//     TEAM_PRINCIPLES. Each principle is self-contained: a test, a severity, and
//     diagnosis/fix templates. The engine ranks and renders them automatically.
// ============================================================================


// ── FUNCTION KEYS ────────────────────────────────────────────────────────────
// The eight things a player can provide. Everything downstream keys off these.
const TEAM_FUNCTIONS = [
    'rimProtect',     // erasing shots at the rim / paint deterrence
    'perimeterD',     // on-ball defense out on the wing/point
    'rebound',        // controlling the glass, both ends
    'shotCreate',     // generating a good shot from nothing (scoring punch)
    'spacing',        // floor-spacing gravity, pulls defenders out
    'playmake',       // creating shots FOR teammates
    'finish',         // converting at/above the rim off others' creation
    'ballDominance',  // how much the offense must run through this player
];


// ── ARCHETYPE → BASELINE FUNCTION PROFILE ────────────────────────────────────
// Each archetype maps to a 0–10 profile. These are the "what this role provides"
// defaults; the per-player stat scaling in playerFunctionProfile() then nudges
// the offense-leaning numbers up or down from here. Keys MUST match the exact
// archetype strings used in players.js (verified against the live DB).
const ARCHETYPE_FUNCTIONS = {
    // ── Lead ball-handlers / creators ──
    'Generational Playmaker': { rimProtect:1, perimeterD:5, rebound:4, shotCreate:9, spacing:6, playmake:10, finish:7, ballDominance:9 },
    'Heliocentric Playmaker': { rimProtect:1, perimeterD:3, rebound:4, shotCreate:9, spacing:5, playmake:9,  finish:6, ballDominance:10 },
    'Elite Playmaker':        { rimProtect:0, perimeterD:5, rebound:2, shotCreate:7, spacing:6, playmake:9,  finish:5, ballDominance:8 },
    'Floor General':          { rimProtect:0, perimeterD:6, rebound:2, shotCreate:5, spacing:5, playmake:8,  finish:4, ballDominance:6 },
    'Secondary Playmaker':    { rimProtect:0, perimeterD:4, rebound:2, shotCreate:5, spacing:6, playmake:6,  finish:4, ballDominance:4 },
    'Playmaker':              { rimProtect:0, perimeterD:4, rebound:2, shotCreate:5, spacing:5, playmake:7,  finish:4, ballDominance:5 },

    // ── Pure scorers / isolation ──
    'Elite Shot Creator':     { rimProtect:1, perimeterD:4, rebound:3, spacing:6, shotCreate:10, playmake:5, finish:6, ballDominance:8 },
    'Shot Creator':           { rimProtect:1, perimeterD:4, rebound:3, spacing:5, shotCreate:8,  playmake:4, finish:5, ballDominance:6 },

    // ── Transition engines ──
    'Elite Transition Maestro':{ rimProtect:1, perimeterD:5, rebound:4, shotCreate:7, spacing:4, playmake:8, finish:9, ballDominance:8 },
    'Transition Maestro':     { rimProtect:1, perimeterD:5, rebound:4, shotCreate:6, spacing:4, playmake:6, finish:8, ballDominance:6 },

    // ── Wing defenders / 3&D ──
    'Elite Lockdown Defender':{ rimProtect:3, perimeterD:10, rebound:4, shotCreate:3, spacing:3, playmake:3, finish:5, ballDominance:2 },
    'Lockdown Defender':      { rimProtect:2, perimeterD:9,  rebound:4, shotCreate:3, spacing:3, playmake:2, finish:4, ballDominance:2 },
    // spacing 9→8 / playmake 3→4: the "Elite 3&D" tag is a DEFENSIVE claim first,
    // and it holds real secondary creators (Paul George '21 at 5.2 apg, Butler '16
    // at 4.8) that a playmake:3 baseline reads as non-passers. The apg floor below
    // now carries the passing half from real assists.
    'Elite 3&D Wing':         { rimProtect:2, perimeterD:8,  rebound:4, shotCreate:4, spacing:8, playmake:4, finish:5, ballDominance:3 },
    // spacing lowered from a flat 8 — the widest real-efficiency spread in the DB.
    // 99 players carry this tag across TS 48.0 (Wesley Johnson) to 62.0 (Aaron
    // Nesmith); 17 of them sit below 52. A flat 8 turned genuine non-shooters into
    // floor-spacers. 6 is a fair "defends and can hit an open one" default; the TS
    // spacing floor below re-elevates the real snipers off real efficiency.
    '3&D Wing':               { rimProtect:1, perimeterD:7,  rebound:3, shotCreate:3, spacing:6, playmake:3, finish:4, ballDominance:2 },
    // rimProtect 3→5: every player carrying this tag has DEF ≥ 40 (Camby, Noah,
    // Kirilenko, Chandler, Garnett, Robinson, Bam, Horford). A wing-leaning 3 read
    // an entire group of defensive anchors as below-average at the rim.
    'Two-Way Anchor':         { rimProtect:5, perimeterD:8,  rebound:5, shotCreate:5, spacing:5, playmake:5, finish:6, ballDominance:4 },

    // ── Off-ball shooters ──
    // spacing lowered from 10 / 9 for the same reason as "Stretch Big": the sniper
    // tags span TS 50.0 (Lucious Harris) to 67.0 (Korver) and 54.0 (Redd '04) to
    // 69.9 (Korver '15). A flat max handed a 50-TS bench guard Korver's gravity.
    // The TS floor below restores 7–8 for everyone who actually earned it.
    'Elite Off-Ball Sniper':  { rimProtect:0, perimeterD:3, rebound:2, shotCreate:4, spacing:8, playmake:2, finish:4, ballDominance:3 },
    'Off-Ball Sniper':        { rimProtect:0, perimeterD:3, rebound:2, shotCreate:3, spacing:7, playmake:2, finish:4, ballDominance:2 },

    // ── Bigs ──
    'Elite Post Scorer':      { rimProtect:5, perimeterD:2, rebound:8, shotCreate:7, spacing:3, playmake:4, finish:8, ballDominance:7 },
    'Post Scorer':            { rimProtect:4, perimeterD:2, rebound:7, shotCreate:5, spacing:3, playmake:3, finish:7, ballDominance:5 },
    // spacing lowered from a flat 9 — the "Stretch Big" tag spans TS 50.0
    // (Bargnani) to 64.6 (Porzingis), a huge real-efficiency range that a single
    // baseline can't represent honestly. 6 is a fair "plus shooter for a big"
    // default; the TS-based spacing floor below already exists specifically to
    // lift the genuinely elite ones (Dirk, Porzingis, KAT) back up from real
    // efficiency, so this doesn't need the baseline itself to assume elite.
    'Stretch Big':            { rimProtect:3, perimeterD:3, rebound:6, shotCreate:4, spacing:6, playmake:3, finish:6, ballDominance:4 },
    // rebound 10→9 / 9→7: the enforcer tags are doing double duty as "physical
    // rebounding big" AND "roster-filler bust", and those need different numbers.
    // "Enforcer" spans 0.8 rpg (Royce White) to 13.1 (Happy Hairston) — the widest
    // rebounding spread in the file. The RPG floor below restores 9–10 for the real
    // glass-eaters, and the new RPG *ceiling* finally pulls the busts down (the
    // floor-only mechanism could never do that).
    'Elite Enforcer':         { rimProtect:9, perimeterD:4, rebound:9, shotCreate:1, spacing:1, playmake:2, finish:6, ballDominance:2 },
    'Enforcer':               { rimProtect:7, perimeterD:3, rebound:7, shotCreate:1, spacing:1, playmake:1, finish:5, ballDominance:2 },
    'Elite Rim Runner':       { rimProtect:5, perimeterD:3, rebound:7, shotCreate:2, spacing:2, playmake:2, finish:10, ballDominance:3 },
    'Rim Runner':             { rimProtect:4, perimeterD:3, rebound:6, shotCreate:2, spacing:2, playmake:2, finish:9,  ballDominance:2 },
    'Defensive Unicorn':      { rimProtect:10, perimeterD:7, rebound:9, shotCreate:5, spacing:4, playmake:4, finish:7, ballDominance:5 },

    // ── Utility ──
    'Role Player':            { rimProtect:2, perimeterD:5, rebound:4, shotCreate:2, spacing:5, playmake:3, finish:4, ballDominance:2 },
    'Glue Guy':               { rimProtect:2, perimeterD:6, rebound:4, shotCreate:2, spacing:5, playmake:4, finish:4, ballDominance:2 },
};

// Fallback when an archetype isn't in the table (keeps the engine safe if you
// add a new archetype to players.js before adding it here).
const ARCHETYPE_FALLBACK = { rimProtect:3, perimeterD:4, rebound:4, shotCreate:4, spacing:4, playmake:4, finish:4, ballDominance:4 };


// ── ARCHETYPES WHOSE TS% IS FINISHING, NOT SHOOTING ──────────────────────────
// True Shooting % is a good spacing proxy for guards and wings. It is a TERRIBLE
// one for a big man who lives at the rim: his TS is driven by dunk rate, so the
// LESS range he has, the HIGHER his TS climbs. Left ungated, the TS spacing floor
// below rated Daniel Gafford (73.2), DeAndre Jordan (71.8) and Rudy Gobert (71.5)
// as spacing-8 floor-stretchers — the same number it gives Kyle Korver. These
// archetypes are exempt from the floor entirely; the handful of genuinely
// perimeter-shooting bigs inside them are handled by explicit overrides below.
const RIM_TS_ARCHETYPES = new Set([
    'Rim Runner', 'Elite Rim Runner',
    'Enforcer', 'Elite Enforcer',
    'Post Scorer', 'Elite Post Scorer',
]);

// ── KNOWN NON-SHOOTERS ───────────────────────────────────────────────────────
// The leftovers the archetype gate above can't catch: players whose TS is pure
// rim finishing but whose LABEL is a guard/wing/hub tag. Ben Simmons at TS 62.5
// is the canonical case — the most famous non-shooter of his era, tagged
// "Lockdown Defender", floored to spacing 8. Same category truth as the
// GENERATIONAL_RIM_PROTECTORS table: real basketball knowledge the box score
// actively lies about. Matched by exact name (covers all of a player's seasons).
const KNOWN_NON_SHOOTERS = new Set([
    'Ben Simmons', 'Giannis Antetokounmpo', 'Zion Williamson',
    'Domantas Sabonis', 'Alperen Sengun', 'Josh Giddey',
    'Amen Thompson', 'Ausar Thompson', 'Aaron Gordon',
    'Bam Adebayo', 'Tyson Chandler', 'Andre Drummond', 'Steven Adams',
    'DeAndre Jordan', 'Dwight Howard', 'Rudy Gobert', 'Clint Capela',
    'Jarrett Allen', 'Deandre Ayton', 'Bismack Biyombo', 'Ivica Zubac',
    'Daniel Gafford', 'Dereck Lively II', 'Jalen Duren', 'Mitchell Robinson',
    'Luke Kornet', 'Boban Marjanovic', 'Timofey Mozgov', 'Marcus Camby',
    'Joakim Noah', 'Andrei Kirilenko',
]);

// Does this player's listed position include the frontcourt? Position strings are
// slash-separated ("PF/C", "SF/PF"), so test the parts, not the whole string.
function _isFrontcourt(p) {
    if (!p || !p.pos) return false;
    return p.pos.split('/').some(x => x === 'PF' || x === 'C');
}


// ── PER-PLAYER OVERRIDES ─────────────────────────────────────────────────────
// The hand-tuned exceptions. Use sparingly — only when a player's real game
// genuinely diverges from their archetype baseline. Key = "Name|'YY Team".
// Values are PARTIAL: only list the functions you want to pin; the rest stay
// derived from the archetype + stat scaling.
const PLAYER_FUNCTION_OVERRIDES = {
    // Wemby's archetype already nails him, but lock the elite rim number so the
    // stat scaling can't drag it down off his modest OFF.
    "Victor Wembanyama|'26 Spurs": { rimProtect:10, perimeterD:7, spacing:5 },

    // Draymond — the canonical "stats undersell the defense + playmaking" case.
    "Draymond Green|'17 Warriors": { rimProtect:6, perimeterD:9, playmake:8, ballDominance:3 },
    "Draymond Green|'16 Warriors": { rimProtect:6, perimeterD:9, playmake:8, ballDominance:3 },

    // Jokić — generational hub passing from the 5, not captured by "Post Scorer".
    "Nikola Jokic|'23 Nuggets":    { playmake:10, shotCreate:9, ballDominance:8, rebound:9 },

    // Gobert / Mutombo-tier — rim deterrence beyond their enforcer baseline.
    "Rudy Gobert|'25 Timberwolves": { rimProtect:10, rebound:9, perimeterD:3 },

    // Curry — gravity so extreme it warps spacing beyond a normal sniper.
    "Stephen Curry|'16 Warriors":  { spacing:10, shotCreate:9, playmake:7, ballDominance:7 },
    "Stephen Curry|'17 Warriors":  { spacing:10, shotCreate:8, playmake:7, ballDominance:6 },

    // The exceptions to RIM_TS_ARCHETYPES: post-scoring bigs who genuinely shoot
    // from range. Their archetypes are now exempt from the TS spacing floor (a
    // necessary trade to stop Gafford/Gobert reading as snipers), so the handful of
    // real stretch threats inside those tags get pinned by hand instead.
    "Joel Embiid|'22 76ers":       { spacing:6 },
    "Joel Embiid|'24 76ers":       { spacing:6 },
    "DeMarcus Cousins|'16 Kings":  { spacing:6 },
    "DeMarcus Cousins|'17 Pelicans": { spacing:6 },

    // Bam — a Two-Way Anchor whose value is genuine rim protection + switchable
    // defense; the wing-leaning baseline for that archetype undersells the big.
    "Bam Adebayo|'23 Heat":        { rimProtect:8, perimeterD:7, rebound:8 },
    "Bam Adebayo|'20 Heat":        { rimProtect:7, perimeterD:7, rebound:8 },
};


// ════════════════════════════════════════════════════════════════════════════
// PLAYER_VOICE — legacy inline customization table (NOW EMPTY).
//
// All per-player voice data has moved to its own data file, players-voice.js,
// exposed as the global PLAYERS_VOICE. The lookup helper _playerVoice() below
// reads PLAYERS_VOICE first and falls back to this inline table, so this is kept
// only as an emergency override hook — add a player here to force a take without
// touching the data file. In normal use, ALL entries go in players-voice.js
// (franchise-organized). See that file's header for the schema.
// ════════════════════════════════════════════════════════════════════════════
const PLAYER_VOICE = {
    // Intentionally empty — see players-voice.js (window.PLAYERS_VOICE).
};

// Look up a player's voice entry: exact season key first, then name wildcard.
// Returns the merged object (season fields override name fields), or null.
//
// Source priority: the external PLAYERS_VOICE file (players-voice.js, the data
// layer — franchise-organized, where all new entries go) takes precedence over
// the small inline PLAYER_VOICE table below (legacy icons kept for safety). For
// any given key we merge name-level then season-level, across both sources, with
// the external file winning ties. This lets you migrate entries out of here and
// into players-voice.js without breaking anything.
function _playerVoice(p) {
    if (!p) return null;
    const ext = (typeof window !== 'undefined' && window.PLAYERS_VOICE) ? window.PLAYERS_VOICE : {};
    const nameKey = p.name;
    const seasonKey = p.name + "|" + p.eraTeam;

    // Gather candidates from both sources, name-level first then season-level,
    // external source layered OVER the inline one at each level.
    const wildInline   = PLAYER_VOICE[nameKey];
    const wildExternal = ext[nameKey];
    const exactInline   = PLAYER_VOICE[seasonKey];
    const exactExternal = ext[seasonKey];

    if (!wildInline && !wildExternal && !exactInline && !exactExternal) return null;

    // Merge order (later wins): inline-wild → external-wild → inline-season → external-season
    const merged = Object.assign({},
        wildInline || {}, wildExternal || {}, exactInline || {}, exactExternal || {});
    // Flags merge field-by-field in the same precedence order.
    merged.flags = Object.assign({},
        (wildInline && wildInline.flags) || {},
        (wildExternal && wildExternal.flags) || {},
        (exactInline && exactInline.flags) || {},
        (exactExternal && exactExternal.flags) || {});
    return merged;
}
// Convenience: does this player carry a given flag?
function _voiceFlag(p, flag) {
    const v = _playerVoice(p);
    return !!(v && v.flags && v.flags[flag]);
}


// ── KNOWN CHEMISTRY ISSUES ───────────────────────────────────────────────────
// Pairs or groups with documented real-world friction. Keyed by sorted last
// names so era doesn't matter. The "note" is what the scout says about it.
// Keep this dry and factual — the humor comes from the specificity.
const KNOWN_CHEMISTRY_ISSUES = [
    {
        names: ['Draymond Green', 'Jordan Poole'],
        note: `Worth noting: Draymond Green and Jordan Poole sharing a locker room famously ended with a punch in practice. Chemistry is — let's say — an open question.`,
        short: `the Draymond–Poole situation`,
    },
    {
        names: ['Kobe Bryant', 'Shaquille O\'Neal'],
        note: `Kobe and Shaq won three titles together and couldn't stand each other the whole time. This works until it doesn't — and when it doesn't, it really doesn't.`,
        short: `the Kobe–Shaq dynamic`,
    },
    {
        names: ['LeBron James', 'Kyrie Irving'],
        note: `LeBron and Kyrie have championship pedigree together — and also a complicated personal history. The talent is undeniable; whether the relationship holds is a separate question entirely.`,
        short: `the LeBron–Kyrie history`,
    },
    {
        names: ['Russell Westbrook', 'James Harden'],
        note: `Westbrook and Harden together is a proven experiment — and the results were famously inconclusive. Two players who each want 30 shots a night sharing one basketball has a track record now.`,
        short: `the Westbrook–Harden fit`,
    },
    {
        names: ['Dwight Howard', 'James Harden'],
        note: `Dwight and Harden spent a season visibly annoyed at each other in Houston. The talent was there. The partnership was not.`,
        short: `the Dwight–Harden situation`,
    },
    {
        names: ['Kevin Durant', 'Russell Westbrook'],
        note: `Durant and Westbrook have the history of a great team that ended in a breakup heard round the league. On paper, devastating. Off paper, complicated.`,
        short: `the Durant–Westbrook unfinished business`,
    },
];

// ── KNOWN LIABILITY PLAYERS ───────────────────────────────────────────────────
// Specific player-era combinations where the player is a documented weak link —
// a bust, an injury shell, or a mismatch so bad the roster needs to account for
// it. Keyed by "Name|'YY Team". The engine calls these out by name in the report.
const KNOWN_LIABILITIES = {
    "Jonny Flynn|'11 Timberwolves": {
        note: `Jonny Flynn at starting PG is the kind of decision that haunts a front office for years. The '09 Timberwolves drafted him over Steph Curry. There's a reason nobody's built a statue.`,
        severity: 9,
    },
    "Anthony Bennett|'14 Cavaliers": {
        note: `Anthony Bennett — the consensus worst #1 pick in draft history — is in this starting five. The league figured him out fast. The question is whether this roster can hide him long enough to matter.`,
        severity: 9,
    },
    "Kwame Brown|'02 Wizards": {
        note: `Kwame Brown is in this lineup. The original Michael Jordan draft pick. A player so thoroughly limited that MJ himself gave up trying. Opponents will find him, repeatedly and on purpose.`,
        severity: 8,
    },
    "JaVale McGee|'12 Wizards": {
        note: `JaVale McGee was a recurring feature on Shaqtin' a Fool for a reason. The athleticism is real; the decisions are not always real. Handle with care.`,
        severity: 6,
    },
    "Michael Beasley|'09 Heat": {
        note: `Michael Beasley as a starter is a gamble — elite talent, chronic inconsistency, and a history of moments where you just watch and wonder. You'll get flashes. You'll also get the other thing.`,
        severity: 6,
    },
};

// ── STAT-SCALING HELPERS ─────────────────────────────────────────────────────
// Turn a raw stat into a 0..1 multiplier-ish factor centered on the DB average,
// so a high-OFF creator reads as a better creator than a low-OFF one of the same
// archetype, without ever flipping the archetype's fundamental shape.
// DB ranges (live): OFF 10–51 (avg ~35.5), DEF 14–50 (avg ~35), USG 8–41 (avg ~21).
function _scaleAroundAvg(val, avg, spread) {
    // returns ~0.7 at (avg - spread) and ~1.3 at (avg + spread), clamped
    const f = 1 + ((val - avg) / spread) * 0.3;
    return Math.max(0.6, Math.min(1.4, f));
}

function _clamp10(x) { return Math.max(0, Math.min(10, x)); }

// Read a player's hand-tuned meta attributes from players-meta.js, applying the
// season-specific key ("Name|'YY Team") over the bare-name defaults — the same
// precedence the meta file intends. Returns {} when the table or player is absent
// so callers can cleanly test `typeof x === 'number'` before using a value.
function _metaAttrs(p) {
    const M = (typeof PLAYERS_META !== 'undefined' && PLAYERS_META) ? PLAYERS_META
            : (typeof window !== 'undefined' && window.PLAYERS_META) ? window.PLAYERS_META
            : null;
    if (!M || !p) return {};
    const base   = M[p.name] || {};
    const season = M[p.name + "|" + p.eraTeam] || {};
    return Object.assign({}, base, season);
}


// ── PLAYER FUNCTION PROFILE ──────────────────────────────────────────────────
// The core export. Given a player object (from script.js's db), returns the
// 0–10 profile across all eight functions.
function playerFunctionProfile(p) {
    if (!p) return null;
    const base = ARCHETYPE_FUNCTIONS[p.arch] || ARCHETYPE_FALLBACK;

    // Copy so we never mutate the shared baseline object.
    const prof = {};
    TEAM_FUNCTIONS.forEach(k => { prof[k] = base[k] != null ? base[k] : 0; });

    // Stat-driven nudges. OFF lifts the scoring functions, DEF lifts the
    // defensive ones, USG lifts ball-dominance. Each scaled gently so archetype
    // shape dominates but real stats still separate players.
    const offF = _scaleAroundAvg(p.off, 35.5, 12);
    const defF = _scaleAroundAvg(p.def, 35,   12);
    const usgF = _scaleAroundAvg(p.usg, 21,   9);

    prof.shotCreate    = _clamp10(prof.shotCreate    * offF);
    prof.finish        = _clamp10(prof.finish        * offF);
    prof.spacing       = _clamp10(prof.spacing       * (0.5 + offF * 0.5)); // spacing less stat-sensitive
    prof.rimProtect    = _clamp10(prof.rimProtect    * defF);
    prof.perimeterD    = _clamp10(prof.perimeterD    * defF);
    prof.rebound       = _clamp10(prof.rebound       * (0.6 + defF * 0.4));
    prof.ballDominance = _clamp10(prof.ballDominance * usgF);
    // playmake is mostly archetype-driven; leave largely as-is.

    // ── TS-based spacing floor ────────────────────────────────────────────────
    // Some archetypes (Lockdown Defender especially) span both non-shooters and
    // genuine 3&D shooters. True Shooting % is the tell: a player hitting at high
    // efficiency is spacing the floor no matter what their defensive label says.
    // This lifts OG Anunoby / Aaron Gordon / Derrick White-types out of the
    // "floor-clogger" bucket. It only ever RAISES spacing toward a floor — it
    // never lowers a true sniper, and a genuine non-shooter (low TS) is untouched.
    //
    // GATED three ways, because TS only proxies SHOOTING for players who actually
    // shoot. It's skipped for (a) the rim/post archetypes, whose TS is dunk rate;
    // (b) any frontcourt player under 18 usage — a 13-usage center at 70 TS is a
    // finisher by definition, not a shooter; and (c) the curated non-shooter list.
    const _tsProxiesShooting = !RIM_TS_ARCHETYPES.has(p.arch)
        && !KNOWN_NON_SHOOTERS.has(p.name)
        && !(_isFrontcourt(p) && p.usg != null && p.usg < 18);
    if (p.ts != null && _tsProxiesShooting) {
        let tsFloor = 0;
        if (p.ts >= 60)      tsFloor = 8;   // elite efficiency = elite spacing gravity
        else if (p.ts >= 58) tsFloor = 7;
        else if (p.ts >= 56) tsFloor = 6;   // the "credible spacer" threshold
        else if (p.ts >= 54) tsFloor = 5;
        if (tsFloor > prof.spacing) prof.spacing = tsFloor;
    }

    // ── RPG-based rebound floor ───────────────────────────────────────────────
    // Same idea as the TS-based spacing floor above: prof.rebound was PURELY
    // archetype-baseline + defense-rating derived, with zero connection to a
    // player's actual rebounding volume. That badly undersold real elite
    // rebounders whose archetype label is offense-first — Scottie Pippen '96
    // (6.4 rpg) scored 2.3/10, Kevin Durant '17 (8.3 rpg) scored 3.2/10,
    // Draymond Green '17 (7.9 rpg) scored 2.2/10, despite all three being
    // legitimately elite rebounders for their size. Position-relative because
    // guard/wing rebounding numbers mean something very different from a
    // center's. Floor-only — never lowers a big man's already-earned score,
    // only lifts a genuinely underrated crasher toward reality.
    if (p.rpg != null) {
        let rpgFloor = 0;
        const posGroup = ['PG', 'SG'].includes(p.pos) ? 'guard' : (p.pos === 'SF' ? 'wing' : 'big');
        if (posGroup === 'guard') {
            if (p.rpg >= 8) rpgFloor = 8;
            else if (p.rpg >= 6.5) rpgFloor = 7;
            else if (p.rpg >= 5) rpgFloor = 6;
            else if (p.rpg >= 4) rpgFloor = 5;
        } else if (posGroup === 'wing') {
            if (p.rpg >= 9) rpgFloor = 9;
            else if (p.rpg >= 7.5) rpgFloor = 8;
            else if (p.rpg >= 6) rpgFloor = 7;
            else if (p.rpg >= 4.5) rpgFloor = 6;
        } else {   // PF/C
            if (p.rpg >= 13) rpgFloor = 10;
            else if (p.rpg >= 11) rpgFloor = 9;
            else if (p.rpg >= 9) rpgFloor = 8;
            else if (p.rpg >= 7) rpgFloor = 7;
            // The bottom rung was missing: an offense-tagged big pulling 5–7 boards
            // was left on his archetype baseline alone, so Marc Gasol '19 (6.4 rpg,
            // "Floor General") rated 2.2 and Draymond '19 (6.9) rated 2.2 — both
            // starting centers scored as non-rebounders.
            else if (p.rpg >= 5) rpgFloor = 6;
        }
        if (rpgFloor > prof.rebound) prof.rebound = rpgFloor;
    }

    // ── RPG-based rebound CEILING (frontcourt only) ──────────────────────────
    // The floor above is one-directional, which meant an archetype's flat rebound
    // baseline could never be pulled DOWN by reality. "Enforcer" sets rebound 9 for
    // everyone, so Royce White (0.8 rpg), Darko Milicic (1.2) and Mark Madsen (2.2)
    // all rated as 7+ rebounders. This is the downward arm the "Stretch Big" lesson
    // implies: if the archetype claims glass control and the player never got a
    // rebound, believe the rebounds. Frontcourt only — a guard's low RPG says
    // nothing about effort, it says he was standing at the arc.
    if (p.rpg != null && _isFrontcourt(p)) {
        let rpgCeil = null;
        if (p.rpg < 4)      rpgCeil = 4;
        else if (p.rpg < 6) rpgCeil = 6;
        else if (p.rpg < 8) rpgCeil = 8;
        if (rpgCeil != null && prof.rebound > rpgCeil) prof.rebound = rpgCeil;
    }

    // ── APG-based playmake floor ─────────────────────────────────────────────
    // playmake was the ONLY function with no connection to real production — the
    // stat-scaling block above deliberately skips it ("mostly archetype-driven"),
    // so a player's assists never entered the calculation at all. That left 50
    // player-seasons averaging 5+ apg on a baseline of 4 or less: Gary Payton '94
    // (7.0 apg, "Lockdown Defender") rated playmake 2, Scottie Pippen '91 (6.2 apg,
    // "3&D Wing") rated 2, Stephon Marbury '01 (7.6 apg, "Shot Creator") rated 4.
    // Assists are the cleanest signal in the whole row — position-neutral, no proxy
    // problem, no era adjustment needed. Floor-only, same as the others: it lifts a
    // mislabeled passer to the truth and never touches a genuine non-passer.
    if (p.apg != null) {
        let apgFloor = 0;
        if (p.apg >= 9)        apgFloor = 9;   // a true offensive hub
        else if (p.apg >= 7.5) apgFloor = 8;
        else if (p.apg >= 6)   apgFloor = 7;
        else if (p.apg >= 4.5) apgFloor = 6;
        else if (p.apg >= 3)   apgFloor = 4;
        if (apgFloor > prof.playmake) prof.playmake = apgFloor;
    }

    // ── Position-gated rimProtect floor ──────────────────────────────────────
    // The guard-oriented archetypes hardcode rimProtect 0–1, which is correct for
    // the guards but wrong for the 47 PF/C-listed players wearing those tags:
    // Marc Gasol '19 ("Floor General") is a former DPOY rated a ZERO rim protector,
    // and Jokic '21/'22 and Giannis '20/'21 ("Generational Playmaker") sit at 1.
    // The GENERATIONAL_RIM_PROTECTORS floor further down is a 14-name all-time list
    // and reaches none of them. This is the ordinary-good-big version of that idea:
    // frontcourt + a real defensive rating means you protect SOMETHING. Runs before
    // the meta blend below so a hand-tuned shotBlocking value can still moderate it.
    if (_isFrontcourt(p) && p.def != null) {
        let rpFloor = 0;
        if (p.def >= 45)      rpFloor = 7;
        else if (p.def >= 40) rpFloor = 5;
        else if (p.def >= 25) rpFloor = 2;
        if (rpFloor > prof.rimProtect) prof.rimProtect = rpFloor;
    }

    // ── Meta-driven defensive correction (Option B) ──────────────────────────
    // The archetype baseline is labeled by a player's PRIMARY (usually offensive)
    // role, so genuine two-way stars tagged "Elite Shot Creator" — Kawhi, prime
    // Kobe, scorer-era Paul George — read as poor perimeter defenders when they're
    // anything but. players-meta.js already carries the hand-tuned defensive truth
    // (Kawhi perimeterDef:10, real shotBlocking numbers, etc.), so we fold it in
    // here, leaning toward meta (0.6) since it's reality the offense-first label
    // can't see. Applied ONLY when meta actually has the value — a player with no
    // meta entry keeps his derived read (we never flatten an unknown to a neutral
    // 5). The explicit overrides just below still get the final word.
    const _md = _metaAttrs(p);
    if (typeof _md.perimeterDef === 'number') {
        prof.perimeterD = _clamp10(prof.perimeterD * 0.4 + _md.perimeterDef * 0.6);
    }
    if (typeof _md.shotBlocking === 'number') {
        prof.rimProtect = _clamp10(prof.rimProtect * 0.4 + _md.shotBlocking * 0.6);
    }

    // Apply overrides last — absolute final word for the listed functions.
    // TWO sources, in order: (1) the legacy PLAYER_FUNCTION_OVERRIDES table in this
    // file, then (2) an `overrides` block on the player's voice entry (the DATA
    // layer — players-voice.js). The voice override wins, so per-player truth lives
    // in the data file alongside everything else about that player. Use this to PIN
    // a function value the derivation gets wrong for a specific player (e.g. a big
    // whose archetype undersells his rim protection, a shooter the spacing math
    // under-reads) rather than bending a global formula to fit one case.
    const ovr = PLAYER_FUNCTION_OVERRIDES[p.name + "|" + p.eraTeam];
    if (ovr) {
        Object.keys(ovr).forEach(k => { prof[k] = ovr[k]; });
    }
    const voice = _playerVoice(p);
    if (voice && voice.overrides) {
        Object.keys(voice.overrides).forEach(k => {
            if (TEAM_FUNCTIONS.includes(k)) prof[k] = voice.overrides[k];
        });
    }

    // Generational rim-protector floor: a curated all-time anchor (Hakeem, Shaq,
    // Wilt, Russell, Mutombo, Wemby...) should never read as a weak rim protector
    // just because his archetype tag (e.g. Elite Post Scorer, Two-Way Anchor)
    // weights offense or perimeter. This is a CATEGORY truth, not a per-player
    // fudge — if the game says you're one of the dozen best paint defenders ever,
    // your rimProtect floor is elite. An explicit override above can still raise it
    // higher; this only lifts a low computed value up to the floor.
    if (_isGenerationalRimProtector(p) && prof.rimProtect < 9) {
        prof.rimProtect = 9;
    }

    // ── TS-based shotCreate ceiling ───────────────────────────────────────────
    // shotCreate had zero connection to real efficiency: Elite Shot Creator sat
    // flat at 9.6-10 whether a player's TS was 48.5 or 66.3. A high-usage player
    // creating shots at league-average-or-worse efficiency is generating empty
    // volume, not real shot creation under duress — Iverson '07 (TS 48.5) and
    // Jordan '91 (TS 60.5) both maxed out at shotCreate 10. This caps the low-
    // efficiency end down; it never lowers a legitimately elite, high-efficiency
    // creator (Jordan/Durant/Curry/Doncic all stay at their ceiling). Gated to
    // usg >= 20 and the on-ball creation archetypes, same shape as the spacing
    // TS floor above.
    const CREATE_ARCH = new Set(['Elite Shot Creator', 'Shot Creator',
        'Heliocentric Playmaker', 'Generational Playmaker', 'Elite Playmaker']);
    if (p.ts != null && p.usg != null && p.usg >= 20 && CREATE_ARCH.has(p.arch)) {
        let scCeil = null;
        if (p.ts < 50)      scCeil = 6;
        else if (p.ts < 53) scCeil = 7;
        else if (p.ts < 56) scCeil = 8;
        if (scCeil != null && prof.shotCreate > scCeil) prof.shotCreate = scCeil;
    }

    // Round to one decimal for stable display/use.
    TEAM_FUNCTIONS.forEach(k => { prof[k] = Math.round(prof[k] * 10) / 10; });
    return prof;
}


// ── BASKETBALL-KNOWLEDGE TABLES ──────────────────────────────────────────────
// Real-world knowledge the raw stats can't capture. These let the report make
// the kind of distinctions a knowledgeable fan makes instinctively.

// Stars who genuinely THRIVE off the ball — elite catch-and-shoot / movement
// scorers who don't need to dominate possessions to be devastating. When a
// roster has two engines, THESE are the ones you slide off-ball, never the
// on-ball maestros below. Match by last name (covers all eras of a player).
const OFFBALL_STARS = new Set([
    'Durant', 'Curry', 'Thompson', 'Booker', 'Mitchell', 'Allen', 'Miller',
    'Ray Allen', 'Korver', 'Hield', 'McCollum', 'Lillard', 'Beal', 'LaVine',
    'George', 'Tatum', 'Brown', 'Edwards', 'Maxey', 'Murray',
]);

// On-ball maestros — players whose entire value is built on having the rock.
// You do NOT ask these guys to stand in the corner; the offense runs THROUGH
// them. If two of these share a lineup, that's the real friction.
const ONBALL_MAESTROS = new Set([
    'James', 'Doncic', 'Westbrook', 'Harden', 'Paul', 'Young', 'Morant',
    'Irving', 'Rose', 'Wall', 'Robertson', 'Magic Johnson', 'Johnson',
    'Nash', 'Parker', 'Williams',
]);

// Off-ball fitness score: higher = better fit to play WITHOUT the ball. Built
// from a player's known profile first, then their shooting/spacing, minus their
// on-ball gravity. This is what fixes "LeBron is the off-ball weapon" nonsense —
// LeBron lands near the bottom, KD near the top.
function _offBallFitness(p) {
    const prof = playerFunctionProfile(p);
    const last = String(p.name).split(' ').slice(-1)[0];
    let score = 0;
    // Hard knowledge first.
    if (OFFBALL_STARS.has(last) || OFFBALL_STARS.has(p.name)) score += 6;
    if (ONBALL_MAESTROS.has(last) || ONBALL_MAESTROS.has(p.name)) score -= 6;
    // Shooting/spacing makes you a catch-and-shoot threat.
    score += (prof.spacing - 5) * 0.8;
    // High true shooting = efficient off the catch.
    if (p.ts != null) score += (p.ts - 56) * 0.15;
    // Ball-dominance is the penalty: the more you need the rock, the worse you
    // fit off-ball.
    score -= (prof.ballDominance - 6) * 0.9;
    // Hard flag: a player marked noOffball (Shaq, post hubs, on-ball maestros
    // whose entire value is having the rock) should NEVER be picked as the guy
    // to slide off-ball. Sink him to the floor so he's always ranked last.
    if (_voiceFlag(p, 'noOffball')) score -= 100;
    return score;
}


// ════════════════════════════════════════════════════════════════════════════
// BALL-USAGE ELASTICITY & OVERLAP FRICTION
//
// The problem this solves: the old dual-engine logic treated "ball-dominant" as
// binary and would cheerfully tell Giannis to "spot up." Reality is a spectrum.
// Two ideas, kept separate on purpose:
//
//   ELASTICITY (0–1): how gracefully a player scales DOWN off the ball. A pure
//     movement shooter is ~1.0 (loses nothing); a downhill/heliocentric creator
//     who manufactures everything off the dribble is ~0.3 (value collapses). KD,
//     Kobe, Giannis sit high (~0.75–0.85) — they prefer the ball but can score off
//     a catch/post/cut, so sharing barely costs them.
//
//   USAGE ZONE: WHERE the usage happens — 'onball', 'wing', 'post', 'offball'.
//     Two ball-needy stars in DIFFERENT zones barely clash (Shaq posts, Kobe works
//     the wing). Same zone = the real friction (two wing isolation scorers).
//
// Friction (per pair) = how ball-needy BOTH are (low elasticity) × how much their
// usage zones COLLIDE. Aggregated and gently capped, it (a) tells the report how
// to talk about an overlap and (b) feeds a *whisper* DR adjustment via
// teamUsageFriction() — see the export at the bottom and the DR-hook note.
//
// Per-player values come from PLAYERS_VOICE first (hand-seeded for stars the
// derivation would misread), else are DERIVED from archetype + usage + TS so every
// player behaves sanely with zero data.
// ════════════════════════════════════════════════════════════════════════════

// Archetype → default usage zone. Position refines it in _usageZone().
const ARCH_ZONE = {
    'Generational Playmaker': 'onball', 'Heliocentric Playmaker': 'onball',
    'Elite Playmaker': 'onball', 'Floor General': 'onball', 'Playmaker': 'onball',
    'Secondary Playmaker': 'wing',
    'Elite Shot Creator': 'wing', 'Shot Creator': 'wing',
    'Elite Transition Maestro': 'onball', 'Transition Maestro': 'onball',
    'Elite Off-Ball Sniper': 'offball', 'Off-Ball Sniper': 'offball',
    'Elite 3&D Wing': 'offball', '3&D Wing': 'offball',
    'Elite Lockdown Defender': 'offball', 'Lockdown Defender': 'offball',
    'Two-Way Anchor': 'wing', 'Role Player': 'offball', 'Glue Guy': 'wing',
    'Elite Post Scorer': 'post', 'Post Scorer': 'post',
    'Elite Enforcer': 'post', 'Enforcer': 'post',
    'Elite Rim Runner': 'post', 'Rim Runner': 'post',
    'Stretch Big': 'offball', 'Defensive Unicorn': 'post',
};

// WHERE a player's usage lives. Hand-set value wins (players-voice.js, then the
// scout grade in players-meta.js); else archetype, then a position nudge (a
// Center defaults to 'post', a PG leans 'onball').
function _usageZone(p) {
    const v = _playerVoice(p);
    if (v && v.usageZone) return v.usageZone;
    const scoutZone = _metaAttrs(p).usageZone;
    if (scoutZone) return scoutZone;
    let zone = ARCH_ZONE[p.arch];
    if (!zone) {
        // Fallback by position when archetype is unknown.
        if (p.pos === 'C') zone = 'post';
        else if (p.pos === 'PG') zone = 'onball';
        else zone = 'wing';
    }
    return zone;
}

// ELASTICITY 0–1. Hand-seeded value wins (players-voice.js, then the scout grade
// in players-meta.js); else derived. Derivation logic: start
// from the archetype's natural off-ball-ness, then push DOWN for high ball-
// dominance (needs the rock) and UP for high spacing/efficiency (thrives off it).
function _elasticity(p) {
    const v = _playerVoice(p);
    if (v && typeof v.elasticity === 'number') {
        return Math.max(0, Math.min(1, v.elasticity));
    }
    const scoutGrade = _metaAttrs(p).elasticity;
    if (typeof scoutGrade === 'number') {
        return Math.max(0, Math.min(1, scoutGrade));
    }
    const prof = playerFunctionProfile(p);
    const zone = _usageZone(p);
    // Base by zone: off-ball archetypes start elastic, on-ball ones start rigid.
    let e = ({ offball: 0.9, post: 0.65, wing: 0.6, onball: 0.4 })[zone] ?? 0.6;
    // Ball-dominance drags elasticity down (each point of BD over 6 ≈ -0.05).
    e -= Math.max(0, (prof.ballDominance - 6)) * 0.05;
    // Spacing/shooting lifts it (a real catch-and-shoot threat scales down easily).
    e += Math.max(0, (prof.spacing - 6)) * 0.04;
    if (p.ts != null) e += (p.ts - 56) * 0.004;
    // noOffball players are by definition inelastic — clamp them low.
    if (_voiceFlag(p, 'noOffball')) e = Math.min(e, 0.35);
    return Math.max(0.15, Math.min(1, e));
}

// How much two players' usage zones COLLIDE (0 = no overlap, 1 = identical).
// Same zone = full collision. Wing/on-ball partially collide (both perimeter,
// ball-in-hand). Post and off-ball barely touch anyone.
const _ZONE_COLLISION = {
    'onball|onball': 1.0, 'wing|wing': 1.0, 'post|post': 0.7, 'offball|offball': 0.3,
    'onball|wing': 0.6, 'onball|post': 0.15, 'onball|offball': 0.1,
    'wing|post': 0.25, 'wing|offball': 0.15, 'post|offball': 0.1,
};
function _zoneCollision(z1, z2) {
    // Try both orders: the table lists each pair once, in no fixed order.
    return _ZONE_COLLISION[z1 + '|' + z2] ?? _ZONE_COLLISION[z2 + '|' + z1] ?? 0.3;
}

// PAIR FRICTION (0–1): two players clash when BOTH are ball-needy (low elasticity)
// AND their usage zones collide. A pair where either guy is elastic, or whose
// zones don't overlap, produces near-zero friction. This is the Kobe+Shaq = fine,
// Kobe+Iverson = clash distinction, computed rather than hard-coded.
function _pairFriction(a, b) {
    const ea = _elasticity(a), eb = _elasticity(b);
    // "Ball-neediness" of the pair: how inelastic the MORE rigid of the two is,
    // tempered by the other. Both must be fairly rigid to clash.
    const neediness = (1 - ea) * (1 - eb);          // 0..1, only high if BOTH low-elasticity
    const collision = _zoneCollision(_usageZone(a), _usageZone(b));
    return neediness * collision;                    // 0..1
}

// TEAM USAGE FRICTION: aggregate pairwise friction across the lineup, into a
// small 0..~1 figure. This is the single number the DR engine can consume as a
// whisper-level penalty, and the report uses to decide whether an overlap is even
// worth mentioning. Capped so it never dominates anything.
function teamUsageFriction(roster) {
    const players = Object.values(roster).filter(Boolean);
    let total = 0, pairs = 0;
    for (let i = 0; i < players.length; i++) {
        for (let j = i + 1; j < players.length; j++) {
            const f = _pairFriction(players[i], players[j]);
            if (f > 0.12) { total += f; pairs++; }   // ignore trivial overlaps
        }
    }
    // Sum of meaningful pair frictions, softly capped at 1.0. A clean roster ≈ 0;
    // two same-zone iso engines ≈ 0.5–0.8; a genuinely clogged five approaches 1.
    return Math.min(1, total * 0.6);
}

// Convert team friction into a *whisper* DR delta: at most −2 at full friction,
// 0 when frictionless. The DR engine multiplies/clamps as it sees fit; this is
// the suggested mapping so the effect stays "barely there" per the design.
function usageFrictionDrDelta(roster) {
    return -2 * teamUsageFriction(roster);   // range: -2 .. 0
}


// ════════════════════════════════════════════════════════════════════════════
// TEAM TENDENCY METRICS — reusable reads the principles share.
//
// These turn the five raw stat lines into higher-order basketball SIGNALS a real
// analyst tracks: who closes games, whether the glass is covered by committee or
// one big, how rigid the defensive scheme is, how much the team wants to run.
// Each is a small pure function. Principles below call these instead of
// re-deriving the same logic.
// ════════════════════════════════════════════════════════════════════════════

// Transition LEAN (0..1): how much the team wants to run. Transition Maestro /
// Rim Runner / high-pace guard archetypes push this up; plodding post-up bigs
// push it down. A high-transition team that gets slowed to a halfcourt grind in
// the playoffs can stall — useful tension to surface.
//
// Per-player override: a voice entry can pin `transitionGear` (0..1) for a player
// the archetype read misjudges — e.g. '17 Westbrook and '09 LeBron are open-floor
// terrors whose generic playmaker tag understates how much they want to run. A
// pinned gear contributes directly (scaled to the same additive space) instead of
// the archetype guess.
function _transitionLean(profiles) {
    let run = 0;
    profiles.forEach(({ player }) => {
        const v = _playerVoice(player);
        if (v && typeof v.transitionGear === 'number') {
            // Map a 0..1 gear onto the same additive scale the archetypes use:
            // 1.0 ≈ +2.5 (elite run threat), 0.5 ≈ 0 (neutral), 0 ≈ -1.5 (plodder).
            run += (v.transitionGear - 0.4) * 4;
            return;
        }
        const a = player.arch || '';
        if (/Transition Maestro/.test(a)) run += 2;
        else if (/Rim Runner/.test(a)) run += 1.2;
        else if (/Generational Playmaker|Elite Playmaker/.test(a)) run += 0.8;
        else if (/Post Scorer|Enforcer/.test(a)) run -= 1.2;
    });
    return Math.max(0, Math.min(1, (run + 2) / 7));
}

// Frontcourt foul/depth RISK (0..1): with only five men, a lineup that leans on
// ONE rim protector is exposed if he sits, fouls, or gets played off the floor.
// High when there's exactly one real interior anchor and no backup size.
// GENERATIONAL RIM PROTECTORS — the handful of centers whose paint presence is so
// dominant that they ALONE solve a team's interior defense. You don't need a
// second shot-blocker next to Mutombo or Hakeem; their mere presence lets everyone
// funnel ball-handlers into them. This is curated knowledge. A player here is
// treated as a one-man rim solution: the "no rim protection" / depth-risk reads
// back off when one is on the floor, even if the rest of the front line doesn't
// block shots.
//
// FULL names (not last-name) on purpose — last-name matching produced absurd false
// positives (D'Angelo Russell ≠ Bill Russell, Glenn Robinson ≠ David Robinson,
// Jermaine O'Neal ≠ Shaq). A player can also be opted in via the
// generationalRimProtector voice flag (the data layer always wins), which is the
// right tool for anyone the set misses or for era-specific cases.
//
// Bar for inclusion: an all-time, defense-anchoring, multiple-DPOY-caliber rim
// presence — the names a knowledgeable fan lists for "who do you build an entire
// defense behind." Keep it tight; this is the pantheon, not merely "good big."
const GENERATIONAL_RIM_PROTECTORS = new Set([
    'Dikembe Mutombo',      // 4x DPOY, the finger wag
    'Hakeem Olajuwon',      // 2x DPOY, best two-way center ever
    'David Robinson',       // The Admiral — DPOY, blocks + mobility
    'Bill Russell',         // 11 rings built on his rim defense
    'Wilt Chamberlain',     // sheer physical dominance
    "Shaquille O'Neal",     // nobody scored at the rim through him
    'Victor Wembanyama',    // generational length, already an elite deterrent
    'Mark Eaton',           // 2x DPOY, pure rim wall
    'Alonzo Mourning',      // DPOY-level shot-blocking
    'Tim Duncan',           // anchored the league's best defense for 15 years
    'Kevin Garnett',        // DPOY, defensive QB of the Celtics
    'Rudy Gobert',          // 4x DPOY, the modern drop archetype
    'Patrick Ewing',        // perennial elite rim presence
    'Ben Wallace',          // 4x DPOY, undersized but a paint wall
]);

// Is this specific player one of the generational anchors? Full-name match. A
// per-player override flag (generationalRimProtector in the voice entry) can also
// opt a player in — the data layer always wins.
function _isGenerationalRimProtector(player) {
    if (_voiceFlag(player, 'generationalRimProtector')) return true;
    return GENERATIONAL_RIM_PROTECTORS.has(player.name);
}

// Does the ROSTER have at least one generational rim anchor on the floor? If so,
// the interior is handled no matter what the rest of the front line looks like.
function _hasGenerationalRimAnchor(ctx) {
    return ctx.players.some(p => _isGenerationalRimProtector(p));
}

function _interiorDepthRisk(ctx) {
    // A single generational anchor solves the paint by himself — no depth risk.
    if (_hasGenerationalRimAnchor(ctx)) return 0.1;
    const bigs = ctx.profiles.filter(({ player, prof }) =>
        ['PF', 'C'].includes(player.pos) && (prof.rimProtect >= 6 || prof.rebound >= 7));
    const anchors = ctx.profiles.filter(({ prof }) => prof.rimProtect >= 8).length;
    if (anchors >= 1 && bigs.length <= 1) return 0.8;   // one anchor, no support
    if (bigs.length === 0) return 0.6;                  // no real size at all
    if (bigs.length >= 2) return 0.1;                   // covered
    return 0.4;
}

// Clutch shot-creation hierarchy: WHO gets the ball when it matters. Returns the
// best late-game shot-maker (highest shotCreate, tie-break OVR) and whether the
// team has a CREDIBLE one at all. Ties into the report's "who closes" read.
function _clutchCreator(profiles) {
    const ranked = profiles.slice().sort((a, b) =>
        (b.prof.shotCreate - a.prof.shotCreate) || (b.player.ovr - a.player.ovr));
    const top = ranked[0];
    return { player: top ? top.player : null, value: top ? top.prof.shotCreate : 0 };
}

// Defensive playmaking / event creation (0..1): disruption proxied from perimeter
// D + rim protection + the kind of archetypes that gamble and force turnovers. A
// high-event defense generates transition offense off stops and steals.
function _defensiveDisruption(profiles) {
    let d = 0;
    profiles.forEach(({ player, prof }) => {
        d += prof.perimeterD * 0.5 + prof.rimProtect * 0.4;
        if (/Lockdown|3&D|Two-Way|Defensive Unicorn|Glue/.test(player.arch || '')) d += 2;
    });
    return Math.min(1, d / 45);
}

// Switchability / scheme flexibility: how many starters can credibly defend
// multiple positions (rangy perimeter D + enough size to not get bullied). A
// team full of switchable defenders can adapt; a team built around a drop-only
// anchor and slow guards is schematically rigid and gets hunted in space.
function _switchableCount(profiles) {
    return profiles.filter(({ prof }) =>
        prof.perimeterD >= 6 && (prof.rebound >= 4 || prof.rimProtect >= 4)).length;
}

// GLASS-CRASHER detection — distinguishes a genuine rebounder from a passive
// volume one. The bug this fixes: a ball-dominant guard (Harden) accumulates
// boards just by standing where misses land, but he isn't CRASHING the glass;
// his rebound FUNCTION (archetype/role-derived) stays low. A real crasher —
// Westbrook, Josh Hart, Rondo, a banging wing — has both the rpg volume AND a
// rebound tendency that supports it. We require:
//   • a bigs gets in on raw rebound function (their job is the glass), OR
//   • a perimeter player needs rpg volume AND either a real rebound function for
//     a guard/wing OR an explicit reboundCrasher flag (the known motor guys).
// `intensity` (the value) doubles as a crasher "strength" for sorting.
function _crasherStrength(player, prof) {
    if (player.rpg == null) return 0;
    const perim = ['PG', 'SG', 'SF'].includes(player.pos);
    if (!perim) {
        // Bigs: standard glass work. Volume + rebound function both count.
        if (player.rpg < 7 && prof.rebound < 7) return 0;
        return prof.rebound + player.rpg * 0.3;
    }
    // Perimeter players: the tricky case. A genuine crashing guard/wing (Westbrook,
    // Hart, a banging SF like Melo) clears a position-calibrated rpg bar. The FALSE
    // positive is an ordinary-volume ball-dominant guard (Harden ~5 rpg as a SG) who
    // just stands where misses land. We separate them by POSITION-RELATIVE volume:
    // a wing at ~6.5+ is genuinely crashing; a guard needs to be well above typical
    // guard rebounding (~7+, the Westbrook/Magic tier) unless flagged.
    const flagged = _voiceFlag(player, 'reboundCrasher');
    if (flagged) {
        // Known motor crasher — counts if he clears a light volume bar.
        return player.rpg >= 4.5 ? prof.rebound + player.rpg * 0.5 + 2 : 0;
    }
    // Unflagged: position-calibrated bar. Guards must REALLY be rebounding to count
    // (filters Harden-type passive volume); wings get a more reasonable bar since a
    // 6.5-board wing is genuinely crashing.
    const volumeBar = player.pos === 'SF' ? 6.0 : 7.5;
    if (player.rpg >= volumeBar) {
        return prof.rebound + player.rpg * 0.5;
    }
    return 0;   // ordinary perimeter rebounding — not a crasher
}

// Curated "shared pedigree" — superstar groups who've famously played together
// (Team USA / Olympics / Redeem Team era), so they already know how to share a
// floor. Detected by having 2+ of a known cohort on the roster. This softens the
// dual-engine tension: these guys have done it before.
const TEAM_USA_COHORT = new Set([
    // Modern Team USA mainstays who've shared Olympic/World Cup floors
    'James', 'Durant', 'Curry', 'Thompson', 'Booker', 'Tatum', 'Embiid',
    'Davis', 'Lillard', 'Green', 'Harden', 'Westbrook', 'Paul', 'Love',
    'Irving', 'George', 'DeRozan', 'Walker', 'Middleton', 'Holiday',
    'Adebayo', 'Edwards', 'Haliburton', 'Anthony', 'Wade', 'Bryant', 'Bosh',
]);
function _sharedPedigreeCount(players) {
    return players.filter(p => {
        const last = String(p.name).split(' ').slice(-1)[0];
        return TEAM_USA_COHORT.has(last) || TEAM_USA_COHORT.has(p.name);
    }).length;
}

// Pick a historical comparison that does NOT name anyone already in the lineup.
// Naming a player who's actually on the team (e.g. calling it "the Harden
// template" when Harden is the engine) reads as a mistake. Given a list of
// candidate {name, blurb} comparisons, return the first whose last name isn't
// on the roster — or a generic fallback if they're all present.
function _historicalComp(players, candidates, fallback) {
    const lineupLastNames = new Set(players.map(p => String(p.name).split(' ').slice(-1)[0]));
    const safe = candidates.find(c => !c.names.some(n => lineupLastNames.has(n)));
    return safe ? safe.blurb : fallback;
}


// ── TEAM FUNCTION PROFILE ────────────────────────────────────────────────────
// Aggregate the five starters into team-wide totals + handy derived signals the
// principles read. roster is the {PG,SG,SF,PF,C} object from script.js.
function teamFunctionProfile(roster) {
    const players = Object.values(roster).filter(Boolean);
    const totals = {};
    TEAM_FUNCTIONS.forEach(k => { totals[k] = 0; });

    const profiles = players.map(p => {
        const prof = playerFunctionProfile(p);
        TEAM_FUNCTIONS.forEach(k => { totals[k] += prof[k]; });
        return { player: p, prof };
    });

    // Per-function "best provider" and "how many credible providers" — the
    // language of coverage. A team with one elite rim protector is covered;
    // a team where the best rim number is 3 is not.
    const best = {}, providers = {};
    TEAM_FUNCTIONS.forEach(k => {
        let bestVal = -1, bestPlayer = null, count = 0;
        profiles.forEach(({ player, prof }) => {
            if (prof[k] > bestVal) { bestVal = prof[k]; bestPlayer = player; }
            if (prof[k] >= 6) count++;          // "credible" provider threshold
        });
        best[k] = { value: bestVal, player: bestPlayer };
        providers[k] = count;
    });

    return { players, profiles, totals, best, providers };
}


// ── TEAM PRINCIPLES ──────────────────────────────────────────────────────────
// The rules engine. Each principle is a self-contained object:
//   id        — stable identifier
//   label     — short human title
//   kind      — 'strength' | 'weakness' | 'tension'  (drives tone + color)
//   severity  — base importance 1–10 (final rank also scales by how badly it fires)
//   test(ctx) — returns false (no fire) OR a number 0–1 "intensity", OR an object
//               { intensity, data } where data feeds the templates
//   say(ctx, data) — returns the diagnosis sentence (names players via ctx.tfp)
//   fix(ctx, data) — returns the actionable recommendation (may be '' for pure
//                    strengths that need no fix)
//
// ctx = { roster, tfp (teamFunctionProfile), totals, best, providers,
//         dr, totalOff, totalDef, totalUsg, players, first(name) }
//
// To add an insight: push one object here. The engine in script.js will pick it
// up, rank it, and render it. No other file changes.

// Seeded variant picker — gives a principle's say() line variety WITHOUT randomness
// that changes on every recompute. Keyed off a string (usually a player name), so
// the SAME player always gets the SAME line, but different players in the same role
// get different ones. This is what stops every glue guy / role player from reading
// with the identical sentence. Pass the player's name as the seed.
function _seededPick(seed, arr) {
    if (!arr || !arr.length) return '';
    let h = 0;
    const s = String(seed || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return arr[h % arr.length];
}

const TEAM_PRINCIPLES = [

    // ───────────────────────── RIM PROTECTION ─────────────────────────
    {
        id: 'no-rim-protection',
        label: 'Rim Protection',
        kind: 'weakness',
        severity: 9,
        test(ctx) {
            // A generational rim anchor (Mutombo, Hakeem, Shaq, Wemby, Wilt,
            // Russell...) solves the paint single-handedly — funnel everything to
            // him. Don't fire "no rim protection" when one is on the floor, even if
            // the rest of the front line doesn't block shots.
            if (_hasGenerationalRimAnchor(ctx)) return false;
            const r = ctx.best.rimProtect.value;
            if (r >= 6) return false;
            return { intensity: (6 - r) / 6, data: { best: ctx.best.rimProtect } };
        },
        say(ctx, d) {
            const big = ctx.roster.C || d.best.player;
            return `There's no real rim protection here — ${d.best.player ? d.best.player.name : 'the frontcourt'} is the best interior deterrent and that's not enough. Opposing guards will get downhill and live in the paint.`;
        },
        fix(ctx, d) {
            return `Slot a true shot-blocking big at the 5 (an Enforcer or Defensive Unicorn type). Even one paint protector changes how opponents have to attack you.`;
        },
    },
    {
        id: 'elite-rim-anchor',
        label: 'Rim Protection',
        kind: 'strength',
        severity: 6,
        test(ctx) {
            const b = ctx.best.rimProtect;
            const generational = _hasGenerationalRimAnchor(ctx);
            // Fire for a high computed value OR a known generational anchor (whose
            // archetype might under-read him — though an override should fix that).
            if (b.value < 9 && !generational) return false;
            // Don't praise the rim anchor in the same breath the report is going to
            // say his rim protection gets pulled apart. The 'rim-but-no-perimeter'
            // tension is the more useful, more specific read of the same fact — if
            // it's going to fire (strong paint, thin perimeter), suppress this so we
            // never print a contradictory strength + tension about the same player.
            // Only suppress the anchor praise when the perimeter is genuinely BARREN
            // (zero credible on-ball defenders). A single solid wing in front of an
            // elite rim protector is a real, functional defense — praise the anchor.
            const perimeterThin = ctx.best.rimProtect.value >= 8 && ctx.providers.perimeterD === 0;
            if (perimeterThin) return false;
            // If we're firing purely on generational status, anchor the data on the
            // generational big rather than whoever topped the (possibly miscalibrated)
            // computed list.
            let anchor = b;
            if (b.value < 9 && generational) {
                const gen = ctx.profiles.find(o => _isGenerationalRimProtector(o.player));
                if (gen) anchor = { player: gen.player, value: Math.max(b.value, 9) };
            }
            return { intensity: Math.min(1, (anchor.value - 8) / 2), data: { b: anchor } };
        },
        say(ctx, d) {
            return `${d.b.player.name} anchors the paint — elite rim protection that lets everyone else defend more aggressively on the perimeter knowing the back line is covered.`;
        },
        fix() { return ''; },
    },

    // ───────────────────────── PERIMETER DEFENSE ─────────────────────────
    // The Wemby case: great rim protection but soft on the perimeter.
    {
        id: 'rim-but-no-perimeter',
        label: 'Perimeter Defense',
        kind: 'tension',
        severity: 5,
        test(ctx) {
            const rim = ctx.best.rimProtect.value;
            const per = ctx.providers.perimeterD;      // # of credible on-ball defenders
            // A rim anchor is a STRENGTH, not a liability. This is now only a minor
            // caveat, and it fires solely when the paint is elite AND there is nobody
            // credible in front of him — a single solid (6+) wing defuses it entirely
            // (you don't need an elite one). Even when it fires it's framed as "elite
            // stretch/speed can still pull him out," not a defense-breaking hole.
            if (rim < 8 || per >= 1) return false;
            return { intensity: 0.5, data: { rimBest: ctx.best.rimProtect } };
        },
        say(ctx, d) {
            return `${d.rimBest.player.name} anchors the paint, and that covers a lot of ground — but with no real point-of-attack defender in front of him, an elite shot-creator or a stretch big who drags him out can still find room. It's a caveat, not a hole.`;
        },
        fix(ctx, d) {
            return `Add a point-of-attack defender on the wing (a Lockdown or 3&D type) so opponents can't simply pull your anchor away from the rim with shooting.`;
        },
    },
    {
        id: 'no-perimeter-defense',
        label: 'Perimeter Defense',
        kind: 'weakness',
        severity: 7,
        test(ctx) {
            const per = ctx.providers.perimeterD;
            const best = ctx.best.perimeterD.value;
            // One solid (6+) on-ball defender is enough — you don't need an elite one.
            if (per >= 1 && best >= 6) return false;
            // An elite rim protector behind a thin perimeter is a real scheme (funnel
            // everything to the shot-blocker), not a broken defense. The softer
            // 'rim-but-no-perimeter' caveat covers that case instead of this harsh
            // "nobody contains anyone" verdict — so don't double up on the same team.
            if (ctx.best.rimProtect.value >= 8) return false;
            return { intensity: (6 - best) / 6, data: { best: ctx.best.perimeterD } };
        },
        say(ctx, d) {
            return `Nobody on this roster reliably contains the ball on the perimeter, and there's no rim protection behind them to clean it up. Elite guards and wings will get wherever they want, which breaks the defense down before it even sets.`;
        },
        fix(ctx, d) {
            return `Bring in a genuine on-ball stopper at the 2 or 3 — even at the cost of some offense, having one player who can take the matchup is worth it.`;
        },
    },

    // ───────────────────────── SPACING ─────────────────────────
    {
        id: 'no-spacing',
        label: 'Floor Spacing',
        kind: 'weakness',
        severity: 8,
        test(ctx) {
            const shooters = ctx.providers.spacing;      // credible spacers
            const total = ctx.totals.spacing;
            if (shooters >= 2 && total >= 28) return false;
            return { intensity: Math.min(1, (28 - total) / 28 + (2 - shooters) * 0.15), data: {} };
        },
        say(ctx) {
            const clogs = ctx.profiles
                .filter(({ prof }) => prof.spacing <= 3)
                .map(({ player }) => player.name);
            let who, verb;
            if (clogs.length >= 2) { who = `${clogs[0]} and ${clogs[1]}`; verb = 'offer'; }
            else if (clogs.length === 1) { who = clogs[0]; verb = 'offers'; }
            else { who = 'too few players'; verb = 'offer'; }
            return `Spacing is a real problem — ${who} ${verb} little floor-stretching gravity, so defenses can pack the paint and dare this team to shoot. Driving lanes will be clogged all night.`;
        },
        fix() {
            return `Swap in at least one knockdown shooter (Off-Ball Sniper or Stretch Big) to pull a defender out of the paint and open up the interior.`;
        },
    },
    {
        id: 'elite-spacing',
        label: 'Floor Spacing',
        kind: 'strength',
        severity: 5,
        test(ctx) {
            if (ctx.totals.spacing < 38 || ctx.providers.spacing < 3) return false;
            return { intensity: Math.min(1, (ctx.totals.spacing - 38) / 12), data: {} };
        },
        say(ctx) {
            const snipers = ctx.profiles
                .filter(({ prof }) => prof.spacing >= 8)
                .map(({ player }) => player.name)
                .slice(0, 2);
            const who = snipers.length >= 2 ? `${snipers[0]} and ${snipers[1]}` : (snipers[0] || 'multiple shooters');
            return `The floor is beautifully spaced — ${who} stretch the defense so far that driving lanes open up for everyone. This is the spacing modern offenses are built on.`;
        },
        fix() { return ''; },
    },

    // ───────────────────────── REBOUNDING ─────────────────────────
    {
        id: 'no-rebounding',
        label: 'Rebounding',
        kind: 'weakness',
        severity: 6,
        test(ctx) {
            const total = ctx.totals.rebound;
            const best = ctx.best.rebound.value;
            // Don't fire if there's at least one dominant glass-cleaner OR
            // the team total is respectable. One elite rebounder can carry it.
            if (best >= 8 || total >= 24) return false;
            return { intensity: Math.min(1, (24 - total) / 14), data: {} };
        },
        say(ctx) {
            return `This team is going to get hammered on the glass. Without a dominant rebounder, opponents will feast on second-chance points and you'll bleed possessions in close games.`;
        },
        fix() {
            return `Add a real glass-cleaner up front (Enforcer or Elite Post Scorer) — extra possessions are quiet points, and right now you're giving them away.`;
        },
    },

    // ───────────────────────── BALL DOMINANCE / USAGE ─────────────────────────
    {
        id: 'too-many-creators',
        label: 'Ball Dominance',
        kind: 'tension',
        severity: 7,
        test(ctx) {
            // Only PERIMETER creators clog an offense by needing the rock. Post
            // scorers get fed on the block and don't cause the same turn-taking
            // gridlock, so we gate on archetype: playmaker / shot-creator /
            // transition families only. A big who scores in the post is fine.
            const PERIMETER_CREATOR = [
                'Generational Playmaker', 'Heliocentric Playmaker', 'Elite Playmaker',
                'Elite Shot Creator', 'Shot Creator', 'Elite Transition Maestro', 'Transition Maestro',
            ];
            const hogs = ctx.profiles.filter(({ player, prof }) =>
                prof.ballDominance >= 8 &&
                PERIMETER_CREATOR.some(a => (player.arch || '').includes(a))
            );
            // The TWO-engine case is owned by the smarter 'dual-engines' principle
            // (which adds pedigree/talent nuance). This one only fires for a
            // genuine OVERLOAD of three-plus ball-dominant creators.
            if (hogs.length < 3) return false;
            return { intensity: Math.min(1, (hogs.length - 2) / 2), data: { hogs: hogs.map(h => h.player) } };
        },
        say(ctx, d) {
            const names = d.hogs.map(p => p.name);
            const list = names.length > 2 ? `${names.slice(0,-1).join(', ')}, and ${names[names.length-1]}` : names.join(' and ');
            const quant = names.length === 2 ? 'both need' : 'all need';
            return `${list} ${quant} the ball in their hands to be at their best, and there's only one to go around. Expect possessions where the offense stalls as they take turns rather than playing off each other.`;
        },
        fix(ctx, d) {
            // Pick the most elastic hog — the one who loses the least off the ball —
            // and frame the role to match how he actually plays. A genuine shooter
            // gets "catch-and-shoot"; an attacking creator gets "secondary creator,"
            // never "stand in the corner."
            const flex = d.hogs.slice().sort((a, b) => _elasticity(b) - _elasticity(a))[0];
            const flexProf = playerFunctionProfile(flex);
            if (_elasticity(flex) >= 0.7 && flexProf.spacing >= 7) {
                return `Someone has to play off-ball. ${flex.name} is the most natural to recast into a complementary catch-and-shoot role — his shooting holds up without the rock. Or swap one ball-dominant piece for a spacer who thrives off it.`;
            }
            return `Someone has to give up touches. ${flex.name} is the best fit to slide into a secondary role — attacking closeouts and the second side rather than initiating — since he loses the least when he's not the primary. Or swap a ball-dominant piece for a true off-ball threat.`;
        },
    },
    {
        id: 'no-shot-creation',
        label: 'Shot Creation',
        kind: 'weakness',
        severity: 8,
        test(ctx) {
            const best = ctx.best.shotCreate.value;
            if (best >= 7) return false;
            return { intensity: (7 - best) / 7, data: { best: ctx.best.shotCreate } };
        },
        say(ctx, d) {
            return `When a possession breaks down, who gets a bucket? Right now nobody on this roster can reliably create a shot out of nothing. In the half-court, against a set defense, the offense will go cold and stay cold.`;
        },
        fix() {
            return `You need a go-to creator — an Elite Shot Creator or high-usage playmaker who can manufacture points when the first option dies. It's the difference between scoring 95 and 115 in a playoff grind.`;
        },
    },

    // ───────────────────────── PLAYMAKING ─────────────────────────
    {
        id: 'no-playmaking',
        label: 'Playmaking',
        kind: 'weakness',
        severity: 6,
        test(ctx) {
            const best = ctx.best.playmake.value;
            if (best >= 7) return false;
            return { intensity: (7 - best) / 7, data: {} };
        },
        say(ctx) {
            return `There's no true table-setter here. With nobody to consistently create easy looks for others, this team's offense will rely on tough, contested shots rather than the open ones a real playmaker generates.`;
        },
        fix() {
            return `A lead initiator (Floor General or Elite Playmaker at the point) would lift everyone's efficiency by turning hard shots into easy ones.`;
        },
    },

    // ───────────────────────── TWO-WAY BALANCE ─────────────────────────
    {
        id: 'offense-only',
        label: 'Two-Way Balance',
        kind: 'tension',
        severity: 7,
        test(ctx) {
            if (ctx.totalDef >= 175 || ctx.totalOff < 200) return false;
            return { intensity: Math.min(1, (200 - ctx.totalDef) / 60), data: {} };
        },
        say(ctx) {
            const weakDef = ctx.players.filter(p => p.def < 30).map(p => p.name);
            let who;
            if (weakDef.length >= 2)      who = `${weakDef[0]} and ${weakDef[1]} get hunted on that end`;
            else if (weakDef.length === 1) who = `${weakDef[0]} gets hunted on that end`;
            else                           who = `the back line gets tested`;
            return `This is a juggernaut offense bolted onto a turnstile defense — ${who}. You'll win shootouts, but a disciplined playoff team will make you get stops you simply can't get.`;
        },
        fix() {
            return `Trade a sliver of offense for a two-way piece. Even swapping your weakest defender for a 3&D wing keeps most of the scoring while making you respectable on the other end.`;
        },
    },
    {
        id: 'defense-only',
        label: 'Two-Way Balance',
        kind: 'tension',
        severity: 7,
        test(ctx) {
            if (ctx.totalOff >= 175 || ctx.totalDef < 200) return false;
            return { intensity: Math.min(1, (200 - ctx.totalOff) / 60), data: {} };
        },
        say(ctx) {
            return `Defensively this group is a fortress, but the offense is going to bog down. Lockdown teams that can't score tend to lose 88-84 games they spent all night grinding — effort isn't the issue, shot-making is.`;
        },
        fix() {
            return `Inject some offense without gutting the identity: a Stretch Big or 3&D wing adds scoring while keeping the defensive backbone intact.`;
        },
    },

    // ───────────────────────── TRANSITION / FINISHING ─────────────────────────
    {
        id: 'lob-threat-unused',
        label: 'Transition & Finishing',
        kind: 'tension',
        severity: 4,
        test(ctx) {
            // A great playmaker with no elite finisher to feed = wasted creation
            const playmake = ctx.best.playmake.value;
            const finish = ctx.best.finish.value;
            if (playmake < 8 || finish >= 8) return false;
            return { intensity: (8 - finish) / 8, data: { pm: ctx.best.playmake } };
        },
        say(ctx, d) {
            return `${d.pm.player.name} is an elite distributor, but there's no explosive finisher to reward those passes — a lot of created advantages will fizzle at the rim instead of turning into easy dunks.`;
        },
        fix() {
            return `Pair the playmaking with a vertical lob threat (Rim Runner) to convert all that creation into the highest-percentage shot in basketball.`;
        },
    },

    // ═══════════════════════════════════════════════════════════════════════
    // ARCHETYPE-PAIRING PATTERNS — proven roster templates. These read the
    // ACTUAL construction around your lead engine, not just raw totals. This is
    // where the report card sounds like it knows basketball history.
    // ═══════════════════════════════════════════════════════════════════════

    // THE LEBRON TEMPLATE: a do-everything Generational engine flanked by 3&D
    // wings is the most proven contender blueprint of the modern era. The engine
    // creates, the wings space + defend so the star never has to guard the best
    // perimeter player. Fires as a STRENGTH when it's assembled correctly.
    {
        id: 'engine-and-3d-wings',
        label: 'Roster Blueprint',
        kind: 'strength',
        severity: 8,
        test(ctx) {
            if (!ctx.leadEngine || !ctx.leadEngineProf) return false;
            // This template is for a do-everything GENERATIONAL engine (a two-way
            // star who creates AND defends), not a pure scorer. If the engine is
            // a defensive plus, it's the LeBron/Kawhi mold; if it's a defensive
            // minus and ultra-high-usage, the Luka template below fits instead.
            const engineDefends = ctx.leadEngineProf.perimeterD >= 5 || ctx.leadEngine.def >= 38;
            if (!engineDefends) return false;
            const wings = ctx.twoWayWings.filter(p => p !== ctx.leadEngine);
            const hasSpacing = ctx.spacers.filter(p => p !== ctx.leadEngine).length >= 1;
            if (wings.length < 2 || !hasSpacing) return false;
            return { intensity: Math.min(1, wings.length / 3), data: { wings } };
        },
        say(ctx, d) {
            const ws = d.wings.slice(0, 3).map(p => p.name);
            const wlist = ws.length >= 2 ? `${ws.slice(0,-1).join(', ')} and ${ws[ws.length-1]}` : ws[0];
            const comp = _historicalComp(ctx.players, [
                { names: ['James', 'Leonard'], blurb: `It's exactly how the great LeBron and Kawhi teams were built` },
                { names: ['James'], blurb: `It's the blueprint LeBron's championship teams used` },
                { names: ['Leonard'], blurb: `It's how Kawhi's title teams were constructed` },
            ], `It's the proven two-way-wing blueprint`);
            return `This is the proven blueprint: ${ctx.leadEngine.name} as the engine, surrounded by two-way wings in ${wlist} who space the floor and take the toughest defensive assignments. ${comp} — the star creates, the wings do everything else.`;
        },
        fix() { return ''; },
    },

    // THE LUKA TEMPLATE: a heliocentric scorer-creator with elite shooting around
    // him. Unlike the LeBron build, the surrounding pieces don't need to defend
    // as much as they need to SPACE — the engine's gravity is so high that snipers
    // get a constant diet of open looks. Fires when a high-usage helio star is
    // ringed by shooters.
    {
        id: 'helio-and-shooters',
        label: 'Roster Blueprint',
        kind: 'strength',
        severity: 7,
        test(ctx) {
            if (!ctx.leadEngine || !ctx.leadEngineProf) return false;
            // must be a true heliocentric type: very high ball-dominance
            if (ctx.leadEngineProf.ballDominance < 8) return false;
            // Reserve this template for the offense-first helio engine — if the
            // star is also a plus defender, the LeBron template above owns it.
            const engineDefends = ctx.leadEngineProf.perimeterD >= 5 || ctx.leadEngine.def >= 38;
            if (engineDefends) return false;
            const shooters = ctx.spacers.filter(p => p !== ctx.leadEngine);
            if (shooters.length < 2) return false;
            return { intensity: Math.min(1, shooters.length / 3), data: { shooters } };
        },
        say(ctx, d) {
            const ss = d.shooters.slice(0, 3).map(p => p.name);
            const slist = ss.length >= 2 ? `${ss.slice(0,-1).join(', ')} and ${ss[ss.length-1]}` : ss[0];
            return `${ctx.leadEngine.name} bends defenses with sheer gravity, and surrounding him with shooting in ${slist} is exactly the right answer — every help defender that collapses leaves a knockdown shooter open. This is the heliocentric spacing template at its best, and it works.`;
        },
        fix() { return ''; },
    },

    // ENGINE WITH NO SPACING: the anti-pattern. A ball-dominant creator with a
    // clogged floor around him is self-defeating — defenses just wall off the
    // paint and dare the non-shooters to beat them. Fires as a WEAKNESS.
    {
        id: 'engine-no-spacing',
        label: 'Roster Blueprint',
        kind: 'weakness',
        severity: 7,
        test(ctx) {
            if (!ctx.leadEngine) return false;
            const shooters = ctx.spacers.filter(p => p !== ctx.leadEngine);
            if (shooters.length >= 2) return false;     // enough spacing — not this problem
            // Don't fire if the LeBron template already fired (2 two-way wings +
            // at least 1 shooter is a known-good build, not a spacing failure).
            const wings = ctx.twoWayWings.filter(p => p !== ctx.leadEngine);
            if (wings.length >= 2 && shooters.length >= 1) return false;
            return { intensity: Math.min(1, (2 - shooters.length) / 2), data: {} };
        },
        say(ctx) {
            const clogs = ctx.profiles
                .filter(({ player, prof }) => player !== ctx.leadEngine && prof.spacing <= 4)
                .map(({ player }) => player.name).slice(0, 2);
            let who, verb;
            if (clogs.length >= 2)      { who = `${clogs[0]} and ${clogs[1]}`; verb = "don't"; }
            else if (clogs.length === 1) { who = clogs[0]; verb = "doesn't"; }
            else                         { who = 'his supporting cast'; verb = "doesn't"; }
            return `${ctx.leadEngine.name} needs room to operate, but the floor around him is cramped — ${who} ${verb} stretch the defense, so opponents will pack the paint and turn his drives into a crowd. A great engine with no spacing is an engine running in mud.`;
        },
        fix(ctx) {
            return `Surround ${ctx.first(ctx.leadEngine.name)} with at least two real shooters (Off-Ball Snipers or a Stretch Big). His creation multiplies when there's somewhere for the ball to go.`;
        },
    },

    // TWO ENGINES, ONE BALL: distinct from the generic "too many creators" — this
    // specifically flags TWO heliocentric-tier engines. Now ELASTICITY-AWARE: it
    // measures how much the two actually clash (low elasticity + colliding usage
    // zones) instead of assuming any two ball-dominant guys are a problem. Kobe +
    // Shaq (different zones) barely registers; two wing-iso engines is the real
    // friction. Stars who've shared floors (Team USA) and pure talent soften it.
    {
        id: 'dual-engines',
        label: 'Roster Blueprint',
        kind: 'tension',
        severity: 6,
        test(ctx) {
            const engines = ctx.profiles.filter(({ prof }) => prof.ballDominance >= 8 && prof.shotCreate >= 7);
            if (engines.length < 2) return false;
            const players = engines.map(e => e.player);
            // The actual clash between the two most ball-dominant engines.
            const top2 = engines.slice().sort((a, b) => b.prof.ballDominance - a.prof.ballDominance).slice(0, 2).map(e => e.player);
            const friction = _pairFriction(top2[0], top2[1]);   // 0..1
            // Softening signals.
            const shared = _sharedPedigreeCount(players) >= 2;           // played together
            const avgOvr = players.reduce((s, p) => s + p.ovr, 0) / players.length;
            const pureTalent = avgOvr >= 48;                             // sheer ability
            // Low friction (different zones / at least one elastic star) means
            // there's nothing really to flag — stay silent unless it's genuinely
            // high. This is the Kobe+Shaq / KD-pairing case.
            if (friction < 0.30 && engines.length < 3) return false;
            // Intensity is driven by REAL friction now, then softened.
            let intensity = Math.min(1, friction + (engines.length - 2) * 0.25);
            if (shared) intensity *= 0.65;
            if (pureTalent) intensity *= 0.7;
            if (intensity < 0.12) return false;
            return { intensity, data: { engines: players, top2, friction, shared, pureTalent, avgOvr } };
        },
        say(ctx, d) {
            const [a, b] = d.top2;
            const za = _usageZone(a), zb = _usageZone(b);
            const differentZones = _zoneCollision(za, zb) < 0.4;
            // Different usage zones — the Kobe/Shaq read. Overlap is minimal.
            if (differentZones) {
                return `${a.name} and ${b.name} both command the ball, but they operate in different areas — one works the interior, the other from the perimeter — so it's far less of a clash than the raw usage suggests. A few possessions to sort out the hierarchy, not a structural problem.`;
            }
            if (d.pureTalent && d.shared) {
                return `${a.name} and ${b.name} both like the ball in their hands, so there's some natural overlap — but these two are good enough, and have shared enough floors, that it sorts itself out. Talent like this finds a way.`;
            }
            if (d.pureTalent) {
                return `${a.name} and ${b.name} are both wired to create, which on paper means some turn-taking. In practice this is just elite-level talent — two scorers this good warp a defense no matter who's initiating, and the overlap is a luxury problem.`;
            }
            if (d.shared) {
                return `${a.name} and ${b.name} both want to run the show, so there's overlap to manage. The saving grace: they've shared a floor before and know how to take turns — more a rhythm to settle into than a flaw to fix.`;
            }
            return `${a.name} and ${b.name} are both ball-dominant creators working the same area of the floor — two engines, one basketball. They'll need to alternate who initiates, because both at full volume is a recipe for a stagnant, turn-taking offense.`;
        },
        fix(ctx, d) {
            const [a, b] = d.top2;
            // Identify the more elastic of the two — the one who LOSES LESS off the
            // ball. We frame the tweak around HIM, and we phrase it to match how he
            // actually plays: a genuine catch-and-shoot threat gets "spot up"; an
            // attacking creator gets "secondary creator / attack closeouts," never
            // "stand in the corner" (the Giannis-spot-up bug).
            const ranked = [a, b].slice().sort((x, y) => _offBallFitness(y) - _offBallFitness(x));
            const flex = ranked[0];      // better off-ball fit — slide HIM
            const lead = ranked[1];      // value lives on-ball — keep him initiating
            const flexProf = playerFunctionProfile(flex);
            const flexZone = _usageZone(flex);
            // Different zones / low real friction → don't demand anything.
            if (_zoneCollision(_usageZone(a), _usageZone(b)) < 0.4 || d.pureTalent || d.shared) {
                return `Nothing forced here — let ${lead.name} and ${flex.name} alternate who initiates. The usage overlap is more theoretical than real; the talent sorts it out.`;
            }
            // Genuine spot-up shooter (elastic AND spaces the floor).
            if (_elasticity(flex) >= 0.7 && flexProf.spacing >= 7) {
                return `Let ${lead.name} run the offense and slide ${flex.name} into an off-ball, catch-and-shoot role — his shooting makes him a natural fit without the rock, and it cleans up the overlap immediately.`;
            }
            // High-usage attacker who is NOT a spot-up guy (Giannis case). Frame it
            // as a secondary-creator / attack role, NOT standing in the corner.
            return `Let ${lead.name} be the primary initiator and recast ${flex.name} as a secondary creator — attacking closeouts, posting mismatches, and operating in the second side rather than standing still. He shouldn't be parked in the corner; he should pick his spots to attack while ${lead.name} sets the table.`;
        },
    },

    // NO SECONDARY CREATION: a single star with no backup initiator. When the
    // star sits or gets walled off in the playoffs, the offense has no Plan B.
    {
        id: 'no-secondary-creator',
        label: 'Shot Creation',
        kind: 'weakness',
        severity: 5,
        test(ctx) {
            if (!ctx.leadEngine) return false;
            const others = ctx.profiles.filter(({ player }) => player !== ctx.leadEngine);
            const hasSecondary = others.some(({ prof }) => prof.shotCreate >= 7 || prof.playmake >= 7);
            if (hasSecondary) return false;
            return { intensity: 0.8, data: {} };
        },
        say(ctx) {
            return `${ctx.leadEngine.name} is doing the heavy lifting alone — there's no secondary creator to keep the offense afloat when he rests or when a playoff defense sells out to stop him. Elite teams need a credible second initiator.`;
        },
        fix() {
            return `Add a Secondary Playmaker or shot-creating guard who can run the offense for stretches. It's the difference between surviving and stalling when the star is contained.`;
        },
    },

    // SWITCH-EVERYTHING DEFENSE: 3+ versatile two-way defenders means you can
    // switch screens 1-through-4 and never give up a mismatch — the modern
    // defensive ideal. Fires as a STRENGTH.
    {
        id: 'switch-everything',
        label: 'Defensive Scheme',
        kind: 'strength',
        severity: 6,
        test(ctx) {
            const switchable = ctx.profiles.filter(({ prof }) =>
                prof.perimeterD >= 6 && prof.rebound >= 4).length;
            if (switchable < 3) return false;
            return { intensity: Math.min(1, switchable / 5), data: { count: switchable } };
        },
        say(ctx, d) {
            return `With ${d.count} rangy, switchable defenders, this team can guard 1-through-4 without surrendering a mismatch — the gold standard for playoff defense. Screens stop mattering when everyone can switch and hold their own.`;
        },
        fix() { return ''; },
    },

    // POSITIONLESS / UNDERSIZED FRONTCOURT: no real size up top. Even with good
    // perimeter D, a team with no rim presence AND weak rebounding gets bullied
    // by a traditional big. Distinct from no-rim-protection (which is purely
    // defensive) — this is about getting physically overwhelmed.
    {
        id: 'undersized-frontcourt',
        label: 'Frontcourt Size',
        kind: 'weakness',
        severity: 5,
        test(ctx) {
            const rim = ctx.best.rimProtect.value;
            const reb = ctx.totals.rebound;
            if (rim >= 6 || reb >= 26) return false;
            return { intensity: Math.min(1, ((6 - rim) / 6 + (26 - reb) / 26) / 2), data: {} };
        },
        say(ctx) {
            return `There's no anchor up front — this team is both undersized at the rim and on the glass. A bruising, traditional big will punish it inside all series, drawing fouls and crashing the offensive boards. Small-ball is only fun until you meet a real center.`;
        },
        fix() {
            return `Add a physical interior presence (Enforcer or Elite Post Scorer) to hold up against size. Even one true big keeps you from getting bludgeoned in the paint.`;
        },
    },

    // ELITE SCORER SLIGHTLY OUT OF POSITION: a big-wing scoring monster (think KD
    // at the 4) isn't technically optimal, but the scoring is so good it works in
    // theory. This fires as a gentle, FORGIVING note — not a knock — so the report
    // doesn't punish a perfectly viable "positionless basketball" build. Players
    // who are tall enough and elite enough get a pass.
    {
        id: 'scorer-out-of-position',
        label: 'Positional Fit',
        kind: 'tension',
        severity: 3,                       // low — it's a footnote, not a flaw
        test(ctx) {
            // Look for an elite scorer (high OFF / high OVR) listed at PF or C who
            // profiles like a wing scorer rather than a true big (low rim protect,
            // low rebound). That's the "playing up a position" case.
            const candidates = ctx.profiles.filter(({ player, prof }) => {
                const atBigSpot = ['PF', 'C'].includes(player.pos);
                const eliteScorer = player.off >= 44 || player.ovr >= 46;
                const playsLikeWing = prof.rimProtect <= 5 && prof.rebound <= 6;
                return atBigSpot && eliteScorer && playsLikeWing;
            });
            if (candidates.length === 0) return false;
            // Only surface it if the team ISN'T already getting dinged for being
            // undersized — if there's a real big elsewhere, this is fine by design.
            const hasRealBig = ctx.best.rimProtect.value >= 6 || ctx.totals.rebound >= 26;
            if (!hasRealBig) return false;   // the undersized principle handles that case
            return { intensity: 0.5, data: { player: candidates[0].player } };
        },
        say(ctx, d) {
            const p = d.player;
            return `${p.name} is playing a bit out of position at the ${p.pos === 'PF' ? 'four' : 'five'} — technically not optimal, but he's a big enough, skilled enough scorer that it works in theory. A scoring monster like that bends the defense regardless of the position label, and the size is close enough to get away with it.`;
        },
        fix(ctx, d) {
            return `No real need to change it — ${d.player.name}'s scoring more than makes up for the slight positional stretch. If anything, surround him with defenders who can cover the matchup he gives up, and let the offense eat.`;
        },
    },

    // DOMINANT INTERIOR FORCE: a high-end post scorer / enforcer who controls the
    // paint — scoring on the block, owning the glass, demanding a double. Players
    // like Moses Malone or Shaq are an identity unto themselves and deserve a
    // dedicated callout rather than getting lost behind the perimeter stars.
    {
        id: 'dominant-interior-force',
        label: 'Interior Presence',
        kind: 'strength',
        severity: 6,
        test(ctx) {
            // A genuine post force: plays the 4/5, elite-ish OVR, strong post
            // scoring + rebounding profile.
            const cand = ctx.profiles.filter(({ player, prof }) => {
                const isBig = ['PF', 'C'].includes(player.pos);
                const postForce = (player.arch || '').includes('Post Scorer') || (player.arch || '').includes('Enforcer');
                const dominant = player.ovr >= 44 && (prof.finish >= 6 || prof.rebound >= 7);
                return isBig && postForce && dominant;
            }).sort((a, b) => b.player.ovr - a.player.ovr);
            if (cand.length === 0) return false;
            const big = cand[0].player;
            // noOverlook: a player this famous can't be "overlooked." If he has a
            // custom spotlight, we'll use it; if not, suppress the generic take
            // entirely rather than say something absurd about Shaq being slept on.
            if (_voiceFlag(big, 'noOverlook') && !(_playerVoice(big) && _playerVoice(big).spotlight)) {
                return false;
            }
            // Avoid doubling up: if this same big is also the team's elite rim
            // anchor (which gets its own strength callout), don't feature him
            // twice. The defensive anchor line already spotlights him; this
            // offensive callout would be redundant in the same report.
            const topRim = ctx.best.rimProtect;
            if (topRim && topRim.value >= 8 && topRim.player === big) return false;
            return { intensity: Math.min(1, (big.ovr - 42) / 8), data: { big } };
        },
        say(ctx, d) {
            const p = d.big;
            // Custom spotlight wins — your words for an iconic big, not the template.
            const voice = _playerVoice(p);
            if (voice && voice.spotlight) return voice.spotlight;
            const reb = p.rpg != null ? ` (${p.rpg} boards a night)` : '';
            return `Don't overlook ${p.name} down low — a true interior force${reb} who scores on the block, controls the glass, and demands a double-team that springs everyone else. A dominant big like that is an anchor you can run the whole offense through when the perimeter stalls.`;
        },
        fix() { return ''; },
    },

    // KNOWN LIABILITY: a specific player the report calls out by name when they're
    // a documented bust or mismatch — Jonny Flynn, Anthony Bennett, Kwame Brown, etc.
    // Fires as a weakness with sharp, specific language so the report doesn't pretend
    // everything's fine when there's a black hole in the starting five.
    {
        id: 'known-liability',
        label: 'Roster Liability',
        kind: 'weakness',
        severity: 8,
        test(ctx) {
            for (const { player } of ctx.profiles) {
                const key = player.name + '|' + player.eraTeam;
                if (KNOWN_LIABILITIES[key]) {
                    return { intensity: KNOWN_LIABILITIES[key].severity / 10, data: { player, entry: KNOWN_LIABILITIES[key] } };
                }
            }
            // Also catch any very low OVR starter at a premium position (PG/SF/PF)
            // who isn't in the named list — the engine's general "liability" catch.
            const lowOvrStarter = ctx.profiles.find(({ player, prof }) => {
                const premiumPos = ['PG', 'SF', 'PF'].includes(player.pos);
                return premiumPos && player.ovr <= 22 && player.cost <= 2;
            });
            if (lowOvrStarter) {
                return { intensity: 0.7, data: { player: lowOvrStarter.player, entry: null } };
            }
            return false;
        },
        say(ctx, d) {
            if (d.entry) return d.entry.note;
            const p = d.player;
            return `${p.name} in the starting lineup is a liability — a ${p.pos} who doesn't create, can't guard, and will be targeted by any competent offensive scheme within two possessions. This roster needs to paper over that hole or it becomes the whole story.`;
        },
        fix(ctx, d) {
            const p = d.player;
            return `${p.name} needs to be either hidden in a very specific role or replaced outright. Build around the weakness if you can't fix it — but be clear-eyed that it's there.`;
        },
    },

    // CHEMISTRY / DRAMA FLAG: known toxic pairings that the stats don't capture.
    // Fires as a tension with dry, specific humor — the "scout who's read the
    // reports" angle. Not a fatal flaw, but the report would be incomplete without it.
    {
        id: 'chemistry-flag',
        label: 'Chemistry Risk',
        kind: 'tension',
        severity: 5,
        test(ctx) {
            const lineupNames = new Set(ctx.players.map(p => p.name));
            for (const issue of KNOWN_CHEMISTRY_ISSUES) {
                const matchCount = issue.names.filter(n => lineupNames.has(n)).length;
                if (matchCount >= 2) {
                    return { intensity: 0.7, data: { issue, players: issue.names.filter(n => lineupNames.has(n)) } };
                }
            }
            return false;
        },
        say(ctx, d) {
            return d.issue.note;
        },
        fix(ctx, d) {
            return `The talent is real — just make sure the front office has a plan for ${d.issue.short}. Locker room dynamics don't show up in the DR, but they show up in October.`;
        },
    },

    // ═══════════════════════════════════════════════════════════════════════
    // TENDENCY-BASED READS — the stuff hardcore fans scrutinize. These don't add
    // new stats; they read how the EXISTING pieces actually play together.
    // ═══════════════════════════════════════════════════════════════════════

    // WHO CLOSES — clutch shot creation. Playoff games come down to halfcourt
    // buckets in the final three minutes. A team needs a guy who can get a tough
    // shot with the clock winding down. Fires as a STRENGTH when there's an elite
    // closer, as a WEAKNESS when nobody can manufacture a late bucket.
    {
        id: 'elite-closer',
        label: 'Clutch Creation',
        kind: 'strength',
        severity: 6,
        test(ctx) {
            const c = _clutchCreator(ctx.profiles);
            if (!c.player || c.value < 8.5) return false;
            // Don't fire if this player is already the lead engine getting praised —
            // avoid stacking two "this guy is great" lines on the same star.
            if (c.player === ctx.leadEngine) return false;
            return { intensity: Math.min(1, (c.value - 8) / 2), data: { closer: c.player } };
        },
        say(ctx, d) {
            return `${d.closer.name} is the answer when the game tightens up — a genuine shot-maker who can get a bucket out of nothing in the half-court. Every playoff team needs someone it can hand the ball to with the shot clock dying, and this team has him.`;
        },
        fix() { return ''; },
    },
    {
        id: 'no-closer',
        label: 'Clutch Creation',
        kind: 'weakness',
        severity: 6,
        test(ctx) {
            const c = _clutchCreator(ctx.profiles);
            // Only a problem if the BEST shot-creator on the team is mediocre at it.
            if (!c.player || c.value >= 6.5) return false;
            return { intensity: (6.5 - c.value) / 6.5, data: { best: c.player } };
        },
        say(ctx, d) {
            return `There's no go-to closer here. When a playoff game slows to a grind and every possession is contested, this roster has nobody who can reliably create a bucket on his own — those are the nights good teams lose to great ones. It'll win when the offense flows and struggle the moment it doesn't.`;
        },
        fix(ctx, d) {
            return `Add a self-creating scorer (an Elite Shot Creator or high-usage wing) who can manufacture a shot when the offense bogs down. It's the difference between surviving a rock fight and losing one.`;
        },
    },

    // GLASS BY COMMITTEE vs ONE-BIG RELIANCE. A team that rebounds from multiple
    // positions (guards and wings crashing, not just the center) controls the
    // glass even when the big sits or gets pulled out to the perimeter. The
    // inverse — all rebounding concentrated in one player — is fragile.
    {
        id: 'multipositional-rebounding',
        label: 'Rebounding',
        kind: 'strength',
        severity: 5,
        test(ctx) {
            // A real crasher needs both rpg volume AND a rebounding tendency — a
            // ball-dominant guard who passively accumulates boards (Harden) doesn't
            // count; a genuine motor guard (Westbrook, Hart) does. _crasherStrength
            // returns 0 for passive volume, and a positive strength otherwise.
            const ranked = ctx.profiles
                .map(({ player, prof }) => ({ player, strength: _crasherStrength(player, prof) }))
                .filter(o => o.strength > 0)
                .sort((a, b) => b.strength - a.strength);   // strongest crashers first
            const crashers = ranked.map(o => o.player);
            const perimCrashers = crashers.filter(p => ['PG', 'SG', 'SF'].includes(p.pos)).length;
            // Needs genuine spread: at least 3 crashers AND at least one from the
            // perimeter (otherwise it's just "the bigs rebound," not by committee).
            if (crashers.length < 3 || perimCrashers < 1) return false;
            return { intensity: Math.min(1, crashers.length / 4), data: { crashers, perimCrashers } };
        },
        say(ctx, d) {
            // Already sorted strongest-first, so the headline names the real anchors
            // of the glass, not whoever happened to be first in the roster.
            const names = d.crashers.slice(0, 3).map(p => p.name);
            const list = names.length >= 2 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
            return `This team rebounds by committee — ${list} all crash the glass, so the boards don't dry up when the center rests or gets pulled out to the perimeter. Gang rebounding like that is how you control possession against bigger front lines without sacrificing size for it.`;
        },
        fix() { return ''; },
    },
    {
        id: 'one-big-glass-reliance',
        label: 'Rebounding',
        kind: 'tension',
        severity: 4,
        test(ctx) {
            // One dominant rebounder doing ALL the work, nobody else helping.
            const sorted = ctx.players.filter(p => p.rpg != null).sort((a, b) => b.rpg - a.rpg);
            if (sorted.length < 2) return false;
            const top = sorted[0], rest = sorted.slice(1);
            const restHelp = rest.filter(p => p.rpg >= 5).length;
            // Top guy is carrying it (>=10) and nobody else grabs even 5.
            if (top.rpg < 10 || restHelp >= 1) return false;
            return { intensity: 0.5, data: { big: top } };
        },
        say(ctx, d) {
            return `${d.big.name} is doing nearly all the rebounding by himself — and the moment he's off the floor or boxed out, this team gets crushed on the glass. One-man rebounding works until a physical front line sends two guys to the boards and nobody else on this roster answers.`;
        },
        fix(ctx, d) {
            return `Get a second player who'll crash the glass — even a rebounding guard or wing — so the boards don't collapse the instant ${ctx.first(d.big.name)} sits or gets walled off.`;
        },
    },

    // SCHEME RIGIDITY — the modern playoff killer. A defense built around a
    // drop-coverage anchor with slow guards in front gets hunted in the pick-and-
    // roll: pull the big to the level, attack the slow guard, and the whole scheme
    // bends. The strength counterpart (switch-everything) already exists; this is
    // the WEAKNESS when the team can't switch and lives or dies on one coverage.
    {
        id: 'scheme-rigidity',
        label: 'Defensive Scheme',
        kind: 'tension',
        severity: 6,
        test(ctx) {
            const switchable = _switchableCount(ctx.profiles);
            const anchor = ctx.best.rimProtect;
            // Fires when there's a real rim anchor but the team can't switch around
            // him — i.e. a drop-coverage-dependent, rigid scheme.
            if (!anchor.player || anchor.value < 7) return false;
            if (switchable >= 3) return false;   // switchable enough to adapt
            // The anchor himself shouldn't be a switchable unicorn (those defend in
            // space fine — Wemby, Bam, Draymond-at-5).
            const anchorProf = ctx.profiles.find(o => o.player === anchor.player);
            if (anchorProf && anchorProf.prof.perimeterD >= 7) return false;
            // Don't fire on a team that's strong on the perimeter overall — if there
            // are 2+ credible perimeter defenders AND the team total perimeter D is
            // high, they can switch into smaller lineups even with a drop big on the
            // floor (the '16 Warriors case). Rigidity is only a real problem when the
            // perimeter is ALSO thin.
            if (ctx.providers.perimeterD >= 2 && ctx.totals.perimeterD >= 24) return false;
            return { intensity: Math.min(1, (3 - switchable) / 3), data: { anchor: anchor.player, switchable } };
        },
        say(ctx, d) {
            return `The defense is rigid — it's built around ${d.anchor.name} protecting the rim, but with only ${d.switchable} switchable defender${d.switchable === 1 ? '' : 's'} around him, a smart team will hunt him in the pick-and-roll. Pull him to the level of the screen, attack the slower man, and the whole coverage bends. A drop-anchor defense lives and dies on one scheme, and playoff offenses are built to break exactly that.`;
        },
        fix(ctx, d) {
            return `Add a switchable wing or two so you're not locked into drop coverage — the ability to switch a ball-screen and stay home takes away the action that hunts ${ctx.first(d.anchor.name)}. Defensive versatility is what survives a seven-game series.`;
        },
    },

    // DISRUPTIVE DEFENSE — a takeaway-heavy, event-creating defense that turns
    // stops into transition offense. Distinct from "good half-court defense": this
    // is the steals-and-deflections identity that fuels easy points and swings
    // momentum. Fires as a STRENGTH.
    {
        id: 'disruptive-defense',
        label: 'Defensive Identity',
        kind: 'strength',
        severity: 5,
        test(ctx) {
            const disruption = _defensiveDisruption(ctx.profiles);
            if (disruption < 0.72) return false;
            // Want at least a couple genuine on-ball pests, not just rim size.
            const pests = ctx.profiles.filter(({ prof }) => prof.perimeterD >= 7).length;
            if (pests < 2) return false;
            return { intensity: Math.min(1, (disruption - 0.7) / 0.3), data: { pests } };
        },
        say(ctx, d) {
            return `This defense doesn't just contain — it takes the ball away. With ${d.pests} genuine on-ball disruptors generating deflections, steals, and live-ball turnovers, the offense gets a steady diet of easy transition points it doesn't have to manufacture in the half-court. A defense that creates offense is a force multiplier, and it travels in the playoffs.`;
        },
        fix() { return ''; },
    },

    // HALFCOURT vs TRANSITION IDENTITY. A team built to RUN (transition maestros,
    // rim runners, pace guards) is devastating in the open floor but can stall when
    // a playoff defense gets back and forces a half-court grind. Surfaced as a
    // tension so a fun, fast roster knows its postseason risk — and a slow, grind-
    // it-out team gets the inverse note.
    {
        id: 'transition-dependent',
        label: 'Offensive Identity',
        kind: 'tension',
        severity: 5,
        test(ctx) {
            const run = _transitionLean(ctx.profiles);
            // High transition lean but thin half-court shot creation = a team that
            // needs to get out and run to score efficiently.
            const halfCourtCreation = ctx.best.shotCreate.value;
            if (run < 0.62 || halfCourtCreation >= 8) return false;
            return { intensity: Math.min(1, run - 0.55), data: { run, halfCourtCreation } };
        },
        say(ctx, d) {
            return `This team's offense lives in the open floor — it's electric in transition, but that's also the vulnerability. Playoff defenses get back, slow the game to a crawl, and force you to score in the half-court against a set defense. Without a reliable half-court shot-creator, the points can dry up exactly when the pace does. Beautiful at full speed; a question mark when it gets muddy.`;
        },
        fix(ctx, d) {
            return `Add a half-court shot-creator who can get a bucket against a set defense — it's the insurance policy for the games where you can't get out and run. Even one reliable iso option keeps the offense from grinding to a halt in the playoffs.`;
        },
    },
    {
        id: 'halfcourt-grinder',
        label: 'Offensive Identity',
        kind: 'strength',
        severity: 4,
        test(ctx) {
            const run = _transitionLean(ctx.profiles);
            // Slow, methodical, but with real half-court shot creation and size —
            // the playoff-proof, grind-it-out identity.
            const halfCourtCreation = ctx.best.shotCreate.value;
            if (run > 0.42 || halfCourtCreation < 8) return false;
            // Needs the interior presence that makes a grinding style actually work.
            if (ctx.totals.rebound < 24) return false;
            return { intensity: Math.min(1, (8.5 - run * 10) / 5 + 0.3), data: {} };
        },
        say(ctx) {
            return `This is a half-court team in the best sense — it doesn't need to run to score, which is exactly the identity that holds up when the playoffs slow everything down. Methodical offense, real shot-making against a set defense, and the size to win an ugly possession. The pace never speeds up past where this team is comfortable, and that's a postseason edge.`;
        },
        fix() { return ''; },
    },

    // LINEUP GLUE (keep last — it's the lowest-severity positive catch-all)
    {
        id: 'lineup-glue',
        label: 'Lineup Glue',
        kind: 'strength',
        severity: 4,
        test(ctx) {
            // Balanced contributor: not the lead engine, not a one-note specialist,
            // contributes across scoring + playmaking + defense without a glaring
            // hole. Detect via a spread of mid-to-good function values. We also
            // exclude high-usage primary creators — a glue guy is a complementary
            // piece, not a star who already commands the offense.
            const cand = ctx.profiles.filter(({ player, prof }) => {
                if (player === ctx.leadEngine) return false;
                if (player.usg >= 30) return false;                 // not a primary option
                if (player.ovr >= 45) return false;                 // stars get their own callouts
                // A glue guy contributes across several areas without dominating
                // any — moderate values are the signature, not high ones.
                const contributes = [prof.shotCreate, prof.playmake, prof.perimeterD, prof.finish, prof.rebound]
                    .filter(v => v >= 4).length;
                const canScore = prof.shotCreate >= 5 || prof.finish >= 5;
                const versatile = (player.arch || '').match(/Shot Creator|Floor General|Two-Way|Point Forward|Transition|Connector/);
                return contributes >= 3 && canScore && versatile;
            }).sort((a, b) => {
                // Prefer a forward (the classic glue role) over a guard, then the
                // most balanced (lowest spread across the four functions).
                const isFwd = p => ['SF', 'PF'].includes(p.player.pos) ? 0 : 1;
                if (isFwd(a) !== isFwd(b)) return isFwd(a) - isFwd(b);
                const spread = pr => {
                    const v = [pr.shotCreate, pr.playmake, pr.perimeterD, pr.finish];
                    return Math.max(...v) - Math.min(...v);
                };
                return spread(a.prof) - spread(b.prof);
            });
            if (cand.length === 0) return false;
            return { intensity: 0.6, data: { player: cand[0].player } };
        },
        say(ctx, d) {
            const p = d.player;
            return _seededPick(p.name, [
                `${p.name} is the kind of connective piece that makes a lineup hum — he can score a little, pass a little, and guard a couple positions, which lets everyone around him play to their strengths. Glue guys like that rarely top the box score, but you feel them in the margins.`,
                `${p.name} does the quiet work that holds a lineup together — the extra pass, the right rotation, the box-out nobody claps for. He won't headline a stat sheet, but a team plays better with him on the floor.`,
                `${p.name} is the connective tissue here. Not a star, not a specialist — just a steady two-way contributor who makes the reads, hits the open man, and lets the bigger names operate. Underrated until you take him off the floor.`,
                `${p.name} is a low-maintenance glue piece — he doesn't need touches to be useful, he just fills whatever gap the lineup leaves open. The kind of player every good team needs and nobody talks about.`,
                `${p.name} keeps the machine running — moves the ball, guards his position, and never forces the issue. He's a complementary piece in the best sense: he makes everyone around him a little better.`,
                `${p.name} won't win you a game by himself, but he'll stop you from losing one — smart positioning, willing defense, and the unselfish play that keeps an offense flowing. A real glue guy.`,
            ]);
        },
        fix() { return ''; },
    },
];


// ── PRINCIPLE EVALUATION ENGINE ──────────────────────────────────────────────
// Builds the context, runs every principle, and returns ranked findings. The
// report card decides how many to show (recommend: top strength + top couple of
// weaknesses/tensions, the rest stay implied by the score bars).
function evaluateTeamPrinciples(roster, extras) {
    extras = extras || {};
    const tfp = teamFunctionProfile(roster);
    const players = tfp.players;

    // ── Archetype-aware helpers ──────────────────────────────────────────────
    // Patterns ("LeBron + 3&D wings") key off archetype composition, so give the
    // principles a clean vocabulary for "how many of X do we have."
    const archOf = p => p.arch || '';
    const archCount = (...names) =>
        players.filter(p => names.some(n => archOf(p).includes(n))).length;
    const playersWithArch = (...names) =>
        players.filter(p => names.some(n => archOf(p).includes(n)));

    // The "lead engine" — the single highest-usage primary creator the offense
    // runs through. This is the LeBron / Luka / Jokić slot. We pick by ball-
    // dominance function (already stat- and archetype-derived), tie-break OVR.
    const engineCandidates = tfp.profiles
        .filter(({ prof }) => prof.ballDominance >= 7 && prof.shotCreate >= 6)
        .sort((a, b) => (b.prof.ballDominance - a.prof.ballDominance) || (b.player.ovr - a.player.ovr));
    const leadEngine = engineCandidates.length ? engineCandidates[0].player : null;
    const leadEngineProf = engineCandidates.length ? engineCandidates[0].prof : null;

    // Count of credible floor-spacers (shooting gravity) and of two-way wings
    // (3&D / lockdown / two-way anchor) — the two things a heliocentric engine
    // most wants around it.
    const spacers = tfp.profiles.filter(({ prof }) => prof.spacing >= 6).map(o => o.player);
    const twoWayWings = playersWithArch('3&D Wing', 'Lockdown Defender', 'Two-Way Anchor');

    const ctx = {
        roster,
        tfp,
        profiles: tfp.profiles,
        totals: tfp.totals,
        best: tfp.best,
        providers: tfp.providers,
        players,
        dr: extras.dr != null ? extras.dr : 0,
        wins: extras.wins != null ? extras.wins : null,   // projected record (0–82); drives closing tone
        totalOff: extras.totalOff != null ? extras.totalOff : players.reduce((s, p) => s + p.off, 0),
        totalDef: extras.totalDef != null ? extras.totalDef : players.reduce((s, p) => s + p.def, 0),
        totalUsg: extras.totalUsg != null ? extras.totalUsg : players.reduce((s, p) => s + p.usg, 0),
        first: n => String(n).split(' ').slice(-1)[0],
        // archetype vocabulary
        archCount,
        playersWithArch,
        leadEngine,
        leadEngineProf,
        spacers,
        twoWayWings,
    };

    const findings = [];
    TEAM_PRINCIPLES.forEach(pr => {
        let res;
        try { res = pr.test(ctx); } catch (e) { res = false; }
        if (!res) return;
        const intensity = typeof res === 'number' ? res : (res.intensity != null ? res.intensity : 1);
        const data = (typeof res === 'object' && res.data) ? res.data : {};
        if (intensity <= 0) return;
        let say = '', fix = '';
        try { say = pr.say(ctx, data) || ''; } catch (e) { say = ''; }
        try { fix = pr.fix ? (pr.fix(ctx, data) || '') : ''; } catch (e) { fix = ''; }
        findings.push({
            id: pr.id,
            label: pr.label,
            kind: pr.kind,
            say, fix,
            // rank weight: base severity scaled by how hard it fired
            score: pr.severity * (0.5 + intensity * 0.5),
        });
    });

    findings.sort((a, b) => b.score - a.score);
    return { findings, ctx };
}


// ── FUNCTION COVERAGE (LIVE — wired into calcDominanceRating) ────────────────
// A DR term using the richer 8-function profile system above instead of
// calcDominanceRating's crude archetype-string matching. Rewards a lineup for
// genuinely COVERING real needs (an elite rim protector, real spacing, a real
// shot creator) and penalizes actual holes (nobody can do function X at all)
// — independent of off/def/usg totals, which can't see this. ballDominance is
// deliberately excluded: that's a usage/friction concern already owned by
// teamUsageFriction/usageFrictionDrDelta, not a "need coverage of" skill.
// Stress-tested standalone (3,000+ random legal rosters, 20 historical fives)
// before being wired into calcDominanceRating (gauntlet-engine.js) — stable,
// mean ~+0.6/+0.7, range -1.5..+1.05 in testing, never hit its own caps.
// script.js's updateDashboard() applies functionCoverageWinDelta, a harsher
// season-long version of the same idea — see that function for the ratio.
const _COVERAGE_FUNCTIONS = ['rimProtect', 'perimeterD', 'rebound', 'shotCreate', 'spacing', 'playmake', 'finish'];
function functionCoverageDrDelta(roster) {
    const tp = teamFunctionProfile(roster);
    let bonus = 0, holes = 0;
    _COVERAGE_FUNCTIONS.forEach(k => {
        const v = tp.best[k].value;
        if (v >= 7.5) bonus += 0.15;      // a genuine elite provider of this need
        else if (v < 3) holes += 1;        // nobody on the floor can do this at all
    });
    let penalty = 0;
    if (holes >= 1) penalty += 0.6;
    if (holes >= 2) penalty += 1.2;        // second hole compounds, doesn't just add
    if (holes >= 3) penalty += 2.0;
    return Math.max(-3, Math.min(1.5, bonus - penalty));   // capped, asymmetric: holes hurt more than coverage helps
}

// Win-Loss version of the same idea, read by script.js's updateDashboard().
// Same shape as functionCoverageDrDelta, roughly 2x harsher per hole and 2x
// the cap — a real hole (no shot creation, no rim protection) doesn't just
// cost a possession here and there, it gets exploited every night across an
// 82-game season, same reasoning as the existing def-floor/usage-cap asymmetry
// between calcDominanceRating and updateDashboard (see both files' headers).
function functionCoverageWinDelta(roster) {
    const tp = teamFunctionProfile(roster);
    let bonus = 0, holes = 0;
    _COVERAGE_FUNCTIONS.forEach(k => {
        const v = tp.best[k].value;
        if (v >= 7.5) bonus += 0.3;
        else if (v < 3) holes += 1;
    });
    let penalty = 0;
    if (holes >= 1) penalty += 1.5;
    if (holes >= 2) penalty += 2.0;   // total 3.5
    if (holes >= 3) penalty += 2.5;   // total 6.0
    return Math.max(-6, Math.min(3, bonus - penalty));
}

// ── NAMED SYNERGY DETECTION — function-tag-based, not archetype-string-based ──
// The six named positive synergies (Heliocentric Spacing, Showtime Transition,
// Midrange Grit, Twin Towers, Pace & Space, Splash Zone) used to fire off crude
// archetype-string matching (e.g. "does p.arch include 'Enforcer'"). That missed
// real synergy a roster obviously has whenever its archetypes don't happen to
// spell the exact hand-picked combo — real case that surfaced this: the '17
// Hamptons Five (elite spacing/shooting gravity) triggered ZERO named bonuses
// because "Elite Off-Ball Sniper" + "Elite Shot Creator" + "Floor General" +
// "Glue Guy" doesn't match any of the six string patterns, while a Bulls five
// got Midrange Grit for a coincidental archetype match.
//
// This reads the same 8-function profile system functionCoverageDrDelta uses,
// so the trigger is about what a roster's players actually DO (per
// playerFunctionProfile/players-meta.js), not what their archetype LABEL says.
// Archetype strings are untouched everywhere else — this only changes how the
// six bonuses below decide whether to fire. Same point values as before, just
// better triggers.
const _SYNERGY_POINTS_DR = { heliocentricSpacing: 1.5, showtimeTransition: 1.5, midrangeGrit: 1, twinTowers: 1, paceAndSpace: 2, splashZone: 2 };
const _SYNERGY_POINTS_WIN = { heliocentricSpacing: 3, showtimeTransition: 3, midrangeGrit: 2, twinTowers: 2, paceAndSpace: 4, splashZone: 4 };

// Full detail version — which synergies fired, the text/icon for the Report
// Card's synergy callouts, and which players get credited (the top providers
// of the relevant function, not "whoever has the right archetype label").
// functionSynergyDrDelta/WinDelta below just sum this once; script.js's
// updateDashboard() reads the full objects for its synergy-panel UI.
function functionSynergyDetails(roster) {
    const tp = teamFunctionProfile(roster);
    const profs = tp.profiles;   // [{player, prof}]
    const countAtLeast = (key, thresh) => profs.filter(x => x.prof[key] >= thresh).length;
    const topAtLeast = (key, thresh, n) => profs.filter(x => x.prof[key] >= thresh)
        .sort((a, b) => b.prof[key] - a.prof[key]).slice(0, n).map(x => x.player);
    const bestOf = key => tp.best[key].value;
    const bestPlayerOf = key => tp.best[key].player;
    const metaOf = p => (typeof _metaAttrs === 'function') ? _metaAttrs(p) : {};

    const out = [];

    // Heliocentric Spacing — a true shot-creation hub with real ELITE spacing
    // depth around him (3+ genuinely elite spacers, not just "credible").
    // IMPORTANT CALIBRATION NOTE: with 5 players drawn from a ~600-player pool,
    // teamFunctionProfile's "best" value for a function is very often already
    // at or near 10 — someone on almost any five-man group is elite at any
    // single skill. A naive "best >= high number" threshold is NOT rare on its
    // own. Thresholds here were tuned against a 3,000-roster random-legal-draft
    // test to match this synergy's OLD archetype-string fire rate (~9.8% of
    // random fives) rather than a guessed number — this one lands ~8.7%.
    if (bestOf('shotCreate') >= 9.8 && countAtLeast('spacing', 7) >= 3) {
        out.push({
            key: 'heliocentricSpacing', icon: '☀️', name: 'Heliocentric Spacing',
            text: 'Elite shot-creator surrounded by kick-out shooters.',
            players: [bestPlayerOf('shotCreate'), ...topAtLeast('spacing', 8, 3)],
        });
    }

    // Showtime Transition — genuinely wants to run (avg transitionGear) AND has
    // real elite finishers to run to, instead of requiring specific archetype labels.
    let tgSum = 0, tgN = 0;
    profs.forEach(({ player }) => { const tg = metaOf(player).transitionGear; if (typeof tg === 'number') { tgSum += tg; tgN++; } });
    const avgTransitionGear = tgN ? tgSum / tgN : 0.5;
    if (avgTransitionGear >= 0.78 && countAtLeast('finish', 7.5) >= 2) {
        out.push({
            key: 'showtimeTransition', icon: '🏃', name: 'Showtime Transition',
            text: 'Elite fastbreak passing to athletic finishers.',
            players: topAtLeast('finish', 7.5, 3),
        });
    }

    // Midrange Grit — a real iso scorer backed by real ELITE rebounding punch,
    // not three specific archetype tags that happen to co-occur. Same
    // calibration note as Heliocentric Spacing above — this requires BOTH
    // functions' best provider to be at the literal ceiling (10) simultaneously,
    // which lands ~11.6% on the same random-draft test (old system: ~10%).
    if (bestOf('shotCreate') >= 10 && bestOf('rebound') >= 9.5) {
        out.push({
            key: 'midrangeGrit', icon: '📐', name: 'Midrange Grit',
            text: 'Isolation scorers backed by physical rebounding enforcers.',
            players: [bestPlayerOf('shotCreate'), bestPlayerOf('rebound')],
        });
    }

    // Twin Towers — BOTH the PF and C slot are genuine ELITE interior anchors
    // (rimProtect ≥8.5 each), not "one of them is tagged Enforcer."
    if (roster.PF && roster.C) {
        const pfProf = playerFunctionProfile(roster.PF), cProf = playerFunctionProfile(roster.C);
        if (pfProf.rimProtect >= 8.5 && cProf.rimProtect >= 8.5) {
            out.push({
                key: 'twinTowers', icon: '🗼', name: 'Twin Towers',
                text: 'Massive interior defensive presence suppressing opponents.',
                players: [roster.PF, roster.C],
            });
        }
    }

    // Pace & Space — real ELITE shooting depth (3+ elite spacers) plus a real
    // elite playmaking hub to feed them, not a specific 3-archetype checklist.
    if (countAtLeast('spacing', 7) >= 3 && bestOf('playmake') >= 8.5) {
        out.push({
            key: 'paceAndSpace', icon: '🎯', name: 'Pace & Space',
            text: 'Constant ball movement and elite floor spacing.',
            players: [...topAtLeast('spacing', 7.5, 3), bestPlayerOf('playmake')],
        });
    }

    // Splash Zone — generalized from the old Curry-'16-only hardcode: ANY
    // historically dominant gravity shooter (spacing ≥9.5, the very top tier)
    // paired with real ELITE defensive infrastructure (2+ players with elite
    // rim protection or elite point-of-attack defense) — not one specific name.
    if (bestOf('spacing') >= 9.0) {
        const anchorPlayers = profs.filter(x => x.prof.rimProtect >= 8 || x.prof.perimeterD >= 9).map(x => x.player);
        if (anchorPlayers.length >= 2) {
            out.push({
                key: 'splashZone', icon: '🌊', name: 'Splash Zone',
                text: "A historic gravity shooter + real defensive infrastructure — opponents can't sag off the perimeter AND protect the rim.",
                players: [bestPlayerOf('spacing'), ...anchorPlayers],
            });
        }
    }

    return out;
}

function functionSynergyDrDelta(roster) {
    return functionSynergyDetails(roster).reduce((sum, s) => sum + (_SYNERGY_POINTS_DR[s.key] || 0), 0);
}
function functionSynergyWinDelta(roster) {
    return functionSynergyDetails(roster).reduce((sum, s) => sum + (_SYNERGY_POINTS_WIN[s.key] || 0), 0);
}

// Expose globals (script.js reads these directly, no imports).
window.TEAM_FUNCTIONS = TEAM_FUNCTIONS;
window.ARCHETYPE_FUNCTIONS = ARCHETYPE_FUNCTIONS;
window.PLAYER_FUNCTION_OVERRIDES = PLAYER_FUNCTION_OVERRIDES;
window.PLAYER_VOICE = PLAYER_VOICE;
window._playerVoice = _playerVoice;
window._voiceFlag = _voiceFlag;
window.KNOWN_CHEMISTRY_ISSUES = KNOWN_CHEMISTRY_ISSUES;
window.KNOWN_LIABILITIES = KNOWN_LIABILITIES;
window.TEAM_PRINCIPLES = TEAM_PRINCIPLES;
window.playerFunctionProfile = playerFunctionProfile;
window.teamFunctionProfile = teamFunctionProfile;
window.evaluateTeamPrinciples = evaluateTeamPrinciples;
window.functionCoverageDrDelta = functionCoverageDrDelta;     // live in calcDominanceRating (gauntlet-engine.js)
window.functionCoverageWinDelta = functionCoverageWinDelta;   // live in updateDashboard (script.js)
window.functionSynergyDrDelta = functionSynergyDrDelta;       // live in calcDominanceRating (gauntlet-engine.js)
window.functionSynergyWinDelta = functionSynergyWinDelta;     // live in updateDashboard (script.js)
window.functionSynergyDetails = functionSynergyDetails;       // full detail (text/players) for updateDashboard's UI panel

// Ball-usage modeling — exposed so the DR engine (gauntlet-engine.js) can apply a
// whisper-level friction penalty. DR-HOOK (drop into calcDominanceRating, after
// the raw rating is computed, before the final clamp):
//
//     if (typeof usageFrictionDrDelta === 'function') {
//         dr += usageFrictionDrDelta(roster);   // range -2..0, barely-there nudge
//     }
//
// teamUsageFriction(roster) returns 0..1 (0 = frictionless, ~0.5+ = real overlap);
// usageFrictionDrDelta(roster) maps that to a -2..0 DR delta per the design intent.
window._elasticity = _elasticity;
window._usageZone = _usageZone;
window._pairFriction = _pairFriction;
window.teamUsageFriction = teamUsageFriction;
window.usageFrictionDrDelta = usageFrictionDrDelta;
window._isGenerationalRimProtector = _isGenerationalRimProtector;
window._hasGenerationalRimAnchor = _hasGenerationalRimAnchor;

// Exposed for player-audit.js's per-player consistency dump.
window._offBallFitness = _offBallFitness;
window._metaAttrs = _metaAttrs;
window.OFFBALL_STARS = OFFBALL_STARS;
window.ONBALL_MAESTROS = ONBALL_MAESTROS;
