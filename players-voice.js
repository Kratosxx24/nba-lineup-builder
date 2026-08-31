// ============================================================================
// PLAYERS-VOICE.JS — Per-player VOICE & CUSTOMIZATION data for the Report Card
//
// This is a DATA file, not a logic file. It's the dedicated home for hand-tuned,
// per-player scouting voice — the stuff the generic template engine can't know
// (that nobody "overlooks" Shaq, that you never ask LeBron to play off-ball, that
// Jerry West is the literal logo). Think of it as a sibling to players.js: that
// file is the stat database, THIS file is the voice database.
//
// Load order in index.html: AFTER players.js, BEFORE scouting-knowledge.js
// (so the knowledge layer's _playerVoice() lookup can read PLAYERS_VOICE).
//
// ─────────────────────────────────────────────────────────────────────────────
// WHY A SEPARATE FILE
//   • players.js drifts and grows; voice data grows alongside it. Keeping voice
//     OUT of the logic files (scouting-knowledge.js / scouting-voice.js) means
//     those stay small and reasoned-about, while this file scales to hundreds of
//     records without bloating the engine.
//   • It's franchise-organized so you can fill it a team at a time.
//   • Adding a player is mechanical: copy the template block, fill the fields.
//
// ─────────────────────────────────────────────────────────────────────────────
// KEYS — two forms, checked most-specific first by _playerVoice():
//     "Kobe Bryant|'06 Lakers"   → applies to THAT season only
//     "Kobe Bryant"              → applies to ALL of his era-versions
//   An exact season key overrides the name-wildcard key for that season. Use the
//   wildcard for a player whose scouting read is the same every year (Magic is
//   Magic); use a season key when a specific year deserves its own take ('06 Kobe
//   the 35-a-night gunner reads differently from '01 Kobe the #2 option).
//
// FIELDS (all optional — include only what you need):
//   tier:      'pantheon' | 'superstar' | 'star' | 'starter' | 'role' | 'bust'
//              A stature hint. The engine uses this to gate language so a legend
//              never gets "don't overlook" and a scrub never gets "franchise
//              centerpiece." Roughly maps to OVR but YOU decide — it's editorial.
//   lines:     [strings]  signature descriptions. ONE is picked (seeded) and used
//              in place of the generic template line in the per-player sweep.
//              Write the player's name into the sentence yourself. ${pos} expands
//              to their slot (PG/SG/SF/PF/C) if you want it.
//   spotlight: string     overrides the "don't overlook X down low" dedicated
//              callout (the dominant-interior-force / connector spotlight). For
//              guards & wings flagged alwaysSpotlight, this doubles as their
//              signature line.
//   flags:     {
//     noOffball:       true  NEVER suggest this player play off-ball (post hubs,
//                            on-ball maestros whose entire value is the rock).
//     noOverlook:      true  too famous to be "overlooked"; suppress the generic
//                            underrated-big take entirely if no spotlight given.
//     alwaysSpotlight: true  always worth a dedicated callout (uses `spotlight`).
//     reboundCrasher:  true  a guard/wing who GENUINELY crashes the glass (motor,
//                            not passive volume) — Westbrook, Josh Hart, Rondo.
//                            Lets the gang-rebounding read count him as a real
//                            crasher; without it, a ball-dominant guard's boards
//                            are treated as a usage artifact, not a tendency.
//     generationalRimProtector: true  an all-time rim anchor (Mutombo, Hakeem,
//                            Shaq, Wemby, Wilt, Russell...) who solves a team's
//                            interior defense BY HIMSELF — the "no rim protection"
//                            and depth-risk reads back off when he's on the floor.
//                            Most pantheon shot-blockers are already hardcoded; use
//                            this to opt in anyone the curated set misses.
//   }
//
//   ── BALL-USAGE MODELING (powers the smarter dual-engine / overlap analysis) ──
//   elasticity: 0.0–1.0   How gracefully this player SCALES DOWN off the ball.
//              1.0 = thrives entirely off-ball (Klay, Ray Allen — pure movement
//              shooters). ~0.7–0.85 = prefers the ball but barely loses anything
//              sharing it; can score off a catch, post, or cut (KD, Kobe, Giannis,
//              Durant-types). ~0.3–0.5 = needs the rock; value drops sharply
//              without it (Westbrook, Rose, Trae, prime Magic/Nash — guys who
//              MANUFACTURE everything off the dribble). This is what stops the
//              report from ever telling Giannis to "spot up" — high elasticity but
//              an attacking zone means "secondary creator / attack closeouts," not
//              "catch-and-shoot." Optional; if absent it's DERIVED from archetype
//              + usage + true-shooting, so unflagged players still behave sanely.
//              Only seed it for players the derivation would get notably wrong.
//   usageZone: 'onball' | 'wing' | 'post' | 'offball'
//              WHERE this player's usage happens. Two ball-dominant guys in
//              DIFFERENT zones barely clash (Shaq on the block + Kobe on the wing);
//              two in the SAME zone (Kobe + Iverson, both wing-iso) is the real
//              friction. Optional; derived from position + archetype if absent.
//              Only set it when the derivation would misread the player.
//
//   ── PER-PLAYER OVERRIDES (the "honed to perfection" layer) ────────────────────
//   PHILOSOPHY: when the GENERAL formula misreads a specific player, DON'T bend the
//   formula to fit him (that silently changes everyone else). Pin the truth on the
//   player instead. The formula handles the 90% case; these handle the exceptions.
//
//   overrides: { spacing, rimProtect, perimeterD, rebound, shotCreate, playmake,
//                finish, ballDominance }   — any subset.
//              PINS that function value outright (wins over all derivation, the
//              TS-spacing floor, archetype scaling, everything). Use when a
//              player's archetype undersells/oversells a specific skill: a shooter
//              the spacing math under-reads (Goodrich), a big whose rim protection
//              the archetype baseline misses, a "creator" who can't actually create.
//   transitionGear: 0.0–1.0   How much this player wants to RUN. Pins his transition
//              contribution to the team's run/halfcourt identity read. 1.0 = open-
//              floor terror ('17 Westbrook, '09 LeBron, prime Magic); 0.5 = neutral;
//              0.0 = a plodder who walks it up. Use when the archetype tag
//              understates a player's pace (a "playmaker" who's really a fast break
//              in human form). Optional; archetype-derived if absent.
//
// COPY-ME TEMPLATE (delete the fields you don't use):
//   "Player Name|'YY Team": {
//       tier: 'star',
//       lines: [ `...`, `...` ],
//       spotlight: `...`,
//       flags: { noOffball: true },
//       elasticity: 0.8,
//       usageZone: 'wing',
//       overrides: { spacing: 7, rimProtect: 9 },
//       transitionGear: 0.9,
//   },
// ============================================================================

const PLAYERS_VOICE = {

    // ════════════════════════════════════════════════════════════════════════
    // LOS ANGELES LAKERS
    // ════════════════════════════════════════════════════════════════════════

    // ── Pantheon bigs ──────────────────────────────────────────────────────
    "Kareem Abdul-Jabbar": {
        tier: 'pantheon',
        flags: { noOffball: true, noOverlook: true, alwaysSpotlight: true },
        spotlight: `Kareem and the skyhook — the most unstoppable shot in basketball history, and the league's all-time leading scorer until 2023 for a reason. Six MVPs, six rings, a 20-year prime. You run the offense through him and it simply works, in any era you drop him into.`,
        lines: [
            `Kareem Abdul-Jabbar is the most reliable bucket the sport has ever produced — the skyhook never got blocked and never went out of style. A foundational center, full stop.`,
            `Kareem gives you 25 a night without ever forcing it, anchors the paint, and never wears down. The résumé — six MVPs — speaks for itself.`,
        ],
    },
    "Shaquille O'Neal": {
        tier: 'pantheon',
        flags: { noOffball: true, noOverlook: true, alwaysSpotlight: true },
        spotlight: `Shaq is the most physically dominant force the game has ever seen — you build the entire offense through the post and let him collapse defenses. The two-man game off his double-teams is the whole point. Nobody's "containing" him; you just hope to make him shoot free throws and pray.`,
        lines: [
            `Shaquille O'Neal is a force of nature on the block — you don't scheme him off the floor, you scheme everyone else around the gravity he creates.`,
            `Shaq demands a double the instant he catches it on the block, and that IS the offense: feed the big, let the defense collapse, kick to the shooters.`,
        ],
    },
    "Shaquille O'Neal|'00 Lakers": {
        tier: 'pantheon',
        flags: { noOffball: true, noOverlook: true, alwaysSpotlight: true },
        spotlight: `This is peak Shaq — the '00 MVP, the most unstoppable interior force ever assembled, in the middle of a three-peat. He led the league in scoring while shooting 57% and dragging double-teams everywhere he went. There is no answer for him; you just try to survive him.`,
    },

    // ── Pantheon perimeter ─────────────────────────────────────────────────
    "Magic Johnson": {
        tier: 'pantheon',
        flags: { noOffball: true, alwaysSpotlight: true, reboundCrasher: true },   // 6'9" PG, board machine
        spotlight: `Magic is a 6'9" point guard who reinvented the position — the engine of Showtime and arguably the best pure playmaker ever. The ball is in his hands by design; that's the entire offense, and it's a beautiful one. Five rings, three MVPs, a different kind of unstoppable.`,
    },
    "Jerry West": {
        tier: 'pantheon',
        lines: [
            `Jerry West is the literal logo — a lethal scorer and clutch shotmaker whose game holds up in any era. "Mr. Clutch" wasn't a marketing line, it was a job description.`,
            `Jerry West gives you elite shot creation and ice-water nerves late. The silhouette on the logo earned it — he's a top-tier two-way guard who tilts close games.`,
        ],
    },
    "Elgin Baylor": {
        tier: 'superstar',
        lines: [
            `Elgin Baylor was scoring 35 a night and grabbing 18 boards as a 6'5" forward before the league knew what to do with that — the original high-flying wing, decades ahead of his time.`,
            `Elgin Baylor is a relentless, acrobatic scorer who put up numbers that still look absurd. A franchise-tier offensive force who just never got the ring his game deserved.`,
        ],
    },

    // ── Kobe — the GOAT-tier wing, but seasons differ ──────────────────────
    "Kobe Bryant": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        elasticity: 0.6,
        usageZone: 'wing',
        spotlight: `Kobe is the closest thing to Jordan the sport has produced — a relentless, technically perfect two-way wing with a killer's mentality and five rings to show for it. The footwork, the fadeaway, the refusal to lose. You don't game-plan him away; you just try to make him work.`,
        lines: [
            `Kobe Bryant is a surgical shot-maker with the deepest bag of any guard of his era and the competitive streak to match. Elite on both ends in his prime.`,
            `Kobe brings the Mamba Mentality and a footwork clinic every night — a go-to scorer who wants the ball when the game's on the line and makes you pay for the matchup.`,
        ],
    },
    "Kobe Bryant|'06 Lakers": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        spotlight: `This is the 35.4-a-night Kobe — the most prolific scoring season of his career, the 81-point-game year. A nearly unguardable one-man offense who carried a thin roster on volume and degree-of-difficulty shotmaking alone. The usage is sky-high because it had to be.`,
        lines: [
            `'06 Kobe is a scoring supernova — 35 a night, the year of the 81. Hand him the ball and get out of the way, because nobody else on that roster was going to do it.`,
        ],
    },
    "Kobe Bryant|'01 Lakers": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        spotlight: `'01 Kobe is the perfect Robin to Shaq's Batman — already an elite two-way wing, scoring 28 a night as the second option on a juggernaut. Young, explosive, and learning to close. This version fits beautifully alongside a dominant big.`,
    },
    "Kobe Bryant|'09 Lakers": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        spotlight: `'09 Kobe is the Finals MVP, post-Shaq apex — the complete version who'd added patience and trust to the killer instinct. The best player on a championship team, carrying a balanced roster rather than a thin one. Peak two-way Mamba.`,
    },

    // ── Other Laker stars / starters ───────────────────────────────────────
    "LeBron James|'20 Lakers": {
        tier: 'superstar',
        flags: { noOffball: true, alwaysSpotlight: true },
        spotlight: `Even at 35, LeBron led the league in assists and dragged this roster to a title — the offense runs through him because it should. He's the primary creator, secondary scorer, and basketball brain of the operation all at once. You build around him, not beside him.`,
    },
    "Luka Doncic|'26 Lakers": {
        tier: 'superstar',
        flags: { noOffball: true, alwaysSpotlight: true },
        spotlight: `Luka is a heliocentric engine in the purest sense — the offense lives and dies in his hands, and that's by design. Step-backs, lobs, and a gravity that bends defenses despite a complete lack of interest in playing fast. You feed him the ball 90 feet and let him cook.`,
    },
    "Anthony Davis|'20 Lakers": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        spotlight: `AD is a unicorn — a 7-footer who protects the rim like an elite center and switches onto guards like a wing, then drops 25 on the other end. The defensive anchor of a championship team and a matchup nightmare nobody has a clean answer for.`,
    },
    "James Worthy": {
        tier: 'star',
        lines: [
            `"Big Game James" is a lethal finisher in transition and a clutch playoff riser — the perfect third star on Showtime, the guy who saved his best for June.`,
            `James Worthy gives you efficient, explosive scoring and a Finals MVP gear when it matters most. A do-his-job star who never needed the ball to dominate.`,
        ],
    },
    "Gail Goodrich": {
        tier: 'star',
        overrides: { spacing: 6 },   // a real shooter; the SG archetype under-reads his floor-stretching
        lines: [
            `Gail Goodrich is the leading scorer on a 33-game-win-streak champion — a crafty lefty bucket-getter who could go for 25 without disrupting the offense around West and Wilt.`,
        ],
    },
    "Pau Gasol": {
        tier: 'star',
        lines: [
            `Pau Gasol is a skilled, high-feel big — soft hands, real passing touch from the elbow, and the perfect frontcourt partner who let Kobe's Lakers run their offense through two posts.`,
            `Pau Gasol gives you scoring, rebounding, and a level of skill rare for his size. The ideal complementary big on a contender — versatile enough to play next to anyone.`,
        ],
    },
    "Glen Rice": {
        tier: 'starter',
        lines: [
            `Glen Rice is one of the purest shooters of his era — a 40%-from-three sniper who turned a championship offense's kick-outs into automatic points.`,
        ],
    },
    "Eddie Jones": {
        tier: 'starter',
        lines: [
            `Eddie Jones is a long, athletic two-way wing — passing-lane menace on defense, efficient slasher on offense. A quality starter who does a little of everything cleanly.`,
        ],
    },
    "Nick Van Exel": {
        tier: 'starter',
        lines: [
            `Nick Van Exel is a fearless lead guard with deep range and serious bounce in his step — a shot-creator who isn't afraid of the big moment.`,
        ],
    },
    "Jim McMillian": {
        tier: 'starter',
        lines: [
            `Jim McMillian stepped into Elgin Baylor's spot and didn't miss a beat on a champion — a steady two-way forward who scored efficiently inside the offense.`,
        ],
    },
    "Happy Hairston": {
        tier: 'role',
        lines: [
            `Happy Hairston is the glass-eating glue of a champion — 13 boards a night doing the dirty work so West and Goodrich could fire away.`,
        ],
    },

    // ── Defensive specialists — don't undersell as "solid role guys" ───────
    "Metta World Peace": {
        tier: 'role',
        lines: [
            `Metta World Peace (Ron Artest) is a bulldog wing defender — a former Defensive Player of the Year who relishes locking up the other team's best scorer. The offense is a bonus; the defense is the point.`,
        ],
    },
    "Michael Cooper": {
        tier: 'role',
        lines: [
            `Michael Cooper is the Showtime stopper — an All-Defensive mainstay who guarded Larry Bird for a living and knocked down the open three when the break broke down.`,
        ],
    },
    "Alex Caruso": {
        tier: 'role',
        lines: [
            `Alex Caruso is a steal-machine point-of-attack pest who plays bigger than his frame — the connective, do-the-little-things defender every contender quietly needs.`,
        ],
    },
    "Metta World Peace|'10 Lakers": {
        tier: 'role',
        lines: [
            `'10 Metta hit the dagger three in Game 7 of the Finals — a championship-tier perimeter stopper whose defense on the wing was the missing piece for a repeat.`,
        ],
    },

    // ── 3&D / role players — keep them honest, not generic ─────────────────
    "Kentavious Caldwell-Pope": {
        tier: 'role',
        lines: [
            `KCP is exactly what a star-led team wants on the wing — a willing 3&D piece who knocks down the open look and takes a tough perimeter assignment without needing touches.`,
        ],
    },
    "Danny Green": {
        tier: 'role',
        lines: [
            `Danny Green is a three-time champion 3&D specialist — corner three on offense, sturdy wing defense on the other end. He knows his role cold.`,
        ],
    },
    "Robert Horry": {
        tier: 'role',
        lines: [
            `"Big Shot Bob" is the ultimate role player — seven rings and a habit of burying the biggest shot of the night. The regular-season numbers lie about how much he mattered in June.`,
        ],
    },
    "Derek Fisher": {
        tier: 'role',
        lines: [
            `Derek Fisher is a steady, big-moment guard — 0.4 seconds, a fistful of rings, and the kind of veteran toughness that doesn't show up in a box score.`,
        ],
    },
    "Rick Fox": {
        tier: 'role',
        lines: [
            `Rick Fox is a smart, switchable wing on a three-peat — enough size to defend up, enough handle and shooting to keep the offense flowing. Pure connective tissue.`,
        ],
    },
    "Lamar Odom": {
        tier: 'starter',
        lines: [
            `Lamar Odom is a matchup-bending point-forward — a 6'10" lefty who can run the offense, switch across positions, and do a little of everything. Sixth Man of the Year value in a starter's body.`,
        ],
    },
    "Tyronn Lue": {
        tier: 'role',
        lines: [
            `Tyronn Lue is a steady end-of-bench guard on a juggernaut — best known now as a championship coach, but back then a tough little defender who hit his open looks.`,
        ],
    },
    "Rajon Rondo": {
        tier: 'role',
        flags: { reboundCrasher: true },   // pass-first guard who hits the glass hard
        lines: [
            `"Playoff Rondo" is a different animal — a pass-first floor general whose feel and IQ spike when the stakes rise, even as the jumper comes and goes.`,
        ],
    },
    "Kyle Kuzma": {
        tier: 'role',
        lines: [
            `Kyle Kuzma is a shot-making forward who can get hot in a hurry — a useful scoring punch off a contender's bench, even if the defense is a work in progress.`,
        ],
    },
    "Dwight Howard|'20 Lakers": {
        tier: 'role',
        lines: [
            `This is twilight Dwight — no longer the three-time DPOY superstar, now a high-energy backup center who rebounds, finishes lobs, and bangs for 15 minutes. Knows his role on a champion and plays it hard.`,
        ],
    },

    // ── Deep bench / minimum guys ──────────────────────────────────────────
    "Brian Shaw": {
        tier: 'role',
        lines: [
            `Brian Shaw is a savvy veteran combo guard — a connector who moves the ball and steadies the second unit on a three-peat.`,
        ],
    },
    "Mark Madsen": {
        tier: 'role',
        lines: [
            `Mark "Mad Dog" Madsen is an energy big and locker-room favorite — minimal box-score impact, maximum effort and fouls to give.`,
        ],
    },
    "Ron Harper": {
        tier: 'role',
        lines: [
            `Ron Harper is a savvy, big-bodied veteran guard with championship pedigree from Chicago — past his athletic peak, but a smart defender who'd been there before.`,
        ],
    },
    "A.C. Green": {
        tier: 'role',
        lines: [
            `A.C. Green is the iron man — a relentless rebounder and energy forward who never missed a game and did the quiet work champions need.`,
        ],
    },
    "Shannon Brown": {
        tier: 'role',
        lines: [
            `Shannon Brown is a bouncy, highlight-reel athlete off the bench — a spark of energy and the occasional poster on a title team.`,
        ],
    },
    "D'Angelo Russell|'16 Lakers": {
        tier: 'role',
        lines: [
            `This is rookie-deal D'Angelo Russell — a talented shot-creating guard still finding his footing on a bad team, flashes of the scorer he'd become without the efficiency yet.`,
        ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // GOLDEN STATE WARRIORS
    // ════════════════════════════════════════════════════════════════════════

    // ── The dynasty core ───────────────────────────────────────────────────
    "Stephen Curry": {
        tier: 'pantheon',
        flags: { alwaysSpotlight: true },
        spotlight: `Curry is the greatest shooter who ever lived and it isn't close — his gravity warps defenses 30 feet from the rim and makes every teammate's life easier. A two-time MVP (one unanimous) who rewrote what an offense can be. The most important offensive force of his generation.`,
        lines: [
            `Stephen Curry breaks defenses before he even touches the ball — the threat of his shot from the logo drags two defenders and springs everyone else. Off-ball gravity like this has never existed before him.`,
            `Curry is a cheat code in transition and off movement — chase him over screens and he's gone, go under and he buries it. There's no good answer, only less-bad ones.`,
        ],
    },
    "Stephen Curry|'16 Warriors": {
        tier: 'pantheon',
        flags: { alwaysSpotlight: true },
        spotlight: `This is the unanimous-MVP season — the 402-threes year, the greatest shooting season ever recorded, the engine of a 73-win team. '16 Curry doesn't just space the floor, he detonates it. Defenses have to account for him the moment he crosses half court, and it still isn't enough.`,
    },
    "Kevin Durant": {
        // Wildcard: applies the ball-usage model to ALL KD eras. Season keys below
        // still override the spotlight/flags; these fields flow through to each.
        elasticity: 0.85,   // one of the most elastic stars ever — lethal off the catch
        usageZone: 'wing',
    },
    "Kevin Durant|'17 Warriors": {
        tier: 'pantheon',
        flags: { alwaysSpotlight: true },
        spotlight: `KD is a 7-foot scoring machine with a guard's handle and a feathery jumper — the most unstoppable pure scorer alive, and the back-to-back Finals MVP who turned a juggernaut into a cheat code. You can't double him without leaving a shooter, and you can't single him with anyone. There's no defense for it.`,
    },
    "Klay Thompson": {
        tier: 'star',
        lines: [
            `Klay Thompson is the perfect off-ball running mate — one of the deadliest catch-and-shoot snipers ever, plus a long, switchable wing defender who'd take the toughest perimeter assignment. Splash Brother, two ways.`,
            `Klay needs zero dribbles to torch you — he's a career 0.4-seconds-to-launch shooter who can drop 37 in a quarter, and he guards up a position without complaint. The ideal star who doesn't need the ball.`,
        ],
    },
    "Draymond Green": {
        tier: 'star',
        flags: { noOverlook: true },
        spotlight: `Draymond is the defensive brain and emotional engine of a dynasty — a switchable, communicating, scheme-anchoring Defensive Player of the Year who guards all five spots and runs the offense from the elbow as a point-center. The box score will never explain him; the four rings do.`,
        lines: [
            `Draymond Green is the connective genius who makes it all work — the defensive quarterback who switches everything, and the passing hub who lets Curry and Klay play off the ball. Stats undersell him by design.`,
            `Don't read Draymond's scoring line and conclude anything — he anchors an elite defense, makes the right pass every time, and competes like his life depends on it. Pure winning impact.`,
        ],
    },

    // ── Older-era Warriors stars ───────────────────────────────────────────
    "Rick Barry": {
        tier: 'star',
        lines: [
            `Rick Barry is a prolific, prickly scoring forward and the best passing forward of his era — an MVP-caliber bucket-getter who carried the '75 Warriors to a title and shot his free throws underhand without a hint of irony.`,
        ],
    },
    "Chris Mullin": {
        tier: 'star',
        lines: [
            `Chris Mullin is a silky lefty shooter with a Hall-of-Fame stroke — the cornerstone of Run TMC, a 25-a-night scorer who never wasted a possession.`,
        ],
    },
    "Mitch Richmond": {
        tier: 'starter',
        lines: [
            `Mitch Richmond is a powerful, polished two-guard — a downhill bucket-getter who could carry a scoring load and bang with anyone on the wing. The middle initial of Run TMC.`,
        ],
    },
    "Baron Davis|'07 Warriors": {
        tier: 'star',
        lines: [
            `'07 "We Believe" Baron Davis is a freight-train lead guard — the engine of the greatest 8-seed upset ever, throwing down the poster on Kirilenko and bullying his way into the lane at will. A bad matchup for anyone in a series.`,
        ],
    },
    "Latrell Sprewell": {
        tier: 'starter',
        lines: [
            `Latrell Sprewell is an explosive, high-volume wing scorer — athletic, fearless, and a real shot-creating handful before the rest of his Warriors tenure overshadowed the game.`,
        ],
    },

    // ── Dynasty-era role players ────────────────────────────────────────────
    "Andre Iguodala": {
        tier: 'role',
        lines: [
            `Andre Iguodala is the ultimate glue piece — a former All-Star who reinvented himself as a Finals MVP off the bench, guarding LeBron and making every smart play. Saved his best for the biggest stage.`,
        ],
    },
    "Andrew Wiggins|'22 Warriors": {
        tier: 'starter',
        lines: [
            `'22 Wiggins is the version that finally clicked — an All-Star-caliber two-way wing who took the toughest assignment (including a Finals turn on Tatum) and knocked down his looks. The missing two-way piece on a champion.`,
        ],
    },
    "Harrison Barnes|'16 Warriors": {
        tier: 'role',
        lines: [
            `'16 Harrison Barnes is a smooth, switchable 3&D forward — a quality starter on a 73-win team whose game fits cleanly next to ball-dominant shooters.`,
        ],
    },
    "Shaun Livingston": {
        tier: 'role',
        lines: [
            `Shaun Livingston is the steadying mid-post veteran off the bench — that turnaround jumper over smaller guards was automatic, and his calm ran the second unit on a dynasty.`,
        ],
    },
    "Andrew Bogut|'16 Warriors": {
        tier: 'role',
        lines: [
            `'16 Andrew Bogut is the unsung rim-protecting hub — elbow passing, hard screens, and rim deterrence that anchored the back line of a record-setting team.`,
        ],
    },
    "Jordan Poole|'22 Warriors": {
        tier: 'role',
        lines: [
            `'22 Jordan Poole is a microwave scorer with deep range — a genuine bench-spark bucket-getter on a champion, before the Draymond practice incident turned the whole thing into a soap opera. The shot-making is real; the chemistry footnote is realer.`,
        ],
    },
    "David West|'17 Warriors": {
        tier: 'role',
        lines: [
            `Veteran David West chased a ring to Golden State and gave them exactly what they wanted — a tough, high-IQ backup big with a reliable elbow jumper and an enforcer's edge.`,
        ],
    },
    "Zaza Pachulia|'17 Warriors": {
        tier: 'role',
        lines: [
            `Zaza Pachulia is a hard-screening, space-eating veteran center — there for the picks and the fouls, not the box score. A serviceable placeholder five on a team that didn't need more.`,
        ],
    },
    "Monta Ellis|'08 Warriors": {
        tier: 'starter',
        lines: [
            `'08 Monta Ellis is a blur — a lightning-quick combo guard who scored 20 a night attacking the rim, the co-engine of the most fun bad-defense offense of its day.`,
        ],
    },
    "Jason Richardson": {
        tier: 'starter',
        lines: [
            `Jason Richardson is a two-time Dunk Contest champion who grew into a real scorer — explosive at the rim with a respectable jumper, the athletic face of the early-2000s Warriors.`,
        ],
    },
    "Stephen Jackson|'08 Warriors": {
        tier: 'role',
        lines: [
            `'08 Stephen Jackson is a do-everything, fearless wing — the heartbeat of "We Believe," equal parts shot-maker, defender, and instigator. A genuine playoff riser when the moment got big.`,
        ],
    },
    "David Lee|'14 Warriors": {
        tier: 'starter',
        lines: [
            `'14 David Lee is a productive, skilled face-up four — an All-Star caliber scorer and rebounder whose offense outran his defense, the last pre-dynasty cornerstone before the spacing era arrived.`,
        ],
    },
    "D'Angelo Russell|'19 Warriors": {
        tier: 'starter',
        lines: [
            `'19 D'Angelo Russell is a made All-Star — a shifty, deep-range shot-creator who landed in Golden State as an awkward fit, talented enough to score in bunches but never a clean stylistic match next to Curry.`,
        ],
    },
    "Donyell Marshall": {
        tier: 'role',
        lines: [
            `Donyell Marshall is a stretch four ahead of his time — a long forward who could step out and bomb threes (he once tied the record with 12 in a game) when the league barely valued it.`,
        ],
    },

    // ── Deep bench / minimum guys ──────────────────────────────────────────
    "Ian Clark|'17 Warriors": {
        tier: 'role',
        lines: [
            `Ian Clark is a steady, efficient bench combo guard — knocks down his open looks and keeps the second-unit offense moving without forcing anything.`,
        ],
    },
    "Patrick McCaw|'17 Warriors": {
        tier: 'role',
        lines: [
            `Patrick McCaw is a long, low-usage rookie wing — useful defensive length on a loaded roster, the definition of a play-your-role end-of-rotation piece.`,
        ],
    },
    "Matt Barnes|'07 Warriors": {
        tier: 'role',
        lines: [
            `Matt Barnes is a rugged, do-the-dirty-work wing — defends, rebounds his position, hits the corner three, and isn't afraid to mix it up. Glue on the "We Believe" group.`,
        ],
    },
    "Rod Higgins|'90 Warriors": {
        tier: 'role',
        lines: [
            `Rod Higgins is a steady veteran swingman — a respectable three-point shooter and willing defender who filled minutes around the Run TMC stars.`,
        ],
    },
    "Anthony Randolph|'09 Warriors": {
        tier: 'role',
        lines: [
            `Anthony Randolph is raw, toolsy upside in a $2 wrapper — flashes of a do-everything forward wrapped around wild inconsistency. A swing-for-the-fences project, not a reliable rotation piece.`,
        ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // PHOENIX SUNS
    // ════════════════════════════════════════════════════════════════════════

    // ── Seven Seconds or Less / franchise icons ─────────────────────────────
    "Steve Nash": {
        tier: 'superstar',
        flags: { noOffball: true, alwaysSpotlight: true },
        spotlight: `Nash is a back-to-back MVP and the conductor of the most beautiful offense of its era — a wizard pick-and-roll maestro whose passing and shooting bent defenses into knots. The ball lives in his hands by design; that's the whole symphony. Seven Seconds or Less starts and ends with him.`,
        lines: [
            `Steve Nash is a two-time MVP point guard who turned passing into an art form — 50/40/90 shooting and the best pick-and-roll vision of his generation. The offense runs through him and sings.`,
            `Nash makes everyone around him better than they have any right to be — lob-threading, floor-spacing, and an offensive IQ that made role players look like stars. A pure engine.`,
        ],
    },
    "Charles Barkley|'93 Suns": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        spotlight: `'93 Barkley is the MVP — a 6'6" power forward who rebounded like a center, bullied bigs in the post, and dragged the Suns to the Finals. An unstoppable mismatch and a force of nature who never met a matchup he respected. You don't contain the Round Mound; you survive him.`,
    },
    "Devin Booker": {
        tier: 'star',
        flags: { alwaysSpotlight: true },
        spotlight: `Devin Booker is a three-level scoring machine with footwork that draws Kobe comparisons for good reason — a 70-point scorer who's grown into a real playmaker and a Finals-tested closer. Give him the ball late and trust it.`,
        lines: [
            `Devin Booker is an elite, polished bucket-getter — mid-range mastery, deep range, and the cold-blooded edge to take over a fourth quarter. A franchise scorer in every sense.`,
            `Booker can get any shot he wants and increasingly sets the table too — a smooth, high-usage guard who tilts a game on scoring alone.`,
        ],
    },
    "Kevin Durant|'24 Suns": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        spotlight: `Even in his late-30s Suns chapter, KD is a 7-foot impossible-to-guard scorer — the silkiest jumper in the sport, automatic from all three levels. The athleticism dipped; the shot-making never will. There's no good single-coverage answer for him.`,
    },
    "Amar'e Stoudemire": {
        tier: 'star',
        flags: { noOffball: true },
        spotlight: `Amar'e Stoudemire is the most devastating pick-and-roll finisher of his era — a rim-rocking lob threat who turned Nash's passes into highlight-reel dunks and 26 a night. Point him at the rim and get out of the way.`,
        lines: [
            `Amar'e Stoudemire is an explosive, rim-running force — feed him on the roll and it's a poster. One of the best vertical lob threats the game has produced.`,
        ],
    },
    "Shawn Marion|'05 Suns": {
        tier: 'star',
        lines: [
            `'05 Shawn Marion — "The Matrix" — is a do-everything two-way forward with that funky jumper and elite versatility: he guarded 1 through 5, ran the floor, rebounded like a big, and made the whole Seven-Seconds machine possible. Wildly underrated connective star.`,
        ],
    },
    "Kevin Johnson": {
        tier: 'star',
        lines: [
            `Kevin Johnson is a blazing-fast lead guard — a three-time All-NBA point who got into the paint at will and famously posterized Hakeem. Elite scoring-and-passing engine of the early-90s Suns.`,
        ],
    },
    "Paul Westphal|'76 Suns": {
        tier: 'starter',
        lines: [
            `Paul Westphal is a smooth, quick-scoring guard — an All-NBA talent who led the "Sunderella" Suns to the Finals and starred in the famous triple-overtime Game 5.`,
        ],
    },

    // ── Starters / quality role players ─────────────────────────────────────
    "Goran Dragic": {
        tier: 'starter',
        lines: [
            `Goran Dragic is a crafty, downhill lefty lead guard — "The Dragon" earned a Most Improved nod attacking the paint and pushing pace, a genuine starting-caliber engine.`,
        ],
    },
    "Mikal Bridges": {
        tier: 'role',
        lines: [
            `Mikal Bridges is the prototypical 3&D wing — endless length, a lockdown perimeter defender who takes the toughest assignment, and a reliable corner shooter. An iron-man who never misses games and never needs the ball.`,
        ],
    },
    "Dan Majerle|'93 Suns": {
        tier: 'role',
        lines: [
            `"Thunder Dan" Majerle is a tough, three-bombing two-way wing — an All-Star-caliber 3&D forward who defended hard and let it fly from deep on a Finals team.`,
        ],
    },
    "Eric Bledsoe|'16 Suns": {
        tier: 'starter',
        lines: [
            `'16 Eric Bledsoe is a powerful two-way lead guard — "Mini-LeBron" got downhill, defended at the point of attack, and put up real numbers as a primary option.`,
        ],
    },
    "Deandre Ayton|'21 Suns": {
        tier: 'starter',
        lines: [
            `'21 Deandre Ayton is a mobile, efficient modern center — a lob-catching, pick-and-roll finisher and capable rim protector who anchored a Finals run by doing his job cleanly.`,
        ],
    },
    "Raja Bell|'06 Suns": {
        tier: 'role',
        lines: [
            `Raja Bell is a hard-nosed 3&D guard — a corner-three specialist and a genuine perimeter irritant who relished the dirty defensive work (just ask Kobe).`,
        ],
    },
    "Leandro Barbosa": {
        tier: 'role',
        lines: [
            `"The Brazilian Blur" Leandro Barbosa is instant offense off the bench — a Sixth Man of the Year whose first step and transition speed lit up second units in a flash.`,
        ],
    },
    "Boris Diaw|'07 Suns": {
        tier: 'role',
        lines: [
            `Boris Diaw is a point-forward Swiss Army knife — a big who passes like a guard and defends multiple spots, the connective glue that made the Suns' system hum.`,
        ],
    },
    "Quentin Richardson|'05 Suns": {
        tier: 'role',
        lines: [
            `Quentin Richardson is a chunky-build floor-spacer — a high-volume corner bomber who stretched defenses thin in the Seven-Seconds spacing scheme.`,
        ],
    },
    "Jae Crowder|'21 Suns": {
        tier: 'role',
        lines: [
            `Jae Crowder is a veteran 3&D forward and locker-room edge — corner threes, switchable defense, and a chip on his shoulder. The kind of role player good teams collect.`,
        ],
    },
    "Tyson Chandler|'16 Suns": {
        tier: 'role',
        lines: [
            `Tyson Chandler is a veteran rim-running, rim-protecting center — a former Defensive Player of the Year past his peak, still a vertical lob threat and a vocal back-line anchor.`,
        ],
    },
    "Alvan Adams|'76 Suns": {
        tier: 'starter',
        lines: [
            `Alvan Adams is a skilled, high-feel center — a Rookie of the Year whose passing and mobility ran the offense from the middle on the "Sunderella" Finals team.`,
        ],
    },
    "Danny Manning|'98 Suns": {
        tier: 'role',
        lines: [
            `Danny Manning is a smooth, skilled forward — a former #1 pick and Sixth Man of the Year whose face-up game stayed effective even after the knees took their toll.`,
        ],
    },
    "T.J. Warren|'16 Suns": {
        tier: 'role',
        lines: [
            `T.J. Warren is a crafty midrange scorer — an old-school bucket-getter who lived in the in-between areas and could quietly drop 20 without spacing the floor much.`,
        ],
    },
    "Cedric Ceballos|'93 Suns": {
        tier: 'role',
        lines: [
            `Cedric Ceballos is an efficient finisher and cutter — a high-percentage scorer who feasted off Kevin Johnson's penetration and Barkley's gravity.`,
        ],
    },

    // ── Deep bench / minimum guys ──────────────────────────────────────────
    "Kurt Thomas|'05 Suns": {
        tier: 'role',
        lines: [
            `Kurt Thomas is a tough, midrange-shooting veteran banger — the rare bit of grit and interior toughness on a run-and-gun roster.`,
        ],
    },
    "Cameron Payne|'21 Suns": {
        tier: 'role',
        lines: [
            `Cameron Payne is a sparky change-of-pace backup guard — provided real lead-guard minutes off the bench on a Finals team, pushing pace and hitting timely shots.`,
        ],
    },
    "E'Twaun Moore|'21 Suns": {
        tier: 'role',
        lines: [
            `E'Twaun Moore is a steady veteran combo guard — a reliable, efficient end-of-rotation piece who knocks down open looks and doesn't make mistakes.`,
        ],
    },
    "Frank Johnson|'93 Suns": {
        tier: 'role',
        lines: [
            `Frank Johnson is a journeyman backup point guard — steady hands to spell the starters without disrupting the rhythm.`,
        ],
    },
    "Wesley Johnson|'12 Suns": {
        tier: 'bust',
        lines: [
            `Wesley Johnson is the cautionary tale of athletic upside over production — a #4 overall pick whose tools never translated to actual basketball, here as a $1 reminder that the draft is hard.`,
        ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // LOS ANGELES CLIPPERS
    // ════════════════════════════════════════════════════════════════════════

    // ── Lob City core ──────────────────────────────────────────────────────
    "Chris Paul": {
        tier: 'superstar',
        flags: { noOffball: true, alwaysSpotlight: true },
        elasticity: 0.35,   // a true floor general — the offense runs through his hands
        usageZone: 'onball',
        spotlight: `CP3 is the best pure point guard of his generation — a surgical pick-and-roll operator with a midrange that never misses and the highest basketball IQ on most floors he's on. The offense runs through him by design; he controls tempo, sets the table, and torments you in the clutch. A maestro, full stop.`,
        lines: [
            `Chris Paul is a point god — he manipulates a defense like a chess board, hits every big in stride, and never turns it over. The ultimate table-setter who makes everyone around him better.`,
            `Chris Paul controls a game without needing to score 25 — tempo, shot selection, the right pass every time. A coach on the floor with a killer's mentality late.`,
        ],
    },
    "Blake Griffin|'14 Clippers": {
        tier: 'star',
        elasticity: 0.6,
        usageZone: 'post',
        lines: [
            `'14 Blake Griffin is a freight-train power forward who'd added a real face-up game to the highlight-reel dunks — an All-NBA force who could score from the post, the elbow, and the lob. Lob City's co-headliner.`,
        ],
    },
    "Blake Griffin|'15 Clippers": {
        tier: 'star',
        elasticity: 0.65,
        usageZone: 'wing',
        lines: [
            `'15 Blake Griffin is a point-forward in a power forward's body — the developing passing and handle on top of the explosive finishing made him a genuine secondary creator next to CP3.`,
        ],
    },
    "DeAndre Jordan|'15 Clippers": {
        tier: 'role',
        flags: { noOffball: true },   // his offense IS the lob; never ask him to space
        usageZone: 'post',
        overrides: { rimProtect: 9 },   // All-Defensive anchor; Rim Runner archetype under-reads his rim D
        spotlight: `DeAndre Jordan is a vertical-spacing, lob-finishing, rim-protecting monster — he led the league in rebounding and field-goal percentage by living above the rim. He doesn't need a single play called for him; he catches lobs, cleans the glass, and walls off the paint. The third piece of Lob City.`,
        lines: [
            `DeAndre Jordan is an elite rim-runner and glass-cleaner — a lob threat who shoots 70% because he never takes a bad shot, and an All-Defensive anchor in the paint.`,
        ],
    },

    // ── Kawhi / PG era ─────────────────────────────────────────────────────
    "Kawhi Leonard|'20 Clippers": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        elasticity: 0.7,    // can create on-ball or punish off it — and the best wing defender alive
        usageZone: 'wing',
        spotlight: `Kawhi is a two-way superstar with no weakness — a methodical, unstoppable mid-range scorer on offense and the best perimeter defender of his era on the other end. Two Finals MVPs with two different franchises. The Klaw takes the toughest assignment and still drops 30. There's no hole in his game.`,
        lines: [
            `Kawhi Leonard is the quietest superstar in the league — a relentless two-way force who locks up the other team's best player and then methodically scores 28 of his own. Championship-tested and ice-cold.`,
        ],
    },
    "Paul George|'21 Clippers": {
        tier: 'star',
        elasticity: 0.75,   // genuine 3&D wing who can also create — high flexibility
        usageZone: 'wing',
        lines: [
            `Paul George is a prototype two-way wing — a knockdown shooter and shot-creator on offense who also draws the toughest perimeter assignment. "Playoff P" jokes aside, he's a legitimate second star who fits next to almost anyone.`,
        ],
    },
    "Lou Williams|'18 Clippers": {
        tier: 'role',
        lines: [
            `Lou Will is the greatest bench scorer in NBA history — a three-time Sixth Man of the Year who creates instant offense in a hurry, all crafty change-of-pace and deep range. Pure microwave bucket-getter.`,
        ],
    },

    // ── Older-era Clippers / Braves ────────────────────────────────────────
    "Bob McAdoo|'75 Braves": {
        tier: 'star',
        elasticity: 0.55,
        usageZone: 'post',
        lines: [
            `Bob McAdoo is an MVP scoring machine — a 34-a-night big who could shoot it from the perimeter decades before that was normal for a center. A revolutionary, positionless scorer for his era.`,
        ],
    },
    "Elton Brand": {
        tier: 'star',
        flags: { noOffball: true },
        usageZone: 'post',
        lines: [
            `Elton Brand is a powerful, polished two-way big — 24 and 10 a night on the block with real rim protection behind it. The lone bright spot on some rough Clippers teams, and a genuine All-Star anchor.`,
        ],
    },
    "Danny Manning|'92 Clippers": {
        tier: 'starter',
        lines: [
            `Danny Manning is a smooth, skilled face-up forward — a former #1 pick whose handle and scoring touch were rare for his size before injuries took a bite out of his prime.`,
        ],
    },
    "Paul George": {
        // Wildcard for any non-Clippers PG era — same two-way read.
        elasticity: 0.75,
        usageZone: 'wing',
    },

    // ── Role players ───────────────────────────────────────────────────────
    "Danilo Gallinari|'18 Clippers": {
        tier: 'role',
        lines: [
            `Danilo Gallinari is a tall, high-volume shooter — a stretch forward who draws fouls and bombs threes, all offense with the defense as an afterthought.`,
        ],
    },
    "Caron Butler": {
        tier: 'role',
        lines: [
            `Caron Butler is a steady two-way wing — "Tuff Juice" could knock down the midrange, defend his position, and give a contender quality veteran minutes.`,
        ],
    },
    "Chauncey Billups|'12 Clippers": {
        tier: 'role',
        lines: [
            `Veteran "Mr. Big Shot" Chauncey Billups is past his Finals-MVP peak here but still a steadying, clutch-shooting presence — championship know-how in a complementary role.`,
        ],
    },
    "Loy Vaught|'94 Clippers": {
        tier: 'role',
        lines: [
            `Loy Vaught is a quietly productive rebounding forward — double-digit boards and an efficient midrange, the kind of glue big who never gets the credit.`,
        ],
    },
    "Austin Rivers|'17 Clippers": {
        tier: 'role',
        lines: [
            `Austin Rivers is a serviceable combo guard — streaky scoring and willing defense off the bench, fairly or not best known for who his dad was.`,
        ],
    },
    "Michael Olowokandi|'00 Clippers": {
        tier: 'bust',
        lines: [
            `Michael Olowokandi — "The Kandi Man" — is the #1 overall pick taken ahead of Dirk and Pierce in one of the great draft-day misfires. A reminder that size alone doesn't make a center. A $1 cautionary tale.`,
        ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // SACRAMENTO KINGS (+ Royals)
    // ════════════════════════════════════════════════════════════════════════

    // ── The 2002 "greatest show" Kings ─────────────────────────────────────
    "Chris Webber|'01 Kings": {
        tier: 'star',
        flags: { alwaysSpotlight: true },
        elasticity: 0.6,
        usageZone: 'post',
        spotlight: `C-Webb is the heartbeat of the great early-2000s Kings — a point-forward big who could score 27, grab 11, and run the offense from the high post like a guard. One of the best passing bigs of his era and a matchup nightmare. The hub of a beautiful system.`,
        lines: [
            `Chris Webber is a do-everything power forward — scoring, rebounding, and elite high-post passing that made the whole Kings offense flow. A true offensive fulcrum.`,
        ],
    },
    "Peja Stojakovic": {
        tier: 'star',
        flags: { alwaysSpotlight: true },
        elasticity: 1.0,    // pure movement shooter — the platonic off-ball weapon
        usageZone: 'offball',
        spotlight: `Peja is one of the purest shooters the game has ever seen — a 6'10" sniper who could catch-and-shoot off any action and stretch a defense to its breaking point. Two-time Three-Point Shootout champ. The off-ball gravity that made the Kings' motion offense lethal.`,
        lines: [
            `Peja Stojaković is a deadly off-ball shooter — endless range, lightning release, and the kind of spacing that opens the floor for everyone around him.`,
        ],
    },
    "Mike Bibby|'02 Kings": {
        tier: 'starter',
        elasticity: 0.55,
        usageZone: 'onball',
        lines: [
            `Mike Bibby is the steady, clutch hand the Kings needed at the point — a knockdown shooter and cold-blooded shot-maker who saved his biggest baskets for the playoffs against the Lakers.`,
        ],
    },
    "Vlade Divac|'02 Kings": {
        tier: 'starter',
        flags: { noOffball: true },
        usageZone: 'post',
        lines: [
            `Vlade Divac is a wizard passing center — the high-post hub of the Kings' Princeton-style offense, all flair, flops, and feathery touch. A point-center before the term existed.`,
        ],
    },
    "Doug Christie|'03 Kings": {
        tier: 'role',
        lines: [
            `Doug Christie is a long, pesky two-way wing — an All-Defensive lockdown guard who took the toughest perimeter assignment and hit the open shot the offense gave him.`,
        ],
    },

    // ── Boogie era / others ────────────────────────────────────────────────
    "DeMarcus Cousins|'16 Kings": {
        tier: 'star',
        flags: { noOffball: true, alwaysSpotlight: true },
        elasticity: 0.45,
        usageZone: 'post',
        spotlight: `Boogie Cousins is a dominant, skilled offensive center — 27 and 11 with guard skills and a three-point stroke, one of the most talented bigs of his era. The production is enormous; the volatility is part of the package. You feed him and live with the fireworks, both kinds.`,
        lines: [
            `DeMarcus Cousins is a load on the block — a high-usage scoring center with rare touch and range for his size, and an emotional motor that runs hot.`,
        ],
    },
    "Kevin Martin|'09 Kings": {
        tier: 'starter',
        elasticity: 0.7,
        usageZone: 'wing',
        lines: [
            `Kevin Martin is an efficient, awkward-looking bucket-getter — a high-volume scorer who lived at the free-throw line and the three-point arc with one of the league's funkiest, most effective releases.`,
        ],
    },
    "Ron Artest|'06 Kings": {
        tier: 'role',
        flags: { alwaysSpotlight: true },
        spotlight: `Ron Artest is a bulldog two-way wing — a former Defensive Player of the Year who locks up the other team's best scorer and brings real offense plus an unpredictable edge. Elite perimeter defense with a chip on his shoulder.`,
    },
    "Rudy Gay|'15 Kings": {
        tier: 'role',
        lines: [
            `Rudy Gay is a smooth, athletic wing scorer — long, capable of getting his own bucket, an empty-calories volume scorer on some forgettable Kings teams.`,
        ],
    },

    // ── Modern Kings (Beam Team) ───────────────────────────────────────────
    "De'Aaron Fox|'24 Kings": {
        tier: 'star',
        flags: { alwaysSpotlight: true },
        elasticity: 0.45,
        usageZone: 'onball',
        spotlight: `De'Aaron Fox is the fastest player in the league with the ball — a downhill blur who gets to the rim at will and has grown into a genuine clutch shot-maker (the inaugural Clutch Player of the Year). The engine that broke the Kings' playoff drought. Light the beam.`,
        lines: [
            `De'Aaron Fox is a lightning-quick lead guard — relentless rim pressure, improving pull-up, and ice in his veins late. The heartbeat of the Beam Team.`,
        ],
    },
    "Domantas Sabonis|'24 Kings": {
        tier: 'star',
        flags: { noOffball: true },
        elasticity: 0.55,
        usageZone: 'post',
        spotlight: `Domantas Sabonis is a triple-double machine at center — an elite rebounder and the best handoff-and-elbow passing hub in the league, the engine of Sacramento's offense. He won't protect the rim, but he'll out-skill and out-rebound you all night.`,
        lines: [
            `Domantas Sabonis is a throwback skilled big — double-double guaranteed, elite passing from the post, and the offensive fulcrum the whole Kings attack runs through.`,
        ],
    },
    "Keegan Murray|'24 Kings": {
        tier: 'role',
        lines: [
            `Keegan Murray is a prototypical modern 3&D forward — a high-volume catch-and-shoot threat with the size to defend multiple spots, the perfect low-maintenance fit next to ball-dominant stars.`,
        ],
    },
    "Malik Monk|'24 Kings": {
        tier: 'role',
        lines: [
            `Malik Monk is an explosive bench scorer and improving playmaker — instant offense in a hurry, the kind of microwave spark that keeps a second unit afloat.`,
        ],
    },

    // ── Royals / older ─────────────────────────────────────────────────────
    "Larry Drew|'85 Kings": {
        tier: 'role',
        lines: [
            `Larry Drew is a steady distributing point guard — a pass-first floor general who racked up assists running the show, better known now as a longtime NBA coach.`,
        ],
    },
    "Harrison Barnes|'24 Kings": {
        tier: 'role',
        lines: [
            `Harrison Barnes is the quintessential professional role player — a steady 3&D forward who knocks down the corner three, defends his position, and never rocks the boat. Exactly what a young core needs around it.`,
        ],
    },
    "Lawrence Funderburke|'02 Kings": {
        tier: 'role',
        lines: [
            `Lawrence Funderburke is a deep-bench energy big — efficient in limited minutes, the kind of end-of-rotation body that fills a few minutes without hurting you.`,
        ],
    },


    //
    // Derivation tends to under-rate the elasticity of skilled scorers who happen
    // to carry high usage (KD/Giannis can score off a catch/cut/post, so they
    // scale down fine), and to mis-zone attacking bigs as pure 'onball'. Seed only
    // where it matters; everyone else's derived value is fine.
    // ════════════════════════════════════════════════════════════════════════

    "Giannis Antetokounmpo": {
        // Attacking force, not a stand-still creator. He rolls, cuts, posts, and
        // attacks closeouts — so he scales down better than his usage suggests, and
        // his zone is interior/attacking, NOT a perimeter orchestrator. This is the
        // entry that stops "slot Giannis into catch-and-shoot."
        elasticity: 0.55,
        usageZone: 'post',
        flags: { noOffball: true },   // never PARK him off-ball, but he can share
    },
    "Russell Westbrook": {
        elasticity: 0.2,   // value collapses without the rock — the rigid extreme
        usageZone: 'onball',
        transitionGear: 1.0,   // the most relentless open-floor freight train of his era
        flags: { noOffball: true, reboundCrasher: true },   // triple-double machine on the glass
    },
    "Trae Young": {
        elasticity: 0.3,
        usageZone: 'onball',
        flags: { noOffball: true },
    },
    "Ja Morant": {
        elasticity: 0.35,
        usageZone: 'onball',
        flags: { noOffball: true },
    },
    "James Harden": {
        elasticity: 0.4,   // iso-heavy, but a real enough shooter to share somewhat
        usageZone: 'onball',
    },
    "Derrick Rose": {
        elasticity: 0.3,
        usageZone: 'onball',
        flags: { noOffball: true },
    },
    "Allen Iverson": {
        elasticity: 0.3,   // pure on-ball wing iso — the Kobe+Iverson clash case
        usageZone: 'wing',
        flags: { noOffball: true },
    },
    "Luka Doncic": {
        elasticity: 0.3,   // heliocentric to the core
        usageZone: 'onball',
        flags: { noOffball: true, reboundCrasher: true },   // 9+ boards a night as a guard
    },
    "Jason Kidd": {
        flags: { reboundCrasher: true },   // near triple-double machine, elite rebounding PG
    },

    // ════════════════════════════════════════════════════════════════════════
    // PORTLAND TRAIL BLAZERS
    // ════════════════════════════════════════════════════════════════════════

    "Damian Lillard": {
        tier: 'superstar',
        flags: { noOffball: true, alwaysSpotlight: true },
        elasticity: 0.4,
        usageZone: 'onball',
        spotlight: `Dame is one of the great clutch shotmakers the game has seen — a deep-range bomber with ice in his veins and a logo-three release that's ended more than one playoff series. Give him the ball and the last shot; Dame Time is real. The engine of everything Portland did for a decade.`,
        lines: [
            `Damian Lillard is a high-volume, high-efficiency lead guard with unlimited range and a closer's mentality — when the game's on the line, he wants it, and he delivers more often than not.`,
            `Dame Lillard bends a defense from 35 feet out and punishes any drop coverage that gives him a sliver of space. A franchise point guard and a genuine cold-blooded killer late.`,
        ],
    },
    "CJ McCollum": {
        tier: 'starter',
        elasticity: 0.55,
        usageZone: 'wing',
        lines: [
            `CJ McCollum is a silky midrange shotmaker — the ideal scoring sidekick who can run the second unit or play off a lead guard. All bag, all bucket-getting, just light on the defensive end.`,
        ],
    },
    "Clyde Drexler|'92 Blazers": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true },
        elasticity: 0.6,
        usageZone: 'wing',
        spotlight: `Clyde "The Glide" Drexler is one of the most complete wings of his era — an explosive, gliding athlete who scored, rebounded, passed, and defended at a star level. The face of the early-90s Blazers and a Hall-of-Famer who'd be a perennial All-NBA pick in any era.`,
        lines: [
            `Clyde Drexler is a do-it-all two-way wing — elite athleticism, a complete offensive game, and the kind of two-way impact that anchored two Finals runs in Portland.`,
        ],
    },
    "Clyde Drexler": {
        // Wildcard for his other eras — same elite two-way read.
        elasticity: 0.6,
        usageZone: 'wing',
        lines: [
            `Clyde "The Glide" Drexler is a gliding, explosive two-way wing — a top-tier scorer and athlete who does a little of everything at a star level.`,
        ],
    },
    "LaMarcus Aldridge|'14 Trail Blazers": {
        tier: 'star',
        flags: { noOffball: true },
        usageZone: 'post',
        lines: [
            `LaMarcus Aldridge is a midrange-mastering power forward — that high-elbow turnaround is automatic, and he's a load on the block. An All-NBA big who carried Portland's offense for years.`,
        ],
    },
    "LaMarcus Aldridge": {
        usageZone: 'post',
        lines: [
            `LaMarcus Aldridge lives in the midrange — a smooth, reliable post-and-elbow scorer with the size to bother shots on the other end.`,
        ],
    },
    "Terry Porter": {
        tier: 'starter',
        elasticity: 0.55,
        usageZone: 'onball',
        lines: [
            `Terry Porter is the steady hand at the point on those early-90s Blazers — a knockdown shooter and reliable distributor who set the table for Drexler and rarely made a mistake.`,
        ],
    },
    "Arvydas Sabonis|'98 Blazers": {
        tier: 'starter',
        flags: { noOffball: true },
        usageZone: 'post',
        spotlight: `Arvydas Sabonis arrived in the NBA a decade past his prime and was STILL one of the most skilled passing centers in the league — a 7'3" hub with range and vision that were 20 years ahead of their time. Imagine the version that never left Europe.`,
        lines: [
            `Arvydas Sabonis is a wizard-passing, soft-touch center — even on aging knees, his high-post playmaking and shooting touch made the Portland offense flow.`,
        ],
    },
    "Rasheed Wallace|'00 Blazers": {
        tier: 'starter',
        usageZone: 'post',
        lines: [
            `'Sheed is a uniquely skilled two-way big — a stretch four before it was fashionable, with All-Defense length and a feathery jumper. The technicals were part of the package; so was the winning.`,
        ],
    },
    "Bob Gross|'77 Blazers": {
        tier: 'role',
        lines: [
            `Bob Gross is the quintessential glue forward on the '77 title team — a smart cutter and willing defender who did the dirty work around Walton and never needed the ball to matter.`,
        ],
    },
    "Terry Porter|'90 Blazers": {
        tier: 'starter',
        lines: [
            `Terry Porter runs the show for the Finals-era Blazers — a 60%-true-shooting floor general who balanced Drexler's aggression with steady, efficient point guard play.`,
        ],
    },
    "Greg Oden|'10 Trail Blazers": {
        tier: 'bust',
        spotlight: `Greg Oden is the heartbreaking what-if — the #1 pick taken over Kevin Durant, a physically dominant defensive center whose body simply never let him play. When healthy he flashed real rim-protecting brilliance; he was almost never healthy. One of the saddest injury stories the league has produced.`,
        lines: [
            `Greg Oden is a cautionary tale in sneakers — the #1 overall pick (ahead of Durant) whose knees betrayed a genuinely dominant defensive frame. Brilliant in flashes, available almost never.`,
        ],
    },
    "Sebastian Telfair|'06 Trail Blazers": {
        tier: 'bust',
        lines: [
            `Sebastian Telfair is the prep-to-pro hype that never panned out — a streetball legend whose game didn't translate, here as a $1 reminder that mixtapes don't win NBA games.`,
        ],
    },
    "Enes Kanter|'19 Blazers": {
        tier: 'role',
        lines: [
            `Enes Kanter is an offensive-rebounding, post-scoring specialist who has to be hidden on defense — a useful matchup weapon on the glass who opponents will attack relentlessly the other way.`,
        ],
    },
    "Al-Farouq Aminu|'19 Blazers": {
        tier: 'role',
        lines: [
            `Al-Farouq Aminu is a long, switchable forward who guards multiple positions and hits just enough threes to stay on the floor — the connective defensive piece on those Lillard playoff teams.`,
        ],
    },
    "Wesley Matthews|'14 Blazers": {
        tier: 'role',
        lines: [
            `Wesley Matthews is the prototypical 3&D shooting guard — tough, reliable from deep, and willing to take the hard defensive assignment. The glue on the Lillard-Aldridge core.`,
        ],
    },
    "Nicolas Batum|'15 Trail Blazers": {
        tier: 'role',
        lines: [
            `Nicolas Batum is a do-a-little-of-everything wing — length, passing, spot-up shooting, multi-position defense. Never a star, always a useful connective piece.`,
        ],
    },
    "Clifford Robinson|'93 Blazers": {
        tier: 'role',
        lines: [
            `Cliff Robinson is a versatile, score-from-anywhere forward — a Sixth Man of the Year who could stretch the floor or bang inside, a key reserve on the Finals-era Blazers.`,
        ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // MINNESOTA TIMBERWOLVES
    // ════════════════════════════════════════════════════════════════════════

    "Kevin Garnett|'04 Timberwolves": {
        tier: 'superstar',
        flags: { alwaysSpotlight: true, generationalRimProtector: true },
        elasticity: 0.6,
        usageZone: 'post',
        spotlight: `This is MVP Kevin Garnett — the defensive heartbeat and emotional engine of the best Wolves team ever. KG is a 7-foot point-forward on offense and a switch-everything Defensive Player of the Year on the other end, the rare big who anchors both ends and drags a roster to the conference finals on sheer will. An all-time competitor.`,
        lines: [
            `Kevin Garnett does everything at an All-NBA level — score, rebound, pass, and defend all five positions. The intensity is the stuff of legend, and so is the two-way impact.`,
        ],
    },
    "Kevin Garnett": {
        // Wildcard for his other eras — the elite two-way anchor read holds.
        flags: { generationalRimProtector: true },
        usageZone: 'post',
        lines: [
            `Kevin Garnett is an all-time two-way force — a switchable defensive anchor with a 7-foot face-up game and a competitive fire that set the tone everywhere he went.`,
        ],
    },
    "Anthony Edwards|'25 Timberwolves": {
        tier: 'star',
        flags: { alwaysSpotlight: true },
        elasticity: 0.5,
        usageZone: 'wing',
        spotlight: `Anthony Edwards is the new face of the franchise — a powerful, explosive two-way wing with a growing three-point shot and the kind of fearless big-game gene you can't teach. He's already carried Minnesota deep into the playoffs and he's still scratching the surface. A genuine franchise cornerstone.`,
        lines: [
            `Anthony Edwards is a downhill freight train with a developing jumper and elite athleticism — a budding superstar wing who rises to the moment and only gets better.`,
        ],
    },
    "Kevin Love|'14 Timberwolves": {
        tier: 'star',
        elasticity: 0.7,
        usageZone: 'post',
        lines: [
            `This is peak Kevin Love — a 26-and-12 outlet-passing, floor-stretching power forward who was one of the best offensive bigs in the league. The rebounding and the range made him a matchup nightmare; the lack of a winning situation around him in Minnesota is the only thing that kept him out of the spotlight.`,
        ],
    },
    "Karl-Anthony Towns": {
        tier: 'star',
        flags: { noOffball: true },
        elasticity: 0.6,
        usageZone: 'post',
        spotlight: `Karl-Anthony Towns is one of the most skilled offensive big men ever — a true seven-footer who shoots it like a guard and posts up like a throwback. The offense is devastating; the defense and the moments-that-matter consistency are the long-running questions. Few bigs are this hard to gameplan for on one end.`,
        lines: [
            `Karl-Anthony Towns is a unicorn scorer — elite three-point shooting and post craft in a center's body. A walking 25-and-12 who stretches and bends a defense, even if the other end runs hot and cold.`,
        ],
    },
    "Rudy Gobert": {
        tier: 'starter',
        flags: { noOffball: true, generationalRimProtector: true },
        usageZone: 'post',
        spotlight: `Rudy Gobert is a four-time Defensive Player of the Year and the modern template for an interior anchor — a rim-protecting, lob-catching, glass-cleaning monster who lets a whole defense play aggressively in front of him. He won't create his own offense, but he changes every shot at the rim, and that travels.`,
        lines: [
            `Rudy Gobert is an elite drop-coverage anchor — a vertical-spacing lob threat on offense and a wall at the rim on defense. You don't run plays for him; you build a defense around him.`,
        ],
    },
    "Jaden McDaniels|'25 Timberwolves": {
        tier: 'role',
        lines: [
            `Jaden McDaniels is a long, switchable point-of-attack stopper who takes the toughest perimeter assignment and finishes the easy stuff on offense — exactly the low-usage 3&D wing a star core needs around it.`,
        ],
    },
    "Naz Reid|'25 Timberwolves": {
        tier: 'role',
        lines: [
            `Naz Reid is a bouncy, floor-stretching backup big who can catch fire from deep and provide instant offense — a Sixth Man of the Year whose shooting unlocks the second unit.`,
        ],
    },
    "Mike Conley|'25 Timberwolves": {
        tier: 'role',
        elasticity: 0.5,
        usageZone: 'onball',
        lines: [
            `Mike Conley is the steady veteran floor general the young Wolves needed — low-mistake, high-IQ point guard play and just enough shooting to keep a defense honest. The professional who makes the whole thing run.`,
        ],
    },
    "Andrew Wiggins|'16 Timberwolves": {
        tier: 'role',
        lines: [
            `This is the empty-calories version of Andrew Wiggins — a freak athlete and high-volume scorer whose efficiency and effort didn't match the tools yet. Plenty of points, not nearly enough winning impact. He'd find that later in Golden State, not here.`,
        ],
    },
    "Andrew Wiggins|'17 Timberwolves": {
        tier: 'role',
        lines: [
            `'17 Wiggins is a 23-a-night scorer on rough efficiency — the athletic gifts are obvious, the all-around impact and motor are not. A volume bucket-getter who wasn't moving the needle on winning yet.`,
        ],
    },
    "Tom Gugliotta|'97 Timberwolves": {
        tier: 'role',
        lines: [
            `Tom Gugliotta is a productive, do-a-bit-of-everything forward — an All-Star season's worth of points and boards next to a young Garnett, the kind of useful starter who fills a stat sheet without defining a team.`,
        ],
    },
    "Wally Szczerbiak|'04 Timberwolves": {
        tier: 'role',
        lines: [
            `Wally Szczerbiak is a pure shooting specialist — knock-down range and not much defensive resistance, a complementary floor-spacer on KG's conference-finals team.`,
        ],
    },
    "Joe Smith|'97 Timberwolves": {
        tier: 'bust',
        lines: [
            `Joe Smith is the #1 overall pick nobody remembers as one — a perfectly fine, utterly replaceable rotation big, best known for the under-the-table contract scandal that cost Minnesota draft picks. A cautionary footnote.`,
        ],
    },
    "Isaiah Rider|'95 Timberwolves": {
        tier: 'role',
        lines: [
            `J.R. Rider is loud-talent, low-discipline — a genuinely gifted scorer and dunk-contest legend whose attitude and off-court issues torched the goodwill everywhere he went. Buckets, headaches, in roughly equal measure.`,
        ],
    },

    // ════════════════════════════════════════════════════════════════════════
    // OTHER FRANCHISES — migrated icons.
    // These were the original hand-tuned legends. They live here now (the data
    // layer) instead of inside scouting-knowledge.js. As each franchise gets its
    // full pass (like the Lakers above), move its players up into a labeled
    // section and flesh out the role players around them.
    // ════════════════════════════════════════════════════════════════════════

    // ── Defensive anchors (generational rim protectors) ──
    "Dikembe Mutombo": {
        tier: 'star',
        flags: { generationalRimProtector: true },
        overrides: { rimProtect: 10, rebound: 9 },   // 4x DPOY + elite rebounder; Two-Way Anchor archetype under-reads both
        spotlight: `Dikembe Mutombo is one of the great rim protectors in NBA history — a four-time Defensive Player of the Year whose finger wag defined an era. You don't need a second shot-blocker next to him; his presence alone lets the whole defense funnel everything into the paint and dares you to challenge him.`,
        lines: [
            `Dikembe Mutombo is a defensive monument — elite shot-blocking and rebounding that anchors a top defense by himself, even if the offense is an afterthought.`,
        ],
    },

    // ── Houston Rockets ──
    "Hakeem Olajuwon": {
        tier: 'pantheon',
        flags: { noOffball: true, alwaysSpotlight: true },
        spotlight: `Hakeem is the most skilled center to ever play — the Dream Shake, the footwork, plus the rim protection of a Defensive Player of the Year. He anchors both ends by himself. This is a foundation, not a complementary piece.`,
        lines: [
            `Hakeem Olajuwon does it all from the five — post mastery on offense, the best shot-blocking instincts of his era on defense. A true two-way anchor.`,
        ],
    },

    // ── San Antonio Spurs ──
    "Tim Duncan": {
        tier: 'pantheon',
        flags: { noOffball: true, alwaysSpotlight: true },
        spotlight: `The Big Fundamental is the best power forward ever and the defensive backbone of a dynasty — bank shots, post defense, and a basketball IQ that quietly ran a championship operation for two decades. Build around him without a second thought.`,
    },
    "David Robinson": {
        tier: 'superstar',
        flags: { noOffball: true },
        spotlight: `The Admiral is an MVP-level two-way center — elite rim protection, running-floor athleticism rare for his size, and a Defensive Player of the Year resume. A genuine anchor on both ends.`,
    },

    // ── Philadelphia 76ers ──
    "Wilt Chamberlain": {
        tier: 'pantheon',
        flags: { noOffball: true, alwaysSpotlight: true },
        spotlight: `Wilt is the most statistically dominant player who ever lived — a 100-point game, a 50-point season average. The rules were literally changed because of him. You don't coach Wilt; you get out of the way.`,
    },
    "Moses Malone": {
        tier: 'superstar',
        flags: { noOffball: true },
        spotlight: `Moses Malone is the original offensive-rebounding monster — "fo', fo', fo'." He lives on the offensive glass and the free-throw line, and he'll wear out any big who tries to match his motor for a full series.`,
    },

    // ── Denver Nuggets ──
    "Nikola Jokic": {
        tier: 'pantheon',
        flags: { noOffball: true, alwaysSpotlight: true },
        spotlight: `Jokić is a three-time MVP who happens to be the best passing big in history — the offense runs THROUGH him from the elbow and the post, not around him. He's the hub, the engine, and the release valve all at once.`,
    },

    // ── Golden State Warriors → see the full WARRIORS section above ──

    // ── Cleveland / Miami — LeBron's non-Laker eras ──
    "LeBron James": {
        tier: 'pantheon',
        flags: { noOffball: true, alwaysSpotlight: true, reboundCrasher: true },
        transitionGear: 0.95,   // a freight train in the open floor in every era
        spotlight: `LeBron is a freight train with a point guard's brain — the offense runs through him because it should. Titles across three franchises, two decades of being the best or near-best player alive. He's the engine, full stop.`,
    },

    // ── Boston Celtics ──
    "Larry Bird": {
        tier: 'pantheon',
        flags: { alwaysSpotlight: true },
        spotlight: `Larry Legend is a top-tier scorer, passer, and trash-talker rolled into one — a three-time MVP whose shooting and feel make every lineup around him sharper. One of the great forwards in history.`,
    },

    // ── Chicago Bulls ──
    "Michael Jordan": {
        tier: 'pantheon',
        flags: { noOffball: true, alwaysSpotlight: true },
        spotlight: `Jordan is the standard everyone else is measured against — six titles, six Finals MVPs, the most lethal two-way perimeter player to ever lace them up. There is no scheme that solves him.`,
    },

    // ── Defensive icons (various franchises) ──
    "Dennis Rodman": {
        tier: 'starter',
        lines: [
            `Dennis Rodman is the greatest rebounder pound-for-pound in NBA history and a defensive chameleon who guarded Shaq and Jordan in the same career. The offense is a non-factor; everything else is elite.`,
        ],
    },
    "Ben Wallace": {
        tier: 'starter',
        lines: [
            `Ben Wallace is a four-time Defensive Player of the Year who anchored a title defense without ever needing a play called for him. Undersized for a center, immovable as one.`,
        ],
    },
    "Gary Payton": {
        tier: 'star',
        lines: [
            `"The Glove" is the only point guard to win Defensive Player of the Year — he smothers ball-handlers full-court and talks the whole way. Elite on-ball defense with a real offensive game attached.`,
        ],
    },
    "Oscar Robertson": {
        tier: 'pantheon',
        lines: [
            `Oscar Robertson averaged a triple-double for a season before anyone thought it was possible — a complete guard who controls tempo, scoring, and playmaking on his terms.`,
        ],
    },

    // ── The '70s/'80s/'90s expansion wave ──────────────────────────────────
    "Bill Walton": {
        tier: 'superstar',
        lines: [
            `Healthy Bill Walton is the best passing big man the game has produced — an offense runs through him at the elbow while he anchors the defense behind it. The '77 season is the one everyone points to for a reason.`,
        ],
    },
    "Julius Erving": {
        tier: 'superstar',
        lines: [
            `Dr. J turned the fast break into a spectacle and still guarded his position hard. By the Philadelphia years the game had caught up to the athleticism, but the shot creation never went anywhere.`,
        ],
    },
    "Charles Barkley": {
        tier: 'superstar',
        lines: [
            `Six-foot-six and one of the great rebounders in league history — Barkley bullies bigger men off the glass and finishes with absurd efficiency. The defense comes and goes; the production never does.`,
        ],
    },
    "Patrick Ewing": {
        tier: 'superstar',
        lines: [
            `Ewing is the anchor a defense is built around, with a midrange jumper that makes him a legitimate first option too. Ask him to pass out of a double team and the possession dies.`,
        ],
    },
    "Karl Malone": {
        tier: 'superstar',
        lines: [
            `The Mailman is the most durable power forward ever — a pick-and-roll finisher with a real jumper who showed up for two decades. Everything about the card is availability plus force.`,
        ],
    },
    "Joel Embiid": {
        tier: 'superstar',
        lines: [
            `Embiid is the rare modern five who dominates both ends — post scoring, foul-drawing, and genuine rim protection in one card. The only question the numbers can't answer is how many nights he plays.`,
        ],
    },
    "George Gervin": {
        tier: 'superstar',
        lines: [
            `The Iceman scores from anywhere with the smoothest finger roll in the sport's history, and does it without ever appearing to exert himself. Do not ask him to guard anybody.`,
        ],
    },
    "Isiah Thomas": {
        tier: 'superstar',
        lines: [
            `Isiah is the best little man of his era — a shot creator who ran a champion and never blinked in a big moment. The Bad Boys reputation was the roster's; his own defense was ordinary.`,
        ],
    },
    "Bob Lanier": {
        tier: 'star',
        lines: [
            `Lanier had the softest touch of any big man of the '70s and moved far better than a man his size had any right to. Playing on bad teams cost him the recognition, not the ability.`,
        ],
    },
    "Bernard King": {
        tier: 'star',
        lines: [
            `King is a scoring machine and nothing else — one of the purest midrange shot-makers ever, with a card that asks for the ball and offers little in return.`,
        ],
    },
    "Nate Archibald": {
        tier: 'star',
        lines: [
            `Tiny Archibald is the only player to lead the league in scoring and assists in the same season. Pure speed-based creation; the defense was never part of the bargain.`,
        ],
    },
    "Pete Maravich": {
        tier: 'star',
        lines: [
            `Pistol Pete had a handle and an imagination a generation ahead of the league he played in. The volume was enormous, the efficiency was not, and the defense was optional.`,
        ],
    },
    "Reggie Miller": {
        tier: 'star',
        lines: [
            `Miller is movement shooting as a weapon — he never stops running, and the gravity he creates bends a defense long before he catches it. Everything else on the card is incidental.`,
        ],
    },
    "Vince Carter": {
        tier: 'star',
        lines: [
            `Early Carter is the most explosive athlete in the sport with real range attached. The decision-making and the motor lag the physical gifts, but the shot creation is genuine.`,
        ],
    },
    "Scottie Pippen": {
        tier: 'star',
        lines: [
            `Pippen guards all five positions and initiates offense doing it — the most complete wing defender of his era. On the '89 card the offense is still forming; the defense already isn't.`,
        ],
    },
    "Mark Price": {
        tier: 'star',
        lines: [
            `Price is one of the great shooting point guards — elite efficiency, elite free-throw shooting, and a pick-and-roll feel that made everyone around him better. Opponents hunt him on the other end.`,
        ],
    },
    "Dennis Johnson": {
        tier: 'star',
        lines: [
            `DJ took the toughest perimeter assignment every night for a decade and still ran offense. The scoring numbers undersell a genuinely two-way guard.`,
        ],
    },
    "Alvin Robertson": {
        tier: 'starter',
        lines: [
            `Robertson recorded one of only four quadruple-doubles in NBA history, and it was a steals game. Ball-hawk pressure is the entire card — the offense is a rounding error.`,
        ],
    },
    "Bobby Jones": {
        tier: 'starter',
        lines: [
            `Bobby Jones is the original all-defense glue forward: absurd efficiency on tiny usage, and he guards every frontcourt player on the floor. Nobody ever ran a play for him and nobody needed to.`,
        ],
    },
    "Jack Sikma": {
        tier: 'starter',
        lines: [
            `Sikma was a stretch five two decades before the label existed — real range, real rebounding, and the most distinctive shooting motion in the league.`,
        ],
    },
    "Artis Gilmore": {
        tier: 'starter',
        lines: [
            `The A-Train is the most efficient interior scorer of his era and a legitimate shot blocker on top of it. Double him and the possession stops dead.`,
        ],
    },
    "Maurice Lucas": {
        tier: 'starter',
        lines: [
            `Lucas is the enforcer four — he protected Walton, won the physical battles, and had enough of a jumper that defenses couldn't ignore him.`,
        ],
    },
    "Truck Robinson": {
        tier: 'starter',
        lines: [
            `Truck led the league in rebounding on a team going nowhere. Enormous volume on the glass and in the scoring column, with efficiency that never caught up.`,
        ],
    },
    "Dan Issel": {
        tier: 'starter',
        lines: [
            `Issel is a face-up scoring big with range that was unusual for the era. The rebounding and rim protection never matched the position's job description.`,
        ],
    },
    "Norm Van Lier": {
        tier: 'starter',
        lines: [
            `Van Lier is an all-defense bulldog who made guards miserable for 82 games. The jumper is a genuine liability — build the spacing somewhere else.`,
        ],
    },
    "Jerry Sloan": {
        tier: 'starter',
        lines: [
            `Sloan defended like the fate of the game depended on it and rebounded like a forward from the two-guard spot. The offense was never the point.`,
        ],
    },
    "Don Buse": {
        tier: 'role',
        lines: [
            `Buse led the league in steals and assists in the same season — a pure table-setter and point-of-attack pest with no scoring game whatsoever.`,
        ],
    },
    "Derrick McKey": {
        tier: 'role',
        lines: [
            `McKey is long, versatile, and efficient on low usage — the kind of wing defender who covers a scheme's mistakes without asking for shots.`,
        ],
    },
    "Robert Covington": {
        tier: 'role',
        lines: [
            `Covington is the modern 3&D four distilled: no creation at all, huge deflection volume, and he guards up a position without complaint.`,
        ],
    },
    "Muggsy Bogues": {
        tier: 'role',
        lines: [
            `At 5'3" Bogues genuinely bothered ball-handlers and ran a real offense. There is no finishing, no post game, and nothing at the rim — the size is exactly the limitation it looks like.`,
        ],
    },
    "Michael Adams": {
        tier: 'role',
        lines: [
            `Adams was firing threes from well beyond the arc before the league decided that was a strategy. Fearless, tiny, and a pest on the ball.`,
        ],
    },
    "Darrell Walker": {
        tier: 'role',
        lines: [
            `Walker is a defensive point guard who rebounded like a wing. The shooting is the reason the card is cheap and the reason spacing has to come from elsewhere.`,
        ],
    },
    "Roy Tarpley": {
        tier: 'role',
        lines: [
            `Tarpley had elite rebounding instincts off the bench — the whole card is glass, second chances, and energy.`,
        ],
    },
    "Jalen Suggs": {
        tier: 'role',
        lines: [
            `Suggs is a point-of-attack menace whose defense is well ahead of his offense. Put him on the other team's best guard and let someone else create.`,
        ],
    },
    "Tracy McGrady": {
        tier: 'star',
        lines: [
            `McGrady at his peak is one of the great pure shot-makers of the 2000s. The '99 Toronto card is the raw version — the athleticism is all there, the polish isn't yet.`,
        ],
    },
    "Bradley Beal": {
        tier: 'star',
        lines: [
            `Beal is high-volume shot creation with genuine off-ball shooting attached — a legitimate first option on offense whose defense never matched the billing.`,
        ],
    },

};

// Expose as a global so scouting-knowledge.js's _playerVoice() can read it.
// (Pattern matches balance.js / players.js — no imports, just a window global.)
window.PLAYERS_VOICE = PLAYERS_VOICE;
