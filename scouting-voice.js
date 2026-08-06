// ============================================================================
// SCOUTING-VOICE.JS — Voice, cadence & delivery for the Lineup Report Card
//
// This is the WRITING layer. scouting-knowledge.js decides WHAT is true about a
// roster (function profiles, principles, findings); this file decides HOW it's
// said — the phrasing, the rhythm, the variance, the intangible texture.
//
// Load order in index.html: AFTER scouting-knowledge.js, BEFORE/with script.js.
// script.js calls one function — buildScoutingReport(roster, extras) — and
// renders the strings it returns. All voice tuning happens HERE.
//
// ─────────────────────────────────────────────────────────────────────────────
// DESIGN GOALS (the stuff ball-knowers actually feel)
//
//   • VARIANCE   — every beat (opener, connectors, verdict, intangible) draws
//                  from multiple phrasings. A given five reads consistently
//                  within a session (seeded by the roster) but two different
//                  fives never sound identical. No more "cutting down nets"
//                  every single time.
//   • BALANCE    — the body interleaves strengths and problems instead of dumping
//                  a wall of negatives. Good, then bad, then good — with texture.
//   • INTANGIBLES— a closing note that isn't a pure stat read: shared-era
//                  chemistry, defensive identity, veteran poise, youth & upside.
//   • CADENCE    — sentence lengths and openings vary; connectors stitch findings
//                  into a flowing paragraph rather than a list of verdicts.
//
// HOW TO EDIT THE VOICE
//   • Reword/extend any phrasing array below — they're just strings.
//   • Add a new opener bucket, a new verdict tier, a new intangible: drop it in.
//   • To change the BALANCE rhythm (how many strengths vs problems, the order),
//     edit assembleBody(). To change WHAT counts as an intangible, edit
//     buildIntangible(). None of this requires touching scouting-knowledge.js
//     or script.js.
// ============================================================================


// ── Seeded RNG so a roster reads consistently but different rosters diverge ──
// Mulberry32 seeded from the roster's names+eras. Same five → same seed → same
// phrasing picks this session; change one player → different feel.
function _voiceSeed(players) {
    let h = 1779033703;
    players.forEach(p => {
        const s = (p.name || '') + (p.eraTeam || '');
        for (let i = 0; i < s.length; i++) {
            h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
            h = (h << 13) | (h >>> 19);
        }
    });
    return h >>> 0;
}
function _mulberry(seed) {
    let a = seed >>> 0;
    return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function _pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
// Lowercase the first letter ONLY when it's safe — i.e. the sentence doesn't
// start with a proper noun (a player's name). We detect a likely name by a
// capitalized first word immediately followed by another capitalized word
// (e.g. "LeBron James..."), or common name-led patterns, and leave those alone.
function _lower1(s) {
    if (!s) return s;
    // If it starts with two capitalized words in a row, it's a name — don't touch.
    if (/^[A-Z][a-z'.-]*\s+[A-Z]/.test(s)) return s;
    // If it starts with a single-name capitalized word we can't be sure, but the
    // connectors are designed to precede sentences that begin with names often,
    // so default to leaving capitalized words that look like names. Only lower
    // when the first word is a common sentence-opener (The/This/Their/etc).
    if (/^(The|This|That|Their|There|It|Its|A|An|Both|Two|Three|Every|Nobody|No|One|With|When|Where|Defenders|Spacing|Usage|Offense|Defense|Honestly|Structurally|Make)\b/.test(s)) {
        return s.charAt(0).toLowerCase() + s.slice(1);
    }
    // Otherwise leave it as-is (safer to keep a capital than to de-capitalize a name).
    return s;
}
function _last(name) { return String(name).split(' ').slice(-1)[0]; }


// ════════════════════════════════════════════════════════════════════════════
// PER-PLAYER COMMENTARY — every starter gets a line.
//
// The principle engine surfaces the big-picture stuff (fits, blueprints, holes),
// but it naturally only names the players caught up in those patterns. This pass
// guarantees EVERY starter gets at least one honest, role-accurate sentence —
// the stars usually get more analysis up top, and anyone who'd otherwise go
// unmentioned gets swept in here. Good or bad, everyone contributes something to
// the read, the way a real scout walks down a roster.
//
// describePlayer() reads a player's function profile and says the single most
// SALIENT true thing about them: a standout strength if they have one, the
// limitation that defines them if they don't, or a steady-role-player line if
// they're just solid and unspectacular.
// ════════════════════════════════════════════════════════════════════════════
function describePlayer(rng, player, prof) {
    const obs = [];   // { w: salience weight, t: text }

    // ── CUSTOM VOICE (highest priority) ──────────────────────────────────────
    // If this player has hand-written signature lines in PLAYER_VOICE (Shaq,
    // Jerry West, etc.), use those INSTEAD of the generic template takes. This is
    // the "replace for flagged players" path — iconic players get your words, not
    // a one-size-fits-all line that reads as absurd applied to a legend.
    if (typeof _playerVoice === 'function') {
        const voice = _playerVoice(player);
        if (voice && voice.lines && voice.lines.length) {
            return _pick(rng, voice.lines).replace(/\$\{pos\}/g, player.pos);
        }
        // No custom `lines` but flagged alwaysSpotlight with a spotlight string —
        // use that as the signature line so iconic guards/wings (Jordan, Curry,
        // Magic) still get their hand-written take, not a generic template line.
        if (voice && voice.spotlight && voice.flags && voice.flags.alwaysSpotlight) {
            return voice.spotlight;
        }
    }

    // ── STRENGTHS (a clearly elite function) ─────────────────────────────────
    // Quality gate: a genuinely low-OVR player shouldn't get glowing "elite skill"
    // prose even if his archetype inflates a single function value. A 30-OVR "Floor
    // General" can compute high playmake, but calling his vision "rare" reads as
    // absurd. Below this OVR, skip the superlative strength takes and let him fall
    // through to an honest read. Real contributors (OVR ≥ 38) keep their due.
    const _eliteOK = (player.ovr == null) || player.ovr >= 38;
    if (_eliteOK && prof.spacing >= 8) obs.push({ w: prof.spacing, t: _pick(rng, [
        `${player.name} is a knockdown spacer — the kind of shooter who warps a defense just by standing in the corner.`,
        `${player.name} bends the floor with his shooting; help off him and he makes you pay.`,
        `${player.name} stretches defenses to the breaking point with his range.`,
        `${player.name}'s shooting gravity is real — teams have to honor him off the ball, which opens up everything else.`,
        `${player.name} is the kind of floor-spacer that unlocks everyone around him; defenses simply can't ignore him out there.`,
        `${player.name} shoots it at such a clip that leaving him open even for a second is a mistake opponents will regret all night.`,
        `${player.name} doesn't need the ball to impact a possession — his gravity off the ball is its own kind of weapon.`,
    ]) });
    if (prof.rimProtect >= 8) obs.push({ w: prof.rimProtect, t: _pick(rng, [
        `${player.name} is a genuine rim deterrent — drivers think twice with him lurking in the paint.`,
        `${player.name} erases shots at the basket and anchors everything behind him.`,
        `${player.name} protects the paint at an elite level — his presence alone changes the angles opponents attack at.`,
        `${player.name} is the kind of shot-blocker who doesn't just get blocks — he alters far more than he records.`,
        `Having ${player.name} at the rim is a cheat code; whole driving lanes close down when he's planted in the paint.`,
        `${player.name} is the last line of defense and a great one — opponents score at the rim at a notably lower rate with him back there.`,
        `Attackers who get past the first line of defense aren't getting easy looks — ${player.name} makes sure of that.`,
    ]) });
    if (_eliteOK && prof.perimeterD >= 8) {
        const isBig = ['PF', 'C'].includes(player.pos);
        obs.push({ w: prof.perimeterD, t: isBig
            ? _pick(rng, [
                `${player.name} is a versatile defender who can switch onto smaller players and hold up — rare mobility for his size.`,
                `${player.name} guards multiple positions, switching screens without giving up a mismatch.`,
                `${player.name} has the footwork to stay in front of wings and guards, which is a luxury when switching schemes get tested in a series.`,
                `You can put ${player.name} on the other team's best perimeter player and trust the result — that kind of switchability is invaluable.`,
                `${player.name} moves like a guard in coverage; his ability to switch out onto the perimeter without breaking the scheme is a real edge.`,
            ])
            : _pick(rng, [
                `${player.name} is a lockdown perimeter defender — hand him the other team's best guard and forget about it.`,
                `${player.name} smothers ball-handlers out top, and that point-of-attack defense travels in a series.`,
                `${player.name} is as good as it gets on the perimeter — relentless, physical, and he's in the ball-handler's chest all night.`,
                `The other team's best guard is going to earn every bucket against ${player.name}. That kind of assignment-taking defines winning rosters.`,
                `${player.name} makes the offensive initiator's night miserable — crowd the ball-handler, force early shot clocks, disrupt the rhythm. He does it better than almost anyone.`,
                `${player.name} is the kind of defender who doesn't just guard his man — he guards the game. Positioning, help rotations, closeouts, all of it.`,
            ]) });
    }
    if (_eliteOK && prof.playmake >= 8) obs.push({ w: prof.playmake, t: _pick(rng, [
        `${player.name} sees the floor like few others — his passing turns good possessions into great ones.`,
        `${player.name} is a gifted distributor who keeps everyone fed and the ball moving.`,
        `${player.name} is a true orchestrator — the offense has a different rhythm when the ball moves through his hands.`,
        `${player.name} makes decisions at full speed that most players can't make standing still. His vision is the glue of this offense.`,
        `${player.name}'s passing is a weapon in its own right — he finds cutters, hits shooters in rhythm, and punishes rotations before the defense recovers.`,
        `The way ${player.name} processes the game is rare. He anticipates where the play is going, not just where it currently is.`,
        `${player.name} doesn't just run the offense — he manipulates defenses. Pump fakes, skip passes, weak-side finds; he's always one step ahead.`,
    ]) });
    if (_eliteOK && prof.shotCreate >= 8) obs.push({ w: prof.shotCreate - 0.5, t: _pick(rng, [
        `${player.name} can get a bucket whenever the offense bogs down — pure shot-making out of nothing.`,
        `${player.name} is a self-creating scorer; he doesn't need a play drawn up to get a good look.`,
        `${player.name} is the answer when the shot clock winds down and everything breaks — he manufactures clean looks out of contested situations.`,
        `${player.name} has the pull-up, the step-back, the floater — the full bag. Defenses can't take away enough of it to stop him.`,
        `When you need a bucket, you give ${player.name} the ball and get out of the way. His shot creation is as reliable as it gets in a half-court set.`,
        `${player.name} doesn't need much — a sliver of space, a half-second of hesitation, and that's enough for him to get a quality shot every time.`,
        `${player.name} is the kind of scorer who makes contested looks look routine. The degree of difficulty on his shot diet would cripple most players.`,
    ]) });
    if (prof.rebound >= 8) obs.push({ w: prof.rebound - 1, t: _pick(rng, [
        `${player.name} cleans the glass and hands you the extra possessions that quietly win games.`,
        `${player.name} is a force on the boards, controlling the glass at both ends.`,
        `${player.name} is a relentless rebounder — his motor, positioning, and length mean he's winning most contested balls.`,
        `${player.name} turns missed shots into second-chance points and eliminates put-back opportunities on the other end. That's a two-way weapon.`,
        `The rebounding edge ${player.name} provides is easy to underrate on paper and impossible to miss in the game — he's a possession machine.`,
        `${player.name} attacks the glass with an urgency that changes the possession math. Those extra boards compound over 48 minutes.`,
    ]) });
    if (prof.finish >= 8) obs.push({ w: prof.finish - 1.5, t: _pick(rng, [
        `${player.name} is a lethal finisher — feed him on the move and it's two points.`,
        `${player.name} punishes any crack in the defense with efficient finishing inside.`,
        `${player.name} converts at an elite level around the basket — body control, touch, and the ability to finish through contact.`,
        `${player.name} is exactly what you want as a lob and roll threat — once he has a step on a defender, it's over.`,
        `The efficiency ${player.name} brings around the rim is exactly what high-usage offenses need: he makes the most of every touch.`,
        `${player.name} scores at a high rate on a small slice of the offensive pie — and that's the most efficient use of possessions a team can ask for.`,
    ]) });

    // ── A SOLID-BUT-NOT-ELITE secondary skill (only if no elite trait) ───────
    if (obs.length === 0) {
        if (prof.perimeterD >= 6 || prof.rimProtect >= 6) obs.push({ w: 4, t: _pick(rng, [
            `${player.name} holds his own defensively and won't be the link the offense hunts.`,
            `${player.name} brings real defensive value, the kind that doesn't show up in the box score.`,
            `${player.name} isn't going to get the other team's best assignment, but he doesn't need to — he keeps his man quiet and does the little things right.`,
            `${player.name} is a solid defensive presence — not an All-Defensive candidate, but reliable enough to not be exploited.`,
            `${player.name} competes on the defensive end and doesn't let his man get comfortable. That energy matters in close games.`,
        ]) });
        else if (prof.spacing >= 6) obs.push({ w: 3.5, t: _pick(rng, [
            `${player.name} keeps the floor honest with reliable shooting from the perimeter.`,
            `${player.name} spaces the floor well enough to keep defenses from collapsing.`,
            `${player.name} isn't a weapon off the ball, but he's a threat — defenses can't completely ignore him, and that's worth something.`,
            `${player.name} provides just enough range to keep his man from camping in the paint, which opens lanes for everyone else.`,
        ]) });
        else if (prof.shotCreate >= 6 || prof.finish >= 6) obs.push({ w: 3.5, t: _pick(rng, [
            `${player.name} gives you a scoring punch in the starting five — a useful secondary option when the offense needs a lift.`,
            `${player.name} can put the ball in the basket when his number is called.`,
            `${player.name} isn't the go-to option, but he can make the defense pay if they cheat off him — a useful release valve.`,
            `${player.name} scores efficiently in a reduced role; he doesn't need the ball a lot to make his presence felt on the offensive end.`,
        ]) });
        else if (prof.playmake >= 6) obs.push({ w: 3.5, t: _pick(rng, [
            `${player.name} moves the ball and keeps the offense flowing without forcing it.`,
            `${player.name} isn't a primary creator, but he makes the right pass, keeps possessions alive, and trusts the process.`,
            `${player.name} facilitates without taking over — he's smart enough to know when to push and when to get out of the way.`,
        ]) });
        else if (prof.rebound >= 6) obs.push({ w: 3, t: _pick(rng, [
            `${player.name} is a reliable rebounder — he secures his fair share of boards and doesn't let opponents get easy put-backs.`,
            `${player.name} does the dirty work on the glass that keeps possessions clean on both ends.`,
        ]) });
    }

    // ── WEAKNESSES (defining limitation, only if nothing positive stood out) ─
    if (obs.length === 0) {
        if (prof.perimeterD <= 3 && prof.rimProtect <= 4) obs.push({ w: 6, t: _pick(rng, [
            `${player.name} is a target on defense — opponents will hunt him until he proves he can hold up.`,
            `${player.name} gives plenty back on the defensive end and has to be hidden in the right matchups.`,
            `${player.name} is a liability on that end — smart opponents will run their offense through his assignment until it costs you.`,
            `${player.name} is going to get hunted in a playoff series. Whether the offense covers it is the real question.`,
            `The defensive matchup problem with ${player.name} is real — it's the kind of thing that gets schemed against the moment you advance.`,
            `Let's be direct: ${player.name} is a defensive problem. He's going to spend stretches getting torched, and opposing coaches will find that out by Game 2.`,
        ]) });
        else if (prof.spacing <= 3 && ['PF', 'C', 'SF'].includes(player.pos)) obs.push({ w: 5, t: _pick(rng, [
            `${player.name} doesn't space the floor, so he can clog the lane for the creators around him.`,
            `${player.name} offers little shooting gravity — defenses will sag off and pack the paint.`,
            `${player.name}'s lack of range is a real schematic problem — when he's on the floor, his defender is free to sag into the paint and help on everything.`,
            `${player.name} doesn't stretch defenses, which means whoever's running the pick-and-roll with him is operating with a defender camped in the lane.`,
            `${player.name} is a floor-clogger in the modern game — his defender can leave him standing and go help on the ball-handler, which collapses the whole spacing structure.`,
        ]) });
        else if (prof.shotCreate <= 4 && prof.finish <= 5) obs.push({ w: 4, t: _pick(rng, [
            `${player.name} won't create much offense on his own; he needs others to set him up.`,
            `${player.name} is a complementary piece offensively — effective in his lane, but not a shot-creator.`,
            `${player.name} is passive offensively; if defenses take away the easy reads, he doesn't have much to fall back on.`,
            `${player.name} needs structure to produce — without a creator getting him clean looks, his offensive impact is limited.`,
            `Offensively, ${player.name} is a passenger. That's not always a problem, but it means this team has one fewer answer when the playbook breaks down.`,
        ]) });
        else if (prof.playmake <= 3 && player.pos === 'PG') obs.push({ w: 4, t: _pick(rng, [
            `${player.name} doesn't create for others the way you want from your point guard — this offense may struggle to generate clean looks through him.`,
            `${player.name} is more scorer than playmaker at the one, which means ball movement has to come from elsewhere.`,
            `A point guard who can't make plays for teammates is a problem when the offense stalls — and ${player.name} isn't going to bail you out in those moments.`,
        ]) });
    }

    // ── NEUTRAL / HONEST fallback — scales by player quality ─────────────────
    // A player who didn't trip a specific weakness still shouldn't be praised if
    // he's genuinely mediocre. Split the catch-all: solid role players get the
    // respectful "knows his job" treatment; low-end players get an honest, faintly
    // unimpressed read. Truly bad players (low OVR) get a blunt one. This is what
    // stops every replacement-level guy from sounding like a useful rotation piece.
    if (obs.length === 0) {
        const ovr = player.ovr != null ? player.ovr : 35;
        if (ovr >= 38) {
            // Genuinely solid role player — earned the respectful read.
            obs.push({ w: 1, t: _pick(rng, [
                `${player.name} does his job without needing the spotlight — a steady, no-mistakes fit for the role.`,
                `${player.name} is a reliable role player, filling the gaps the stars leave without forcing anything.`,
                `${player.name} brings dependable two-way effort; not flashy, but he keeps the lineup balanced.`,
                `${player.name} is what he is — a professional who knows his role, plays within himself, and doesn't create problems.`,
                `${player.name} is the kind of player who doesn't show up in the highlight reel but absolutely shows up in the win column.`,
                `There's nothing gaudy about ${player.name}'s contributions, but there's nothing damaging either — a steady presence who keeps the machine running.`,
            ]) });
        } else if (ovr >= 32) {
            // Fringe / replacement-level — honest, lightly unimpressed.
            obs.push({ w: 1, t: _pick(rng, [
                `${player.name} is a replacement-level body — he fills a uniform and won't actively lose you the game, but he isn't moving the needle either.`,
                `${player.name} is roster filler, plainly put. He does a little of everything and not much of anything, which is fine for a deep bench and a problem in a starting five.`,
                `${player.name} is the definition of a spare part — playable in a pinch, but you don't want him in the game when it matters.`,
                `${player.name} won't embarrass himself out there, but he won't do much else either. He's a placeholder until you find a real one.`,
                `There's not a lot to say about ${player.name} — he's a warm body who knows where to stand. That's about the ceiling of the praise here.`,
                `${player.name} is a guy. That's it — a rotation-edge guy who exists, takes up a spot, and asks no questions. Functional, forgettable.`,
            ]) });
        } else {
            // Genuinely bad — blunt, a little brutal, but not personal.
            obs.push({ w: 1, t: _pick(rng, [
                `Let's be honest about ${player.name}: he's here to absorb minutes, not to help win them. The bar is "don't make it worse," and that's a coin flip.`,
                `${player.name} is a liability you're hoping to hide, not a piece you're building around. There's a reason rosters churn through players like this.`,
                `${player.name} shouldn't be starting on a team with any ambition — he's a deep-bench arm at best, exposed badly the moment the lights come on.`,
                `${player.name} is the kind of name that shows up on a lineup card and makes the coaching staff sigh. Minutes here are minutes survived, not minutes won.`,
                `There's no kind way to frame ${player.name}'s presence in a starting five — he's overmatched, and every opponent's scouting report will say so.`,
                `${player.name} is along for the ride. Whatever this team accomplishes, it'll be in spite of him, not because of him.`,
            ]) });
        }
    }

    obs.sort((a, b) => b.w - a.w);
    return obs[0].t;
}

// Sweep up every starter not already named in the report and give each a line.
// Order PG→C so it reads like walking down the lineup.
function buildPlayerSweep(rng, ctx, alreadyWritten) {
    const POS_ORDER = { PG: 0, SG: 1, SF: 2, PF: 3, C: 4 };
    const leftovers = ctx.profiles
        .filter(({ player }) => !alreadyWritten.includes(player.name))
        .sort((a, b) => (POS_ORDER[a.player.pos] ?? 9) - (POS_ORDER[b.player.pos] ?? 9));
    if (leftovers.length === 0) return '';
    const lines = leftovers.map(({ player, prof }) => describePlayer(rng, player, prof));
    // Lead-in fits the count. For a single leftover we use a generic segue so the
    // player's full name still lands in the descriptive line that follows.
    const leadIn = leftovers.length === 1
        ? _pick(rng, ['Rounding it out,', 'One more note —', 'And don\'t forget,', 'Worth a mention,', 'One thing that stands out —', 'Elsewhere on the roster,', 'Don\'t sleep on this either —'])
        : _pick(rng, [
            'Down the rest of the rotation:',
            'Around them,',
            'The supporting cast rounds it out:',
            'As for the rest of the group:',
            'The pieces around the stars:',
            'Filling out the lineup:',
            'The role players who make or break this:',
        ]);
    return leadIn + ' ' + lines.join(' ');
}


// ════════════════════════════════════════════════════════════════════════════
// OPENERS — keyed by star structure. Each bucket has several phrasings so the
// same shape of roster doesn't always open the same way.
// ════════════════════════════════════════════════════════════════════════════
function buildOpener(rng, players) {
    const byOvr  = players.slice().sort((a, b) => b.ovr - a.ovr);
    const best   = byOvr[0];
    const s48    = players.filter(p => p.ovr >= 48);
    const s46    = players.filter(p => p.ovr >= 46 && p.ovr < 48);

    if (s48.length >= 3) {
        return _pick(rng, [
            `Three players at ${s48[0].name}, ${s48[1].name}, and ${s48[2].name}'s level on one roster is almost unfair — any of them can take a game over by himself.`,
            `Stacked. ${s48[0].name}, ${s48[1].name}, and ${s48[2].name} give you three different answers on a night when one of them goes cold.`,
            `This is a superteam in the truest sense: ${s48[0].name}, ${s48[1].name}, and ${s48[2].name} are each a franchise centerpiece somewhere else.`,
            `When you can roll out ${s48[0].name}, ${s48[1].name}, and ${s48[2].name} together, talent is never going to be the question — fit is.`,
            `Three stars of that caliber sharing a locker room doesn't happen often. ${s48[0].name}, ${s48[1].name}, ${s48[2].name} — the question isn't whether they can win, it's whether the pieces around them let them.`,
            `The talent level here is almost embarrassing. ${s48[0].name}, ${s48[1].name}, and ${s48[2].name} on the same team means no lead is safe and no matchup is clean for the opponent.`,
            `You're looking at three Hall-of-Famers — ${s48[0].name}, ${s48[1].name}, ${s48[2].name} — on the same floor. The ceiling for this group is somewhere between "great" and "historic."`,
        ]);
    }
    if (s48.length === 2) {
        return _pick(rng, [
            `${s48[0].name} and ${s48[1].name} are a genuine 1-2 punch — give a duo like that the right complementary pieces and you're a problem for anybody.`,
            `It starts at the top with ${s48[0].name} and ${s48[1].name}. Two stars of that caliber set a floor most rosters simply can't reach.`,
            `${s48[0].name} and ${s48[1].name} headline this one, and a top-heavy build like that lives or dies on how cleanly the role players slot in around them.`,
            `The ${_last(s48[0].name)}–${_last(s48[1].name)} pairing is the engine here — two alphas who, paired right, cover for almost any roster hole.`,
            `Two players as good as ${s48[0].name} and ${s48[1].name} on the same team is already a problem for the rest of the league. Now it comes down to the margin — the depth, the fit, the intangibles.`,
            `${s48[0].name} and ${s48[1].name} is a dynasty-level foundation. Most teams win 50 games building around one of them — this roster gets both.`,
            `The top end here is elite — ${s48[0].name} and ${s48[1].name} together give you multiple avenues to score, defend, and win games in different ways.`,
        ]);
    }
    if (s48.length === 1 && s46.length >= 1) {
        return _pick(rng, [
            `${s48[0].name} is the centerpiece, and ${s46[0].name} gives you a real second option so defenses can't just sell out on one man.`,
            `Built around ${s48[0].name}, with ${s46[0].name} as a credible secondary scorer for the nights the star gets blanketed.`,
            `${s48[0].name} drives this team; having ${s46[0].name} alongside is what keeps it from being a one-trick offense.`,
            `${s48[0].name} is the alpha, but ${s46[0].name} makes this roster dangerous rather than predictable. That second layer of star power matters enormously in a series.`,
            `You go to ${s48[0].name} first and ${s46[0].name} second — and having two guys that good on the same team means the defense can't load up on either.`,
        ]);
    }
    if (s48.length === 1) {
        return _pick(rng, [
            `Make no mistake — this is ${_last(s48[0].name)}'s team, and how far it goes rides squarely on his shoulders.`,
            `${s48[0].name} is the straw that stirs the drink. Everyone else has to know their role and play it.`,
            `One true star in ${s48[0].name}, wrapped in a cast that needs to do the dirty work and stay out of his way late.`,
            `${s48[0].name} is a generational talent and this is his team to carry. The margin for error in the supporting cast is thin — but when the star is this good, you can live with that.`,
            `The whole thing is built around ${s48[0].name}, as it should be. The question isn't his ability to will this team to wins — it's whether the roster around him is good enough to support him.`,
        ]);
    }
    if (s46.length >= 2) {
        return _pick(rng, [
            `No singular superstar, but ${s46[0].name} and ${s46[1].name} lead a balanced group that wins by committee.`,
            `This is a sum-of-its-parts team — ${s46[0].name} and ${s46[1].name} headline, but the strength is the whole, not any one piece.`,
            `${s46[0].name} and ${s46[1].name} anchor a deep, egalitarian roster. Groups like this wear opponents down rather than overwhelming them.`,
            `No singular alpha, but that's not a weakness — ${s46[0].name} and ${s46[1].name} co-leading means the offense has multiple identities, and opponents can't solve just one.`,
            `This is a team that beats you differently every night. ${s46[0].name} and ${s46[1].name} are both capable of taking over, and you don't know which one is coming for you until it's too late.`,
        ]);
    }
    if (s46.length === 1) {
        return _pick(rng, [
            `${s46[0].name} is the best piece, but this roster lives and dies as a unit — ball movement and spacing decide everything.`,
            `There's no carrying star here; ${s46[0].name} leads, and the team only goes as far as its chemistry takes it.`,
            `${s46[0].name} is a legitimate star and a real foundational piece, but this has to be a collective effort. Every man in this lineup needs to show up for it to work.`,
            `${s46[0].name} sets the tone, but this roster needs everyone pulling in the same direction. The margin between good and great here is purely execution.`,
        ]);
    }
    return _pick(rng, [
        `A gritty, no-frills lineup led by ${best.name}. Every win here is earned with effort, not handed over by talent.`,
        `No stars to lean on — ${best.name} is the top piece, and this group has to grind for everything it gets.`,
        `${best.name} leads a scrappy group that's going to have to out-execute everyone it sees — there's no room for off nights when the talent ceiling is this low.`,
        `The talent isn't going to scare anyone, but don't sleep on a cohesive, well-coached unit. ${best.name} and company will make life uncomfortable.`,
    ]);
}


// ════════════════════════════════════════════════════════════════════════════
// BODY ASSEMBLY — balance + cadence. Interleave strengths and problems and
// stitch them with varied connectors so it flows as a paragraph.
// ════════════════════════════════════════════════════════════════════════════
function assembleBody(rng, findings) {
    const strengths = findings.filter(f => f.kind === 'strength');
    const problems  = findings.filter(f => f.kind !== 'strength');

    const body = [];

    // Connectors are SENTENCE-ENDING lead-ins (end with their own punctuation),
    // so the finding sentence that follows keeps its natural capitalization —
    // no fragile mid-string lowercasing of player names.
    const pivotToProblem = [
        'There are real questions, though.',
        'It\'s not all clean, however.',
        'Here\'s where it gets complicated.',
        'The build isn\'t without its issues.',
        'That said, there are holes to address.',
        'But it\'s not a perfect picture.',
        'The concerns are real, though.',
        'Here\'s the honest part.',
    ];
    const pivotToStrength = [
        'There\'s plenty to like, too.',
        'It\'s got real strengths working for it.',
        'On the positive side:',
        'Credit where it\'s due, though:',
        'The upside is genuine.',
        'Flip side:',
        'To its credit:',
    ];
    const moreProblem = [
        'One more thing to flag.',
        'There\'s another wrinkle as well.',
        'And it doesn\'t stop there.',
        'Worth flagging one more thing.',
        'Another issue compounds it.',
        'There\'s more to account for.',
    ];

    // 1) Lead with the best strength (start positive).
    if (strengths[0]) body.push(strengths[0].say);

    // 2) Top problem, preceded by a pivot sentence.
    if (problems[0]) {
        if (strengths[0]) body.push(_pick(rng, pivotToProblem));
        body.push(problems[0].say);
    }

    // 3) Second strength to keep balance.
    if (strengths[1]) {
        body.push(_pick(rng, pivotToStrength));
        body.push(strengths[1].say);
    }

    // 4) Second problem only if genuinely severe AND we aren't already long.
    //    Keeps busy rosters from stacking three or four separate problem beats.
    if (problems[1] && problems[1].score >= 6.5 && body.length <= 4) {
        body.push(_pick(rng, moreProblem));
        body.push(problems[1].say);
    }

    // 5) PLAYER SPOTLIGHT — guarantee a key individual contributor gets a line
    //    even if it didn't crack the top-2 strengths. These are the "don't forget
    //    about this guy" callouts (a dominant big, a glue connector) that keep the
    //    report from ignoring a starter. Only add one, only if not already shown,
    //    and only when the report is still light — a busy report doesn't need it.
    const spotlightIds = ['dominant-interior-force', 'versatile-connector'];
    const alreadyShown = new Set([strengths[0], strengths[1]].filter(Boolean).map(f => f.id));
    const spotlight = findings.find(f => spotlightIds.includes(f.id) && !alreadyShown.has(f.id));
    if (spotlight && body.length <= 4) {
        body.push(spotlight.say);
    }

    if (body.length === 0) {
        body.push(_pick(rng, [
            `Structurally there's nothing to nitpick — no holes on either end, and the pieces genuinely fit.`,
            `Hard to poke a hole in this one. The construction is clean from the backcourt to the rim.`,
            `This is just a well-built team. No glaring weakness, nothing forced — everything's where it should be.`,
            `The architecture is sound — five players who each know their job, fill it well, and don't step on each other.`,
            `What stands out is the cohesion. There's no mismatch, no wasted roster spot, no player asked to do something he can't.`,
            `Clean. No redundancies, no liabilities — just five guys whose games complement each other without conflict.`,
        ]));
    }

    return body;
}


// ════════════════════════════════════════════════════════════════════════════
// INTANGIBLE NOTE — the texture line. Not every roster gets one (returns ''
// sometimes, on purpose, so reports don't feel formulaic). Chemistry, identity,
// poise, youth.
// ════════════════════════════════════════════════════════════════════════════
function buildIntangible(rng, ctx, players) {
    const candidates = [];

    // Shared-era chemistry — multiple players from the same real team.
    const eraCount = {};
    players.forEach(p => { eraCount[p.eraTeam] = (eraCount[p.eraTeam] || 0) + 1; });
    const shared = Object.entries(eraCount).filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1])[0];
    if (shared) {
        const [era, cnt] = shared;
        candidates.push(_pick(rng, [
            `There's built-in chemistry here too — ${cnt} of these guys actually shared a locker room on the ${era}, and that familiarity shows up in the timing.`,
            `Don't overlook the continuity: ${cnt} starters carry ${era} roots, so the trust and spacing instincts are already wired in.`,
            `Bonus points for the ${era} reunion — ${cnt} of them have run real minutes together, and chemistry like that can't be coached overnight.`,
            `The ${era} DNA in this lineup is a quiet advantage — ${cnt} players who've already been through something together don't need to learn each other from scratch.`,
            `${cnt} players from the ${era} means there's a shorthand here that takes most rosters a full season to develop. They've already been through the fire.`,
        ]));
    }

    // Defensive identity — three-plus genuine defenders.
    const stoppers = ctx.profiles.filter(({ prof }) => prof.perimeterD >= 7 || prof.rimProtect >= 7).length;
    if (stoppers >= 3) {
        candidates.push(_pick(rng, [
            `The defensive identity is the soul of this team — ${stoppers} legit stoppers means it can win ugly when the shots aren't falling.`,
            `This group hangs its hat on the defensive end. With ${stoppers} real defenders, the floor stays high even on an off shooting night.`,
            `What ties it together is the defense — ${stoppers} guys who can genuinely guard, and that travels in a playoff series.`,
            `${stoppers} players who can actually defend — that's rare and that's meaningful. This team has a defensive ceiling that doesn't depend on the offense being hot.`,
            `Tough to score on this team consistently. ${stoppers} legitimate defenders means every single possession has to be earned, and that wears on an opponent over a series.`,
            `The defense is an identity, not an accident. When ${stoppers} guys can guard, you've always got a path to the win regardless of how the ball's going in.`,
        ]));
    }

    // Veteran poise — multiple high-OVR pieces (proxy for proven, been-there talent).
    const vets = players.filter(p => p.ovr >= 47).length;
    if (vets >= 2) {
        candidates.push(_pick(rng, [
            `And there's a poise factor — this is a roster that's been there before and won't blink in a big moment.`,
            `Experience matters when the lights get bright, and this group has the pedigree to stay composed down the stretch.`,
            `${vets} players at that level have seen everything — tight games, hostile arenas, elimination nights. They don't get rattled.`,
            `This team has been in big moments before. That poise doesn't guarantee a title but it absolutely matters when the margin is thin in Game 6.`,
            `The experience on this roster is a real intangible — ${vets} proven players means nobody is going to panic when things get tight, and things always get tight.`,
        ]));
    }

    // Sheer top-end talent (a 50-OVR pantheon piece) — star-power intangible.
    const pantheon = players.find(p => p.ovr >= 50);
    if (pantheon) {
        candidates.push(_pick(rng, [
            `And when you have a player like ${pantheon.name}, you always have a puncher's chance — one transcendent talent can swing a series on his own.`,
            `${pantheon.name}'s presence alone is a trump card; pantheon-level players bend the math of any matchup.`,
            `${pantheon.name} is the kind of player who wins games by himself. The supporting cast matters, but there's always a way out when he's on the floor.`,
            `You can build a scouting report on ${pantheon.name} — you can't stop him. That's the reality of having a once-in-a-generation talent, and this team has one.`,
            `The whole equation changes with ${pantheon.name} on the floor. That level of player creates advantages that don't show up in any formula.`,
        ]));
    }

    // Youth and upside — young stars with low cost (proxy for hungry, high-ceiling pieces).
    const youngStars = players.filter(p => p.ovr >= 46 && p.cost <= 20);
    if (youngStars.length >= 2) {
        candidates.push(_pick(rng, [
            `There's a youth factor here too — ${youngStars[0].name} and ${youngStars[1].name} bring energy and upside that experienced rosters sometimes can't match.`,
            `${youngStars[0].name} and ${youngStars[1].name} are still on the way up. This team has a ceiling that keeps rising.`,
            `The youth on this roster is an asset, not a liability. ${youngStars[0].name} and ${youngStars[1].name} play with a reckless confidence that can't be taught.`,
        ]));
    }

    // Balanced scoring load — nobody hogging, everyone contributing.
    const players5 = ctx.players;
    if (players5.length === 5) {
        const usgs = players5.map(p => p.usg);
        const maxUsg = Math.max(...usgs);
        const minUsg = Math.min(...usgs);
        if (maxUsg <= 30 && minUsg >= 16) {
            candidates.push(_pick(rng, [
                `One more thing — the offensive load is well distributed. Nobody's carrying dead weight and nobody's taking 40 shots a night. That balance pays dividends late in a series.`,
                `The usage balance here is genuinely good — five guys who can all make plays and none of them stepping on each other's toes. That's hard to scheme against.`,
                `Every player in this lineup contributes at a meaningful clip. That kind of balanced attack keeps defenses guessing and keeps everyone engaged.`,
            ]));
        }
    }

    // Elite two-way anchor — someone doing it on both ends at a high level.
    const twoWay = players.find(p => p.off >= 44 && p.def >= 44);
    if (twoWay) {
        candidates.push(_pick(rng, [
            `${twoWay.name} as a true two-way anchor is a luxury that changes how a coach can deploy this roster — no hiding on either end.`,
            `Having ${twoWay.name} as someone who can impact both ends of the floor gives this team flexibility that most rosters don't have.`,
            `${twoWay.name} is one of those players who makes every lineup better regardless of who's around him — legitimate impact on offense and defense.`,
        ]));
    }

    if (candidates.length === 0) return '';
    // Don't always show one even when available — keeps it from feeling rote.
    if (rng() < 0.2) return '';
    return _pick(rng, candidates);
}


// ════════════════════════════════════════════════════════════════════════════
// VERDICT — the closing line. Scales off the PROJECTED WIN TOTAL (0–82), which is
// what the player actually sees on the record, not the raw DR. This keeps the tone
// honest at the top (a 54-win team isn't a title favorite) AND lets the bottom get
// progressively, deservedly brutal: a sub-15-win roster should get roasted, not
// gently encouraged. Falls back to a DR→wins estimate if no win total was passed.
//
// Win bands (82-game season):
//   70+   → all-time / historic juggernaut
//   62–69 → genuine title contender
//   56–61 → dangerous deep-run team, not the favorite
//   50–55 → solid playoff team; wins a round or two
//   42–49 → fringe playoff / play-in
//   30–41 → lottery, but not hopeless
//   15–29 → bad. The roast warms up.
//   <15   → catastrophe. Full roast.
function buildVerdict(rng, dr, wins) {
    let w = wins;
    if (w == null) w = Math.max(8, Math.min(82, Math.round((dr - 50) * 1.45 + 20)));

    if (w >= 70) return _pick(rng, [
        `Bottom line: this is an all-time great — it belongs in any conversation about the best teams ever assembled.`,
        `The verdict — this is rarefied air. A juggernaut, full stop.`,
        `Final word: teams like this don't come along often. It's a monster.`,
        `Call it what it is — a historical heavyweight, the kind that warps a whole era.`,
        `The ceiling on this team isn't a playoff run — it's a legacy. An all-time group.`,
        `This isn't just a championship team. It's the kind of roster people argue about for decades.`,
        `Bottom line: dominant, complete, and historically rare. A title favorite in any era you drop it in.`,
    ]);
    if (w >= 62) return _pick(rng, [
        `Bottom line: this is squarely in title contention. Get the details right and it's hanging a banner.`,
        `The verdict — a championship-level roster, the kind still playing deep into June.`,
        `Final word: a real contender, and a nightmare draw for anyone left standing.`,
        `Make no mistake — this is championship territory. It's built to win it all.`,
        `The talent and construction are both there. This team doesn't just make the Finals — it can win them.`,
        `This is the kind of roster that gets better in the playoffs. The star power, the depth, the identity — it's right.`,
        `Bottom line: cut from championship cloth. Execution and health get this thing to the mountaintop.`,
    ]);
    if (w >= 56) return _pick(rng, [
        `Bottom line: a legit contender — capable of taking down anyone on the right night.`,
        `The verdict — not the favorite, but absolutely a team nobody wants to draw in a series.`,
        `Final word: the ceiling is real. The pieces to make a deep run are here.`,
        `This one's dangerous — it has the juice to upset the big boys.`,
        `A genuine threat. The right matchup, the right moment, and this team can beat anybody.`,
        `The construction is sound and the talent is real. A second-weekend team with a puncher's chance at the title.`,
        `Bottom line: above the playoff noise and in the real conversation. A slip-up by the top seeds and this team pounces.`,
    ]);
    if (w >= 50) return _pick(rng, [
        `Bottom line: a solid playoff team — it'll make noise, but needs a favorable bracket to go deep.`,
        `The verdict — firmly in the playoff picture, a tier below the true heavyweights.`,
        `Final word: a good team, not yet a great one — and that gap is closeable.`,
        `Respectable. This wins a round, maybe two, on the right side of the bracket.`,
        `A playoff team with a ceiling — not yet built to go all the way, but a dangerous out early.`,
        `The bones are good. One or two better pieces and this conversation changes entirely.`,
        `Bottom line: makes the field and can absolutely win a round — just needs more to go deep.`,
    ]);
    if (w >= 42) return _pick(rng, [
        `Bottom line: this is on the playoff fringe. One smart move could tip it into something real.`,
        `The verdict — a play-in type: close, but not there yet.`,
        `Final word: this team is knocking on the door. It needs one more piece to walk through it.`,
        `Right on the edge. The right addition and this becomes a real problem for the field.`,
        `There's a team in here somewhere — it just needs to be assembled a little better.`,
    ]);
    if (w >= 30) return _pick(rng, [
        `Bottom line: a lottery team. Promising parts, but not nearly enough of them.`,
        `The verdict — this misses the playoffs and it isn't especially close.`,
        `Final word: a rebuild, not a contender. Keep the best piece, go find everything else.`,
        `The effort might be there, but the ceiling is too low to hang with the real teams.`,
        `This group is going to have to outwork everyone it faces, because it sure can't outgun them.`,
        `Not good. There's a foundation to build on, but right now this is a ping-pong-ball team.`,
    ]);
    if (w >= 15) return _pick(rng, [
        `Bottom line: this is bad. We're talking high lottery odds and a long, quiet spring.`,
        `The verdict — a genuine problem. This team loses more than it wins, and it isn't subtle about it.`,
        `Final word: there's no nice way to put it — this roster is a few good players short of being mediocre.`,
        `Let's be honest: opponents are going to circle this one on the calendar as a night off.`,
        `This isn't a rebuild, it's a teardown. Hold onto whoever's least responsible and start over.`,
        `The tank is on, intentional or not. This team is built to lose, and it'll do it convincingly.`,
        `Rough. The kind of team that makes the broadcast crew talk about draft prospects by the third quarter.`,
    ]);
    return _pick(rng, [
        `Bottom line: this is a catastrophe. Five players technically wearing the same jersey is the nicest thing we can say.`,
        `The verdict — historically, comedically bad. This team would struggle in a league with no other teams.`,
        `Final word: there is no fix here, only a fire sale. Keep the water bottles, move everything else.`,
        `This is the kind of roster that gets a coach fired, a GM fired, and a mascot questioning its life choices.`,
        `Let's not sugarcoat it: opposing teams will rest their starters and still win by 30. An all-time stinker.`,
        `Put it this way — the tank doesn't get any more committed than this. A lottery lock and then some.`,
        `This wouldn't beat a good college team on a neutral floor. The drawing board is calling; answer it.`,
        `Mathematically a basketball team, spiritually a turnover machine. This is as bad as it gets.`,
    ]);
}


// ════════════════════════════════════════════════════════════════════════════
// PUBLIC ENTRY — buildScoutingReport(roster, extras)
// Returns { report, recommendations, findings, ctx }. script.js calls this and
// renders. Needs evaluateTeamPrinciples from scouting-knowledge.js to be loaded.
// ════════════════════════════════════════════════════════════════════════════
function buildScoutingReport(roster, extras) {
    extras = extras || {};

    // Safe fallback if the knowledge layer didn't load for some reason.
    if (typeof evaluateTeamPrinciples !== 'function') {
        return { report: '', recommendations: [], findings: [], ctx: null };
    }

    const { findings, ctx } = evaluateTeamPrinciples(roster, extras);
    const players = ctx.players;
    const rng = _mulberry(_voiceSeed(players));

    const opener     = buildOpener(rng, players);
    const body       = assembleBody(rng, findings);
    const intangible = buildIntangible(rng, ctx, players);
    const verdict    = buildVerdict(rng, ctx.dr, ctx.wins);

    // Everything written so far — used to find which starters still need a line.
    const writtenSoFar = [opener, ...body, intangible].join(' ');
    const sweep = buildPlayerSweep(rng, ctx, writtenSoFar);

    const parts = [opener, ...body];
    if (intangible) parts.push(intangible);
    if (sweep) parts.push(sweep);
    parts.push(verdict);
    const report = parts.join(' ');

    // Recommendations: top fixes, de-duplicated so the list doesn't show three
    // variations on the same theme. We dedup TWICE: by label, and by INTENT —
    // two differently-labeled findings that both say "slide a star off-ball"
    // shouldn't both appear (the 'dual-engines' and 'too-many-creators' principles
    // can both fire on the same ball-dominant roster). Capped at 2 to stay tight.
    const seenLabels = new Set();
    const seenIntents = new Set();
    // Classify a fix's underlying intent from its wording so near-duplicates collapse.
    const fixIntent = (txt) => {
        const t = (txt || '').toLowerCase();
        if (t.includes('off-ball') || t.includes('off the ball') || t.includes('catch-and-shoot')) return 'offball';
        if (t.includes('point-of-attack') || t.includes('on-ball stopper') || t.includes('perimeter defender')) return 'perimeterD';
        if (t.includes('shooter') || t.includes('spacing') || t.includes('stretch')) return 'spacing';
        if (t.includes('rim') || t.includes('shot-blocking') || t.includes('paint protector')) return 'rim';
        if (t.includes('rebound') || t.includes('glass-cleaner')) return 'rebound';
        return null;  // no shared intent — always allowed through
    };
    const recommendations = findings
        .filter(f => f.kind !== 'strength' && f.fix && f.fix.trim())
        .filter(f => {
            if (seenLabels.has(f.label)) return false;
            const intent = fixIntent(f.fix);
            if (intent && seenIntents.has(intent)) return false;  // same advice, different label
            seenLabels.add(f.label);
            if (intent) seenIntents.add(intent);
            return true;
        })
        .slice(0, 2)
        .map(f => ({ label: f.label, fix: f.fix, kind: f.kind }));

    // FALLBACK: when no principle fired, the roster is well-built. We still look
    // for a genuine BELOW-PAR function to name — but if there isn't one, we emit
    // NOTHING and let the panel say so. A team with no weakness should not be
    // handed a manufactured weakness card; both render sites already handle an
    // empty list with an affirming "well-built as-is" line.
    if (recommendations.length === 0 && ctx && ctx.totals) {
        const FN_LABEL = {
            rimProtect: 'Rim Protection', perimeterD: 'Perimeter Defense',
            rebound: 'Rebounding', shotCreate: 'Shot Creation', spacing: 'Floor Spacing',
            playmake: 'Playmaking', finish: 'Finishing',
        };
        const FN_POLISH = {
            rimProtect: `Already solid, but the relative soft spot is interior size — another rim presence is the one upgrade that would raise the floor further.`,
            perimeterD: `It's well-built; if you wanted to optimize, a bit more point-of-attack defense on the wing is the smallest gap to close.`,
            rebound: `No real holes — the one area with marginal room is the glass; a stronger rebounder would add cheap extra possessions.`,
            shotCreate: `Strong construction; the slimmest margin is a touch more half-court shot creation for the nights the offense bogs down.`,
            spacing: `Cleanly built — the only place to squeeze more out is floor spacing; one more shooter stretches it that much further.`,
            playmake: `Well-rounded; if anything, a bit more secondary playmaking is the marginal luxury that would smooth out the offense.`,
            finish: `Nothing broken — the smallest upgrade available is a more explosive finisher to convert all the advantages this team creates.`,
        };
        // Find the RELATIVELY weakest function.
        //
        // This used to be a plain argmin over ctx.totals, which was wrong: the
        // totals are raw sums of five players, and the functions are not on the
        // same scale. rimProtect is a bigs-only function — guards contribute 1–2
        // while everyone contributes 5–10 to spacing/rebound/finish — so its raw
        // sum is structurally ~10 points below the others on every conventional
        // lineup. Sampling 4,000 random lineups, the old argmin named "Rim
        // Protection" 85.6% of the time, including for lineups anchored by a
        // 10/10 rim protector. It wasn't measuring weakness, it was measuring
        // which function has the lowest natural ceiling.
        //
        // So compare each function to ITS OWN distribution instead. MID/SPREAD
        // are the median and half-p10-p90 range measured over that same 4,000
        // lineup sample; the z-score puts all seven on one comparable axis.
        const FN_MID    = { rimProtect: 14.4, perimeterD: 22.8, rebound: 28.9, shotCreate: 25.6, spacing: 25.7, playmake: 23.0, finish: 28.1 };
        const FN_SPREAD = { rimProtect:  5.3, perimeterD:  6.5, rebound:  5.1, shotCreate:  8.0, spacing:  5.0, playmake:  6.0, finish:  5.2 };

        const candidates = ['rimProtect', 'perimeterD', 'rebound', 'shotCreate', 'spacing', 'playmake', 'finish'];
        const scored = candidates
            .filter(k => ctx.totals[k] != null)
            .map(k => ({ k, z: (ctx.totals[k] - FN_MID[k]) / FN_SPREAD[k] }))
            .sort((a, b) => a.z - b.z);

        // Second guard: a function with an elite anchor is COVERED, whatever the
        // team sum says. Telling a roster with Wembanyama on it to go find rim
        // protection is the exact failure this catches — so an anchored function
        // is never eligible to be named, even if it's the lowest z.
        const anchored = (k) => ctx.best && ctx.best[k] && ctx.best[k].value >= 9;

        // Third guard, and the one that lets the panel stay silent: only speak up
        // when the weakest function is actually BELOW PAR for a lineup. z is
        // measured against the median lineup, so z < 0 is already "worse than
        // typical"; the -0.35 bar keeps us from calling a hair below average a
        // weakness. If nothing clears it, we push no recommendation and the panel
        // reports a clean bill of health instead of inventing a flaw.
        const POLISH_Z_BAR = -0.35;
        const pick = scored.find(s => !anchored(s.k) && s.z < POLISH_Z_BAR);

        if (pick) {
            recommendations.push({
                label: FN_LABEL[pick.k] || 'Polish',
                fix: FN_POLISH[pick.k],
                kind: 'polish',
            });
        }
    }

    return { report, recommendations, findings, ctx };
}


// Expose for script.js (no imports — globals, balance.js-style).
window.buildScoutingReport = buildScoutingReport;
