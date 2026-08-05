// ============================================================================
// BACKTEST-3SEASON-EXTENSION.JS — extends the sample back three more seasons:
//   2019-20 stats -> actual 2020-21 record
//   2020-21 stats -> actual 2021-22 record
//   2021-22 stats -> actual 2022-23 record
// Also compares each season's predictions against real Vegas preseason O/U
// lines, using the same "would betting the model's side of the line have
// won" test as the other backtests.
//
// METHODOLOGY NOTE: at this scale (90 team-seasons, ~450 players), hand-
// calibrating every player's off/def individually (as in backtest-2023-24.js
// etc.) isn't practical. This file instead DERIVES off/def formulaically:
//   off = 15 + (usg-12)*0.55 + (ts-50)*0.45
//   def = position baseline (PG 27 / SG 28 / SF 32 / PF 34 / C 36),
//         +8 for a short list of known plus-defenders, -6 for a short list
//         of known minus-defenders.
// This is faster but less precise than the other backtests' hand-tuned
// ratings — treat this file's results as a coarser, larger-sample check on
// the SAME formula, not an apples-to-apples MAE comparison with the other
// three (hand-tuned) backtests.
// ============================================================================

const { projectSeason, calcOvr } = require('./projection-model.js');

function off(usg, ts) { return Math.round(15 + (usg - 12) * 0.55 + (ts - 50) * 0.45); }

const PLUS_DEF = new Set([
  'Rudy Gobert','Draymond Green','Giannis Antetokounmpo','Bam Adebayo','Marc Gasol',
  'Paul George','Kawhi Leonard','Ben Simmons','Jrue Holiday','Jaren Jackson Jr.',
  'Myles Turner','OG Anunoby','Luguentz Dort','Robert Covington','Marcus Smart',
  'Evan Mobley','Jaden McDaniels','Herbert Jones','Alex Caruso','Dillon Brooks',
  'Jonathan Isaac','Mitchell Robinson','Jarrett Allen','Nerlens Noel','Steven Adams',
  'Domantas Sabonis','Ivica Zubac','Jakob Poeltl','Isaiah Stewart','Kevon Looney',
]);
const MINUS_DEF = new Set([
  'Trae Young','James Harden','Luka Doncic','Devin Booker','Jalen Green',
  'LaMelo Ball','Collin Sexton','Devonte\' Graham','Carmelo Anthony','Damian Lillard',
  'Zach LaVine','Kyrie Irving','Bradley Beal','Kevin Porter Jr.','Russell Westbrook',
  'Malik Beasley','Cole Anthony','Jae\'Sean Tate',
]);
function def(pos, name) {
  const base = { PG: 27, SG: 28, SF: 32, PF: 34, C: 36 }[pos] || 30;
  if (PLUS_DEF.has(name)) return base + 8;
  if (MINUS_DEF.has(name)) return base - 6;
  return base;
}
function ws48(ws) {
  // Some agents returned season-total Win Shares instead of WS/48; anything
  // above 1.0 is almost certainly a season total (WS/48 tops out ~0.35) —
  // convert using a rough ~1800 minutes/season -> /48 assumption.
  return ws > 1.0 ? ws / 37.5 : ws;
}
function P(name, pos, usg, ts, wsRaw) {
  const w = ws48(wsRaw);
  return { name, pos, usg, ts, ws: w, off: off(usg, ts), def: def(pos, name), arch: [] };
}

const positions = ['PG', 'SG', 'SF', 'PF', 'C'];
function project(roster5) {
  const rosterObj = {};
  roster5.forEach((p, i) => { rosterObj[positions[i]] = p; });
  return projectSeason(rosterObj);
}

// ── SEASON A: 2019-20 -> actual 2020-21 ─────────────────────────────────────
const seasonA = {
  Hawks: [P('Trae Young','PG',32.9,61.0,0.150), P('Kevin Huerter','SG',17.5,57.5,0.090), P('DeAndre Hunter','SF',19.0,52.9,0.060), P('John Collins','PF',24.3,61.9,0.170), P('Clint Capela','C',16.5,62.6,0.150)],
  Celtics: [P('Kemba Walker','PG',26.7,55.4,0.110), P('Marcus Smart','SG',19.5,52.6,0.090), P('Jaylen Brown','SF',24.4,57.1,0.140), P('Jayson Tatum','PF',28.4,56.3,0.150), P('Daniel Theis','C',14.7,58.9,0.120)],
  Nets: [P('Spencer Dinwiddie','PG',27.3,55.0,0.100), P('Caris LeVert','SG',25.0,51.4,0.080), P('Joe Harris','SF',15.9,63.8,0.150), P('Taurean Prince','PF',16.6,55.4,0.070), P('Jarrett Allen','C',15.2,62.6,0.140)],
  Hornets: [P('Terry Rozier','PG',23.4,51.2,0.060), P('Devonte\' Graham','SG',24.6,54.5,0.090), P('Nicolas Batum','SF',11.4,51.3,0.070), P('PJ Washington','PF',20.2,51.6,0.080), P('Cody Zeller','C',17.5,59.9,0.130)],
  Bulls: [P('Coby White','PG',22.0,52.6,0.070), P('Zach LaVine','SG',31.0,57.6,0.130), P('Otto Porter Jr.','SF',15.9,60.5,0.100), P('Lauri Markkanen','PF',21.0,55.8,0.070), P('Wendell Carter Jr.','C',18.9,55.8,0.100)],
  Cavaliers: [P('Darius Garland','PG',24.0,48.0,0.050), P('Collin Sexton','SG',28.0,55.0,0.100), P('Cedi Osman','SF',17.0,54.0,0.090), P('Larry Nance Jr.','PF',16.0,58.0,0.110), P('Tristan Thompson','C',19.0,57.0,0.110)],
  Mavericks: [P('Luka Doncic','PG',37.0,61.0,0.200), P('Seth Curry','SG',18.0,61.0,0.130), P('Dorian Finney-Smith','SF',12.0,58.0,0.100), P('Kristaps Porzingis','PF',28.0,55.0,0.110), P('Maxi Kleber','C',13.0,58.0,0.090)],
  Nuggets: [P('Jamal Murray','PG',25.0,55.0,0.110), P('Gary Harris','SG',15.0,52.0,0.070), P('Will Barton','SF',19.0,53.0,0.090), P('Paul Millsap','PF',17.0,55.0,0.110), P('Nikola Jokic','C',27.0,62.0,0.220)],
  Pistons: [P('Derrick Rose','PG',26.0,56.0,0.100), P('Luke Kennard','SG',20.0,59.0,0.080), P('Tony Snell','SF',11.0,57.0,0.060), P('Blake Griffin','PF',24.0,48.0,0.020), P('Andre Drummond','C',22.0,55.0,0.120)],
  Warriors: [P('D\'Angelo Russell','PG',29.0,53.0,0.060), P('Damion Lee','SG',19.0,56.0,0.070), P('Eric Paschall','SF',22.0,55.0,0.090), P('Draymond Green','PF',15.0,52.0,0.070), P('Willie Cauley-Stein','C',17.0,56.0,0.060)],
  Rockets: [P('Russell Westbrook','PG',31.6,55.4,0.176), P('James Harden','SG',36.4,62.5,0.288), P('Eric Gordon','SF',24.0,57.0,0.130), P('PJ Tucker','PF',10.0,57.0,0.120), P('Clint Capela','C',20.0,64.0,0.130)],
  Pacers: [P('Malcolm Brogdon','PG',21.0,59.0,0.146), P('Jeremy Lamb','SG',20.0,54.0,0.100), P('T.J. Warren','SF',24.0,58.0,0.163), P('Domantas Sabonis','PF',24.0,61.0,0.222), P('Myles Turner','C',19.0,52.0,0.118)],
  Clippers: [P('Patrick Beverley','PG',12.0,52.0,0.148), P('Paul George','SG',28.0,54.0,0.110), P('Kawhi Leonard','SF',31.0,59.0,0.211), P('Marcus Morris Sr.','PF',24.0,52.0,0.090), P('Ivica Zubac','C',16.0,68.0,0.190)],
  Lakers: [P('Avery Bradley','PG',15.0,54.0,0.070), P('Danny Green','SG',13.0,57.0,0.113), P('LeBron James','SF',31.0,58.0,0.204), P('Anthony Davis','PF',29.0,61.0,0.221), P('JaVale McGee','C',15.0,68.0,0.100)],
  Grizzlies: [P('Ja Morant','PG',25.0,54.0,0.114), P('Dillon Brooks','SG',22.0,52.0,0.090), P('Jae Crowder','SF',16.0,55.0,0.080), P('Jaren Jackson Jr.','PF',26.0,54.0,0.106), P('Jonas Valanciunas','C',22.0,63.0,0.183)],
  Heat: [P('Kendrick Nunn','PG',21.0,54.0,0.090), P('Duncan Robinson','SG',16.0,65.0,0.150), P('Jimmy Butler','SF',27.0,55.7,0.190), P('Jae Crowder','PF',16.0,54.0,0.100), P('Bam Adebayo','C',20.0,60.0,0.149)],
  Bucks: [P('Eric Bledsoe','PG',20.0,56.0,0.150), P('Wesley Matthews','SG',12.0,54.0,0.080), P('Khris Middleton','SF',24.0,61.0,0.170), P('Giannis Antetokounmpo','PF',31.4,63.3,0.294), P('Brook Lopez','C',18.0,58.0,0.140)],
  Timberwolves: [P('Jeff Teague','PG',18.0,53.0,0.060), P('Josh Okogie','SG',16.0,50.0,0.050), P('Andrew Wiggins','SF',28.0,54.0,0.050), P('Robert Covington','PF',17.0,54.0,0.100), P('Karl-Anthony Towns','C',28.0,64.5,0.200)],
  Pelicans: [P('Lonzo Ball','PG',15.0,52.0,0.100), P('Jrue Holiday','SG',23.0,57.0,0.140), P('Brandon Ingram','SF',28.0,62.4,0.180), P('Zion Williamson','PF',29.0,61.0,0.190), P('Derrick Favors','C',14.0,59.0,0.120)],
  Knicks: [P('Elfrid Payton','PG',15.0,51.0,0.060), P('RJ Barrett','SG',19.0,49.0,0.020), P('Marcus Morris Sr.','SF',24.0,57.0,0.120), P('Julius Randle','PF',24.0,53.0,0.090), P('Taj Gibson','C',14.0,59.0,0.110)],
  Thunder: [P('Chris Paul','PG',24.5,58.7,0.209), P('Shai Gilgeous-Alexander','SG',22.6,59.8,0.161), P('Terrance Ferguson','SF',10.0,50.0,0.030), P('Danilo Gallinari','PF',22.9,62.5,0.167), P('Steven Adams','C',14.6,63.5,0.181)],
  Magic: [P('Markelle Fultz','PG',19.0,51.0,0.050), P('Evan Fournier','SG',24.0,57.0,0.130), P('Jonathan Isaac','SF',17.0,57.0,0.060), P('Aaron Gordon','PF',21.0,53.0,0.100), P('Nikola Vucevic','C',26.0,57.0,0.190)],
  Sixers: [P('Ben Simmons','PG',24.8,61.5,0.164), P('Josh Richardson','SG',20.6,54.0,0.070), P('Tobias Harris','SF',22.9,55.7,0.140), P('Al Horford','PF',18.8,53.0,0.080), P('Joel Embiid','C',31.7,56.3,0.176)],
  Suns: [P('Ricky Rubio','PG',18.5,54.0,0.110), P('Devin Booker','SG',28.9,58.0,0.150), P('Kelly Oubre Jr.','SF',22.4,53.0,0.080), P('Dario Saric','PF',17.0,54.0,0.100), P('Deandre Ayton','C',24.0,61.0,0.150)],
  Blazers: [P('Damian Lillard','PG',31.2,62.8,0.209), P('CJ McCollum','SG',28.8,54.1,0.113), P('Kent Bazemore','SF',16.0,52.0,0.060), P('Carmelo Anthony','PF',21.6,52.5,0.086), P('Hassan Whiteside','C',21.6,61.0,0.146)],
  Kings: [P('De\'Aaron Fox','PG',28.3,54.4,0.113), P('Buddy Hield','SG',24.1,57.6,0.113), P('Harrison Barnes','SF',19.8,58.3,0.111), P('Nemanja Bjelica','PF',15.5,57.0,0.100), P('Richaun Holmes','C',17.9,66.4,0.170)],
  Spurs: [P('DeMar DeRozan','PG',26.0,54.0,0.100), P('Dejounte Murray','SG',22.0,53.0,0.090), P('Rudy Gay','SF',20.0,55.0,0.090), P('LaMarcus Aldridge','PF',24.0,54.0,0.100), P('Jakob Poeltl','C',15.0,58.0,0.100)],
  Raptors: [P('Kyle Lowry','PG',25.4,58.4,0.186), P('Fred VanVleet','SG',19.8,56.8,0.157), P('OG Anunoby','SF',15.4,55.6,0.124), P('Pascal Siakam','PF',27.9,54.6,0.164), P('Marc Gasol','C',13.9,51.7,0.086)],
  Jazz: [P('Mike Conley','PG',20.2,54.7,0.062), P('Donovan Mitchell','SG',31.4,54.6,0.137), P('Bojan Bogdanovic','SF',24.0,59.9,0.130), P('Royce O\'Neale','PF',11.5,57.5,0.111), P('Rudy Gobert','C',18.2,68.3,0.246)],
  Wizards: [P('Ish Smith','PG',17.0,53.0,0.080), P('Bradley Beal','SG',31.0,56.0,0.130), P('Rui Hachimura','SF',20.0,55.0,0.090), P('Davis Bertans','PF',18.0,60.0,0.110), P('Thomas Bryant','C',20.0,63.0,0.130)],
};
const actualA = {
  Hawks:41, Celtics:36, Nets:48, Hornets:33, Bulls:31, Cavaliers:22, Mavericks:42,
  Nuggets:47, Pistons:20, Warriors:39, Rockets:17, Pacers:34, Clippers:47, Lakers:42,
  Grizzlies:38, Heat:40, Bucks:46, Timberwolves:23, Pelicans:31, Knicks:41, Thunder:22,
  Magic:21, Sixers:49, Suns:51, Blazers:42, Kings:31, Spurs:33, Raptors:27, Jazz:52, Wizards:34,
};
const vegasA = {
  Hawks:35.5, Celtics:44.5, Nets:45.5, Hornets:26.5, Bulls:28.5, Cavaliers:22.5, Mavericks:43.5,
  Nuggets:44.5, Pistons:23.5, Warriors:38.5, Rockets:35.5, Pacers:38.5, Clippers:47.5, Lakers:48.5,
  Grizzlies:31.5, Heat:43.5, Bucks:50.5, Timberwolves:29.5, Pelicans:34.5, Knicks:21.5, Thunder:21.5,
  Magic:30.5, Sixers:42.5, Suns:37.5, Blazers:40.5, Kings:27.5, Spurs:29.5, Raptors:42.5, Jazz:42.5, Wizards:33.5,
};

// ── SEASON B: 2020-21 -> actual 2021-22 ─────────────────────────────────────
const seasonB = {
  Hawks: [P('Trae Young','PG',32.0,58.5,0.170), P('Kevin Huerter','SG',18.0,54.0,0.080), P('De\'Andre Hunter','SF',18.0,55.8,0.070), P('John Collins','PF',21.8,61.0,0.150), P('Clint Capela','C',15.3,61.9,0.170)],
  Celtics: [P('Kemba Walker','PG',22.4,51.4,0.050), P('Marcus Smart','SG',18.1,53.4,0.100), P('Jaylen Brown','SF',28.8,57.1,0.150), P('Jayson Tatum','PF',30.4,55.9,0.140), P('Daniel Theis','C',14.0,58.0,0.100)],
  Nets: [P('Kyrie Irving','PG',29.6,61.1,0.220), P('James Harden','SG',33.0,63.6,0.220), P('Kevin Durant','SF',30.0,63.5,0.240), P('Joe Harris','PF',15.6,65.5,0.170), P('Jeff Green','C',15.0,61.2,0.150)],
  Hornets: [P('LaMelo Ball','PG',24.4,52.0,0.130), P('Terry Rozier','SG',25.6,55.5,0.130), P('Gordon Hayward','SF',25.8,58.0,0.170), P('PJ Washington','PF',18.7,51.4,0.060), P('Cody Zeller','C',17.0,60.3,0.100)],
  Bulls: [P('Coby White','PG',22.0,53.4,0.080), P('Zach LaVine','SG',30.5,61.8,0.230), P('Patrick Williams','SF',15.6,55.0,0.080), P('Lauri Markkanen','PF',20.0,53.9,0.080), P('Nikola Vucevic','C',24.0,55.2,0.130)],
  Cavaliers: [P('Darius Garland','PG',24.0,54.0,0.080), P('Collin Sexton','SG',29.0,57.0,0.130), P('Isaac Okoro','SF',15.0,53.0,0.050), P('Larry Nance Jr.','PF',16.0,57.0,0.110), P('Andre Drummond','C',24.0,54.0,0.170)],
  Mavericks: [P('Luka Doncic','PG',35.0,57.0,0.220), P('Josh Richardson','SG',17.0,53.0,0.060), P('Dorian Finney-Smith','SF',12.0,59.0,0.150), P('Kristaps Porzingis','PF',29.0,57.0,0.160), P('Maxi Kleber','C',12.0,59.0,0.120)],
  Nuggets: [P('Jamal Murray','PG',28.0,59.0,0.220), P('Gary Harris','SG',14.0,54.0,0.060), P('Michael Porter Jr.','SF',22.0,61.0,0.180), P('Paul Millsap','PF',16.0,54.0,0.080), P('Nikola Jokic','C',30.0,64.0,0.320)],
  Pistons: [P('Delon Wright','PG',17.0,57.0,0.110), P('Saddiq Bey','SG',18.0,54.0,0.080), P('Jerami Grant','SF',28.0,52.0,0.070), P('Mason Plumlee','PF',16.0,61.0,0.100), P('Isaiah Stewart','C',15.0,53.0,0.050)],
  Warriors: [P('Stephen Curry','PG',33.0,65.0,0.230), P('Kelly Oubre Jr.','SG',22.0,52.0,0.050), P('Andrew Wiggins','SF',21.0,57.0,0.130), P('Draymond Green','PF',14.0,53.0,0.100), P('Kevon Looney','C',11.0,65.0,0.090)],
  Rockets: [P('John Wall','PG',28.0,48.0,0.020), P('Kevin Porter Jr.','SG',24.0,54.0,0.070), P('Jae\'Sean Tate','SF',15.0,57.0,0.130), P('Christian Wood','PF',26.0,59.0,0.150), P('Kelly Olynyk','C',18.0,59.0,0.100)],
  Pacers: [P('Malcolm Brogdon','PG',26.0,59.0,0.150), P('Caris LeVert','SG',22.0,53.0,0.060), P('Justin Holiday','SF',14.0,55.0,0.100), P('Domantas Sabonis','PF',26.0,59.0,0.200), P('Myles Turner','C',19.0,54.0,0.100)],
  Clippers: [P('Patrick Beverley','PG',12.0,54.0,0.130), P('Paul George','SG',28.0,59.0,0.200), P('Kawhi Leonard','SF',30.0,61.0,0.220), P('Marcus Morris Sr.','PF',14.0,59.0,0.100), P('Ivica Zubac','C',15.0,67.0,0.170)],
  Lakers: [P('Dennis Schroder','PG',22.0,53.0,0.100), P('Kentavious Caldwell-Pope','SG',14.0,58.0,0.140), P('LeBron James','SF',31.0,59.0,0.220), P('Anthony Davis','PF',28.0,57.0,0.180), P('Marc Gasol','C',12.0,54.0,0.060)],
  Grizzlies: [P('Ja Morant','PG',27.0,54.0,0.120), P('Dillon Brooks','SG',20.0,50.0,0.070), P('Justise Winslow','SF',13.0,52.0,0.040), P('Kyle Anderson','PF',14.0,55.0,0.150), P('Jonas Valanciunas','C',23.0,64.0,0.200)],
  Heat: [P('Goran Dragic','PG',21.0,56.0,0.110), P('Kendrick Nunn','SG',22.0,54.0,0.080), P('Jimmy Butler','SF',27.0,59.7,0.190), P('Jae Crowder','PF',15.0,54.0,0.080), P('Bam Adebayo','C',22.0,60.0,0.163)],
  Bucks: [P('Jrue Holiday','PG',22.0,56.0,0.150), P('Donte DiVincenzo','SG',16.0,54.0,0.100), P('Khris Middleton','SF',25.0,61.0,0.170), P('Giannis Antetokounmpo','PF',32.0,61.1,0.230), P('Brook Lopez','C',18.0,62.0,0.150)],
  Timberwolves: [P('Ricky Rubio','PG',17.0,52.0,0.090), P('Anthony Edwards','SG',24.0,52.0,0.070), P('Jaden McDaniels','SF',13.0,54.0,0.050), P('Jarred Vanderbilt','PF',11.0,60.0,0.120), P('Karl-Anthony Towns','C',28.0,61.6,0.170)],
  Pelicans: [P('Lonzo Ball','PG',16.0,52.0,0.080), P('Eric Bledsoe','SG',17.0,52.0,0.090), P('Brandon Ingram','SF',27.0,57.0,0.120), P('Zion Williamson','PF',32.0,64.5,0.230), P('Steven Adams','C',12.0,54.0,0.110)],
  Knicks: [P('Elfrid Payton','PG',14.0,51.0,0.070), P('RJ Barrett','SG',20.0,53.0,0.080), P('Reggie Bullock','SF',14.0,58.0,0.130), P('Julius Randle','PF',29.0,58.6,0.190), P('Nerlens Noel','C',13.0,65.0,0.160)],
  Thunder: [P('Theo Maledon','PG',20.0,48.0,0.050), P('Luguentz Dort','SG',20.0,52.0,0.070), P('Darius Bazley','SF',20.0,50.0,0.050), P('Isaiah Roby','PF',17.0,54.0,0.050), P('Mike Muscala','C',18.0,59.0,0.060)],
  Magic: [P('Cole Anthony','PG',24.0,51.0,0.050), P('Evan Fournier','SG',25.0,58.0,0.100), P('Terrence Ross','SF',22.0,55.0,0.080), P('Aaron Gordon','PF',20.0,55.0,0.080), P('Nikola Vucevic','C',31.0,57.0,0.150)],
  Sixers: [P('Ben Simmons','PG',17.9,60.2,0.180), P('Seth Curry','SG',16.0,62.0,0.100), P('Danny Green','SF',12.0,58.0,0.080), P('Tobias Harris','PF',21.5,59.0,0.150), P('Joel Embiid','C',37.0,63.0,0.280)],
  Suns: [P('Chris Paul','PG',21.6,62.0,0.220), P('Devin Booker','SG',28.2,58.7,0.150), P('Mikal Bridges','SF',13.0,61.0,0.130), P('Jae Crowder','PF',14.0,57.0,0.100), P('Deandre Ayton','C',19.9,68.0,0.190)],
  Blazers: [P('Damian Lillard','PG',31.3,62.3,0.220), P('CJ McCollum','SG',27.2,57.7,0.130), P('Robert Covington','SF',13.0,55.3,0.120), P('Jusuf Nurkic','PF',19.0,55.0,0.100), P('Enes Kanter','C',18.0,62.0,0.200)],
  Kings: [P('De\'Aaron Fox','PG',29.0,57.2,0.150), P('Buddy Hield','SG',22.0,57.4,0.090), P('Harrison Barnes','SF',19.9,61.7,0.150), P('Marvin Bagley III','PF',22.0,62.1,0.130), P('Richaun Holmes','C',17.8,65.7,0.170)],
  Spurs: [P('DeMar DeRozan','PG',24.0,56.0,0.110), P('Dejounte Murray','SG',22.0,52.0,0.100), P('Keldon Johnson','SF',20.0,54.0,0.080), P('LaMarcus Aldridge','PF',24.0,55.0,0.100), P('Jakob Poeltl','C',15.0,60.0,0.130)],
  Raptors: [P('Kyle Lowry','PG',24.2,61.2,0.190), P('Fred VanVleet','SG',24.6,57.5,0.130), P('OG Anunoby','SF',19.2,57.0,0.120), P('Pascal Siakam','PF',27.4,54.7,0.110), P('Aron Baynes','C',14.6,47.9,-0.010)],
  Jazz: [P('Mike Conley','PG',21.0,58.6,0.190), P('Donovan Mitchell','SG',32.4,56.7,0.150), P('Bojan Bogdanovic','SF',21.8,58.7,0.150), P('Royce O\'Neale','PF',11.8,59.0,0.140), P('Rudy Gobert','C',17.9,68.5,0.250)],
  Wizards: [P('Russell Westbrook','PG',30.0,48.0,0.030), P('Bradley Beal','SG',31.0,54.0,0.090), P('Rui Hachimura','SF',20.0,55.0,0.070), P('Davis Bertans','PF',17.0,58.0,0.080), P('Robin Lopez','C',13.0,58.0,0.070)],
};
const actualB = {
  Hawks:43, Celtics:51, Nets:44, Hornets:43, Bulls:46, Cavaliers:44, Mavericks:52,
  Nuggets:48, Pistons:23, Warriors:53, Rockets:20, Pacers:25, Clippers:42, Lakers:33,
  Grizzlies:56, Heat:53, Bucks:51, Timberwolves:46, Pelicans:36, Knicks:37, Thunder:24,
  Magic:22, Sixers:51, Suns:64, Blazers:27, Kings:30, Spurs:34, Raptors:48, Jazz:49, Wizards:35,
};
const vegasB = {
  Hawks:46.5, Celtics:46.5, Nets:55.5, Hornets:38.5, Bulls:43.5, Cavaliers:27.5, Mavericks:48.5,
  Nuggets:47.5, Pistons:25.5, Warriors:47.5, Rockets:26.5, Pacers:42.5, Clippers:45.5, Lakers:52.5,
  Grizzlies:41.5, Heat:48.5, Bucks:54.5, Timberwolves:35.5, Pelicans:38.5, Knicks:42.5, Thunder:23.5,
  Magic:22.5, Sixers:50.5, Suns:51.5, Blazers:44.5, Kings:36.5, Spurs:28.5, Raptors:35.5, Jazz:52.5, Wizards:33.5,
};

// ── SEASON C: 2021-22 -> actual 2022-23 ─────────────────────────────────────
const seasonC = {
  Hawks: [P('Trae Young','PG',34.4,57.0,0.140), P('Bogdan Bogdanovic','SG',20.9,55.6,0.090), P('De\'Andre Hunter','SF',18.0,55.5,0.070), P('John Collins','PF',21.5,60.5,0.130), P('Clint Capela','C',15.0,63.5,0.160)],
  Celtics: [P('Marcus Smart','PG',18.6,54.6,0.110), P('Derrick White','SG',20.0,54.9,0.100), P('Jaylen Brown','SF',28.5,58.1,0.150), P('Jayson Tatum','PF',30.6,58.9,0.190), P('Robert Williams III','C',15.0,74.2,0.200)],
  Nets: [P('James Harden','PG',22.5,55.5,0.080), P('Patty Mills','SG',15.2,58.3,0.080), P('Kevin Durant','SF',32.1,63.4,0.280), P('Bruce Brown','PF',14.7,58.5,0.120), P('Andre Drummond','C',14.0,61.5,0.100)],
  Hornets: [P('LaMelo Ball','PG',27.9,54.6,0.130), P('Terry Rozier','SG',24.9,55.0,0.100), P('Gordon Hayward','SF',22.8,55.5,0.090), P('Miles Bridges','PF',25.5,55.4,0.110), P('Mason Plumlee','C',13.7,61.7,0.130)],
  Bulls: [P('Ayo Dosunmu','PG',13.0,54.5,0.070), P('Zach LaVine','SG',28.9,56.8,0.130), P('DeMar DeRozan','SF',30.5,61.4,0.220), P('Patrick Williams','PF',15.6,51.9,0.050), P('Nikola Vucevic','C',24.4,54.5,0.110)],
  Cavaliers: [P('Darius Garland','PG',28.0,59.0,0.190), P('Caris LeVert','SG',19.7,55.4,0.110), P('Isaac Okoro','SF',14.0,54.0,0.060), P('Evan Mobley','PF',19.4,58.5,0.150), P('Jarrett Allen','C',16.6,63.9,0.190)],
  Mavericks: [P('Luka Doncic','PG',37.0,59.0,0.260), P('Jalen Brunson','SG',22.0,59.0,0.140), P('Reggie Bullock','SF',14.0,58.0,0.080), P('Dorian Finney-Smith','PF',11.0,56.0,0.100), P('Dwight Powell','C',15.0,65.0,0.070)],
  Nuggets: [P('Monte Morris','PG',16.0,59.0,0.150), P('Will Barton','SG',18.0,52.0,0.070), P('Aaron Gordon','SF',17.0,59.0,0.150), P('Jeff Green','PF',13.0,56.0,0.050), P('Nikola Jokic','C',31.0,66.0,0.320)],
  Pistons: [P('Cade Cunningham','PG',26.0,49.0,0.040), P('Saddiq Bey','SG',21.0,53.0,0.070), P('Jerami Grant','SF',27.0,56.0,0.130), P('Isaiah Stewart','PF',16.0,53.0,0.070), P('Kelly Olynyk','C',17.0,59.0,0.080)],
  Warriors: [P('Stephen Curry','PG',31.0,62.0,0.240), P('Klay Thompson','SG',26.0,58.0,0.110), P('Andrew Wiggins','SF',20.0,59.0,0.150), P('Draymond Green','PF',13.0,55.0,0.130), P('Kevon Looney','C',11.0,65.0,0.140)],
  Rockets: [P('Kevin Porter Jr.','PG',24.0,54.0,0.050), P('Jalen Green','SG',26.0,51.0,0.020), P('Jae\'Sean Tate','SF',15.0,57.0,0.080), P('Christian Wood','PF',25.0,56.0,0.090), P('Daniel Theis','C',18.0,58.0,0.070)],
  Pacers: [P('Malcolm Brogdon','PG',25.0,57.0,0.100), P('Caris LeVert','SG',18.7,54.0,0.070), P('Chris Duarte','SF',18.0,52.0,0.070), P('Domantas Sabonis','PF',25.0,61.0,0.200), P('Myles Turner','C',20.0,55.0,0.090)],
  Clippers: [P('Reggie Jackson','PG',22.0,55.0,0.100), P('Terance Mann','SG',16.0,57.0,0.090), P('Nicolas Batum','SF',13.0,59.0,0.120), P('Marcus Morris Sr.','PF',18.0,52.0,0.040), P('Ivica Zubac','C',16.0,66.0,0.150)],
  Lakers: [P('Russell Westbrook','PG',26.0,50.0,0.020), P('Avery Bradley','SG',14.0,55.0,0.060), P('LeBron James','SF',33.0,61.0,0.220), P('Anthony Davis','PF',28.0,59.0,0.210), P('DeAndre Jordan','C',13.0,61.0,0.020)],
  Grizzlies: [P('Ja Morant','PG',32.0,56.0,0.180), P('Desmond Bane','SG',21.0,61.0,0.190), P('Ziaire Williams','SF',15.0,53.0,0.040), P('Jaren Jackson Jr.','PF',26.0,59.0,0.200), P('Steven Adams','C',13.0,57.0,0.150)],
  Heat: [P('Kyle Lowry','PG',18.0,54.0,0.100), P('Duncan Robinson','SG',16.0,59.0,0.100), P('Jimmy Butler','SF',28.0,61.5,0.200), P('P.J. Tucker','PF',10.0,55.0,0.090), P('Bam Adebayo','C',24.0,57.0,0.150)],
  Bucks: [P('Jrue Holiday','PG',21.0,59.0,0.160), P('Grayson Allen','SG',15.0,62.0,0.130), P('Khris Middleton','SF',25.0,58.0,0.150), P('Giannis Antetokounmpo','PF',34.4,61.8,0.250), P('Brook Lopez','C',19.0,64.0,0.190)],
  Timberwolves: [P('D\'Angelo Russell','PG',24.0,58.0,0.130), P('Anthony Edwards','SG',26.0,55.0,0.110), P('Jaden McDaniels','SF',15.0,57.0,0.110), P('Jarred Vanderbilt','PF',11.0,62.0,0.130), P('Karl-Anthony Towns','C',27.0,61.0,0.170)],
  Pelicans: [P('CJ McCollum','PG',25.0,58.0,0.150), P('Josh Hart','SG',14.0,57.0,0.120), P('Brandon Ingram','SF',26.0,57.0,0.120), P('Herbert Jones','PF',13.0,62.0,0.150), P('Jonas Valanciunas','C',22.0,64.0,0.170)],
  Knicks: [P('Kemba Walker','PG',19.0,53.0,0.050), P('Evan Fournier','SG',19.0,57.0,0.080), P('RJ Barrett','SF',24.0,54.0,0.080), P('Julius Randle','PF',26.0,53.0,0.090), P('Mitchell Robinson','C',13.0,74.0,0.200)],
  Thunder: [P('Josh Giddey','PG',17.0,51.8,0.073), P('Luguentz Dort','SG',22.0,51.0,0.052), P('Shai Gilgeous-Alexander','SF',31.4,56.2,0.108), P('Darius Bazley','PF',18.0,51.0,0.010), P('Jeremiah Robinson-Earl','C',16.0,53.0,0.070)],
  Magic: [P('Cole Anthony','PG',26.0,51.0,0.050), P('Gary Harris','SG',16.0,55.0,0.070), P('Franz Wagner','SF',19.0,54.0,0.100), P('Chuma Okeke','PF',17.0,52.0,0.040), P('Wendell Carter Jr.','C',20.0,58.0,0.100)],
  Sixers: [P('Tyrese Maxey','PG',20.0,58.0,0.100), P('James Harden','SG',30.0,60.0,0.060), P('Danny Green','SF',12.0,57.0,0.050), P('Tobias Harris','PF',20.5,57.0,0.130), P('Joel Embiid','C',37.4,59.5,0.280)],
  Suns: [P('Chris Paul','PG',19.4,59.0,0.190), P('Devin Booker','SG',29.6,57.6,0.180), P('Mikal Bridges','SF',15.6,61.0,0.130), P('Jae Crowder','PF',14.0,58.0,0.100), P('Deandre Ayton','C',20.2,64.0,0.150)],
  Blazers: [P('Damian Lillard','PG',29.0,55.0,0.100), P('CJ McCollum','SG',27.0,54.0,0.100), P('Norman Powell','SF',24.0,59.0,0.130), P('Anfernee Simons','PF',21.0,58.3,0.140), P('Jusuf Nurkic','C',21.0,59.0,0.140)],
  Kings: [P('De\'Aaron Fox','PG',29.1,53.4,0.086), P('Buddy Hield','SG',23.2,57.3,0.100), P('Harrison Barnes','SF',20.1,59.4,0.130), P('Richaun Holmes','PF',16.2,62.0,0.110), P('Chimezie Metu','C',17.0,57.0,0.080)],
  Spurs: [P('Dejounte Murray','PG',26.0,55.0,0.140), P('Devin Vassell','SG',20.0,55.0,0.080), P('Keldon Johnson','SF',24.0,54.0,0.090), P('Doug McDermott','PF',15.0,60.0,0.100), P('Jakob Poeltl','C',17.0,63.0,0.140)],
  Raptors: [P('Fred VanVleet','PG',27.3,55.4,0.137), P('Gary Trent Jr.','SG',22.6,54.7,0.091), P('OG Anunoby','SF',20.9,55.7,0.103), P('Scottie Barnes','PF',18.4,54.6,0.118), P('Precious Achiuwa','C',17.8,51.4,0.078)],
  Jazz: [P('Mike Conley','PG',18.5,57.5,0.180), P('Donovan Mitchell','SG',31.0,56.2,0.157), P('Royce O\'Neale','SF',11.8,57.0,0.143), P('Bojan Bogdanovic','PF',22.5,59.5,0.126), P('Rudy Gobert','C',17.7,70.0,0.263)],
  Wizards: [P('Spencer Dinwiddie','PG',22.0,53.0,0.090), P('Bradley Beal','SG',30.0,55.0,0.080), P('Kyle Kuzma','SF',24.0,54.0,0.070), P('Rui Hachimura','PF',18.0,56.0,0.090), P('Daniel Gafford','C',15.0,65.0,0.130)],
};
const actualC = {
  Hawks:41, Celtics:57, Nets:45, Hornets:27, Bulls:40, Cavaliers:51, Mavericks:38,
  Nuggets:53, Pistons:17, Warriors:44, Rockets:22, Pacers:35, Clippers:44, Lakers:43,
  Grizzlies:51, Heat:44, Bucks:58, Timberwolves:42, Pelicans:42, Knicks:47, Thunder:40,
  Magic:34, Sixers:54, Suns:45, Blazers:33, Kings:48, Spurs:22, Raptors:41, Jazz:37, Wizards:35,
};
const vegasC = {
  Hawks:45.5, Celtics:54.5, Nets:51.5, Hornets:36.5, Bulls:43.5, Cavaliers:42.5, Mavericks:48.5,
  Nuggets:49.5, Pistons:28.5, Warriors:51.5, Rockets:23.5, Pacers:24.5, Clippers:52.5, Lakers:45.5,
  Grizzlies:48.5, Heat:48.5, Bucks:52.5, Timberwolves:48.5, Pelicans:44.5, Knicks:39.5, Thunder:23.5,
  Magic:26.5, Sixers:50.5, Suns:51.5, Blazers:39.5, Kings:36.5, Spurs:22.5, Raptors:45.5, Jazz:30.5, Wizards:35.5,
};

function runSeason(label, teams, actual, vegas) {
  let sumAbsModel = 0, sumModel = 0, wins = 0, losses = 0, pushes = 0;
  const rows = [];
  for (const [team, roster] of Object.entries(teams)) {
    const proj = project(roster);
    const pred = proj.expectedWins;
    const act = actual[team];
    const line = vegas[team];
    const delta = act - pred;
    sumAbsModel += Math.abs(delta); sumModel += delta;
    const pick = pred > line ? 'OVER' : (pred < line ? 'UNDER' : 'PUSH');
    const hit = pick === 'PUSH' ? null : (pick === 'OVER' ? act > line : act < line);
    if (hit === true) wins++; else if (hit === false) losses++; else pushes++;
    rows.push({ team, pred, act, line, delta, pick, hit });
  }
  console.log(`\n=== ${label} ===`);
  rows.sort((a,b) => Math.abs(a.delta) - Math.abs(b.delta));
  rows.forEach(r => console.log(
    r.team.padEnd(14), 'model', String(r.pred).padEnd(4), 'line', String(r.line).padEnd(6),
    'actual', String(r.act).padEnd(4), ((r.delta>0?'+':'')+r.delta).toString().padEnd(6),
    r.pick.padEnd(6), r.hit===null?'PUSH':(r.hit?'WIN':'LOSS')
  ));
  console.log('MAE:', (sumAbsModel/rows.length).toFixed(2), '| bias:', (sumModel/rows.length).toFixed(2), '| bet record:', `${wins}-${losses}${pushes?'-'+pushes+'p':''}`, '| win rate:', (wins/(wins+losses)*100).toFixed(1)+'%');
  return { mae: sumAbsModel/rows.length, bias: sumModel/rows.length, wins, losses, pushes };
}

const rA = runSeason('2019-20 -> 2020-21', seasonA, actualA, vegasA);
const rB = runSeason('2020-21 -> 2021-22', seasonB, actualB, vegasB);
const rC = runSeason('2021-22 -> 2022-23', seasonC, actualC, vegasC);

const totalWins = rA.wins + rB.wins + rC.wins;
const totalLosses = rA.losses + rB.losses + rC.losses;
console.log('\n=== 3-SEASON EXTENSION TOTAL ===');
console.log('Combined bet record:', `${totalWins}-${totalLosses}`, '| win rate:', (totalWins/(totalWins+totalLosses)*100).toFixed(1)+'%');
console.log('Average MAE across 3 seasons:', ((rA.mae+rB.mae+rC.mae)/3).toFixed(2));
