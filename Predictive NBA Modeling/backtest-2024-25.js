// ============================================================================
// BACKTEST-2024-25.JS — second validation run, one season earlier: predict
// the 2024-25 season for all 30 teams using ONLY real 2023-24 starting-five
// stats, compare to actual 2024-25 records. Uses the SAME refit formula as
// backtest-2025-26.js (no re-tuning here — this is an out-of-sample check
// on a season the formula was NOT calibrated against).
//
// Delta convention (flipped from backtest-2025-26.js on request): here
// delta = actual - predicted, so a NEGATIVE delta means the model
// predicted HIGHER than what actually happened (overrated the team), and a
// POSITIVE delta means the model predicted LOWER (underrated the team).
//
// Run: `node backtest-2024-25.js` from this folder.
// ============================================================================

const { projectSeason } = require('./projection-model.js');

const teams = {
  Hawks: [
    { name:'Trae Young', usg:26.0, ts:58.5, ws:0.140, off:39, def:24, arch:['Shot Creator'] },
    { name:'Dejounte Murray', usg:24.0, ts:54.0, ws:0.110, off:34, def:32, arch:['Shot Creator'] },
    { name:'DeAndre Hunter', usg:19.0, ts:57.0, ws:0.110, off:29, def:33, arch:['3&D Wing'] },
    { name:'Jalen Johnson', usg:18.0, ts:55.0, ws:0.110, off:28, def:33, arch:['Secondary Playmaker'] },
    { name:'Clint Capela', usg:14.0, ts:62.0, ws:0.140, off:26, def:38, arch:['Rim Runner'] },
  ],
  Celtics: [
    { name:'Jrue Holiday', usg:14.0, ts:58.0, ws:0.140, off:27, def:36, arch:['Secondary Playmaker'] },
    { name:'Derrick White', usg:18.0, ts:58.0, ws:0.150, off:31, def:36, arch:['3&D Wing'] },
    { name:'Jaylen Brown', usg:28.9, ts:58.0, ws:0.140, off:43, def:35, arch:['Shot Creator'] },
    { name:'Jayson Tatum', usg:30.1, ts:60.4, ws:0.210, off:46, def:38, arch:['Elite Shot Creator'] },
    { name:'Kristaps Porzingis', usg:24.0, ts:60.0, ws:0.150, off:39, def:38, arch:['Stretch Big'] },
  ],
  Nets: [
    { name:'Spencer Dinwiddie', usg:20.0, ts:54.0, ws:0.080, off:28, def:26, arch:['Secondary Playmaker'] },
    { name:'Mikal Bridges', usg:23.8, ts:55.0, ws:0.090, off:34, def:33, arch:['3&D Wing'] },
    { name:'Cam Johnson', usg:19.0, ts:58.0, ws:0.110, off:31, def:30, arch:['3&D Wing'] },
    { name:'Dorian Finney-Smith', usg:13.0, ts:57.0, ws:0.100, off:24, def:35, arch:['3&D Wing'] },
    { name:'Nic Claxton', usg:14.0, ts:62.0, ws:0.140, off:26, def:40, arch:['Rim Runner'] },
  ],
  Hornets: [
    { name:'LaMelo Ball', usg:31.0, ts:54.0, ws:0.070, off:36, def:22, arch:['Shot Creator'] },
    { name:'Terry Rozier', usg:24.0, ts:55.0, ws:0.090, off:33, def:26, arch:['Shot Creator'] },
    { name:'Brandon Miller', usg:22.0, ts:53.0, ws:0.070, off:32, def:28, arch:['Shot Creator'] },
    { name:'Miles Bridges', usg:24.2, ts:55.0, ws:0.090, off:35, def:30, arch:['Shot Creator'] },
    { name:'Mark Williams', usg:19.0, ts:62.0, ws:0.130, off:31, def:36, arch:['Post Scorer'] },
  ],
  Bulls: [
    { name:'Coby White', usg:22.0, ts:56.0, ws:0.130, off:33, def:26, arch:['Shot Creator'] },
    { name:'Ayo Dosunmu', usg:17.0, ts:58.0, ws:0.110, off:27, def:33, arch:['Secondary Playmaker'] },
    { name:'DeMar DeRozan', usg:27.0, ts:56.0, ws:0.110, off:38, def:26, arch:['Shot Creator'] },
    { name:'Patrick Williams', usg:15.0, ts:54.0, ws:0.070, off:24, def:33, arch:['3&D Wing'] },
    { name:'Nikola Vucevic', usg:24.0, ts:54.0, ws:0.110, off:33, def:30, arch:['Post Scorer'] },
  ],
  Cavaliers: [
    { name:'Darius Garland', usg:24.0, ts:56.0, ws:0.110, off:32, def:26, arch:['Shot Creator'] },
    { name:'Donovan Mitchell', usg:32.0, ts:58.0, ws:0.180, off:43, def:32, arch:['Shot Creator'] },
    { name:'Max Strus', usg:16.0, ts:58.0, ws:0.090, off:25, def:32, arch:['3&D Wing'] },
    { name:'Evan Mobley', usg:19.0, ts:59.0, ws:0.150, off:31, def:42, arch:['Two-Way Anchor'] },
    { name:'Jarrett Allen', usg:17.0, ts:66.0, ws:0.190, off:29, def:40, arch:['Rim Runner'] },
  ],
  Mavericks: [
    { name:'Luka Doncic', usg:37.0, ts:61.0, ws:0.260, off:48, def:26, arch:['Generational Playmaker'] },
    { name:'Kyrie Irving', usg:29.0, ts:60.0, ws:0.170, off:42, def:28, arch:['Elite Shot Creator'] },
    { name:'Derrick Jones Jr.', usg:11.0, ts:63.0, ws:0.090, off:22, def:37, arch:['3&D Wing'] },
    { name:'PJ Washington', usg:18.0, ts:58.0, ws:0.090, off:28, def:33, arch:['3&D Wing'] },
    { name:'Dereck Lively II', usg:13.0, ts:70.0, ws:0.190, off:25, def:38, arch:['Rim Runner'] },
  ],
  Nuggets: [
    { name:'Jamal Murray', usg:25.0, ts:57.0, ws:0.130, off:36, def:28, arch:['Elite Shot Creator'] },
    { name:'Kentavious Caldwell-Pope', usg:14.0, ts:59.0, ws:0.140, off:26, def:36, arch:['3&D Wing'] },
    { name:'Michael Porter Jr.', usg:19.0, ts:60.0, ws:0.120, off:32, def:30, arch:['Off-Ball Sniper'] },
    { name:'Aaron Gordon', usg:16.0, ts:62.0, ws:0.150, off:30, def:36, arch:['3&D Wing'] },
    { name:'Nikola Jokic', usg:30.0, ts:63.7, ws:0.320, off:48, def:34, arch:['Generational Playmaker'] },
  ],
  Pistons: [
    { name:'Cade Cunningham', usg:29.0, ts:53.0, ws:0.030, off:38, def:28, arch:['Elite Shot Creator'] },
    { name:'Jaden Ivey', usg:22.0, ts:54.0, ws:0.030, off:32, def:26, arch:['Shot Creator'] },
    { name:'Ausar Thompson', usg:14.0, ts:55.0, ws:0.020, off:22, def:38, arch:['3&D Wing'] },
    { name:'Isaiah Stewart', usg:14.0, ts:56.0, ws:0.060, off:24, def:36, arch:['Enforcer'] },
    { name:'Jalen Duren', usg:15.0, ts:60.0, ws:0.080, off:26, def:36, arch:['Rim Runner'] },
  ],
  Warriors: [
    { name:'Stephen Curry', usg:31.0, ts:63.0, ws:0.230, off:46, def:28, arch:['Off-Ball Sniper','Shot Creator'] },
    { name:'Klay Thompson', usg:22.0, ts:57.0, ws:0.080, off:32, def:28, arch:['Off-Ball Sniper'] },
    { name:'Andrew Wiggins', usg:18.0, ts:54.0, ws:0.060, off:26, def:32, arch:['3&D Wing'] },
    { name:'Draymond Green', usg:13.0, ts:58.0, ws:0.100, off:22, def:40, arch:['Enforcer'] },
    { name:'Kevon Looney', usg:10.0, ts:62.0, ws:0.110, off:18, def:35, arch:['Rim Runner'] },
  ],
  Rockets: [
    { name:'Fred VanVleet', usg:22.9, ts:54.8, ws:0.100, off:30, def:28, arch:['Secondary Playmaker'] },
    { name:'Jalen Green', usg:28.6, ts:54.0, ws:0.060, off:36, def:26, arch:['Shot Creator'] },
    { name:'Dillon Brooks', usg:18.5, ts:53.0, ws:0.070, off:26, def:38, arch:['Lockdown Defender'] },
    { name:'Jabari Smith Jr.', usg:18.0, ts:56.0, ws:0.090, off:26, def:36, arch:['3&D Wing'] },
    { name:'Alperen Sengun', usg:26.5, ts:58.5, ws:0.150, off:36, def:32, arch:['Post Scorer','Secondary Playmaker'] },
  ],
  Pacers: [
    { name:'Tyrese Haliburton', usg:24.5, ts:62.0, ws:0.190, off:38, def:26, arch:['Playmaker'] },
    { name:'Buddy Hield', usg:19.0, ts:58.0, ws:0.090, off:29, def:24, arch:['Off-Ball Sniper'] },
    { name:'Aaron Nesmith', usg:16.5, ts:62.5, ws:0.140, off:27, def:36, arch:['3&D Wing'] },
    { name:'Pascal Siakam', usg:24.0, ts:58.0, ws:0.150, off:36, def:32, arch:['Shot Creator'] },
    { name:'Myles Turner', usg:18.5, ts:61.0, ws:0.150, off:30, def:40, arch:['Stretch Big'] },
  ],
  Clippers: [
    { name:'James Harden', usg:24.0, ts:58.0, ws:0.150, off:35, def:26, arch:['Playmaker'] },
    { name:'Norman Powell', usg:20.0, ts:60.0, ws:0.130, off:32, def:28, arch:['Off-Ball Sniper'] },
    { name:'Paul George', usg:26.0, ts:58.5, ws:0.170, off:39, def:36, arch:['Elite 3&D Wing'] },
    { name:'Kawhi Leonard', usg:28.5, ts:61.0, ws:0.220, off:44, def:38, arch:['Elite 3&D Wing'] },
    { name:'Ivica Zubac', usg:16.0, ts:64.0, ws:0.160, off:29, def:40, arch:['Rim Runner'] },
  ],
  Lakers: [
    { name:"D'Angelo Russell", usg:22.0, ts:59.5, ws:0.130, off:32, def:24, arch:['Secondary Playmaker'] },
    { name:'Austin Reaves', usg:19.0, ts:61.0, ws:0.140, off:31, def:28, arch:['Shot Creator'] },
    { name:'Rui Hachimura', usg:17.0, ts:63.0, ws:0.140, off:28, def:28, arch:['Stretch Big'] },
    { name:'LeBron James', usg:30.5, ts:63.0, ws:0.220, off:46, def:36, arch:['Generational Playmaker'] },
    { name:'Anthony Davis', usg:28.0, ts:59.5, ws:0.200, off:42, def:42, arch:['Elite Post Scorer'] },
  ],
  Grizzlies: [
    { name:'Marcus Smart', usg:15.5, ts:52.0, ws:0.080, off:24, def:36, arch:['Secondary Playmaker'] },
    { name:'Desmond Bane', usg:26.0, ts:58.5, ws:0.140, off:37, def:32, arch:['Off-Ball Sniper','Shot Creator'] },
    { name:'GG Jackson', usg:24.0, ts:52.5, ws:0.060, off:32, def:26, arch:['Shot Creator'] },
    { name:'Jaren Jackson Jr.', usg:29.0, ts:55.0, ws:0.130, off:37, def:40, arch:['Two-Way Anchor'] },
    { name:'Santi Aldama', usg:17.0, ts:58.0, ws:0.100, off:26, def:33, arch:['Stretch Big'] },
  ],
  Heat: [
    { name:'Kyle Lowry', usg:14.0, ts:54.0, ws:0.080, off:22, def:30, arch:['Secondary Playmaker'] },
    { name:'Tyler Herro', usg:28.0, ts:59.0, ws:0.130, off:37, def:24, arch:['Shot Creator'] },
    { name:'Jimmy Butler', usg:27.0, ts:59.0, ws:0.150, off:38, def:35, arch:['Elite Shot Creator'] },
    { name:'Caleb Martin', usg:15.0, ts:55.0, ws:0.080, off:24, def:33, arch:['3&D Wing'] },
    { name:'Bam Adebayo', usg:24.0, ts:57.0, ws:0.150, off:33, def:40, arch:['Two-Way Anchor'] },
  ],
  Bucks: [
    { name:'Damian Lillard', usg:28.8, ts:57.0, ws:0.150, off:38, def:26, arch:['Elite Shot Creator'] },
    { name:'Malik Beasley', usg:17.0, ts:59.0, ws:0.090, off:26, def:26, arch:['Off-Ball Sniper'] },
    { name:'Khris Middleton', usg:21.0, ts:56.0, ws:0.090, off:31, def:32, arch:['3&D Wing'] },
    { name:'Giannis Antetokounmpo', usg:36.4, ts:63.9, ws:0.280, off:48, def:42, arch:['Elite Enforcer','Post Scorer'] },
    { name:'Brook Lopez', usg:16.0, ts:63.0, ws:0.130, off:28, def:38, arch:['Rim Runner'] },
  ],
  Timberwolves: [
    { name:'Mike Conley', usg:13.0, ts:59.0, ws:0.110, off:20, def:28, arch:['Secondary Playmaker'] },
    { name:'Anthony Edwards', usg:28.3, ts:57.4, ws:0.180, off:41, def:32, arch:['Elite Shot Creator'] },
    { name:'Jaden McDaniels', usg:16.0, ts:57.0, ws:0.100, off:25, def:40, arch:['Elite Lockdown Defender'] },
    { name:'Karl-Anthony Towns', usg:24.0, ts:63.5, ws:0.200, off:39, def:32, arch:['Stretch Big','Post Scorer'] },
    { name:'Rudy Gobert', usg:15.0, ts:65.6, ws:0.200, off:26, def:44, arch:['Elite Rim Runner'] },
  ],
  Pelicans: [
    { name:'Jose Alvarado', usg:15.0, ts:57.0, ws:0.100, off:22, def:36, arch:['Secondary Playmaker'] },
    { name:'CJ McCollum', usg:24.0, ts:56.0, ws:0.110, off:34, def:24, arch:['Shot Creator'] },
    { name:'Brandon Ingram', usg:26.0, ts:58.0, ws:0.120, off:37, def:28, arch:['Shot Creator'] },
    { name:'Zion Williamson', usg:29.0, ts:60.0, ws:0.150, off:40, def:30, arch:['Elite Post Scorer'] },
    { name:'Jonas Valanciunas', usg:19.0, ts:59.0, ws:0.130, off:29, def:32, arch:['Post Scorer'] },
  ],
  Knicks: [
    { name:'Jalen Brunson', usg:30.0, ts:61.1, ws:0.200, off:44, def:28, arch:['Elite Shot Creator'] },
    { name:'Donte DiVincenzo', usg:18.0, ts:61.0, ws:0.140, off:30, def:33, arch:['Off-Ball Sniper'] },
    { name:'OG Anunoby', usg:19.0, ts:58.0, ws:0.120, off:29, def:38, arch:['Elite 3&D Wing'] },
    { name:'Josh Hart', usg:14.0, ts:53.0, ws:0.100, off:22, def:33, arch:['Glue Guy'] },
    { name:'Isaiah Hartenstein', usg:13.0, ts:63.0, ws:0.160, off:25, def:40, arch:['Rim Runner'] },
  ],
  Thunder: [
    { name:'Shai Gilgeous-Alexander', usg:33.4, ts:63.7, ws:0.245, off:47, def:34, arch:['Elite Shot Creator'] },
    { name:'Josh Giddey', usg:17.9, ts:54.8, ws:0.100, off:28, def:30, arch:['Secondary Playmaker'] },
    { name:'Luguentz Dort', usg:16.5, ts:56.0, ws:0.100, off:23, def:40, arch:['Elite Lockdown Defender'] },
    { name:'Jalen Williams', usg:21.6, ts:61.8, ws:0.170, off:35, def:34, arch:['Shot Creator'] },
    { name:'Chet Holmgren', usg:19.6, ts:63.5, ws:0.190, off:31, def:42, arch:['Two-Way Anchor'] },
  ],
  Magic: [
    { name:'Jalen Suggs', usg:16.0, ts:54.0, ws:0.105, off:25, def:35, arch:['Secondary Playmaker'] },
    { name:'Gary Harris', usg:13.0, ts:58.0, ws:0.110, off:21, def:35, arch:['3&D Wing'] },
    { name:'Franz Wagner', usg:23.0, ts:57.0, ws:0.115, off:35, def:33, arch:['Shot Creator'] },
    { name:'Paolo Banchero', usg:30.4, ts:54.7, ws:0.088, off:39, def:30, arch:['Elite Shot Creator'] },
    { name:'Wendell Carter Jr.', usg:17.0, ts:58.0, ws:0.130, off:26, def:33, arch:['Post Scorer'] },
  ],
  Sixers: [
    { name:'Tyrese Maxey', usg:29.8, ts:58.9, ws:0.157, off:41, def:28, arch:['Shot Creator'] },
    { name:"De'Anthony Melton", usg:15.0, ts:56.0, ws:0.100, off:23, def:33, arch:['3&D Wing'] },
    { name:'Nicolas Batum', usg:9.0, ts:58.0, ws:0.100, off:16, def:33, arch:['Glue Guy'] },
    { name:'Tobias Harris', usg:20.0, ts:58.0, ws:0.096, off:31, def:30, arch:['Post Scorer'] },
    { name:'Joel Embiid', usg:37.2, ts:64.9, ws:0.279, off:47, def:40, arch:['Elite Post Scorer'] },
  ],
  Suns: [
    { name:'Devin Booker', usg:29.5, ts:59.7, ws:0.130, off:41, def:28, arch:['Elite Shot Creator'] },
    { name:'Bradley Beal', usg:23.0, ts:59.0, ws:0.130, off:33, def:26, arch:['Shot Creator'] },
    { name:'Josh Okogie', usg:13.0, ts:54.0, ws:0.090, off:20, def:35, arch:['3&D Wing'] },
    { name:'Kevin Durant', usg:28.7, ts:63.1, ws:0.191, off:45, def:33, arch:['Elite Post Scorer'] },
    { name:'Jusuf Nurkic', usg:16.0, ts:54.0, ws:0.100, off:22, def:33, arch:['Rim Runner'] },
  ],
  Blazers: [
    { name:'Scoot Henderson', usg:24.0, ts:46.9, ws:-0.020, off:26, def:26, arch:['Secondary Playmaker'] },
    { name:'Anfernee Simons', usg:28.0, ts:54.0, ws:0.095, off:34, def:24, arch:['Shot Creator'] },
    { name:'Shaedon Sharpe', usg:22.0, ts:54.0, ws:0.055, off:29, def:30, arch:['3&D Wing'] },
    { name:'Jerami Grant', usg:24.7, ts:54.8, ws:0.081, off:32, def:30, arch:['3&D Wing'] },
    { name:'Deandre Ayton', usg:20.0, ts:59.0, ws:0.121, off:29, def:33, arch:['Post Scorer'] },
  ],
  Kings: [
    { name:"De'Aaron Fox", usg:28.5, ts:57.4, ws:0.155, off:38, def:28, arch:['Elite Shot Creator'] },
    { name:'Kevin Huerter', usg:14.7, ts:57.8, ws:0.091, off:24, def:28, arch:['Off-Ball Sniper'] },
    { name:'Harrison Barnes', usg:15.0, ts:59.5, ws:0.113, off:25, def:32, arch:['3&D Wing'] },
    { name:'Keegan Murray', usg:19.9, ts:58.7, ws:0.100, off:28, def:33, arch:['3&D Wing'] },
    { name:'Domantas Sabonis', usg:23.8, ts:63.7, ws:0.190, off:39, def:33, arch:['Post Scorer','Secondary Playmaker'] },
  ],
  Spurs: [
    { name:'Tre Jones', usg:16.2, ts:54.3, ws:0.100, off:24, def:32, arch:['Secondary Playmaker'] },
    { name:'Devin Vassell', usg:24.3, ts:55.0, ws:0.098, off:34, def:36, arch:['3&D Wing'] },
    { name:'Keldon Johnson', usg:20.4, ts:51.9, ws:0.050, off:28, def:28, arch:['Shot Creator'] },
    { name:'Jeremy Sochan', usg:16.5, ts:52.4, ws:0.062, off:24, def:34, arch:['3&D Wing'] },
    { name:'Victor Wembanyama', usg:26.4, ts:55.0, ws:0.126, off:34, def:44, arch:['Elite Post Scorer'] },
  ],
  Raptors: [
    { name:'Immanuel Quickley', usg:24.1, ts:56.5, ws:0.130, off:34, def:28, arch:['Secondary Playmaker'] },
    { name:'RJ Barrett', usg:22.3, ts:53.7, ws:0.080, off:31, def:28, arch:['Shot Creator'] },
    { name:'Scottie Barnes', usg:24.0, ts:54.0, ws:0.100, off:33, def:36, arch:['Elite 3&D Wing'] },
    { name:'Chris Boucher', usg:19.1, ts:56.0, ws:0.100, off:27, def:30, arch:['Rim Runner'] },
    { name:'Jakob Poeltl', usg:16.0, ts:65.0, ws:0.150, off:27, def:40, arch:['Rim Runner'] },
  ],
  Jazz: [
    { name:'Keyonte George', usg:22.0, ts:51.8, ws:0.015, off:25, def:24, arch:['Shot Creator'] },
    { name:'Collin Sexton', usg:24.2, ts:55.0, ws:0.080, off:32, def:22, arch:['Shot Creator'] },
    { name:'Lauri Markkanen', usg:28.2, ts:61.0, ws:0.150, off:41, def:30, arch:['Elite Shot Creator','Stretch Big'] },
    { name:'Taylor Hendricks', usg:16.0, ts:51.0, ws:0.050, off:20, def:32, arch:['3&D Wing'] },
    { name:'Walker Kessler', usg:15.0, ts:66.0, ws:0.150, off:26, def:42, arch:['Elite Rim Runner'] },
  ],
  Wizards: [
    { name:'Tyus Jones', usg:16.5, ts:57.0, ws:0.130, off:24, def:28, arch:['Secondary Playmaker'] },
    { name:'Jordan Poole', usg:26.0, ts:51.8, ws:0.020, off:31, def:22, arch:['Shot Creator'] },
    { name:'Deni Avdija', usg:20.0, ts:56.0, ws:0.080, off:28, def:33, arch:['Secondary Playmaker'] },
    { name:'Kyle Kuzma', usg:28.0, ts:52.5, ws:0.050, off:32, def:26, arch:['Shot Creator'] },
    { name:'Daniel Gafford', usg:16.0, ts:66.0, ws:0.150, off:26, def:36, arch:['Rim Runner'] },
  ],
};

const actual = {
  Hawks: 40, Celtics: 61, Nets: 26, Hornets: 19, Bulls: 39,
  Cavaliers: 64, Mavericks: 39, Nuggets: 50, Pistons: 44, Warriors: 48,
  Rockets: 52, Pacers: 50, Clippers: 50, Lakers: 50, Grizzlies: 48,
  Heat: 37, Bucks: 48, Timberwolves: 49, Pelicans: 21, Knicks: 51,
  Thunder: 68, Magic: 41, Sixers: 24, Suns: 36, Blazers: 36,
  Kings: 40, Spurs: 34, Raptors: 30, Jazz: 17, Wizards: 18,
};

const positions = ['PG', 'SG', 'SF', 'PF', 'C'];
const results = [];
for (const [team, roster] of Object.entries(teams)) {
  const rosterObj = {};
  roster.forEach((p, i) => { rosterObj[positions[i]] = p; });
  const proj = projectSeason(rosterObj);
  const predicted = proj.expectedWins;
  const act = actual[team];
  // FLIPPED convention: delta = actual - predicted. Negative = model
  // predicted HIGHER than what actually happened (overrated the team).
  results.push({ team, predicted, actual: act, delta: act - predicted, dr: proj.dominanceRating });
}

results.sort((a, b) => Math.abs(a.delta) - Math.abs(b.delta));

console.log('Team'.padEnd(14), 'Predicted'.padEnd(10), 'Actual'.padEnd(8), 'Delta'.padEnd(8), 'DR');
let sumAbsDelta = 0, sumDelta = 0;
results.forEach(r => {
  console.log(r.team.padEnd(14), String(r.predicted).padEnd(10), String(r.actual).padEnd(8), (r.delta>0?'+':'')+r.delta.toString().padEnd(7), r.dr);
  sumAbsDelta += Math.abs(r.delta);
  sumDelta += r.delta;
});
console.log('\nMean Absolute Error (wins):', (sumAbsDelta/results.length).toFixed(2));
console.log('Mean Signed Error (bias):', (sumDelta/results.length).toFixed(2), '(negative = model runs HIGH on average / overrates teams)');
console.log('Teams within 5 wins:', results.filter(r => Math.abs(r.delta) <= 5).length, '/', results.length);
console.log('Teams within 10 wins:', results.filter(r => Math.abs(r.delta) <= 10).length, '/', results.length);
