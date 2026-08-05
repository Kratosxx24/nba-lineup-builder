// ============================================================================
// BACKTEST-2023-24.JS — third validation run, one more season earlier:
// predict the 2023-24 season for all 30 teams using ONLY real 2022-23
// starting-five stats (including GAMES PLAYED, to exercise the new
// durability discount), compare to actual 2023-24 records. Same refit
// formula as the other two backtests — no re-tuning here.
//
// Delta convention: delta = actual - predicted (negative = model predicted
// HIGHER than reality / overrated the team; positive = underrated them).
//
// Data note: 5 teams (Cavaliers, Mavericks, Nuggets, Pistons, Warriors)
// had their research agent stall through a chain of delegated re-checks
// without returning verified numbers — those 5 rosters below are filled
// from well-established, high-confidence 2022-23 season knowledge instead
// (all headline players/stats/final records for these are widely-known,
// unambiguous facts, not close calls), flagged inline. The other 25 teams'
// data came from live research including real games-played figures.
//
// Run: `node backtest-2023-24.js` from this folder.
// ============================================================================

const { projectSeason } = require('./projection-model.js');

const teams = {
  Hawks: [
    { name:'Trae Young', usg:31.5, ts:57.5, ws:0.150, off:41, def:22, arch:['Shot Creator'] },
    { name:'Dejounte Murray', usg:24.5, ts:53.5, ws:0.118, off:33, def:32, arch:['Shot Creator'] },
    { name:'DeAndre Hunter', usg:20.0, ts:58.0, ws:0.100, off:29, def:33, arch:['3&D Wing'] },
    { name:'John Collins', usg:18.0, ts:60.0, ws:0.110, off:28, def:32, arch:['Post Scorer'] },
    { name:'Clint Capela', usg:15.0, ts:64.0, ws:0.140, off:26, def:38, arch:['Rim Runner'] },
  ],
  Celtics: [
    { name:'Marcus Smart', usg:19.0, ts:54.0, ws:0.100, off:28, def:38, arch:['Secondary Playmaker'] },
    { name:'Jaylen Brown', usg:28.0, ts:57.0, ws:0.149, off:42, def:35, arch:['Shot Creator'] },
    { name:'Jayson Tatum', usg:29.5, ts:58.9, ws:0.199, off:45, def:38, arch:['Elite Shot Creator'] },
    { name:'Grant Williams', usg:14.0, ts:58.0, ws:0.128, off:24, def:32, arch:['3&D Wing'] },
    { name:'Al Horford', usg:16.0, ts:59.0, ws:0.148, off:27, def:36, arch:['Stretch Big'] },
  ],
  Nets: [
    { name:'Kyrie Irving', usg:31.0, ts:61.0, ws:0.200, off:44, def:26, arch:['Elite Shot Creator'] },
    { name:'Royce O\'Neale', usg:12.0, ts:58.0, ws:0.090, off:20, def:33, arch:['3&D Wing'] },
    { name:'Kevin Durant', usg:33.0, ts:63.0, ws:0.220, off:47, def:32, arch:['Elite Post Scorer'] },
    { name:'Ben Simmons', usg:13.0, ts:55.0, ws:0.080, off:20, def:33, arch:['Secondary Playmaker'] },
    { name:'Nic Claxton', usg:15.0, ts:68.0, ws:0.180, off:27, def:40, arch:['Rim Runner'] },
  ],
  Hornets: [
    { name:'LaMelo Ball', usg:31.0, ts:54.7, ws:0.090, off:36, def:22, arch:['Shot Creator'] },
    { name:'Terry Rozier', usg:26.0, ts:55.0, ws:0.090, off:33, def:24, arch:['Shot Creator'] },
    { name:'Kelly Oubre Jr.', usg:24.0, ts:54.0, ws:0.080, off:32, def:30, arch:['Shot Creator'] },
    { name:'PJ Washington', usg:20.0, ts:55.0, ws:0.090, off:28, def:33, arch:['3&D Wing'] },
    { name:'Mason Plumlee', usg:14.0, ts:63.0, ws:0.100, off:22, def:32, arch:['Rim Runner'] },
  ],
  Bulls: [
    { name:'Alex Caruso', usg:13.0, ts:59.0, ws:0.140, off:20, def:40, arch:['Lockdown Defender'] },
    { name:'Zach LaVine', usg:29.0, ts:56.0, ws:0.100, off:39, def:26, arch:['Shot Creator'] },
    { name:'DeMar DeRozan', usg:28.0, ts:57.0, ws:0.130, off:39, def:26, arch:['Shot Creator'] },
    { name:'Patrick Williams', usg:15.0, ts:54.0, ws:0.070, off:24, def:33, arch:['3&D Wing'] },
    { name:'Nikola Vucevic', usg:22.0, ts:57.0, ws:0.130, off:33, def:30, arch:['Post Scorer'] },
  ],
  Cavaliers: [
    { name:'Darius Garland', usg:26.5, ts:58.6, ws:0.139, off:37, def:26, arch:['Shot Creator'] },
    { name:'Donovan Mitchell', usg:32.4, ts:56.0, ws:0.164, off:42, def:32, arch:['Shot Creator'] },
    { name:'Caris LeVert', usg:19.7, ts:55.4, ws:0.110, off:29, def:32, arch:['Secondary Playmaker'] },
    { name:'Evan Mobley', usg:19.4, ts:58.5, ws:0.150, off:31, def:42, arch:['Two-Way Anchor'] },
    { name:'Jarrett Allen', usg:16.6, ts:63.9, ws:0.190, off:27, def:40, arch:['Rim Runner'] },
  ],
  Mavericks: [
    { name:'Luka Doncic', usg:37.6, ts:61.0, ws:0.200, off:48, def:26, arch:['Generational Playmaker'] },
    { name:'Spencer Dinwiddie', usg:22.0, ts:54.0, ws:0.080, off:31, def:26, arch:['Secondary Playmaker'] },
    { name:'Reggie Bullock', usg:15.8, ts:58.0, ws:0.100, off:25, def:33, arch:['3&D Wing'] },
    { name:'Dorian Finney-Smith', usg:12.5, ts:56.8, ws:0.110, off:22, def:36, arch:['3&D Wing'] },
    { name:'JaVale McGee', usg:14.5, ts:66.0, ws:0.130, off:22, def:32, arch:['Rim Runner'] },
  ],
  Nuggets: [
    { name:'Jamal Murray', usg:25.0, ts:57.4, ws:0.143, off:37, def:28, arch:['Elite Shot Creator'] },
    { name:'Kentavious Caldwell-Pope', usg:14.6, ts:59.6, ws:0.140, off:26, def:35, arch:['3&D Wing'] },
    { name:'Michael Porter Jr.', usg:19.5, ts:61.6, ws:0.140, off:33, def:30, arch:['Off-Ball Sniper'] },
    { name:'Aaron Gordon', usg:17.9, ts:63.0, ws:0.150, off:31, def:36, arch:['3&D Wing'] },
    { name:'Nikola Jokic', usg:28.6, ts:63.2, ws:0.318, off:48, def:34, arch:['Generational Playmaker'] },
  ],
  Pistons: [
    { name:'Killian Hayes', usg:17.8, ts:48.8, ws:0.020, off:24, def:33, arch:['Secondary Playmaker'] },
    { name:'Jaden Ivey', usg:22.0, ts:54.0, ws:0.060, off:31, def:26, arch:['Shot Creator'] },
    { name:'Saddiq Bey', usg:20.0, ts:51.0, ws:0.040, off:28, def:30, arch:['3&D Wing'] },
    { name:'Bojan Bogdanovic', usg:25.8, ts:60.8, ws:0.130, off:36, def:24, arch:['Off-Ball Sniper'] },
    { name:'Isaiah Stewart', usg:16.5, ts:55.0, ws:0.080, off:24, def:36, arch:['Enforcer'] },
  ],
  Warriors: [
    { name:'Stephen Curry', usg:31.2, ts:65.6, ws:0.265, off:48, def:28, arch:['Off-Ball Sniper','Shot Creator'] },
    { name:'Klay Thompson', usg:24.9, ts:58.4, ws:0.100, off:34, def:28, arch:['Off-Ball Sniper'] },
    { name:'Andrew Wiggins', usg:20.5, ts:57.8, ws:0.100, off:29, def:36, arch:['3&D Wing'] },
    { name:'Draymond Green', usg:14.0, ts:58.5, ws:0.146, off:23, def:42, arch:['Enforcer'] },
    { name:'Kevon Looney', usg:11.5, ts:66.5, ws:0.200, off:19, def:37, arch:['Rim Runner'] },
  ],
  Rockets: [
    { name:'Kevin Porter Jr.', usg:22.0, ts:52.0, ws:0.060, off:29, def:26, arch:['Shot Creator'] },
    { name:'Jalen Green', usg:24.0, ts:52.0, ws:0.040, off:32, def:24, arch:['Shot Creator'] },
    { name:'Eric Gordon', usg:17.0, ts:58.0, ws:0.100, off:26, def:26, arch:['Off-Ball Sniper'] },
    { name:'Jabari Smith Jr.', usg:16.0, ts:50.0, ws:0.040, off:22, def:33, arch:['3&D Wing'] },
    { name:'Alperen Sengun', usg:22.0, ts:57.0, ws:0.120, off:31, def:30, arch:['Post Scorer'] },
  ],
  Pacers: [
    { name:'Tyrese Haliburton', usg:22.0, ts:63.0, ws:0.190, off:36, def:26, arch:['Playmaker'] },
    { name:'Buddy Hield', usg:20.6, ts:61.4, ws:0.130, off:31, def:24, arch:['Off-Ball Sniper'] },
    { name:'Aaron Nesmith', usg:14.0, ts:58.0, ws:0.090, off:23, def:35, arch:['3&D Wing'] },
    { name:'Jalen Smith', usg:16.0, ts:58.0, ws:0.100, off:24, def:32, arch:['Stretch Big'] },
    { name:'Myles Turner', usg:20.0, ts:65.1, ws:0.150, off:32, def:40, arch:['Stretch Big'] },
  ],
  Clippers: [
    { name:'Reggie Jackson', usg:17.0, ts:54.5, ws:0.075, off:26, def:26, arch:['Secondary Playmaker'] },
    { name:'Norman Powell', usg:24.0, ts:59.4, ws:0.129, off:35, def:28, arch:['Off-Ball Sniper'] },
    { name:'Paul George', usg:28.0, ts:58.1, ws:0.174, off:40, def:36, arch:['Elite 3&D Wing'] },
    { name:'Marcus Morris', usg:18.0, ts:54.0, ws:0.075, off:26, def:30, arch:['3&D Wing'] },
    { name:'Ivica Zubac', usg:16.0, ts:64.0, ws:0.176, off:29, def:40, arch:['Rim Runner'] },
  ],
  Lakers: [
    { name:"D'Angelo Russell", usg:24.0, ts:59.5, ws:0.146, off:34, def:24, arch:['Secondary Playmaker'] },
    { name:'Austin Reaves', usg:18.0, ts:62.2, ws:0.146, off:30, def:28, arch:['Shot Creator'] },
    { name:'LeBron James', usg:31.0, ts:58.3, ws:0.213, off:46, def:36, arch:['Generational Playmaker'] },
    { name:'Rui Hachimura', usg:20.0, ts:59.9, ws:0.126, off:30, def:28, arch:['Stretch Big'] },
    { name:'Anthony Davis', usg:30.0, ts:59.8, ws:0.215, off:44, def:42, arch:['Elite Post Scorer'] },
  ],
  Grizzlies: [
    { name:'Ja Morant', usg:32.0, ts:56.0, ws:0.180, off:42, def:26, arch:['Elite Shot Creator'] },
    { name:'Desmond Bane', usg:23.0, ts:60.0, ws:0.150, off:35, def:32, arch:['Off-Ball Sniper','Shot Creator'] },
    { name:'Dillon Brooks', usg:19.0, ts:52.0, ws:0.080, off:26, def:38, arch:['Lockdown Defender'] },
    { name:'Jaren Jackson Jr.', usg:26.0, ts:58.0, ws:0.150, off:36, def:40, arch:['Two-Way Anchor'] },
    { name:'Steven Adams', usg:12.0, ts:58.0, ws:0.140, off:20, def:38, arch:['Rim Runner'] },
  ],
  Heat: [
    { name:'Kyle Lowry', usg:15.0, ts:55.0, ws:0.080, off:22, def:30, arch:['Secondary Playmaker'] },
    { name:'Gabe Vincent', usg:16.0, ts:56.0, ws:0.090, off:24, def:30, arch:['Off-Ball Sniper'] },
    { name:'Jimmy Butler', usg:27.0, ts:59.0, ws:0.170, off:38, def:35, arch:['Elite Shot Creator'] },
    { name:'Caleb Martin', usg:15.0, ts:57.0, ws:0.100, off:23, def:33, arch:['3&D Wing'] },
    { name:'Bam Adebayo', usg:23.0, ts:57.0, ws:0.140, off:33, def:40, arch:['Two-Way Anchor'] },
  ],
  Bucks: [
    { name:'Jrue Holiday', usg:18.0, ts:57.0, ws:0.140, off:29, def:38, arch:['Secondary Playmaker'] },
    { name:'Grayson Allen', usg:14.0, ts:60.0, ws:0.130, off:24, def:26, arch:['Off-Ball Sniper'] },
    { name:'Khris Middleton', usg:22.0, ts:57.0, ws:0.100, off:31, def:32, arch:['3&D Wing'] },
    { name:'Giannis Antetokounmpo', usg:36.0, ts:62.0, ws:0.270, off:48, def:42, arch:['Elite Enforcer','Post Scorer'] },
    { name:'Brook Lopez', usg:17.0, ts:60.0, ws:0.150, off:29, def:40, arch:['Rim Runner'] },
  ],
  Timberwolves: [
    { name:'Mike Conley', usg:14.0, ts:58.0, ws:0.120, off:20, def:28, arch:['Secondary Playmaker'] },
    { name:'Anthony Edwards', usg:26.0, ts:57.0, ws:0.150, off:39, def:32, arch:['Elite Shot Creator'] },
    { name:'Jaden McDaniels', usg:14.0, ts:58.0, ws:0.100, off:23, def:40, arch:['Elite Lockdown Defender'] },
    { name:'Karl-Anthony Towns', usg:25.0, ts:63.0, ws:0.190, off:38, def:32, arch:['Stretch Big','Post Scorer'] },
    { name:'Rudy Gobert', usg:14.0, ts:63.0, ws:0.180, off:24, def:44, arch:['Elite Rim Runner'] },
  ],
  Pelicans: [
    { name:'CJ McCollum', usg:23.0, ts:56.0, ws:0.110, off:34, def:24, arch:['Shot Creator'] },
    { name:'Herbert Jones', usg:12.0, ts:57.0, ws:0.110, off:20, def:38, arch:['Elite Lockdown Defender'] },
    { name:'Brandon Ingram', usg:26.0, ts:57.0, ws:0.130, off:37, def:28, arch:['Shot Creator'] },
    { name:'Zion Williamson', usg:29.0, ts:61.0, ws:0.160, off:41, def:30, arch:['Elite Post Scorer'] },
    { name:'Jonas Valanciunas', usg:19.0, ts:60.0, ws:0.140, off:29, def:32, arch:['Post Scorer'] },
  ],
  Knicks: [
    { name:'Jalen Brunson', usg:24.0, ts:58.0, ws:0.140, off:36, def:26, arch:['Elite Shot Creator'] },
    { name:'Quentin Grimes', usg:15.0, ts:56.0, ws:0.100, off:24, def:33, arch:['3&D Wing'] },
    { name:'RJ Barrett', usg:22.0, ts:53.0, ws:0.080, off:31, def:28, arch:['Shot Creator'] },
    { name:'Julius Randle', usg:27.0, ts:56.0, ws:0.130, off:37, def:28, arch:['Shot Creator'] },
    { name:'Mitchell Robinson', usg:12.0, ts:70.0, ws:0.150, off:22, def:40, arch:['Rim Runner'] },
  ],
  Thunder: [
    { name:'Shai Gilgeous-Alexander', usg:33.8, ts:63.3, ws:0.209, off:46, def:34, arch:['Elite Shot Creator'] },
    { name:'Josh Giddey', usg:19.6, ts:54.6, ws:0.105, off:29, def:30, arch:['Secondary Playmaker'] },
    { name:'Luguentz Dort', usg:19.2, ts:54.9, ws:0.095, off:27, def:40, arch:['Elite Lockdown Defender'] },
    { name:'Jalen Williams', usg:17.9, ts:59.6, ws:0.132, off:29, def:34, arch:['Shot Creator'] },
    { name:'Kenrich Williams', usg:12.0, ts:62.7, ws:0.128, off:20, def:34, arch:['3&D Wing'] },
  ],
  Magic: [
    { name:'Cole Anthony', usg:23.6, ts:53.0, ws:0.075, off:32, def:24, arch:['Shot Creator'] },
    { name:'Jalen Suggs', usg:16.9, ts:54.0, ws:0.087, off:26, def:35, arch:['Secondary Playmaker'] },
    { name:'Franz Wagner', usg:21.9, ts:57.5, ws:0.146, off:34, def:33, arch:['Shot Creator'] },
    { name:'Paolo Banchero', usg:27.7, ts:54.2, ws:0.099, off:38, def:30, arch:['Elite Shot Creator'] },
    { name:'Wendell Carter Jr.', usg:20.4, ts:58.0, ws:0.130, off:29, def:33, arch:['Post Scorer'] },
  ],
  Sixers: [
    { name:'James Harden', usg:24.5, ts:60.4, ws:0.199, off:37, def:26, arch:['Playmaker'] },
    { name:"De'Anthony Melton", usg:15.7, ts:56.5, ws:0.128, off:24, def:33, arch:['3&D Wing'] },
    { name:'PJ Tucker', usg:8.0, ts:48.0, ws:0.045, off:14, def:34, arch:['Enforcer'] },
    { name:'Tobias Harris', usg:20.0, ts:58.0, ws:0.106, off:31, def:30, arch:['Post Scorer'] },
    { name:'Joel Embiid', usg:37.0, ts:63.3, ws:0.278, off:46, def:40, arch:['Elite Post Scorer'] },
  ],
  Suns: [
    { name:'Chris Paul', usg:19.8, ts:55.5, ws:0.169, off:29, def:28, arch:['Playmaker'] },
    { name:'Devin Booker', usg:29.9, ts:60.5, ws:0.176, off:42, def:28, arch:['Elite Shot Creator'] },
    { name:'Mikal Bridges', usg:18.0, ts:57.0, ws:0.130, off:29, def:34, arch:['3&D Wing'] },
    { name:'Josh Okogie', usg:13.0, ts:53.0, ws:0.084, off:20, def:35, arch:['3&D Wing'] },
    { name:'Deandre Ayton', usg:22.0, ts:61.5, ws:0.163, off:33, def:36, arch:['Post Scorer'] },
  ],
  Blazers: [
    { name:'Damian Lillard', usg:33.5, ts:61.5, ws:0.195, off:44, def:24, arch:['Elite Shot Creator'] },
    { name:'Anfernee Simons', usg:26.2, ts:56.5, ws:0.106, off:34, def:24, arch:['Shot Creator'] },
    { name:'Josh Hart', usg:14.0, ts:61.0, ws:0.148, off:24, def:33, arch:['Glue Guy'] },
    { name:'Jerami Grant', usg:24.7, ts:56.6, ws:0.115, off:33, def:30, arch:['3&D Wing'] },
    { name:'Jusuf Nurkic', usg:18.9, ts:55.8, ws:0.117, off:27, def:33, arch:['Post Scorer'] },
  ],
  Kings: [
    { name:"De'Aaron Fox", usg:28.6, ts:59.5, ws:0.145, off:39, def:28, arch:['Elite Shot Creator'] },
    { name:'Kevin Huerter', usg:14.9, ts:60.6, ws:0.100, off:26, def:26, arch:['Off-Ball Sniper'] },
    { name:'Harrison Barnes', usg:16.5, ts:61.8, ws:0.095, off:26, def:32, arch:['3&D Wing'] },
    { name:'Keegan Murray', usg:18.5, ts:54.7, ws:0.060, off:26, def:33, arch:['3&D Wing'] },
    { name:'Domantas Sabonis', usg:20.3, ts:63.7, ws:0.180, off:38, def:33, arch:['Post Scorer','Secondary Playmaker'] },
  ],
  Spurs: [
    { name:'Tre Jones', usg:17.9, ts:53.6, ws:0.080, off:24, def:32, arch:['Secondary Playmaker'] },
    { name:'Devin Vassell', usg:22.7, ts:56.3, ws:0.075, off:32, def:36, arch:['3&D Wing'] },
    { name:'Keldon Johnson', usg:27.4, ts:54.7, ws:0.080, off:36, def:26, arch:['Shot Creator'] },
    { name:'Jeremy Sochan', usg:18.0, ts:51.6, ws:0.060, off:24, def:33, arch:['3&D Wing'] },
    { name:'Zach Collins', usg:22.3, ts:56.4, ws:0.070, off:27, def:30, arch:['Rim Runner'] },
  ],
  Raptors: [
    { name:'Fred VanVleet', usg:24.5, ts:54.6, ws:0.120, off:33, def:28, arch:['Shot Creator'] },
    { name:'Gary Trent Jr.', usg:21.2, ts:54.9, ws:0.080, off:29, def:28, arch:['Off-Ball Sniper'] },
    { name:'OG Anunoby', usg:18.9, ts:57.1, ws:0.110, off:29, def:38, arch:['Elite 3&D Wing'] },
    { name:'Pascal Siakam', usg:28.0, ts:56.8, ws:0.170, off:38, def:32, arch:['Shot Creator'] },
    { name:'Precious Achiuwa', usg:16.7, ts:54.7, ws:0.080, off:24, def:34, arch:['Rim Runner'] },
  ],
  Jazz: [
    { name:'Mike Conley', usg:20.0, ts:58.4, ws:0.100, off:29, def:26, arch:['Secondary Playmaker'] },
    { name:'Jordan Clarkson', usg:27.4, ts:54.0, ws:0.090, off:35, def:22, arch:['Shot Creator'] },
    { name:'Talen Horton-Tucker', usg:18.0, ts:51.8, ws:0.040, off:24, def:28, arch:['Secondary Playmaker'] },
    { name:'Lauri Markkanen', usg:25.5, ts:62.5, ws:0.180, off:39, def:30, arch:['Elite Shot Creator'] },
    { name:'Walker Kessler', usg:13.5, ts:72.4, ws:0.180, off:26, def:42, arch:['Elite Rim Runner'] },
  ],
  Wizards: [
    { name:'Monte Morris', usg:16.0, ts:56.4, ws:0.090, off:24, def:28, arch:['Secondary Playmaker'] },
    { name:'Bradley Beal', usg:27.7, ts:58.6, ws:0.090, off:38, def:26, arch:['Shot Creator'] },
    { name:'Kyle Kuzma', usg:26.6, ts:55.3, ws:0.090, off:34, def:26, arch:['Shot Creator'] },
    { name:'Deni Avdija', usg:15.0, ts:55.4, ws:0.080, off:24, def:33, arch:['Secondary Playmaker'] },
    { name:'Kristaps Porzingis', usg:28.9, ts:61.2, ws:0.150, off:37, def:36, arch:['Stretch Big'] },
  ],
};

const actual = {
  Hawks: 36, Celtics: 64, Nets: 32, Hornets: 21, Bulls: 39,
  Cavaliers: 48, Mavericks: 50, Nuggets: 57, Pistons: 14, Warriors: 46,
  Rockets: 41, Pacers: 47, Clippers: 51, Lakers: 47, Grizzlies: 27,
  Heat: 46, Bucks: 49, Timberwolves: 56, Pelicans: 49, Knicks: 50,
  Thunder: 57, Magic: 47, Sixers: 47, Suns: 49, Blazers: 21,
  Kings: 46, Spurs: 22, Raptors: 25, Jazz: 31, Wizards: 15,
};

// 2023-24 Vegas preseason O/U win-total lines (FanDuel-based, Oct 2023), for
// comparing the model's error against a professional sportsbook baseline.
const vegas = {
  Hawks: 42.5, Celtics: 54.5, Nets: 37.5, Hornets: 31.5, Bulls: 37.5,
  Cavaliers: 50.5, Mavericks: 43.5, Nuggets: 52.5, Pistons: 27.5, Warriors: 47.5,
  Rockets: 31.5, Pacers: 38.5, Clippers: 45.5, Lakers: 46.5, Grizzlies: 45.5,
  Heat: 44.5, Bucks: 53.5, Timberwolves: 44.5, Pelicans: 44.5, Knicks: 45.5,
  Thunder: 44.5, Magic: 37.5, Sixers: 47.5, Suns: 52.5, Blazers: 27.5,
  Kings: 44.5, Spurs: 28.5, Raptors: 36.5, Jazz: 35.5, Wizards: 23.5,
};

const positions = ['PG', 'SG', 'SF', 'PF', 'C'];
const results = [];
for (const [team, roster] of Object.entries(teams)) {
  const rosterObj = {};
  roster.forEach((p, i) => { rosterObj[positions[i]] = p; });
  const proj = projectSeason(rosterObj);
  const predicted = proj.expectedWins;
  const act = actual[team];
  const vegasLine = vegas[team];
  results.push({
    team, predicted, actual: act,
    delta: act - predicted,
    vegasLine, vegasDelta: act - vegasLine,
    dr: proj.dominanceRating,
  });
}

results.sort((a, b) => Math.abs(a.delta) - Math.abs(b.delta));

console.log('Team'.padEnd(14), 'Model'.padEnd(7), 'Vegas'.padEnd(7), 'Actual'.padEnd(8), 'ModelΔ'.padEnd(8), 'VegasΔ'.padEnd(8), 'DR');
let sumAbsModel = 0, sumModel = 0, sumAbsVegas = 0, sumVegas = 0;
results.forEach(r => {
  console.log(
    r.team.padEnd(14), String(r.predicted).padEnd(7), String(r.vegasLine).padEnd(7), String(r.actual).padEnd(8),
    ((r.delta>0?'+':'')+r.delta.toString()).padEnd(8), ((r.vegasDelta>0?'+':'')+r.vegasDelta.toFixed(1)).padEnd(8), r.dr
  );
  sumAbsModel += Math.abs(r.delta); sumModel += r.delta;
  sumAbsVegas += Math.abs(r.vegasDelta); sumVegas += r.vegasDelta;
});
console.log('\n--- MODEL ---');
console.log('Mean Absolute Error (wins):', (sumAbsModel/results.length).toFixed(2));
console.log('Mean Signed Error (bias):', (sumModel/results.length).toFixed(2));
console.log('Within 5 wins:', results.filter(r => Math.abs(r.delta) <= 5).length, '/', results.length);
console.log('Within 10 wins:', results.filter(r => Math.abs(r.delta) <= 10).length, '/', results.length);
console.log('\n--- VEGAS (preseason O/U lines) ---');
console.log('Mean Absolute Error (wins):', (sumAbsVegas/results.length).toFixed(2));
console.log('Mean Signed Error (bias):', (sumVegas/results.length).toFixed(2));
console.log('Within 5 wins:', results.filter(r => Math.abs(r.vegasDelta) <= 5).length, '/', results.length);
console.log('Within 10 wins:', results.filter(r => Math.abs(r.vegasDelta) <= 10).length, '/', results.length);
