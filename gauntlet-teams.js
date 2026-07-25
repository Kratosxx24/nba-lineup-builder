// ============================================================
// GAUNTLET-TEAMS.JS — The opponent pool (EDIT TEAMS HERE)
// Part of Gauntlet Mode. This is the file to edit when you want to
// add, remove, or change opponent teams. Nothing else needs to change.
// 
// ──────────────────────────────────────────────────────────────
// HOW TO ADD A TEAM — copy this block into the array below:
// 
//   {
//       id: 't2_myteam',        // unique string, no spaces. prefix t1/t2/t3/t4 by tier
//       name: "My Team Name",
//       drTarget: 80,           // 0–99 difficulty. T1 66–78 / T2 80–89 / T3 88–96 / T4 94–98
//       tier: 2,                // 1 Gateway · 2 Trap · 3 Historic · 4 Mega Squad
//       flavor: "One-line scouting taunt shown on the opponent banner.",
//       players: [              // EXACTLY 5. each must be a real players.js entry
//           { name: 'Player Name', eraTeam: "'YY Team" },
//           ... (5 total)
//       ]
//   },
// 
// RULES
//   • Every {name, eraTeam} must match players.js EXACTLY or the player
//     is silently dropped and the team fights short-handed.
//   • Use exactly 5 players (one per PG/SG/SF/PF/C slot is ideal; the
//     engine auto-fills open slots if positions collide).
//   • drTarget is the team's strength on the 0–99 Dominance scale — it
//     is the single number that decides how hard the series is.
//   • To give a team a trait edge (Ice, Blitz, etc.), the PLAYER must be
//     listed in the matching TRAIT_* set in gauntlet-config.js.
//   • The LAST round of every run is always pulled from Tier 4.
// ──────────────────────────────────────────────────────────────
// ============================================================

// ════════════════════════════════════════════════════════════════════════════
// THE CURATED OPPONENT POOL — 50 hand-crafted rosters
// Every player below is a verified database entry. Grouped into four tiers.
//   Tier 1  Gateway        DR 66–78   (early rounds)
//   Tier 2  Schematic Trap DR 80–89   (built to punish a vulnerability)
//   Tier 3  Historic       DR 88–96   (real-world dynasties)
//   Tier 4  Mega Squad     DR 94–98   (final-boss superteams)
// ════════════════════════════════════════════════════════════════════════════
const GAUNTLET_OPPONENTS = [

    // ─────────────────────── TIER 1 — GATEWAY (DR 66–78) ───────────────────────
    {
        id: 't2_pistons04', name: "'04 Detroit Pistons", drTarget: 80, tier: 2,
        flavor: "No stars, just five guys who knew exactly what to do. The most suffocating defense of the 2000s.",
        players: [
            { name: 'Chauncey Billups', eraTeam: "'04 Pistons" },
            { name: 'Richard Hamilton', eraTeam: "'04 Pistons" },
            { name: 'Tayshaun Prince', eraTeam: "'04 Pistons" },
            { name: 'Rasheed Wallace', eraTeam: "'04 Pistons" },
            { name: 'Ben Wallace', eraTeam: "'04 Pistons" },
        ]
    },
    {
        id: 't2_mavs11', name: "'11 Dallas Mavericks", drTarget: 78, tier: 2,
        flavor: "Dirk in the zone. An unstoppable mid-range artist backed by a perfectly built supporting cast.",
        players: [
            { name: 'Jason Kidd', eraTeam: "'11 Mavericks" },
            { name: 'Jason Terry', eraTeam: "'11 Mavericks" },
            { name: 'Shawn Marion', eraTeam: "'11 Mavericks" },
            { name: 'Dirk Nowitzki', eraTeam: "'11 Mavericks" },
            { name: 'Tyson Chandler', eraTeam: "'11 Mavericks" },
        ]
    },
    {
        id: 't1_grizz12', name: "'12 Memphis Grizzlies", drTarget: 67, tier: 1,
        flavor: "Grit & Grind. Slow it down, hit you in the mouth, and win the ugly games. Nobody enjoyed playing Memphis.",
        players: [
            { name: 'Mike Conley', eraTeam: "'12 Grizzlies" },
            { name: 'Tony Allen', eraTeam: "'12 Grizzlies" },
            { name: 'Zach Randolph', eraTeam: "'12 Grizzlies" },
            { name: 'Marc Gasol', eraTeam: "'12 Grizzlies" },
            { name: 'Rudy Gay', eraTeam: "'12 Grizzlies" },
        ]
    },
    {
        id: 't1_suns05', name: "'05 Phoenix Suns", drTarget: 68, tier: 1,
        flavor: "Seven Seconds or Less. Run, gun, and never look back. Nash conducted the most fun offense basketball had ever seen.",
        players: [
            { name: 'Steve Nash', eraTeam: "'05 Suns" },
            { name: 'Quentin Richardson', eraTeam: "'05 Suns" },
            { name: 'Shawn Marion', eraTeam: "'05 Suns" },
            { name: "Amar'e Stoudemire", eraTeam: "'05 Suns" },
            { name: 'Kurt Thomas', eraTeam: "'05 Suns" },
        ]
    },
    {
        id: 't1_blazers19', name: "'19 Trail Blazers", drTarget: 65, tier: 1,
        flavor: "The Backcourt. Dame and CJ could put up 60 between them on any given night. Just try to keep pace.",
        players: [
            { name: 'Damian Lillard', eraTeam: "'19 Blazers" },
            { name: 'CJ McCollum', eraTeam: "'19 Blazers" },
            { name: 'Rodney Hood', eraTeam: "'19 Blazers" },
            { name: 'Al-Farouq Aminu', eraTeam: "'19 Blazers" },
            { name: 'Enes Kanter', eraTeam: "'19 Blazers" },
        ]
    },
    {
        id: 't1_knicks94', name: "'94 New York Knicks", drTarget: 69, tier: 1,
        flavor: "Hand-check era hell. Ewing in the middle, Starks chirping, and a foul waiting on every drive.",
        players: [
            { name: 'Derek Harper', eraTeam: "'94 Knicks" },
            { name: 'John Starks', eraTeam: "'94 Knicks" },
            { name: 'Anthony Mason', eraTeam: "'94 Knicks" },
            { name: 'Charles Oakley', eraTeam: "'94 Knicks" },
            { name: 'Patrick Ewing', eraTeam: "'94 Knicks" },
        ]
    },
    {
        id: 't1_kings24', name: "'24 Sacramento Kings", drTarget: 66, tier: 1,
        flavor: "Light the Beam. Fox in transition, Sabonis carving you up from the elbow. Fun, fast, and dangerous when hot.",
        players: [
            { name: "De'Aaron Fox", eraTeam: "'24 Kings" },
            { name: 'Malik Monk', eraTeam: "'24 Kings" },
            { name: 'Keegan Murray', eraTeam: "'24 Kings" },
            { name: 'Harrison Barnes', eraTeam: "'24 Kings" },
            { name: 'Domantas Sabonis', eraTeam: "'24 Kings" },
        ]
    },
    {
        id: 't1_jazz97', name: "'97 Utah Jazz", drTarget: 72, tier: 1,
        flavor: "Pick & Roll. Stockton to Malone. The cleanest two-man game in league history, run a thousand times a night.",
        players: [
            { name: 'John Stockton', eraTeam: "'97 Jazz" },
            { name: 'Jeff Hornacek', eraTeam: "'97 Jazz" },
            { name: 'Bryon Russell', eraTeam: "'98 Jazz" },
            { name: 'Karl Malone', eraTeam: "'97 Jazz" },
            { name: 'Greg Ostertag', eraTeam: "'97 Jazz" },
        ]
    },
    {
        id: 't1_cavs25', name: "'25 Cleveland Cavaliers", drTarget: 73, tier: 1,
        flavor: "The Engine. A young, deep, switchable wall. Mobley and Allen erase the rim; the guards never stop attacking.",
        players: [
            { name: 'Darius Garland', eraTeam: "'25 Cavs" },
            { name: 'Donovan Mitchell', eraTeam: "'25 Cavs" },
            { name: "De'Andre Hunter", eraTeam: "'25 Cavs" },
            { name: 'Evan Mobley', eraTeam: "'25 Cavs" },
            { name: 'Jarrett Allen', eraTeam: "'25 Cavs" },
        ]
    },
    {
        id: 't1_thunder12', name: "'12 OKC Thunder", drTarget: 73, tier: 1,
        flavor: "Young Guns. Before the split. Durant, Westbrook and Harden, raw and terrifying, learning how good they were.",
        players: [
            { name: 'Russell Westbrook', eraTeam: "'12 Thunder" },
            { name: 'James Harden', eraTeam: "'12 Thunder" },
            { name: 'Kevin Durant', eraTeam: "'12 Thunder" },
            { name: 'Serge Ibaka', eraTeam: "'12 Thunder" },
            { name: 'Nick Collison', eraTeam: "'12 Thunder" },
        ]
    },

    // ─────────────────── TIER 2 — SCHEMATIC TRAPS (DR 80–89) ───────────────────
    {
        id: 't2_vicegrip', name: "Vice Grip", drTarget: 83, tier: 2,
        flavor: "Five lockdown psychopaths assembled to make scoring a felony. There are no easy buckets here.",
        players: [
            { name: 'Alex Caruso', eraTeam: "'23 Bulls" },
            { name: 'Tony Allen', eraTeam: "'12 Grizzlies" },
            { name: 'Ron Artest', eraTeam: "'04 Pacers" },
            { name: 'Kevin Garnett', eraTeam: "'08 Celtics" },
            { name: 'Ben Wallace', eraTeam: "'04 Pistons" },
        ]
    },
    {
        id: 't2_94feet', name: "94 Feet of Hell", drTarget: 84, tier: 2,
        flavor: "Full-court pressure for 48 minutes. They will hound you, switch everything, and never tire.",
        players: [
            { name: 'Gary Payton', eraTeam: "'96 SuperSonics" },
            { name: 'Jrue Holiday', eraTeam: "'24 Celtics" },
            { name: 'Jimmy Butler', eraTeam: "'23 Heat" },
            { name: 'Dennis Rodman', eraTeam: "'96 Bulls" },
            { name: 'Kevin Garnett', eraTeam: "'08 Celtics" },
        ]
    },
    {
        id: 't2_ejection', name: "Ejection Notice", drTarget: 79, tier: 2,
        flavor: "A roster engineered to get into your head. By Game 3 you'll be the one picking up technicals.",
        players: [
            { name: 'Gary Payton', eraTeam: "'96 SuperSonics" },
            { name: 'John Starks', eraTeam: "'94 Knicks" },
            { name: 'Ron Artest', eraTeam: "'04 Pacers" },
            { name: 'Dennis Rodman', eraTeam: "'96 Bulls" },
            { name: 'Rasheed Wallace', eraTeam: "'04 Pistons" },
        ]
    },
    {
        id: 't2_spacing', name: "Spacing Paradox", drTarget: 80, tier: 2,
        flavor: "Five shooters who never stop moving. Help once and they bury you from the logo.",
        players: [
            { name: 'Tyrese Haliburton', eraTeam: "'25 Pacers" },
            { name: 'Ray Allen', eraTeam: "'06 SuperSonics" },
            { name: 'Jaylen Brown', eraTeam: "'24 Celtics" },
            { name: 'Kristaps Porzingis', eraTeam: "'24 Celtics" },
            { name: 'Karl-Anthony Towns', eraTeam: "'25 Knicks" },
        ]
    },
    {
        id: 't2_redwood', name: "The Redwood Wall", drTarget: 82, tier: 2,
        flavor: "Everyone here protects the rim. The paint is a no-fly zone and the glass belongs to them.",
        players: [
            { name: 'Marcus Smart', eraTeam: "'22 Celtics" },
            { name: 'Kawhi Leonard', eraTeam: "'14 Spurs" },
            { name: 'Anthony Davis', eraTeam: "'20 Lakers" },
            { name: 'Rudy Gobert', eraTeam: "'25 Timberwolves" },
            { name: 'Dwight Howard', eraTeam: "'10 Magic" },
        ]
    },
    {
        id: 't2_bombsquad', name: "The Bombsquad", drTarget: 78, tier: 2,
        flavor: "Death from deep. Sag off anyone and the math destroys you. The arc is their home.",
        players: [
            { name: 'Trae Young', eraTeam: "'25 Hawks" },
            { name: 'Klay Thompson', eraTeam: "'16 Warriors" },
            { name: 'Kyle Korver', eraTeam: "'15 Hawks" },
            { name: 'Rashard Lewis', eraTeam: "'09 Magic" },
            { name: 'Karl-Anthony Towns', eraTeam: "'25 Knicks" },
        ]
    },
    {
        id: 't2_isoolympics', name: "The Iso Olympics", drTarget: 79, tier: 2,
        flavor: "Five guys who all want the ball with the clock running down. Somehow, it keeps going in.",
        players: [
            { name: 'Allen Iverson', eraTeam: "'03 76ers" },
            { name: 'Carmelo Anthony', eraTeam: "'13 Knicks" },
            { name: 'Tracy McGrady', eraTeam: "'03 Magic" },
            { name: 'Zach Randolph', eraTeam: "'12 Grizzlies" },
            { name: 'Chris Webber', eraTeam: "'01 Kings" },
        ]
    },
    {
        id: 't2_pointforward', name: "No Traditional Anything", drTarget: 80, tier: 2,
        flavor: "Positionless to the extreme. Every player initiates, every player switches. No mismatch exists.",
        players: [
            { name: 'Luka Doncic', eraTeam: "'24 Mavericks" },
            { name: 'Jayson Tatum', eraTeam: "'24 Celtics" },
            { name: 'Paul George', eraTeam: "'19 Thunder" },
            { name: 'Pascal Siakam', eraTeam: "'25 Pacers" },
            { name: 'Draymond Green', eraTeam: "'17 Warriors" },
        ]
    },
    {
        id: 't2_twotowers', name: "Twin Towers Revival", drTarget: 81, tier: 2,
        flavor: "Two seven-footers who can both score and erase shots. Drop coverage is a surrender.",
        players: [
            { name: 'Chris Paul', eraTeam: "'15 Clippers" },
            { name: 'Klay Thompson', eraTeam: "'15 Warriors" },
            { name: 'Pau Gasol', eraTeam: "'09 Lakers" },
            { name: 'David Robinson', eraTeam: "'95 Spurs" },
            { name: 'Kareem Abdul-Jabbar', eraTeam: "'80 Lakers" },
        ]
    },
    {
        id: 't2_oldheads', name: "The Hand-Check Era", drTarget: 77, tier: 2,
        flavor: "Pre-analytics brutality. Mid-range jumpers, hard fouls, and zero respect for your comfort.",
        players: [
            { name: 'Isiah Thomas', eraTeam: "'90 Pistons" },
            { name: 'Reggie Miller', eraTeam: "'98 Pacers" },
            { name: 'Larry Bird', eraTeam: "'86 Celtics" },
            { name: 'Charles Barkley', eraTeam: "'93 Suns" },
            { name: 'Patrick Ewing', eraTeam: "'94 Knicks" },
        ]
    },
    {
        id: 't2_dpoy', name: "The DPOY Summit", drTarget: 83, tier: 2,
        flavor: "Stars who also happen to be elite defenders. There is no weak link to attack — only walls.",
        players: [
            { name: 'Jrue Holiday', eraTeam: "'21 Bucks" },
            { name: 'Kawhi Leonard', eraTeam: "'19 Raptors" },
            { name: 'Paul George', eraTeam: "'14 Pacers" },
            { name: 'Giannis Antetokounmpo', eraTeam: "'21 Bucks" },
            { name: 'Ben Wallace', eraTeam: "'04 Pistons" },
        ]
    },
    {
        id: 't2_modern', name: "The Algorithm", drTarget: 84, tier: 2,
        flavor: "Built by a spreadsheet. Corner threes, rim runs, switchable wings. Pure modern optimization.",
        players: [
            { name: 'Jalen Brunson', eraTeam: "'25 Knicks" },
            { name: 'Donovan Mitchell', eraTeam: "'25 Cavs" },
            { name: 'OG Anunoby', eraTeam: "'25 Knicks" },
            { name: 'Pascal Siakam', eraTeam: "'25 Pacers" },
            { name: 'Myles Turner', eraTeam: "'25 Pacers" },
        ]
    },

    // ─────────────── TIER 3 — HISTORIC MASTERPIECES (DR 88–96) ─────────────────
    {
        id: 't3_warriors17', name: "'17 Golden State Warriors", drTarget: 91, tier: 3,
        flavor: "The Death Lineup. Four Hall of Famers, elite spacing, suffocating switching. The consensus GOAT team.",
        players: [
            { name: 'Stephen Curry', eraTeam: "'17 Warriors" },
            { name: 'Klay Thompson', eraTeam: "'17 Warriors" },
            { name: 'Kevin Durant', eraTeam: "'17 Warriors" },
            { name: 'Draymond Green', eraTeam: "'17 Warriors" },
            { name: 'David West', eraTeam: "'17 Warriors" },
        ]
    },
    {
        id: 't3_bulls96', name: "'96 Chicago Bulls", drTarget: 91, tier: 3,
        flavor: "72-10. The gold standard. Jordan at his most ruthless, Pippen at his peak, Rodman owning the glass.",
        players: [
            { name: 'Ron Harper', eraTeam: "'96 Bulls" },
            { name: 'Michael Jordan', eraTeam: "'96 Bulls" },
            { name: 'Scottie Pippen', eraTeam: "'96 Bulls" },
            { name: 'Dennis Rodman', eraTeam: "'96 Bulls" },
            { name: 'Toni Kukoc', eraTeam: "'96 Bulls" },
        ]
    },
    {
        id: 't3_lakers01', name: "'01 Los Angeles Lakers", drTarget: 89, tier: 3,
        flavor: "Shaq at his most physically dominant, Kobe at his most explosive. Went 15-1 through the playoffs.",
        players: [
            { name: 'Derek Fisher', eraTeam: "'01 Lakers" },
            { name: 'Kobe Bryant', eraTeam: "'01 Lakers" },
            { name: 'Rick Fox', eraTeam: "'01 Lakers" },
            { name: 'Robert Horry', eraTeam: "'01 Lakers" },
            { name: "Shaquille O'Neal", eraTeam: "'01 Lakers" },
        ]
    },
    {
        id: 't3_celtics86', name: "'86 Boston Celtics", drTarget: 88, tier: 3,
        flavor: "Bird's masterpiece. The most skilled frontcourt ever assembled, and the best passing big man alive.",
        players: [
            { name: 'Dennis Johnson', eraTeam: "'86 Celtics" },
            { name: 'Danny Ainge', eraTeam: "'86 Celtics" },
            { name: 'Larry Bird', eraTeam: "'86 Celtics" },
            { name: 'Kevin McHale', eraTeam: "'86 Celtics" },
            { name: 'Robert Parish', eraTeam: "'86 Celtics" },
        ]
    },
    {
        id: 't3_heat13', name: "'13 Miami Heat", drTarget: 88, tier: 3,
        flavor: "LeBron at his most complete. Wade still dangerous, Bosh the perfect spacer, shooters everywhere.",
        players: [
            { name: 'Mario Chalmers', eraTeam: "'13 Heat" },
            { name: 'Dwyane Wade', eraTeam: "'13 Heat" },
            { name: 'LeBron James', eraTeam: "'13 Heat" },
            { name: 'Chris Bosh', eraTeam: "'13 Heat" },
            { name: 'Ray Allen', eraTeam: "'13 Heat" },
        ]
    },
    {
        id: 't3_spurs14', name: "'14 San Antonio Spurs", drTarget: 86, tier: 3,
        flavor: "The Beautiful Game. The ball never stopped moving. They didn't beat Miami — they humiliated them.",
        players: [
            { name: 'Patty Mills', eraTeam: "'14 Spurs" },
            { name: 'Danny Green', eraTeam: "'14 Spurs" },
            { name: 'Kawhi Leonard', eraTeam: "'14 Spurs" },
            { name: 'Boris Diaw', eraTeam: "'14 Spurs" },
            { name: 'Tiago Splitter', eraTeam: "'14 Spurs" },
        ]
    },
    {
        id: 't3_celtics08', name: "'08 Boston Celtics", drTarget: 85, tier: 3,
        flavor: "The Big Three arrived and the league-best defense followed. Three Hall of Famers, one goal.",
        players: [
            { name: 'Rajon Rondo', eraTeam: "'08 Celtics" },
            { name: 'Ray Allen', eraTeam: "'08 Celtics" },
            { name: 'Paul Pierce', eraTeam: "'08 Celtics" },
            { name: 'Kevin Garnett', eraTeam: "'08 Celtics" },
            { name: 'James Posey', eraTeam: "'08 Celtics" },
        ]
    },
    {
        id: 't3_cavs16', name: "'16 Cleveland Cavaliers", drTarget: 86, tier: 3,
        flavor: "Down 3-1, then immortal. LeBron and Kyrie traded haymakers with a 73-win machine and won.",
        players: [
            { name: 'Kyrie Irving', eraTeam: "'16 Cavs" },
            { name: 'J.R. Smith', eraTeam: "'16 Cavs" },
            { name: 'LeBron James', eraTeam: "'16 Cavs" },
            { name: 'Kevin Love', eraTeam: "'16 Cavs" },
            { name: 'Tristan Thompson', eraTeam: "'16 Cavs" },
        ]
    },
    {
        id: 't3_nuggets23', name: "'23 Denver Nuggets", drTarget: 83, tier: 3,
        flavor: "Jokic ran the most unstoppable two-man game in the sport. The whole offense flowed through a genius.",
        players: [
            { name: 'Jamal Murray', eraTeam: "'23 Nuggets" },
            { name: 'Kentavious Caldwell-Pope', eraTeam: "'23 Nuggets" },
            { name: 'Michael Porter Jr.', eraTeam: "'23 Nuggets" },
            { name: 'Aaron Gordon', eraTeam: "'23 Nuggets" },
            { name: 'Nikola Jokic', eraTeam: "'23 Nuggets" },
        ]
    },
    {
        id: 't3_celtics24', name: "'24 Boston Celtics", drTarget: 85, tier: 3,
        flavor: "The most complete roster of the modern era. Two stars, elite spacing, two-way wings, a unicorn center.",
        players: [
            { name: 'Jrue Holiday', eraTeam: "'24 Celtics" },
            { name: 'Derrick White', eraTeam: "'24 Celtics" },
            { name: 'Jaylen Brown', eraTeam: "'24 Celtics" },
            { name: 'Jayson Tatum', eraTeam: "'24 Celtics" },
            { name: 'Kristaps Porzingis', eraTeam: "'24 Celtics" },
        ]
    },
    {
        id: 't3_rockets94', name: "'94 Houston Rockets", drTarget: 84, tier: 3,
        flavor: "Hakeem's coronation. The Dream Shake was a cheat code and the defense was suffocating.",
        players: [
            { name: 'Kenny Smith', eraTeam: "'94 Rockets" },
            { name: 'Vernon Maxwell', eraTeam: "'94 Rockets" },
            { name: 'Robert Horry', eraTeam: "'95 Rockets" },
            { name: 'Otis Thorpe', eraTeam: "'94 Rockets" },
            { name: 'Hakeem Olajuwon', eraTeam: "'94 Rockets" },
        ]
    },
    {
        id: 't3_thunder25', name: "'25 Oklahoma City Thunder", drTarget: 83, tier: 3,
        flavor: "Length, switching, and an MVP scoring machine. The deepest, most disruptive defense in the league.",
        players: [
            { name: 'Shai Gilgeous-Alexander', eraTeam: "'25 Thunder" },
            { name: 'Lu Dort', eraTeam: "'25 Thunder" },
            { name: 'Jalen Williams', eraTeam: "'25 Thunder" },
            { name: 'Chet Holmgren', eraTeam: "'25 Thunder" },
            { name: 'Isaiah Hartenstein', eraTeam: "'25 Thunder" },
        ]
    },
    {
        id: 't3_lakers20', name: "'20 Los Angeles Lakers", drTarget: 85, tier: 3,
        flavor: "LeBron and AD bulldozed the bubble. Size, switching, and the best player on the floor every night.",
        players: [
            { name: 'LeBron James', eraTeam: "'20 Lakers" },
            { name: 'Kentavious Caldwell-Pope', eraTeam: "'20 Lakers" },
            { name: 'Danny Green', eraTeam: "'20 Lakers" },
            { name: 'Anthony Davis', eraTeam: "'20 Lakers" },
            { name: 'Dwight Howard', eraTeam: "'20 Lakers" },
        ]
    },
    {
        id: 't2_knicks25', name: "'25 New York Knicks", drTarget: 75, tier: 2,
        flavor: "Brunson's bullies. Tough, switchable, and absolutely relentless on the offensive glass.",
        players: [
            { name: 'Jalen Brunson', eraTeam: "'25 Knicks" },
            { name: 'Josh Hart', eraTeam: "'25 Knicks" },
            { name: 'Mikal Bridges', eraTeam: "'25 Knicks" },
            { name: 'OG Anunoby', eraTeam: "'25 Knicks" },
            { name: 'Karl-Anthony Towns', eraTeam: "'25 Knicks" },
        ]
    },
    {
        id: 't3_bucks21', name: "'21 Milwaukee Bucks", drTarget: 83, tier: 3,
        flavor: "The Greek Freak imposed his will and the Block sealed it. Brute force with just enough shooting.",
        players: [
            { name: 'Jrue Holiday', eraTeam: "'21 Bucks" },
            { name: 'Khris Middleton', eraTeam: "'21 Bucks" },
            { name: 'P.J. Tucker', eraTeam: "'21 Bucks" },
            { name: 'Giannis Antetokounmpo', eraTeam: "'21 Bucks" },
            { name: 'Brook Lopez', eraTeam: "'21 Bucks" },
        ]
    },

    // ──────────────────── TIER 4 — MEGA SQUADS (DR 94–98) ──────────────────────
    {
        id: 't4_pantheon', name: "The Pantheon", drTarget: 96, tier: 4,
        flavor: "The five greatest peak seasons in NBA history on one floor. This isn't a team. It's a nightmare.",
        players: [
            { name: 'Stephen Curry', eraTeam: "'16 Warriors" },
            { name: 'Michael Jordan', eraTeam: "'96 Bulls" },
            { name: 'LeBron James', eraTeam: "'13 Heat" },
            { name: 'Tim Duncan', eraTeam: "'03 Spurs" },
            { name: "Shaquille O'Neal", eraTeam: "'00 Lakers" },
        ]
    },
    {
        id: 't4_dreamteam', name: "The Dream Team '92", drTarget: 94, tier: 4,
        flavor: "Magic, Jordan, Bird, Barkley, Robinson. The most famous basketball team ever assembled. No mercy.",
        players: [
            { name: 'Magic Johnson', eraTeam: "'87 Lakers" },
            { name: 'Michael Jordan', eraTeam: "'91 Bulls" },
            { name: 'Larry Bird', eraTeam: "'86 Celtics" },
            { name: 'Charles Barkley', eraTeam: "'93 Suns" },
            { name: 'David Robinson', eraTeam: "'95 Spurs" },
        ]
    },
    {
        id: 't4_avengers', name: "The Avengers '24", drTarget: 90, tier: 4,
        flavor: "A superteam of modern firepower. Three knockdown shooters, a generational wing, and an MVP center.",
        players: [
            { name: 'Stephen Curry', eraTeam: "'16 Warriors" },
            { name: 'Devin Booker', eraTeam: "'25 Suns" },
            { name: 'LeBron James', eraTeam: "'18 Cavs" },
            { name: 'Kevin Durant', eraTeam: "'17 Warriors" },
            { name: 'Joel Embiid', eraTeam: "'24 76ers" },
        ]
    },
    {
        id: 't4_global', name: "Global Threat", drTarget: 89, tier: 4,
        flavor: "An international all-world five. The most skilled passing, scoring, and rim protection on Earth.",
        players: [
            { name: 'Shai Gilgeous-Alexander', eraTeam: "'25 Thunder" },
            { name: 'Manu Ginobili', eraTeam: "'05 Spurs" },
            { name: 'Toni Kukoc', eraTeam: "'96 Bulls" },
            { name: 'Giannis Antetokounmpo', eraTeam: "'21 Bucks" },
            { name: 'Victor Wembanyama', eraTeam: "'26 Spurs" },
        ]
    },
    {
        id: 't4_redeem', name: "The Redeem Team '08", drTarget: 89, tier: 4,
        flavor: "Star-spangled vengeance. Speed, length, and a closer in Kobe who refused to lose a single game.",
        players: [
            { name: 'Chris Paul', eraTeam: "'15 Clippers" },
            { name: 'Kobe Bryant', eraTeam: "'06 Lakers" },
            { name: 'Dwyane Wade', eraTeam: "'06 Heat" },
            { name: 'LeBron James', eraTeam: "'09 Cavs" },
            { name: 'Dwight Howard', eraTeam: "'10 Magic" },
        ]
    },
    {
        id: 't4_ironcurtain', name: "Iron Curtain", drTarget: 90, tier: 4,
        flavor: "A defensive Voltron of stars who also lock down. The best two-way roster ever constructed.",
        players: [
            { name: 'Gary Payton', eraTeam: "'96 SuperSonics" },
            { name: 'Kobe Bryant', eraTeam: "'01 Lakers" },
            { name: 'Kawhi Leonard', eraTeam: "'14 Spurs" },
            { name: 'Kevin Garnett', eraTeam: "'08 Celtics" },
            { name: 'Hakeem Olajuwon', eraTeam: "'94 Rockets" },
        ]
    },
    {
        id: 't4_modernstandard', name: "Modern Standard", drTarget: 91, tier: 4,
        flavor: "If you built the perfect 2020s contender from scratch: spacing, switching, shot creation, a unicorn.",
        players: [
            { name: 'Luka Doncic', eraTeam: "'24 Mavericks" },
            { name: 'Stephen Curry', eraTeam: "'17 Warriors" },
            { name: 'Kawhi Leonard', eraTeam: "'19 Raptors" },
            { name: 'Giannis Antetokounmpo', eraTeam: "'21 Bucks" },
            { name: 'Victor Wembanyama', eraTeam: "'26 Spurs" },
        ]
    },
    {
        id: 't4_euroclinic', name: "Euro Clinic", drTarget: 89, tier: 4,
        flavor: "Footwork, passing, and IQ from another planet. They will pick apart any scheme you dare to show.",
        players: [
            { name: 'Luka Doncic', eraTeam: "'24 Mavericks" },
            { name: 'Manu Ginobili', eraTeam: "'05 Spurs" },
            { name: 'Dirk Nowitzki', eraTeam: "'11 Mavericks" },
            { name: 'Pau Gasol', eraTeam: "'09 Lakers" },
            { name: 'Nikola Jokic', eraTeam: "'23 Nuggets" },
        ]
    },
];
