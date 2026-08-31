// ============================================================================
// PLAYERS-META.JS — the ANALYTICAL attribute layer
//
// The third data file, sitting between the other two:
//   players.js        → what the player DID (real stats, the historical record)
//   players-meta.js   → what kind of player they ARE (analytical ratings)  ← THIS
//   players-voice.js  → how they READ in prose (scouting lines, personality)
//
// These are SCOUT JUDGMENTS, not box-score numbers. A player's real blocks are in
// players.js; `shotBlocking` here is how impactful a rim protector he is, which can
// differ from one season's raw block count. The engine reads these to understand
// player TYPE, not just player STATS.
//
// ── LOOKUP (mirrors players-voice exactly) ──────────────────────────────────
// Keyed by exact name ("LeBron James" — a wildcard for ALL his eras) or by season
// ("LeBron James|'13 Heat" — overrides just that year). Season keys override the
// wildcard FIELD BY FIELD, so a wildcard carries the player's baseline and a season
// entry only lists what's DIFFERENT that year. Example: LeBron's wildcard sets his
// baseline; "|'13 Heat" bumps athleticism/defense up, "|'20 Lakers" bumps passVision
// up and defense down. You only write the deltas.
//
// ── THE ATTRIBUTES (all 1–10, all optional) ─────────────────────────────────
// Rated skills (1 = liability, 5 = average NBA starter, 8 = elite, 10 = best ever):
//   shotBlocking   rim protection impact
//   perimeterDef   on-ball perimeter defense
//   rebounding     glass impact (effort + positioning + result)
//   passVision     playmaking / passing creativity
//   shotCreation   self-creation off the dribble
//   finishing      efficiency / touch at the rim
//   shooting       jump-shooting / floor-spacing gravity
//   postScoring    back-to-the-basket scoring
//   ballHandling   handle / on-ball security
//   athleticism    explosiveness / speed / vertical
//   motor          effort, hustle, second-jump, transition urgency
//   iq             feel, anticipation, decision-making, scheme versatility
//   clutch         shot-making and composure late in close games
//
// Behavioral attributes (drive the report's fit/usage logic):
//   elasticity     0.0–1.0  how gracefully he scales DOWN off the ball
//   usageZone      'onball' | 'wing' | 'post' | 'offball'  WHERE his usage lives
//   transitionGear 0.0–1.0  how much he wants to run
//
// Flags (binary, true only):
//   noOffball               never park him off-ball (his value IS the rock)
//   reboundCrasher          a guard/wing who genuinely crashes the glass
//   generationalRimProtector  an all-time anchor who solves the paint by himself
//   noOverlook              too famous to be called "overlooked"
//
// ── HOW THE ENGINE USES THESE ───────────────────────────────────────────────
// A rated attribute, when present, WINS OUTRIGHT over the stat/archetype
// derivation (same as the existing overrides — write the number you want, get it).
// Absent attributes fall back to derivation, so an unlisted player still works.
// This file affects the REPORT only; it never touches the DR formula or win math.
//
// ── SCALE FEEL (for consistent authoring) ───────────────────────────────────
//   10  best to ever do it at this skill          (Wilt rebounding, Curry shooting)
//   9   perennial elite / all-defense / all-NBA   (Mutombo blocking, Nash passing)
//   8   genuinely elite, a real strength
//   7   very good, above the bar for a starter
//   6   solid, a clear positive
//   5   average NBA rotation level
//   4   below average, a soft spot
//   3   a weakness opponents target
//   2   a real liability
//   1   unplayable at this skill
// ============================================================================

const PLAYERS_META = {

    // ════════════════════════════════════════════════════════════════════════
    // BATCH 1 — marquee stars + their supporting casts (Lakers, Warriors, Bulls,
    // Spurs, Heat, Celtics openers). Wildcard = career baseline; "|'YY Team" keys
    // carry only the season's DELTAS.
    // ════════════════════════════════════════════════════════════════════════

    // ── Kevin Durant ── elite scorer/shooter every year; rim protection ticks up
    // in the Warriors years (more engaged team defender), down on later teams.
    "Kevin Durant": {
        shotBlocking: 7, perimeterDef: 6, rebounding: 6, passVision: 6,
        shotCreation: 10, finishing: 9, shooting: 10, postScoring: 8,
        ballHandling: 8, athleticism: 8, motor: 6, iq: 8, clutch: 9,
        elasticity: 0.85, usageZone: 'wing', transitionGear: 0.6,
    },
    "Kevin Durant|'17 Warriors": { shotBlocking: 8, perimeterDef: 7, motor: 7 },
    "Kevin Durant|'14 Thunder": { shotCreation: 10, clutch: 9, athleticism: 9 },

    // ── LeBron James ── the year nuance you described, captured directly:
    // '09/'18 peak two-way + athletic; '20 passVision peaks, defense/athleticism dip.
    "LeBron James": {
        shotBlocking: 6, perimeterDef: 8, rebounding: 7, passVision: 9,
        shotCreation: 9, finishing: 10, shooting: 7, postScoring: 8,
        ballHandling: 9, athleticism: 9, motor: 8, iq: 10, clutch: 9,
        elasticity: 0.7, usageZone: 'onball', transitionGear: 0.9,
        flags: { reboundCrasher: true, noOverlook: true },
    },
    "LeBron James|'09 Cavs":  { perimeterDef: 9, athleticism: 10, shooting: 6 },
    "LeBron James|'18 Cavs":  { passVision: 10, perimeterDef: 7, athleticism: 8, clutch: 10 },
    "LeBron James|'20 Lakers": { passVision: 10, perimeterDef: 7, athleticism: 7, shooting: 7 },

    // ── Luka Doncic ── elite shotmaker/passer, real defensive and motor questions.
    "Luka Doncic": {
        shotBlocking: 2, perimeterDef: 3, rebounding: 7, passVision: 9,
        shotCreation: 10, finishing: 7, shooting: 8, postScoring: 7,
        ballHandling: 10, athleticism: 5, motor: 4, iq: 9, clutch: 9,
        elasticity: 0.3, usageZone: 'onball', transitionGear: 0.5,
        flags: { noOffball: true, reboundCrasher: true },
    },

    // ── Magic Johnson ── the ultimate point-forward; transition + passing maxed.
    "Magic Johnson": {
        shotBlocking: 2, perimeterDef: 5, rebounding: 7, passVision: 10,
        shotCreation: 7, finishing: 8, shooting: 6, postScoring: 7,
        ballHandling: 9, athleticism: 7, motor: 8, iq: 10, clutch: 9,
        elasticity: 0.55, usageZone: 'onball', transitionGear: 1.0,
        flags: { reboundCrasher: true, noOverlook: true },
    },

    // ── Kobe Bryant ── inelastic on-ball killer; '06 is peak volume, '01 more
    // efficient inside a structured offense, both elite perimeter defenders.
    "Kobe Bryant": {
        shotBlocking: 4, perimeterDef: 8, rebounding: 5, passVision: 6,
        shotCreation: 10, finishing: 8, shooting: 8, postScoring: 8,
        ballHandling: 9, athleticism: 8, motor: 8, iq: 8, clutch: 10,
        elasticity: 0.55, usageZone: 'wing', transitionGear: 0.6,
    },
    "Kobe Bryant|'06 Lakers": { shotCreation: 10, perimeterDef: 7, motor: 9 },
    "Kobe Bryant|'01 Lakers": { perimeterDef: 9, athleticism: 9 },

    // ── Kareem Abdul-Jabbar ── the skyhook; elite scorer + real rim protection.
    "Kareem Abdul-Jabbar": {
        shotBlocking: 8, perimeterDef: 4, rebounding: 8, passVision: 6,
        shotCreation: 6, finishing: 8, shooting: 5, postScoring: 10,
        ballHandling: 5, athleticism: 7, motor: 6, iq: 9, clutch: 8,
        elasticity: 0.45, usageZone: 'post', transitionGear: 0.4,
    },

    // ── Shaquille O'Neal ── most dominant interior force; FT and range the holes.
    "Shaquille O'Neal": {
        shotBlocking: 8, perimeterDef: 3, rebounding: 9, passVision: 5,
        shotCreation: 5, finishing: 10, shooting: 1, postScoring: 10,
        ballHandling: 4, athleticism: 8, motor: 7, iq: 7, clutch: 6,
        elasticity: 0.4, usageZone: 'post', transitionGear: 0.4,
        flags: { noOffball: true, generationalRimProtector: true, noOverlook: true },
    },

    "Pau Gasol|'09 Lakers": {
        shotBlocking: 6, perimeterDef: 4, rebounding: 8, passVision: 7,
        shotCreation: 5, finishing: 7, shooting: 5, postScoring: 8,
        ballHandling: 4, athleticism: 5, motor: 6, iq: 8, clutch: 6,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.4,
    },
    "Anthony Davis|'20 Lakers": {
        shotBlocking: 9, perimeterDef: 7, rebounding: 8, passVision: 4,
        shotCreation: 7, finishing: 9, shooting: 6, postScoring: 8,
        ballHandling: 5, athleticism: 9, motor: 7, iq: 7, clutch: 7,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.6,
        flags: { generationalRimProtector: true },
    },
    "Derek Fisher|'01 Lakers": {
        shotBlocking: 2, perimeterDef: 6, rebounding: 3, passVision: 5,
        shotCreation: 4, finishing: 4, shooting: 6, postScoring: 2,
        ballHandling: 5, athleticism: 4, motor: 7, iq: 7, clutch: 8,
        elasticity: 0.85, usageZone: 'offball', transitionGear: 0.5,
    },
    "Rick Fox|'01 Lakers": {
        shotBlocking: 3, perimeterDef: 6, rebounding: 4, passVision: 5,
        shotCreation: 4, finishing: 5, shooting: 6, postScoring: 4,
        ballHandling: 5, athleticism: 5, motor: 6, iq: 7, clutch: 5,
        elasticity: 0.85, usageZone: 'offball', transitionGear: 0.5,
    },
    "Robert Horry|'01 Lakers": {
        shotBlocking: 4, perimeterDef: 6, rebounding: 5, passVision: 5,
        shotCreation: 3, finishing: 5, shooting: 6, postScoring: 3,
        ballHandling: 4, athleticism: 5, motor: 6, iq: 8, clutch: 10,
        elasticity: 0.9, usageZone: 'offball', transitionGear: 0.4,
        flags: { noOverlook: true },   // Big Shot Bob — clutch legend
    },
    "Alex Caruso|'21 Lakers": {
        shotBlocking: 4, perimeterDef: 9, rebounding: 4, passVision: 6,
        shotCreation: 3, finishing: 5, shooting: 6, postScoring: 2,
        ballHandling: 6, athleticism: 7, motor: 9, iq: 8, clutch: 6,
        elasticity: 0.85, usageZone: 'offball', transitionGear: 0.7,
    },
    "Kentavious Caldwell-Pope|'20 Lakers": {
        shotBlocking: 2, perimeterDef: 7, rebounding: 3, passVision: 4,
        shotCreation: 4, finishing: 5, shooting: 7, postScoring: 2,
        ballHandling: 5, athleticism: 6, motor: 7, iq: 6, clutch: 6,
        elasticity: 0.9, usageZone: 'offball', transitionGear: 0.6,
    },
    "Danny Green|'20 Lakers": {
        shotBlocking: 3, perimeterDef: 7, rebounding: 3, passVision: 4,
        shotCreation: 3, finishing: 5, shooting: 7, postScoring: 2,
        ballHandling: 4, athleticism: 5, motor: 7, iq: 7, clutch: 6,
        elasticity: 0.95, usageZone: 'offball', transitionGear: 0.5,
    },
    "Dwight Howard|'20 Lakers": {
        shotBlocking: 8, perimeterDef: 4, rebounding: 8, passVision: 2,
        shotCreation: 2, finishing: 8, shooting: 1, postScoring: 4,
        ballHandling: 2, athleticism: 7, motor: 7, iq: 5, clutch: 4,
        elasticity: 0.55, usageZone: 'post', transitionGear: 0.5,
        flags: { noOffball: true },
    },
    // Kristaps Porzingis '24 Celtics: top-10 in blocks that season despite a
    // modest hand-set `def` rating; the def-based rimProtect floor can't reach
    // him, so it's set directly here.
    "Kristaps Porzingis|'24 Celtics": { shotBlocking: 8 },
    "James Worthy|'88 Lakers": {
        shotBlocking: 3, perimeterDef: 5, rebounding: 5, passVision: 5,
        shotCreation: 8, finishing: 9, shooting: 5, postScoring: 6,
        ballHandling: 7, athleticism: 9, motor: 7, iq: 7, clutch: 8,
        elasticity: 0.6, usageZone: 'wing', transitionGear: 0.8,
    },

    // ── Stephen Curry ── the gravity that breaks the model; shooting maxed.
    "Stephen Curry": {
        shotBlocking: 2, perimeterDef: 5, rebounding: 4, passVision: 8,
        shotCreation: 9, finishing: 7, shooting: 10, postScoring: 3,
        ballHandling: 10, athleticism: 6, motor: 9, iq: 9, clutch: 9,
        elasticity: 0.9, usageZone: 'onball', transitionGear: 0.7,
        flags: { noOverlook: true },
    },
    "Stephen Curry|'16 Warriors": { shotCreation: 10, clutch: 10, shooting: 10 },
    "Stephen Curry|'22 Warriors": { elasticity: 0.94 },

    // ── Klay Thompson ── the platonic catch-and-shoot wing; elasticity maxed,
    // declining athleticism/defense in the later (post-injury) seasons.
    "Klay Thompson": {
        shotBlocking: 2, perimeterDef: 7, rebounding: 4, passVision: 4,
        shotCreation: 6, finishing: 6, shooting: 9, postScoring: 3,
        ballHandling: 5, athleticism: 6, motor: 7, iq: 7, clutch: 8,
        elasticity: 1.0, usageZone: 'offball', transitionGear: 0.5,
    },
    "Klay Thompson|'15 Warriors": { perimeterDef: 8, athleticism: 7 },
    "Klay Thompson|'16 Warriors": { perimeterDef: 8, shooting: 9, athleticism: 7 },
    "Klay Thompson|'24 Mavericks": { perimeterDef: 5, athleticism: 4, shooting: 8 },

    // ── Draymond Green ── the defensive QB; passing + IQ + defense, no scoring.
    "Draymond Green": {
        shotBlocking: 6, perimeterDef: 9, rebounding: 8, passVision: 9,
        shotCreation: 3, finishing: 5, shooting: 4, postScoring: 3,
        ballHandling: 6, athleticism: 6, motor: 9, iq: 10, clutch: 6,
        elasticity: 0.7, usageZone: 'post', transitionGear: 0.8,
        flags: { noOverlook: true },
    },
    "Draymond Green|'16 Warriors": { shooting: 5, shotCreation: 4, rebounding: 9 },

    // ── Andre Iguodala ── elite point-of-attack wing defender and connector;
    // low usage/shot creation by design, high IQ, efficient off tiny volume.
    // Consistent game across his '12 76ers/'15/'17 Warriors cards, so one
    // wildcard covers all three rather than season deltas.
    "Andre Iguodala": {
        shotBlocking: 3, perimeterDef: 9, rebounding: 5, passVision: 7,
        shotCreation: 3, finishing: 6, shooting: 7, postScoring: 2,
        ballHandling: 6, athleticism: 7, motor: 8, iq: 9, clutch: 7,
        elasticity: 0.85, usageZone: 'offball', transitionGear: 0.6,
    },

    "Zaza Pachulia|'17 Warriors": {
        shotBlocking: 3, perimeterDef: 3, rebounding: 6, passVision: 4,
        shotCreation: 2, finishing: 6, shooting: 1, postScoring: 4,
        ballHandling: 3, athleticism: 3, motor: 6, iq: 5, clutch: 3,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.3,
    },

    // ── Michael Jordan ── the standard. Two-way perfection; '96 adds defense+IQ.
    "Michael Jordan": {
        shotBlocking: 5, perimeterDef: 9, rebounding: 6, passVision: 7,
        shotCreation: 10, finishing: 10, shooting: 7, postScoring: 8,
        ballHandling: 9, athleticism: 10, motor: 10, iq: 9, clutch: 10,
        elasticity: 0.55, usageZone: 'wing', transitionGear: 0.7,
        flags: { noOverlook: true },
    },
    "Michael Jordan|'96 Bulls": { perimeterDef: 9, postScoring: 9, iq: 10, athleticism: 9 },
    "Michael Jordan|'91 Bulls": { athleticism: 10, perimeterDef: 9 },

    // ── Scottie Pippen ── the prototype point-forward wing defender.
    "Scottie Pippen": {
        shotBlocking: 5, perimeterDef: 10, rebounding: 6, passVision: 8,
        shotCreation: 6, finishing: 7, shooting: 5, postScoring: 5,
        ballHandling: 7, athleticism: 8, motor: 9, iq: 9, clutch: 7,
        elasticity: 0.7, usageZone: 'wing', transitionGear: 0.8,
        flags: { reboundCrasher: true, noOverlook: true },
    },

    "Dennis Rodman|'96 Bulls": {
        shotBlocking: 5, perimeterDef: 8, rebounding: 10, passVision: 4,
        shotCreation: 1, finishing: 4, shooting: 1, postScoring: 2,
        ballHandling: 3, athleticism: 8, motor: 10, iq: 8, clutch: 4,
        elasticity: 0.85, usageZone: 'offball', transitionGear: 0.6,
        flags: { reboundCrasher: true, noOverlook: true },
    },
    "Ron Harper|'96 Bulls": {
        shotBlocking: 3, perimeterDef: 8, rebounding: 4, passVision: 5,
        shotCreation: 4, finishing: 5, shooting: 4, postScoring: 3,
        ballHandling: 6, athleticism: 6, motor: 7, iq: 7, clutch: 5,
        elasticity: 0.8, usageZone: 'offball', transitionGear: 0.6,
    },
    "Luc Longley|'96 Bulls": {
        shotBlocking: 5, perimeterDef: 3, rebounding: 5, passVision: 4,
        shotCreation: 2, finishing: 5, shooting: 2, postScoring: 5,
        ballHandling: 3, athleticism: 3, motor: 6, iq: 6, clutch: 3,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.3,
    },
    "Toni Kukoc|'96 Bulls": {
        shotBlocking: 3, perimeterDef: 4, rebounding: 5, passVision: 8,
        shotCreation: 6, finishing: 6, shooting: 7, postScoring: 4,
        ballHandling: 7, athleticism: 5, motor: 6, iq: 8, clutch: 7,
        elasticity: 0.75, usageZone: 'wing', transitionGear: 0.6,
    },
    "Derrick Rose|'11 Bulls": {
        shotBlocking: 2, perimeterDef: 5, rebounding: 4, passVision: 7,
        shotCreation: 9, finishing: 8, shooting: 5, postScoring: 4,
        ballHandling: 9, athleticism: 10, motor: 8, iq: 7, clutch: 8,
        elasticity: 0.35, usageZone: 'onball', transitionGear: 0.9,
        flags: { noOffball: true },
    },

    // ── Tim Duncan ── the Big Fundamental; generational anchor, quiet everything.
    "Tim Duncan": {
        shotBlocking: 9, perimeterDef: 5, rebounding: 9, passVision: 6,
        shotCreation: 5, finishing: 7, shooting: 4, postScoring: 8,
        ballHandling: 4, athleticism: 6, motor: 8, iq: 10, clutch: 8,
        elasticity: 0.55, usageZone: 'post', transitionGear: 0.4,
        flags: { generationalRimProtector: true, noOverlook: true },
    },
    "David Robinson": {
        shotBlocking: 9, perimeterDef: 5, rebounding: 8, passVision: 5,
        shotCreation: 6, finishing: 8, shooting: 4, postScoring: 8,
        ballHandling: 4, athleticism: 9, motor: 8, iq: 8, clutch: 7,
        elasticity: 0.5, usageZone: 'post', transitionGear: 0.6,
        flags: { generationalRimProtector: true },
    },
    "Tony Parker|'05 Spurs": {
        shotBlocking: 2, perimeterDef: 5, rebounding: 3, passVision: 7,
        shotCreation: 7, finishing: 8, shooting: 4, postScoring: 3,
        ballHandling: 8, athleticism: 8, motor: 7, iq: 7, clutch: 7,
        elasticity: 0.45, usageZone: 'onball', transitionGear: 0.9,
    },
    "Manu Ginobili|'05 Spurs": {
        shotBlocking: 3, perimeterDef: 6, rebounding: 4, passVision: 8,
        shotCreation: 7, finishing: 7, shooting: 7, postScoring: 4,
        ballHandling: 8, athleticism: 7, motor: 8, iq: 9, clutch: 9,
        elasticity: 0.7, usageZone: 'wing', transitionGear: 0.8,
        flags: { noOverlook: true },
    },

    // ── Kawhi Leonard ── two-way star, elite both ways, low motor/usage tendency.
    "Kawhi Leonard": {
        shotBlocking: 4, perimeterDef: 10, rebounding: 6, passVision: 5,
        shotCreation: 9, finishing: 8, shooting: 8, postScoring: 7,
        ballHandling: 8, athleticism: 8, motor: 6, iq: 8, clutch: 10,
        elasticity: 0.6, usageZone: 'wing', transitionGear: 0.5,
        flags: { noOverlook: true },
    },
    "Kawhi Leonard|'17 Spurs": { perimeterDef: 10, shotCreation: 9, clutch: 8 },

    // ── Dwyane Wade ── explosive slasher; '06 peak, '13 a craftier complement.
    "Dwyane Wade": {
        shotBlocking: 5, perimeterDef: 7, rebounding: 5, passVision: 7,
        shotCreation: 9, finishing: 9, shooting: 4, postScoring: 6,
        ballHandling: 8, athleticism: 9, motor: 8, iq: 8, clutch: 9,
        elasticity: 0.45, usageZone: 'onball', transitionGear: 0.8,
        flags: { reboundCrasher: true },
    },
    "Dwyane Wade|'06 Heat":  { shotCreation: 9, athleticism: 10, finishing: 9 },
    "Dwyane Wade|'13 Heat":  { shotCreation: 8, athleticism: 7, elasticity: 0.55 },

    "Chris Bosh|'13 Heat": {
        shotBlocking: 5, perimeterDef: 5, rebounding: 6, passVision: 4,
        shotCreation: 5, finishing: 6, shooting: 7, postScoring: 6,
        ballHandling: 4, athleticism: 6, motor: 7, iq: 8, clutch: 6,
        elasticity: 0.8, usageZone: 'post', transitionGear: 0.5,
    },
    "Ray Allen|'13 Heat": {
        shotBlocking: 2, perimeterDef: 4, rebounding: 3, passVision: 4,
        shotCreation: 4, finishing: 5, shooting: 9, postScoring: 2,
        ballHandling: 5, athleticism: 4, motor: 7, iq: 7, clutch: 10,
        elasticity: 1.0, usageZone: 'offball', transitionGear: 0.4,
        flags: { noOverlook: true },
    },
    "Shane Battier|'13 Heat": {
        shotBlocking: 3, perimeterDef: 8, rebounding: 4, passVision: 4,
        shotCreation: 2, finishing: 4, shooting: 7, postScoring: 2,
        ballHandling: 3, athleticism: 4, motor: 8, iq: 9, clutch: 6,
        elasticity: 0.95, usageZone: 'offball', transitionGear: 0.4,
    },
    "Mario Chalmers|'13 Heat": {
        shotBlocking: 2, perimeterDef: 6, rebounding: 3, passVision: 5,
        shotCreation: 4, finishing: 5, shooting: 6, postScoring: 2,
        ballHandling: 6, athleticism: 5, motor: 6, iq: 6, clutch: 6,
        elasticity: 0.8, usageZone: 'offball', transitionGear: 0.6,
    },
    "Jimmy Butler|'23 Heat": {
        shotBlocking: 3, perimeterDef: 8, rebounding: 6, passVision: 7,
        shotCreation: 8, finishing: 8, shooting: 6, postScoring: 6,
        ballHandling: 7, athleticism: 7, motor: 9, iq: 8, clutch: 10,
        elasticity: 0.5, usageZone: 'wing', transitionGear: 0.6,
        flags: { noOverlook: true },
    },

    // ── Larry Bird ── the floor-raising forward; passing/IQ/shooting/clutch elite.
    "Larry Bird": {
        shotBlocking: 3, perimeterDef: 5, rebounding: 8, passVision: 9,
        shotCreation: 8, finishing: 7, shooting: 9, postScoring: 7,
        ballHandling: 7, athleticism: 4, motor: 8, iq: 10, clutch: 10,
        elasticity: 0.7, usageZone: 'wing', transitionGear: 0.6,
        flags: { reboundCrasher: true, noOverlook: true },
    },
    "Kevin McHale|'86 Celtics": {
        shotBlocking: 6, perimeterDef: 4, rebounding: 7, passVision: 4,
        shotCreation: 5, finishing: 8, shooting: 4, postScoring: 10,
        ballHandling: 4, athleticism: 5, motor: 7, iq: 8, clutch: 7,
        elasticity: 0.55, usageZone: 'post', transitionGear: 0.4,
        flags: { noOverlook: true },   // the greatest low-post footwork ever
    },

    "Kevin McHale|'87 Celtics": {
        shotBlocking: 6, perimeterDef: 4, rebounding: 8, passVision: 4,
        shotCreation: 5, finishing: 8, shooting: 4, postScoring: 10,
        ballHandling: 4, athleticism: 5, motor: 7, iq: 8, clutch: 7,
        elasticity: 0.55, usageZone: 'post', transitionGear: 0.4,
        flags: { noOverlook: true },
    },

    "Cedric Maxwell|'81 Celtics": {
        shotBlocking: 4, perimeterDef: 5, rebounding: 7, passVision: 4,
        shotCreation: 4, finishing: 8, shooting: 3, postScoring: 8,
        ballHandling: 4, athleticism: 6, motor: 8, iq: 7, clutch: 8,
        elasticity: 0.5, usageZone: 'post', transitionGear: 0.4,
        flags: { noOverlook: true },
    },

    "Glen Davis|'10 Celtics": {
        shotBlocking: 3, perimeterDef: 4, rebounding: 6, passVision: 3,
        shotCreation: 4, finishing: 5, shooting: 4, postScoring: 6,
        ballHandling: 4, athleticism: 4, motor: 6, iq: 5, clutch: 5,
        elasticity: 0.55, usageZone: 'post', transitionGear: 0.3,
    },

    "Grant Williams|'22 Celtics": {
        shotBlocking: 4, perimeterDef: 7, rebounding: 5, passVision: 4,
        shotCreation: 3, finishing: 5, shooting: 6, postScoring: 3,
        ballHandling: 4, athleticism: 5, motor: 7, iq: 7, clutch: 5,
        elasticity: 0.75, usageZone: 'wing', transitionGear: 0.5,
    },

    "Robert Williams III|'22 Celtics": {
        shotBlocking: 9, perimeterDef: 5, rebounding: 9, passVision: 4,
        shotCreation: 3, finishing: 9, shooting: 2, postScoring: 5,
        ballHandling: 4, athleticism: 8, motor: 8, iq: 6, clutch: 6,
        elasticity: 0.65, usageZone: 'post', transitionGear: 0.6,
    },

    // ── Knicks audit batch — Porzingis, Marbury, Jackson, Novak, Quickley ──────
    "Kristaps Porzingis": {
        shotBlocking: 8, perimeterDef: 5, rebounding: 6, passVision: 4,
        shotCreation: 7, finishing: 7, shooting: 8, postScoring: 6,
        ballHandling: 5, athleticism: 6, motor: 6, iq: 6, clutch: 6,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.4,
    },
    "Stephon Marbury": {
        shotBlocking: 1, perimeterDef: 3, rebounding: 3, passVision: 7,
        shotCreation: 8, finishing: 6, shooting: 6, postScoring: 2,
        ballHandling: 9, athleticism: 8, motor: 5, iq: 5, clutch: 6,
        elasticity: 0.3, usageZone: 'onball', transitionGear: 0.8,
    },
    "Mark Jackson": {
        shotBlocking: 1, perimeterDef: 5, rebounding: 4, passVision: 9,
        shotCreation: 5, finishing: 5, shooting: 5, postScoring: 2,
        ballHandling: 8, athleticism: 4, motor: 6, iq: 9, clutch: 6,
        elasticity: 0.5, usageZone: 'onball', transitionGear: 0.5,
        flags: { noOffball: true },
    },
    "Steve Novak": {
        shotBlocking: 1, perimeterDef: 2, rebounding: 2, passVision: 2,
        shotCreation: 1, finishing: 3, shooting: 9, postScoring: 1,
        ballHandling: 2, athleticism: 3, motor: 5, iq: 5, clutch: 5,
        elasticity: 1.0, usageZone: 'offball', transitionGear: 0.3,
    },
    "Immanuel Quickley": {
        shotBlocking: 1, perimeterDef: 6, rebounding: 3, passVision: 5,
        shotCreation: 6, finishing: 6, shooting: 8, postScoring: 2,
        ballHandling: 6, athleticism: 6, motor: 8, iq: 6, clutch: 6,
        elasticity: 0.7, usageZone: 'wing', transitionGear: 0.7,
    },

    // ── Warriors audit batch — Jamison, Looney, Chamberlain, Thurmond, Hardaway, Floyd ──
    "Antawn Jamison": {
        shotBlocking: 2, perimeterDef: 3, rebounding: 7, passVision: 3,
        shotCreation: 6, finishing: 7, shooting: 6, postScoring: 7,
        ballHandling: 4, athleticism: 6, motor: 7, iq: 5, clutch: 5,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.5,
    },
    "Kevon Looney": {
        shotBlocking: 4, perimeterDef: 4, rebounding: 7, passVision: 5,
        shotCreation: 1, finishing: 6, shooting: 1, postScoring: 3,
        ballHandling: 2, athleticism: 5, motor: 8, iq: 7, clutch: 3,
        elasticity: 0.9, usageZone: 'post', transitionGear: 0.4,
    },
    "Wilt Chamberlain": {
        shotBlocking: 9, perimeterDef: 6, rebounding: 10, passVision: 6,
        shotCreation: 8, finishing: 9, shooting: 5, postScoring: 10,
        ballHandling: 5, athleticism: 10, motor: 9, iq: 7, clutch: 8,
        elasticity: 0.3, usageZone: 'post', transitionGear: 0.5,
        flags: { generationalRimProtector: true, noOffball: true },
    },
    "Nate Thurmond": {
        shotBlocking: 9, perimeterDef: 6, rebounding: 9, passVision: 4,
        shotCreation: 3, finishing: 6, shooting: 2, postScoring: 6,
        ballHandling: 3, athleticism: 7, motor: 8, iq: 7, clutch: 5,
        elasticity: 0.7, usageZone: 'post', transitionGear: 0.4,
        flags: { generationalRimProtector: true, noOverlook: true },
    },
    "Tim Hardaway": {
        shotBlocking: 1, perimeterDef: 4, rebounding: 3, passVision: 8,
        shotCreation: 8, finishing: 6, shooting: 8, postScoring: 1,
        ballHandling: 9, athleticism: 7, motor: 7, iq: 8, clutch: 7,
        elasticity: 0.4, usageZone: 'onball', transitionGear: 0.8,
    },
    "Sleepy Floyd": {
        shotBlocking: 1, perimeterDef: 4, rebounding: 3, passVision: 8,
        shotCreation: 6, finishing: 6, shooting: 6, postScoring: 1,
        ballHandling: 7, athleticism: 6, motor: 7, iq: 7, clutch: 8,
        elasticity: 0.6, usageZone: 'onball', transitionGear: 0.6,
    },

    // ── PG/SG shooter-elasticity batch — closing the coverage gap on the
    // 42-46 OVR shot-creator/sniper guards that had no meta rating at all.
    // Ray Allen and Reggie Miller are true off-ball movement snipers (curls,
    // relocation, minimal live-dribble need) — near-max elasticity. Ginobili
    // thrived as a 6th man off-ball in the Spurs system, so he's high too.
    // The pure isolation/pick-and-roll shot creators (Gervin, McGrady,
    // Arenas, Irving, Brunson) stay low — their value is bought off live
    // dribble reps, not off catch-and-shoot gravity.
    "Ray Allen": {
        shotBlocking: 1, perimeterDef: 4, rebounding: 2, passVision: 5,
        shotCreation: 6, finishing: 5, shooting: 10, postScoring: 1,
        ballHandling: 6, athleticism: 6, motor: 7, iq: 8, clutch: 9,
        elasticity: 0.95, usageZone: 'offball', transitionGear: 0.5,
    },
    "Reggie Miller": {
        shotBlocking: 1, perimeterDef: 4, rebounding: 2, passVision: 4,
        shotCreation: 5, finishing: 4, shooting: 10, postScoring: 1,
        ballHandling: 5, athleticism: 5, motor: 7, iq: 8, clutch: 9,
        elasticity: 0.95, usageZone: 'offball', transitionGear: 0.4,
    },
    "Manu Ginobili": {
        shotBlocking: 1, perimeterDef: 5, rebounding: 4, passVision: 8,
        shotCreation: 7, finishing: 6, shooting: 7, postScoring: 2,
        ballHandling: 8, athleticism: 7, motor: 8, iq: 9, clutch: 8,
        elasticity: 0.8, usageZone: 'wing', transitionGear: 0.7,
    },
    "Devin Booker": {
        shotBlocking: 1, perimeterDef: 4, rebounding: 3, passVision: 7,
        shotCreation: 9, finishing: 7, shooting: 9, postScoring: 3,
        ballHandling: 8, athleticism: 6, motor: 7, iq: 8, clutch: 8,
        elasticity: 0.65, usageZone: 'onball', transitionGear: 0.6,
    },
    "Clyde Drexler": {
        shotBlocking: 2, perimeterDef: 6, rebounding: 6, passVision: 6,
        shotCreation: 7, finishing: 7, shooting: 6, postScoring: 2,
        ballHandling: 7, athleticism: 9, motor: 8, iq: 7, clutch: 7,
        elasticity: 0.55, usageZone: 'wing', transitionGear: 0.8,
    },
    "George Gervin": {
        shotBlocking: 1, perimeterDef: 3, rebounding: 2, passVision: 3,
        shotCreation: 8, finishing: 6, shooting: 7, postScoring: 4,
        ballHandling: 5, athleticism: 7, motor: 6, iq: 6, clutch: 8,
        elasticity: 0.45, usageZone: 'onball', transitionGear: 0.5,
    },
    "Tracy McGrady": {
        shotBlocking: 2, perimeterDef: 5, rebounding: 5, passVision: 6,
        shotCreation: 9, finishing: 7, shooting: 8, postScoring: 3,
        ballHandling: 7, athleticism: 8, motor: 6, iq: 7, clutch: 8,
        elasticity: 0.45, usageZone: 'onball', transitionGear: 0.6,
    },
    "Gilbert Arenas": {
        shotBlocking: 1, perimeterDef: 4, rebounding: 3, passVision: 6,
        shotCreation: 9, finishing: 6, shooting: 8, postScoring: 1,
        ballHandling: 8, athleticism: 6, motor: 7, iq: 6, clutch: 8,
        elasticity: 0.4, usageZone: 'onball', transitionGear: 0.6,
    },
    "Kyrie Irving": {
        shotBlocking: 1, perimeterDef: 4, rebounding: 3, passVision: 6,
        shotCreation: 10, finishing: 8, shooting: 8, postScoring: 2,
        ballHandling: 10, athleticism: 7, motor: 6, iq: 7, clutch: 9,
        elasticity: 0.5, usageZone: 'onball', transitionGear: 0.5,
    },
    "Jalen Brunson": {
        shotBlocking: 1, perimeterDef: 3, rebounding: 2, passVision: 6,
        shotCreation: 9, finishing: 7, shooting: 8, postScoring: 3,
        ballHandling: 9, athleticism: 5, motor: 8, iq: 8, clutch: 8,
        elasticity: 0.4, usageZone: 'onball', transitionGear: 0.5,
    },

    // ── Chris Paul '17 Clippers ── peak "Point God" year: elite two-way PG, top-tier
    // on-ball defender, historic efficiency (61.4 TS%) and near-zero turnovers.
    "Chris Paul|'17 Clippers": {
        shotBlocking: 1, perimeterDef: 9, rebounding: 3, passVision: 10,
        shotCreation: 8, finishing: 7, shooting: 8, postScoring: 2,
        ballHandling: 10, athleticism: 6, motor: 8, iq: 10, clutch: 9,
        elasticity: 0.4, usageZone: 'onball', transitionGear: 0.6,
        flags: { noOffball: true },
    },

    // ── Norm Nixon '85 Clippers ── Showtime-era secondary playmaker; solid scoring
    // guard, less elite passing/defense than CP3, real table-setter.
    "Norm Nixon|'85 Clippers": {
        shotBlocking: 1, perimeterDef: 5, rebounding: 3, passVision: 8,
        shotCreation: 6, finishing: 6, shooting: 6, postScoring: 1,
        ballHandling: 8, athleticism: 7, motor: 7, iq: 7, clutch: 6,
        elasticity: 0.6, usageZone: 'onball', transitionGear: 0.7,
    },

    // ── James Harden '25 Clippers ── late-career shot-creator/facilitator hybrid;
    // elite shot creation and passing, respectable efficiency, faded athleticism.
    "James Harden|'25 Clippers": {
        shotBlocking: 1, perimeterDef: 4, rebounding: 5, passVision: 9,
        shotCreation: 9, finishing: 7, shooting: 8, postScoring: 3,
        ballHandling: 9, athleticism: 5, motor: 6, iq: 9, clutch: 8,
        elasticity: 0.5, usageZone: 'onball', transitionGear: 0.5,
        flags: { noOffball: true },
    },

    // ════════════════════════════════════════════════════════════════════════
    // BATCH — the '70s/'80s/'90s expansion (the Dynasty Roulette depth pass).
    // These are the marquee names from that wave whose generic derivation would
    // misread them: anchors whose value is defense the box score can't see,
    // point guards whose passing outruns their scoring, and specialists whose
    // one elite skill is the whole card. Wildcards (career baseline) unless a
    // single season genuinely deserves its own read.
    // ════════════════════════════════════════════════════════════════════════

    // ── Bill Walton ── the best passing center ever when healthy; '77 is a
    // defensive-anchor season the raw box score badly undersells.
    "Bill Walton": {
        shotBlocking: 9, perimeterDef: 4, rebounding: 9, passVision: 9,
        shotCreation: 5, finishing: 8, shooting: 4, postScoring: 8,
        ballHandling: 5, athleticism: 6, motor: 8, iq: 10, clutch: 7,
        elasticity: 0.8, usageZone: 'post', transitionGear: 0.8,
        flags: { generationalRimProtector: true, noOverlook: true },
    },
    "Bill Walton|'77 Blazers": { shotBlocking: 10, rebounding: 10, motor: 9 },

    // ── Moses Malone ── offensive glass as a skill unto itself; the '79 and '83
    // seasons are motor-maxed. Never a passer, never needed to be.
    "Moses Malone": {
        shotBlocking: 6, perimeterDef: 4, rebounding: 10, passVision: 3,
        shotCreation: 6, finishing: 8, shooting: 4, postScoring: 9,
        ballHandling: 4, athleticism: 7, motor: 10, iq: 7, clutch: 8,
        elasticity: 0.5, usageZone: 'post', transitionGear: 0.4,
        flags: { noOverlook: true },
    },

    // ── Julius Erving ── transition force and shot creator; the NBA years are
    // a notch below the ABA peak but still an elite two-way wing.
    "Julius Erving": {
        shotBlocking: 6, perimeterDef: 7, rebounding: 7, passVision: 7,
        shotCreation: 9, finishing: 9, shooting: 5, postScoring: 6,
        ballHandling: 8, athleticism: 10, motor: 8, iq: 8, clutch: 8,
        elasticity: 0.7, usageZone: 'wing', transitionGear: 1.0,
        flags: { noOverlook: true },
    },

    // ── Charles Barkley ── an undersized four who rebounds like a seven-footer
    // and scores with absurd efficiency. Defense is effort-dependent, not bad.
    "Charles Barkley": {
        shotBlocking: 4, perimeterDef: 5, rebounding: 10, passVision: 7,
        shotCreation: 8, finishing: 9, shooting: 6, postScoring: 9,
        ballHandling: 7, athleticism: 8, motor: 8, iq: 8, clutch: 8,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.8,
        flags: { reboundCrasher: true, noOverlook: true },
    },

    // ── Giannis Antetokounmpo ── rim pressure and defensive versatility maxed;
    // the jumper is the permanent hole in the card.
    "Giannis Antetokounmpo": {
        shotBlocking: 8, perimeterDef: 8, rebounding: 9, passVision: 7,
        shotCreation: 8, finishing: 10, shooting: 3, postScoring: 7,
        ballHandling: 6, athleticism: 10, motor: 9, iq: 8, clutch: 7,
        elasticity: 0.5, usageZone: 'onball', transitionGear: 1.0,
        flags: { reboundCrasher: true, noOverlook: true },
    },

    // ── Nikola Jokic ── the passing is the whole engine; treat him as a point
    // guard who happens to be a center, and never park him off the ball.
    "Nikola Jokic": {
        shotBlocking: 4, perimeterDef: 3, rebounding: 9, passVision: 10,
        shotCreation: 8, finishing: 9, shooting: 7, postScoring: 10,
        ballHandling: 8, athleticism: 3, motor: 6, iq: 10, clutch: 9,
        elasticity: 0.35, usageZone: 'post', transitionGear: 0.4,
        flags: { noOffball: true, noOverlook: true },
    },

    // ── Joel Embiid ── a true two-way five: post scoring plus real rim
    // protection. Availability is a career question the ratings can't encode.
    "Joel Embiid": {
        shotBlocking: 8, perimeterDef: 4, rebounding: 8, passVision: 6,
        shotCreation: 8, finishing: 8, shooting: 7, postScoring: 10,
        ballHandling: 6, athleticism: 7, motor: 6, iq: 8, clutch: 8,
        elasticity: 0.4, usageZone: 'post', transitionGear: 0.3,
        flags: { noOverlook: true },
    },

    // ── Rudy Gobert ── the purest modern rim-protection card in the file. Zero
    // creation, zero shooting; the defense is the entire proposition.
    "Rudy Gobert": {
        shotBlocking: 10, perimeterDef: 4, rebounding: 9, passVision: 3,
        shotCreation: 1, finishing: 9, shooting: 1, postScoring: 3,
        ballHandling: 2, athleticism: 7, motor: 8, iq: 7, clutch: 4,
        elasticity: 0.95, usageZone: 'post', transitionGear: 0.5,
        flags: { generationalRimProtector: true },
    },

    // ── Karl Malone ── pick-and-roll finisher with a real midrange and a
    // 19-year motor. Passing is functional, never the point.
    "Karl Malone": {
        shotBlocking: 5, perimeterDef: 6, rebounding: 8, passVision: 6,
        shotCreation: 7, finishing: 9, shooting: 6, postScoring: 9,
        ballHandling: 6, athleticism: 8, motor: 9, iq: 8, clutch: 6,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.7,
        flags: { noOverlook: true },
    },

    // ── Kevin Garnett ── the defensive quarterback; switchable across all five
    // and the loudest communicator in the file. Never a volume shot creator.
    "Kevin Garnett": {
        shotBlocking: 8, perimeterDef: 7, rebounding: 9, passVision: 8,
        shotCreation: 6, finishing: 8, shooting: 6, postScoring: 7,
        ballHandling: 6, athleticism: 8, motor: 10, iq: 10, clutch: 6,
        elasticity: 0.75, usageZone: 'post', transitionGear: 0.7,
        flags: { noOverlook: true },
    },

    // ── Allen Iverson ── maximum on-ball usage at modest efficiency; the value
    // is pressure and volume, and he cannot be moved off the ball.
    "Allen Iverson": {
        shotBlocking: 1, perimeterDef: 5, rebounding: 3, passVision: 7,
        shotCreation: 10, finishing: 7, shooting: 5, postScoring: 2,
        ballHandling: 10, athleticism: 9, motor: 9, iq: 7, clutch: 9,
        elasticity: 0.2, usageZone: 'onball', transitionGear: 0.9,
        flags: { noOffball: true, noOverlook: true },
    },

    // ── Patrick Ewing ── two-way anchor five: midrange jumper plus genuine rim
    // protection. The passing out of doubles is the weak link.
    "Patrick Ewing": {
        shotBlocking: 9, perimeterDef: 4, rebounding: 8, passVision: 4,
        shotCreation: 7, finishing: 8, shooting: 7, postScoring: 9,
        ballHandling: 5, athleticism: 7, motor: 8, iq: 7, clutch: 7,
        elasticity: 0.5, usageZone: 'post', transitionGear: 0.4,
        flags: { noOverlook: true },
    },

    // ── Bob Lanier ── a skilled, genuinely mobile big for the era; the touch
    // and the passing are both better than the archetype would guess.
    "Bob Lanier": {
        shotBlocking: 7, perimeterDef: 4, rebounding: 8, passVision: 6,
        shotCreation: 6, finishing: 8, shooting: 5, postScoring: 9,
        ballHandling: 5, athleticism: 6, motor: 6, iq: 8, clutch: 7,
        elasticity: 0.55, usageZone: 'post', transitionGear: 0.4,
    },

    // ── Alvin Robertson ── the only guard with a quadruple-double; ball-hawk
    // pressure is the card, and the offense is strictly secondary.
    "Alvin Robertson": {
        shotBlocking: 3, perimeterDef: 10, rebounding: 7, passVision: 6,
        shotCreation: 5, finishing: 6, shooting: 4, postScoring: 3,
        ballHandling: 7, athleticism: 8, motor: 10, iq: 7, clutch: 5,
        elasticity: 0.8, usageZone: 'wing', transitionGear: 0.9,
        flags: { reboundCrasher: true },
    },

    // ── Bobby Jones ── the original all-defense glue forward: absurd efficiency
    // on tiny usage, and he guards every frontcourt spot.
    "Bobby Jones": {
        shotBlocking: 7, perimeterDef: 8, rebounding: 6, passVision: 6,
        shotCreation: 4, finishing: 9, shooting: 4, postScoring: 5,
        ballHandling: 5, athleticism: 8, motor: 10, iq: 9, clutch: 6,
        elasticity: 0.95, usageZone: 'offball', transitionGear: 0.8,
    },

    // ── Don Buse ── led the league in both steals and assists; a pure
    // table-setter and point-of-attack pest with no scoring game at all.
    "Don Buse": {
        shotBlocking: 1, perimeterDef: 9, rebounding: 4, passVision: 8,
        shotCreation: 2, finishing: 5, shooting: 4, postScoring: 1,
        ballHandling: 7, athleticism: 6, motor: 9, iq: 8, clutch: 4,
        elasticity: 0.9, usageZone: 'offball', transitionGear: 0.7,
    },

    // ── Dikembe Mutombo ── generational rim protection, nothing else. The
    // offense exists only to keep him on the floor.
    "Dikembe Mutombo": {
        shotBlocking: 10, perimeterDef: 3, rebounding: 10, passVision: 2,
        shotCreation: 2, finishing: 7, shooting: 2, postScoring: 4,
        ballHandling: 2, athleticism: 7, motor: 8, iq: 7, clutch: 4,
        elasticity: 0.95, usageZone: 'post', transitionGear: 0.3,
        flags: { generationalRimProtector: true, noOverlook: true },
    },

    // ── Norm Van Lier ── all-defense bulldog point guard; the shooting is a
    // genuine liability and the value is entirely pressure plus passing.
    "Norm Van Lier": {
        shotBlocking: 1, perimeterDef: 9, rebounding: 6, passVision: 7,
        shotCreation: 4, finishing: 5, shooting: 3, postScoring: 1,
        ballHandling: 7, athleticism: 7, motor: 10, iq: 8, clutch: 5,
        elasticity: 0.85, usageZone: 'offball', transitionGear: 0.8,
    },

    // ── Jerry Sloan ── the same read as Van Lier one position over: elite
    // on-ball defense, real rebounding for a guard, no shot to speak of.
    "Jerry Sloan": {
        shotBlocking: 2, perimeterDef: 9, rebounding: 7, passVision: 5,
        shotCreation: 4, finishing: 5, shooting: 3, postScoring: 2,
        ballHandling: 6, athleticism: 7, motor: 10, iq: 8, clutch: 5,
        elasticity: 0.9, usageZone: 'offball', transitionGear: 0.7,
        flags: { reboundCrasher: true },
    },

    // ── Mark Price ── one of the great shooting point guards; efficiency and
    // pick-and-roll feel are elite, defense is the tradeoff.
    "Mark Price": {
        shotBlocking: 1, perimeterDef: 3, rebounding: 3, passVision: 8,
        shotCreation: 7, finishing: 7, shooting: 9, postScoring: 1,
        ballHandling: 8, athleticism: 5, motor: 7, iq: 9, clutch: 8,
        elasticity: 0.7, usageZone: 'onball', transitionGear: 0.6,
    },

    // ── Vince Carter ── explosive shot creator with real range; the early
    // Raptors years are the athletic peak, not the decision-making peak.
    "Vince Carter": {
        shotBlocking: 5, perimeterDef: 5, rebounding: 6, passVision: 6,
        shotCreation: 9, finishing: 9, shooting: 8, postScoring: 5,
        ballHandling: 8, athleticism: 10, motor: 6, iq: 7, clutch: 7,
        elasticity: 0.6, usageZone: 'wing', transitionGear: 0.9,
        flags: { noOverlook: true },
    },

    // ── Chris Webber ── a genuine offensive hub at the four; the passing is the
    // separator and the reason he should never be parked in a corner.
    "Chris Webber": {
        shotBlocking: 7, perimeterDef: 5, rebounding: 9, passVision: 9,
        shotCreation: 7, finishing: 8, shooting: 6, postScoring: 8,
        ballHandling: 7, athleticism: 8, motor: 7, iq: 8, clutch: 5,
        elasticity: 0.45, usageZone: 'post', transitionGear: 0.8,
    },

    // ── Jason Kidd ── passing and defense carry a card the scoring never
    // could; the early Dallas years predate the reliable jumper entirely.
    "Jason Kidd": {
        shotBlocking: 2, perimeterDef: 8, rebounding: 7, passVision: 10,
        shotCreation: 5, finishing: 6, shooting: 4, postScoring: 2,
        ballHandling: 8, athleticism: 8, motor: 9, iq: 10, clutch: 7,
        elasticity: 0.6, usageZone: 'onball', transitionGear: 1.0,
        flags: { reboundCrasher: true },
    },

    // ── Kevin Johnson ── downhill pick-and-roll speed; one of the great
    // paint-pressure point guards before the three-point era rewarded it.
    "Kevin Johnson": {
        shotBlocking: 2, perimeterDef: 5, rebounding: 4, passVision: 9,
        shotCreation: 8, finishing: 8, shooting: 5, postScoring: 2,
        ballHandling: 9, athleticism: 9, motor: 8, iq: 8, clutch: 8,
        elasticity: 0.45, usageZone: 'onball', transitionGear: 0.9,
    },

    // ── Dennis Johnson ── the era's premier two-way guard: he took the hardest
    // perimeter assignment nightly and still initiated offense.
    "Dennis Johnson": {
        shotBlocking: 4, perimeterDef: 9, rebounding: 6, passVision: 7,
        shotCreation: 6, finishing: 7, shooting: 5, postScoring: 4,
        ballHandling: 7, athleticism: 8, motor: 9, iq: 9, clutch: 9,
        elasticity: 0.8, usageZone: 'wing', transitionGear: 0.7,
    },

    // ── Jack Sikma ── a genuine stretch five decades early, plus real defensive
    // rebounding and post footwork. The shooting is the differentiator.
    "Jack Sikma": {
        shotBlocking: 5, perimeterDef: 4, rebounding: 8, passVision: 7,
        shotCreation: 5, finishing: 7, shooting: 8, postScoring: 7,
        ballHandling: 5, athleticism: 5, motor: 8, iq: 8, clutch: 7,
        elasticity: 0.75, usageZone: 'post', transitionGear: 0.4,
    },

    // ── Blake Griffin ── the Detroit years are the passing/shooting version,
    // not the lob-finisher version; usage and creation both spike.
    "Blake Griffin": {
        shotBlocking: 4, perimeterDef: 5, rebounding: 7, passVision: 8,
        shotCreation: 8, finishing: 8, shooting: 6, postScoring: 7,
        ballHandling: 7, athleticism: 7, motor: 7, iq: 8, clutch: 6,
        elasticity: 0.45, usageZone: 'post', transitionGear: 0.7,
    },

    // ── Russell Westbrook ── maximum usage, maximum rebounding for a guard,
    // and a jumper defenses ignore. Cannot be moved off the ball.
    "Russell Westbrook": {
        shotBlocking: 3, perimeterDef: 5, rebounding: 8, passVision: 9,
        shotCreation: 8, finishing: 8, shooting: 3, postScoring: 3,
        ballHandling: 8, athleticism: 10, motor: 10, iq: 5, clutch: 5,
        elasticity: 0.15, usageZone: 'onball', transitionGear: 1.0,
        flags: { noOffball: true, reboundCrasher: true, noOverlook: true },
    },

    // ── Jalen Suggs ── point-of-attack menace whose defense is well ahead of
    // the offense; the card is pressure, not creation.
    "Jalen Suggs": {
        shotBlocking: 3, perimeterDef: 9, rebounding: 5, passVision: 6,
        shotCreation: 6, finishing: 6, shooting: 6, postScoring: 2,
        ballHandling: 7, athleticism: 8, motor: 9, iq: 7, clutch: 6,
        elasticity: 0.75, usageZone: 'offball', transitionGear: 0.8,
    },

    // ── Muggsy Bogues ── 5'3", genuinely disruptive on the ball, and a real
    // table-setter. No finishing, no post, no rim protection whatsoever.
    "Muggsy Bogues": {
        shotBlocking: 1, perimeterDef: 7, rebounding: 3, passVision: 9,
        shotCreation: 4, finishing: 4, shooting: 4, postScoring: 1,
        ballHandling: 9, athleticism: 7, motor: 9, iq: 8, clutch: 5,
        elasticity: 0.8, usageZone: 'onball', transitionGear: 0.8,
    },

    // ── Isiah Thomas ── the era's best small floor general; shot creation and
    // clutch are elite, defense is ordinary despite the team's reputation.
    "Isiah Thomas": {
        shotBlocking: 1, perimeterDef: 5, rebounding: 3, passVision: 9,
        shotCreation: 9, finishing: 7, shooting: 6, postScoring: 2,
        ballHandling: 10, athleticism: 8, motor: 8, iq: 9, clutch: 10,
        elasticity: 0.4, usageZone: 'onball', transitionGear: 0.8,
        flags: { noOverlook: true },
    },

    // ── Bernard King ── pure scoring forward; one of the great midrange
    // shot-makers ever, with nothing else on the card asking to be used.
    "Bernard King": {
        shotBlocking: 2, perimeterDef: 4, rebounding: 5, passVision: 4,
        shotCreation: 9, finishing: 9, shooting: 6, postScoring: 8,
        ballHandling: 7, athleticism: 8, motor: 7, iq: 7, clutch: 8,
        elasticity: 0.35, usageZone: 'wing', transitionGear: 0.7,
    },

    // ── Nate Archibald ── the only player to lead the league in scoring and
    // assists in the same year; speed-based creation, no defense to speak of.
    "Nate Archibald": {
        shotBlocking: 1, perimeterDef: 3, rebounding: 2, passVision: 9,
        shotCreation: 9, finishing: 7, shooting: 5, postScoring: 1,
        ballHandling: 9, athleticism: 9, motor: 8, iq: 8, clutch: 7,
        elasticity: 0.3, usageZone: 'onball', transitionGear: 0.9,
    },

    // ── Pete Maravich ── the most creative handle of his era attached to heavy,
    // inefficient volume and no defensive interest at all.
    "Pete Maravich": {
        shotBlocking: 1, perimeterDef: 2, rebounding: 4, passVision: 9,
        shotCreation: 10, finishing: 6, shooting: 6, postScoring: 2,
        ballHandling: 10, athleticism: 7, motor: 6, iq: 8, clutch: 7,
        elasticity: 0.2, usageZone: 'onball', transitionGear: 0.9,
        flags: { noOffball: true, noOverlook: true },
    },

    // ── Bradley Beal ── high-volume shot creation and genuine off-ball
    // shooting; the defense never matched the offensive billing.
    "Bradley Beal": {
        shotBlocking: 2, perimeterDef: 4, rebounding: 4, passVision: 6,
        shotCreation: 8, finishing: 7, shooting: 8, postScoring: 3,
        ballHandling: 8, athleticism: 7, motor: 6, iq: 7, clutch: 7,
        elasticity: 0.65, usageZone: 'wing', transitionGear: 0.6,
    },

    // ── Robert Covington ── the archetypal modern 3&D four: no creation, huge
    // deflection/steal volume, and he guards up a position.
    "Robert Covington": {
        shotBlocking: 6, perimeterDef: 8, rebounding: 6, passVision: 3,
        shotCreation: 2, finishing: 5, shooting: 7, postScoring: 2,
        ballHandling: 3, athleticism: 6, motor: 8, iq: 8, clutch: 4,
        elasticity: 0.95, usageZone: 'offball', transitionGear: 0.6,
    },

    // ── Derrick McKey ── long, versatile wing defender with efficient, low-usage
    // offense; the value is coverage, not shot volume.
    "Derrick McKey": {
        shotBlocking: 6, perimeterDef: 8, rebounding: 6, passVision: 6,
        shotCreation: 5, finishing: 7, shooting: 6, postScoring: 4,
        ballHandling: 6, athleticism: 8, motor: 7, iq: 8, clutch: 5,
        elasticity: 0.9, usageZone: 'offball', transitionGear: 0.7,
    },

    // ── Michael Adams ── tiny, fearless, and one of the first true volume
    // three-point guards; pressure defense, zero size.
    "Michael Adams": {
        shotBlocking: 1, perimeterDef: 6, rebounding: 3, passVision: 7,
        shotCreation: 6, finishing: 4, shooting: 7, postScoring: 1,
        ballHandling: 8, athleticism: 7, motor: 9, iq: 7, clutch: 6,
        elasticity: 0.6, usageZone: 'onball', transitionGear: 0.9,
    },

    // ── Darrell Walker ── a defensive point guard who rebounded like a wing;
    // the shooting is the reason the card stays cheap.
    "Darrell Walker": {
        shotBlocking: 2, perimeterDef: 8, rebounding: 7, passVision: 7,
        shotCreation: 4, finishing: 6, shooting: 2, postScoring: 1,
        ballHandling: 7, athleticism: 8, motor: 9, iq: 7, clutch: 4,
        elasticity: 0.8, usageZone: 'offball', transitionGear: 0.8,
        flags: { reboundCrasher: true },
    },

    // ── Roy Tarpley ── elite rebounding instincts off the bench; the whole
    // card is glass and second chances.
    "Roy Tarpley": {
        shotBlocking: 6, perimeterDef: 4, rebounding: 9, passVision: 4,
        shotCreation: 5, finishing: 7, shooting: 4, postScoring: 6,
        ballHandling: 4, athleticism: 8, motor: 9, iq: 6, clutch: 5,
        elasticity: 0.8, usageZone: 'post', transitionGear: 0.6,
        flags: { reboundCrasher: true },
    },

    // ── Maurice Lucas ── the enforcer four: physical defense and rebounding
    // with a reliable enough jumper to keep the floor honest.
    "Maurice Lucas": {
        shotBlocking: 5, perimeterDef: 5, rebounding: 8, passVision: 5,
        shotCreation: 6, finishing: 7, shooting: 5, postScoring: 7,
        ballHandling: 5, athleticism: 7, motor: 9, iq: 7, clutch: 7,
        elasticity: 0.65, usageZone: 'post', transitionGear: 0.6,
    },

    // ── Truck Robinson ── led the league in rebounding on a bad team; volume
    // scoring and glass, with efficiency that never quite followed.
    "Truck Robinson": {
        shotBlocking: 4, perimeterDef: 4, rebounding: 9, passVision: 4,
        shotCreation: 6, finishing: 7, shooting: 4, postScoring: 7,
        ballHandling: 4, athleticism: 7, motor: 9, iq: 6, clutch: 5,
        elasticity: 0.5, usageZone: 'post', transitionGear: 0.5,
        flags: { reboundCrasher: true },
    },

    // ── Artis Gilmore ── the most efficient interior scorer of his era plus
    // real shot-blocking; the passing out of the post is the hole.
    "Artis Gilmore": {
        shotBlocking: 8, perimeterDef: 3, rebounding: 9, passVision: 3,
        shotCreation: 5, finishing: 10, shooting: 2, postScoring: 8,
        ballHandling: 4, athleticism: 6, motor: 7, iq: 7, clutch: 6,
        elasticity: 0.7, usageZone: 'post', transitionGear: 0.3,
    },

    // ── Dan Issel ── a face-up scoring big with range for the era; rebounding
    // and rim protection both lag what the position usually asks.
    "Dan Issel": {
        shotBlocking: 4, perimeterDef: 3, rebounding: 6, passVision: 5,
        shotCreation: 7, finishing: 8, shooting: 7, postScoring: 8,
        ballHandling: 5, athleticism: 6, motor: 8, iq: 7, clutch: 7,
        elasticity: 0.6, usageZone: 'post', transitionGear: 0.6,
    },

};

// Expose globally so scouting-knowledge.js (_playerMeta) can read it, mirroring
// the window.PLAYERS_VOICE pattern. Load order in index.html: players.js →
// players-voice.js → players-meta.js → balance.js → script.js → ...
if (typeof window !== 'undefined') window.PLAYERS_META = PLAYERS_META;
