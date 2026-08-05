// ============================================================================
// BACKTEST-2025-26.JS — validation run: predict the 2025-26 season for all
// 30 teams using ONLY real 2024-25 starting-five stats, compare to actual
// 2025-26 records. This is what projection-model.js's Win-Loss formula was
// refit against (see the header comment in that file for the full story:
// original formula had a -21.5 win systematic bias; refit via OLS regression
// on totalOff/totalDef dropped that to a ~0 bias, 8.8 win MAE, R²=0.42).
//
// Run: `node backtest-2025-26.js` from this folder.
//
// Data quality note: usg/ts/ws below are drawn from real 2024-25 stats where
// public sources surfaced them; some (especially role players' USG%/WS/48)
// are reasonable estimates where search results returned "not found" —
// flagged as approximate in the original research pass. off/def are
// hand-calibrated to the same internal scale used throughout this model
// (there's no public "off/def rating" to look up — see projection-model.js).
// A few rosters (Nets, Hornets, Lakers, Bulls, Pelicans) had heavy in-season
// trades in 2024-25, so "the starting five" is the most-used combination,
// not a full-season constant — noted per-team in the original research.
// ============================================================================

const { projectSeason } = require('./projection-model.js');

const teams = {
  Hawks: [
    { name:'Trae Young', usg:28.5, ts:55.6, ws:0.135, off:38, def:24, arch:['Shot Creator'] },
    { name:'Dyson Daniels', usg:16.5, ts:54.0, ws:0.150, off:26, def:40, arch:['3&D Wing'] },
    { name:'DeAndre Hunter', usg:23.0, ts:59.5, ws:0.140, off:35, def:33, arch:['3&D Wing'] },
    { name:'Jalen Johnson', usg:21.5, ts:55.0, ws:0.130, off:33, def:33, arch:['Secondary Playmaker'] },
    { name:'Clint Capela', usg:14.0, ts:63.0, ws:0.150, off:26, def:38, arch:['Rim Runner'] },
  ],
  Celtics: [
    { name:'Jrue Holiday', usg:14.5, ts:58.0, ws:0.140, off:28, def:36, arch:['Secondary Playmaker'] },
    { name:'Derrick White', usg:19.0, ts:59.0, ws:0.170, off:32, def:36, arch:['3&D Wing'] },
    { name:'Jaylen Brown', usg:27.0, ts:56.0, ws:0.130, off:42, def:35, arch:['Shot Creator'] },
    { name:'Jayson Tatum', usg:29.0, ts:57.0, ws:0.200, off:44, def:38, arch:['Elite Shot Creator'] },
    { name:'Kristaps Porzingis', usg:24.0, ts:59.0, ws:0.110, off:38, def:38, arch:['Stretch Big'] },
  ],
  Nets: [
    { name:'Dennis Schroder', usg:22.0, ts:54.0, ws:0.070, off:30, def:26, arch:['Secondary Playmaker'] },
    { name:'Cam Thomas', usg:31.0, ts:54.5, ws:0.060, off:36, def:22, arch:['Shot Creator'] },
    { name:'Cameron Johnson', usg:21.0, ts:59.0, ws:0.130, off:33, def:30, arch:['3&D Wing'] },
    { name:'Dorian Finney-Smith', usg:13.0, ts:59.0, ws:0.110, off:25, def:35, arch:['3&D Wing'] },
    { name:'Nic Claxton', usg:14.5, ts:62.5, ws:0.140, off:27, def:40, arch:['Rim Runner'] },
  ],
  Hornets: [
    { name:'LaMelo Ball', usg:32.0, ts:54.0, ws:0.030, off:36, def:22, arch:['Shot Creator'] },
    { name:'Josh Green', usg:14.0, ts:58.0, ws:0.080, off:24, def:33, arch:['3&D Wing'] },
    { name:'Brandon Miller', usg:26.0, ts:54.0, ws:0.060, off:36, def:28, arch:['Shot Creator'] },
    { name:'Miles Bridges', usg:25.0, ts:55.0, ws:0.090, off:36, def:30, arch:['Shot Creator'] },
    { name:'Mark Williams', usg:20.0, ts:64.0, ws:0.140, off:32, def:36, arch:['Post Scorer'] },
  ],
  Bulls: [
    { name:'Josh Giddey', usg:19.0, ts:55.0, ws:0.110, off:29, def:30, arch:['Secondary Playmaker'] },
    { name:'Coby White', usg:25.0, ts:55.5, ws:0.090, off:35, def:26, arch:['Shot Creator'] },
    { name:'Zach LaVine', usg:29.0, ts:58.0, ws:0.100, off:40, def:26, arch:['Shot Creator'] },
    { name:'Patrick Williams', usg:15.0, ts:55.0, ws:0.070, off:24, def:33, arch:['3&D Wing'] },
    { name:'Nikola Vucevic', usg:24.0, ts:56.5, ws:0.120, off:34, def:30, arch:['Post Scorer'] },
  ],
  Cavaliers: [
    { name:'Darius Garland', usg:24.0, ts:57.0, ws:0.130, off:33, def:26, arch:['Shot Creator'] },
    { name:'Donovan Mitchell', usg:29.0, ts:57.5, ws:0.150, off:40, def:32, arch:['Shot Creator'] },
    { name:'Max Strus', usg:15.0, ts:59.0, ws:0.090, off:25, def:32, arch:['3&D Wing'] },
    { name:'Evan Mobley', usg:22.0, ts:59.0, ws:0.170, off:33, def:42, arch:['Two-Way Anchor'] },
    { name:'Jarrett Allen', usg:16.0, ts:63.0, ws:0.150, off:27, def:40, arch:['Rim Runner'] },
  ],
  Mavericks: [
    { name:'Kyrie Irving', usg:29.0, ts:58.0, ws:0.150, off:40, def:28, arch:['Elite Shot Creator'] },
    { name:'Spencer Dinwiddie', usg:20.0, ts:55.0, ws:0.090, off:28, def:26, arch:['Secondary Playmaker'] },
    { name:'Klay Thompson', usg:20.0, ts:57.0, ws:0.090, off:30, def:28, arch:['Off-Ball Sniper'] },
    { name:'PJ Washington', usg:18.0, ts:55.0, ws:0.090, off:28, def:33, arch:['3&D Wing'] },
    { name:'Daniel Gafford', usg:15.0, ts:68.0, ws:0.150, off:26, def:38, arch:['Rim Runner'] },
  ],
  Nuggets: [
    { name:'Jamal Murray', usg:24.0, ts:58.0, ws:0.150, off:36, def:28, arch:['Elite Shot Creator'] },
    { name:'Christian Braun', usg:16.0, ts:66.5, ws:0.140, off:30, def:33, arch:['3&D Wing'] },
    { name:'Michael Porter Jr.', usg:22.0, ts:60.0, ws:0.130, off:35, def:30, arch:['Off-Ball Sniper'] },
    { name:'Aaron Gordon', usg:19.0, ts:60.0, ws:0.140, off:31, def:36, arch:['3&D Wing'] },
    { name:'Nikola Jokic', usg:30.0, ts:65.0, ws:0.300, off:48, def:34, arch:['Generational Playmaker'] },
  ],
  Pistons: [
    { name:'Cade Cunningham', usg:29.0, ts:57.0, ws:0.170, off:42, def:30, arch:['Elite Shot Creator'] },
    { name:'Tim Hardaway Jr.', usg:20.0, ts:57.0, ws:0.090, off:30, def:26, arch:['Off-Ball Sniper'] },
    { name:'Ausar Thompson', usg:16.0, ts:55.0, ws:0.100, off:24, def:38, arch:['3&D Wing'] },
    { name:'Tobias Harris', usg:19.0, ts:58.0, ws:0.100, off:30, def:30, arch:['Post Scorer'] },
    { name:'Jalen Duren', usg:17.0, ts:62.0, ws:0.150, off:28, def:38, arch:['Rim Runner'] },
  ],
  Warriors: [
    { name:'Stephen Curry', usg:28.0, ts:62.0, ws:0.200, off:44, def:28, arch:['Off-Ball Sniper','Shot Creator'] },
    { name:'Brandin Podziemski', usg:17.0, ts:55.0, ws:0.100, off:28, def:28, arch:['Secondary Playmaker'] },
    { name:'Moses Moody', usg:14.0, ts:57.0, ws:0.090, off:24, def:33, arch:['3&D Wing'] },
    { name:'Jimmy Butler', usg:24.0, ts:60.0, ws:0.180, off:36, def:35, arch:['Elite Shot Creator'] },
    { name:'Draymond Green', usg:14.0, ts:55.0, ws:0.130, off:22, def:40, arch:['Enforcer'] },
  ],
  Rockets: [
    { name:'Fred VanVleet', usg:24.0, ts:52.0, ws:0.100, off:28, def:28, arch:['Secondary Playmaker'] },
    { name:'Jalen Green', usg:28.0, ts:54.4, ws:0.090, off:36, def:26, arch:['Shot Creator'] },
    { name:'Dillon Brooks', usg:18.0, ts:55.5, ws:0.080, off:26, def:38, arch:['Lockdown Defender'] },
    { name:'Jabari Smith Jr.', usg:18.0, ts:54.0, ws:0.080, off:24, def:36, arch:['3&D Wing'] },
    { name:'Alperen Sengun', usg:27.0, ts:54.5, ws:0.150, off:34, def:32, arch:['Post Scorer','Secondary Playmaker'] },
  ],
  Pacers: [
    { name:'Tyrese Haliburton', usg:24.0, ts:58.0, ws:0.140, off:36, def:26, arch:['Playmaker'] },
    { name:'Andrew Nembhard', usg:15.0, ts:57.0, ws:0.100, off:24, def:33, arch:['Secondary Playmaker'] },
    { name:'Aaron Nesmith', usg:15.0, ts:62.0, ws:0.120, off:26, def:36, arch:['3&D Wing'] },
    { name:'Pascal Siakam', usg:24.0, ts:58.0, ws:0.130, off:36, def:32, arch:['Shot Creator'] },
    { name:'Myles Turner', usg:19.0, ts:61.0, ws:0.140, off:30, def:40, arch:['Stretch Big'] },
  ],
  Clippers: [
    { name:'James Harden', usg:28.0, ts:58.0, ws:0.160, off:38, def:26, arch:['Playmaker'] },
    { name:'Norman Powell', usg:24.0, ts:59.0, ws:0.130, off:36, def:28, arch:['Off-Ball Sniper'] },
    { name:'Derrick Jones Jr.', usg:13.0, ts:60.0, ws:0.080, off:22, def:38, arch:['3&D Wing'] },
    { name:'Kawhi Leonard', usg:27.0, ts:61.0, ws:0.160, off:40, def:38, arch:['Elite 3&D Wing'] },
    { name:'Ivica Zubac', usg:17.0, ts:63.0, ws:0.150, off:30, def:40, arch:['Rim Runner'] },
  ],
  Lakers: [
    { name:"D'Angelo Russell", usg:20.0, ts:56.0, ws:0.090, off:28, def:24, arch:['Secondary Playmaker'] },
    { name:'Austin Reaves', usg:22.0, ts:59.0, ws:0.130, off:34, def:28, arch:['Shot Creator'] },
    { name:'LeBron James', usg:29.0, ts:59.0, ws:0.180, off:44, def:36, arch:['Generational Playmaker'] },
    { name:'Rui Hachimura', usg:17.0, ts:60.0, ws:0.100, off:26, def:28, arch:['Stretch Big'] },
    { name:'Anthony Davis', usg:29.0, ts:58.0, ws:0.180, off:42, def:42, arch:['Elite Post Scorer'] },
  ],
  Grizzlies: [
    { name:'Ja Morant', usg:28.0, ts:54.0, ws:0.100, off:36, def:26, arch:['Elite Shot Creator'] },
    { name:'Desmond Bane', usg:23.0, ts:59.0, ws:0.130, off:34, def:32, arch:['Off-Ball Sniper','Shot Creator'] },
    { name:'Jaylen Wells', usg:15.0, ts:56.0, ws:0.080, off:22, def:33, arch:['3&D Wing'] },
    { name:'Jaren Jackson Jr.', usg:27.0, ts:57.0, ws:0.140, off:38, def:40, arch:['Two-Way Anchor'] },
    { name:'Zach Edey', usg:15.0, ts:58.0, ws:0.080, off:22, def:33, arch:['Rim Runner'] },
  ],
  Heat: [
    { name:'Terry Rozier', usg:21.5, ts:54.0, ws:0.060, off:26, def:26, arch:['Secondary Playmaker'] },
    { name:'Tyler Herro', usg:28.4, ts:58.5, ws:0.130, off:36, def:24, arch:['Shot Creator'] },
    { name:'Jaime Jaquez Jr.', usg:20.1, ts:54.8, ws:0.080, off:28, def:33, arch:['3&D Wing'] },
    { name:'Haywood Highsmith', usg:14.0, ts:55.0, ws:0.080, off:20, def:33, arch:['3&D Wing'] },
    { name:'Bam Adebayo', usg:25.1, ts:56.1, ws:0.140, off:34, def:40, arch:['Two-Way Anchor'] },
  ],
  Bucks: [
    { name:'Damian Lillard', usg:28.5, ts:58.5, ws:0.150, off:38, def:26, arch:['Elite Shot Creator'] },
    { name:'Gary Trent Jr.', usg:18.0, ts:55.0, ws:0.080, off:22, def:28, arch:['Off-Ball Sniper'] },
    { name:'Taurean Prince', usg:14.0, ts:55.0, ws:0.080, off:20, def:30, arch:['3&D Wing'] },
    { name:'Giannis Antetokounmpo', usg:34.9, ts:61.1, ws:0.250, off:48, def:42, arch:['Elite Enforcer','Post Scorer'] },
    { name:'Brook Lopez', usg:16.0, ts:58.0, ws:0.100, off:26, def:38, arch:['Rim Runner'] },
  ],
  Timberwolves: [
    { name:'Mike Conley', usg:14.4, ts:58.0, ws:0.100, off:20, def:28, arch:['Secondary Playmaker'] },
    { name:'Anthony Edwards', usg:30.0, ts:58.0, ws:0.160, off:42, def:32, arch:['Elite Shot Creator'] },
    { name:'Jaden McDaniels', usg:18.0, ts:58.0, ws:0.100, off:26, def:40, arch:['Elite Lockdown Defender'] },
    { name:'Julius Randle', usg:24.0, ts:56.0, ws:0.120, off:34, def:28, arch:['Shot Creator'] },
    { name:'Rudy Gobert', usg:14.0, ts:63.0, ws:0.160, off:24, def:44, arch:['Elite Rim Runner'] },
  ],
  Pelicans: [
    { name:'Dejounte Murray', usg:25.4, ts:55.0, ws:0.090, off:32, def:30, arch:['Shot Creator'] },
    { name:'CJ McCollum', usg:24.0, ts:55.0, ws:0.100, off:34, def:24, arch:['Shot Creator'] },
    { name:'Trey Murphy III', usg:22.0, ts:61.3, ws:0.130, off:36, def:28, arch:['Off-Ball Sniper'] },
    { name:'Zion Williamson', usg:28.0, ts:60.0, ws:0.150, off:40, def:30, arch:['Elite Post Scorer'] },
    { name:'Yves Missi', usg:14.0, ts:55.0, ws:0.060, off:20, def:30, arch:['Rim Runner'] },
  ],
  Knicks: [
    { name:'Jalen Brunson', usg:29.5, ts:58.6, ws:0.176, off:42, def:28, arch:['Elite Shot Creator'] },
    { name:'Mikal Bridges', usg:19.8, ts:55.8, ws:0.086, off:30, def:35, arch:['3&D Wing'] },
    { name:'OG Anunoby', usg:15.5, ts:58.0, ws:0.110, off:27, def:38, arch:['Elite 3&D Wing'] },
    { name:'Josh Hart', usg:15.9, ts:54.7, ws:0.130, off:25, def:33, arch:['Glue Guy'] },
    { name:'Karl-Anthony Towns', usg:25.7, ts:63.6, ws:0.205, off:42, def:32, arch:['Stretch Big','Post Scorer'] },
  ],
  Thunder: [
    { name:'Shai Gilgeous-Alexander', usg:32.7, ts:63.7, ws:0.290, off:48, def:34, arch:['Elite Shot Creator'] },
    { name:'Luguentz Dort', usg:15.0, ts:56.0, ws:0.100, off:22, def:40, arch:['Elite Lockdown Defender'] },
    { name:'Jalen Williams', usg:24.5, ts:61.4, ws:0.190, off:38, def:34, arch:['Shot Creator'] },
    { name:'Chet Holmgren', usg:24.0, ts:59.0, ws:0.160, off:32, def:42, arch:['Two-Way Anchor'] },
    { name:'Isaiah Hartenstein', usg:14.0, ts:61.0, ws:0.150, off:24, def:38, arch:['Rim Runner'] },
  ],
  Magic: [
    { name:'Jalen Suggs', usg:20.0, ts:54.0, ws:0.080, off:26, def:35, arch:['Secondary Playmaker'] },
    { name:'Kentavious Caldwell-Pope', usg:14.0, ts:57.0, ws:0.090, off:22, def:36, arch:['3&D Wing'] },
    { name:'Franz Wagner', usg:27.0, ts:54.0, ws:0.130, off:38, def:33, arch:['Shot Creator'] },
    { name:'Paolo Banchero', usg:31.0, ts:54.0, ws:0.120, off:40, def:30, arch:['Elite Shot Creator'] },
    { name:'Wendell Carter Jr.', usg:15.0, ts:57.0, ws:0.090, off:22, def:33, arch:['Post Scorer'] },
  ],
  Sixers: [
    { name:'Tyrese Maxey', usg:29.0, ts:57.0, ws:0.130, off:40, def:28, arch:['Shot Creator'] },
    { name:'Kelly Oubre Jr.', usg:20.0, ts:54.0, ws:0.090, off:26, def:32, arch:['3&D Wing'] },
    { name:'Paul George', usg:24.0, ts:50.0, ws:0.050, off:26, def:33, arch:['Elite 3&D Wing'] },
    { name:'Guerschon Yabusele', usg:18.0, ts:58.0, ws:0.100, off:24, def:30, arch:['Stretch Big'] },
    { name:'Andre Drummond', usg:14.0, ts:64.0, ws:0.100, off:20, def:35, arch:['Rim Runner'] },
  ],
  Suns: [
    { name:'Tyus Jones', usg:14.0, ts:58.0, ws:0.090, off:20, def:28, arch:['Secondary Playmaker'] },
    { name:'Bradley Beal', usg:21.0, ts:55.0, ws:0.080, off:30, def:26, arch:['Shot Creator'] },
    { name:'Devin Booker', usg:29.0, ts:59.0, ws:0.150, off:42, def:28, arch:['Elite Shot Creator'] },
    { name:'Kevin Durant', usg:28.0, ts:64.0, ws:0.200, off:46, def:33, arch:['Elite Post Scorer'] },
    { name:'Jusuf Nurkic', usg:14.0, ts:54.0, ws:0.060, off:18, def:33, arch:['Rim Runner'] },
  ],
  Blazers: [
    { name:'Scoot Henderson', usg:19.0, ts:48.0, ws:0.050, off:20, def:26, arch:['Secondary Playmaker'] },
    { name:'Anfernee Simons', usg:26.0, ts:56.0, ws:0.090, off:32, def:24, arch:['Shot Creator'] },
    { name:'Deni Avdija', usg:22.0, ts:55.0, ws:0.100, off:28, def:33, arch:['Secondary Playmaker'] },
    { name:'Jerami Grant', usg:20.0, ts:54.0, ws:0.080, off:26, def:30, arch:['3&D Wing'] },
    { name:'Deandre Ayton', usg:18.0, ts:59.0, ws:0.100, off:26, def:33, arch:['Post Scorer'] },
  ],
  Kings: [
    { name:"De'Aaron Fox", usg:30.0, ts:56.3, ws:0.130, off:40, def:28, arch:['Elite Shot Creator'] },
    { name:'Malik Monk', usg:25.5, ts:54.9, ws:0.090, off:30, def:24, arch:['Shot Creator'] },
    { name:'DeMar DeRozan', usg:26.0, ts:55.8, ws:0.100, off:35, def:26, arch:['Shot Creator'] },
    { name:'Keegan Murray', usg:19.2, ts:54.9, ws:0.083, off:24, def:33, arch:['3&D Wing'] },
    { name:'Domantas Sabonis', usg:23.0, ts:64.9, ws:0.180, off:38, def:33, arch:['Post Scorer','Secondary Playmaker'] },
  ],
  Spurs: [
    { name:"De'Aaron Fox", usg:29.0, ts:57.6, ws:0.150, off:38, def:30, arch:['Shot Creator'] },
    { name:'Stephon Castle', usg:20.0, ts:57.5, ws:0.130, off:31, def:35, arch:['Secondary Playmaker'] },
    { name:'Devin Vassell', usg:18.0, ts:57.4, ws:0.120, off:33, def:38, arch:['3&D Wing'] },
    { name:'Harrison Barnes', usg:15.5, ts:65.6, ws:0.100, off:28, def:32, arch:['3&D Wing'] },
    { name:'Victor Wembanyama', usg:32.2, ts:62.6, ws:0.220, off:40, def:46, arch:['Elite Post Scorer'] },
  ],
  Raptors: [
    { name:'Immanuel Quickley', usg:20.7, ts:57.6, ws:0.100, off:30, def:28, arch:['Secondary Playmaker'] },
    { name:'RJ Barrett', usg:25.0, ts:54.7, ws:0.090, off:34, def:28, arch:['Shot Creator'] },
    { name:'Scottie Barnes', usg:27.0, ts:60.0, ws:0.140, off:36, def:38, arch:['Elite 3&D Wing'] },
    { name:'Gradey Dick', usg:20.0, ts:55.0, ws:0.080, off:24, def:30, arch:['Off-Ball Sniper'] },
    { name:'Jakob Poeltl', usg:18.7, ts:64.0, ws:0.130, off:28, def:40, arch:['Rim Runner'] },
  ],
  Jazz: [
    { name:'Collin Sexton', usg:34.1, ts:61.1, ws:0.100, off:36, def:22, arch:['Shot Creator'] },
    { name:'Keyonte George', usg:28.0, ts:53.9, ws:0.070, off:28, def:24, arch:['Shot Creator'] },
    { name:'Lauri Markkanen', usg:25.0, ts:60.7, ws:0.120, off:38, def:30, arch:['Elite Shot Creator','Stretch Big'] },
    { name:'John Collins', usg:19.4, ts:63.2, ws:0.120, off:32, def:33, arch:['Post Scorer'] },
    { name:'Walker Kessler', usg:15.1, ts:70.4, ws:0.140, off:26, def:42, arch:['Elite Rim Runner'] },
  ],
  Wizards: [
    { name:'Bub Carrington', usg:18.0, ts:53.0, ws:0.060, off:20, def:26, arch:['Secondary Playmaker'] },
    { name:'Jordan Poole', usg:28.0, ts:59.1, ws:0.090, off:34, def:22, arch:['Shot Creator'] },
    { name:'Bilal Coulibaly', usg:18.0, ts:53.0, ws:0.070, off:22, def:33, arch:['3&D Wing'] },
    { name:'Kyle Kuzma', usg:22.0, ts:55.0, ws:0.080, off:26, def:28, arch:['Shot Creator'] },
    { name:'Alex Sarr', usg:25.5, ts:48.0, ws:0.060, off:22, def:36, arch:['Rim Runner','Stretch Big'] },
  ],
};

const actual = {
  Hawks: 46, Celtics: 56, Nets: 20, Hornets: 44, Bulls: 31,
  Cavaliers: 52, Mavericks: 26, Nuggets: 54, Pistons: 60, Warriors: 37,
  Rockets: 52, Pacers: 19, Clippers: 42, Lakers: 53, Grizzlies: 25,
  Heat: 43, Bucks: 32, Timberwolves: 49, Pelicans: 26, Knicks: 53,
  Thunder: 64, Magic: 45, Sixers: 45, Suns: 45, Blazers: 42,
  Kings: 22, Spurs: 62, Raptors: 46, Jazz: 22, Wizards: 17,
};

const positions = ['PG', 'SG', 'SF', 'PF', 'C'];
const results = [];
for (const [team, roster] of Object.entries(teams)) {
  const rosterObj = {};
  roster.forEach((p, i) => { rosterObj[positions[i]] = p; });
  const proj = projectSeason(rosterObj);
  const predicted = proj.expectedWins;
  const act = actual[team];
  results.push({ team, predicted, actual: act, delta: predicted - act, dr: proj.dominanceRating });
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
console.log('Mean Signed Error (bias):', (sumDelta/results.length).toFixed(2), '(negative = model runs low on average)');
console.log('Teams within 5 wins:', results.filter(r => Math.abs(r.delta) <= 5).length, '/', results.length);
console.log('Teams within 10 wins:', results.filter(r => Math.abs(r.delta) <= 10).length, '/', results.length);
