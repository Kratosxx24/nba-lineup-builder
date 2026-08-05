// 2019-20 starting fives — stats from Basketball-Reference regular season
const seasonA_corrected = {
  Hawks: [
    { name:'Trae Young', pos:'PG', ppg:29.6, rpg:4.3, apg:9.3, usg:34.9, ts:59.5, ws:0.133, off:43, def:15 },
    { name:'Kevin Huerter', pos:'SG', ppg:12.2, rpg:4.1, apg:3.8, usg:17.1, ts:53.6, ws:0.043, off:25, def:26 },
    { name:'De\'Andre Hunter', pos:'SF', ppg:12.3, rpg:4.5, apg:1.8, usg:17.5, ts:52.1, ws:0.002, off:22, def:29 },
    { name:'John Collins', pos:'PF', ppg:21.6, rpg:10.1, apg:1.5, usg:22.7, ts:65.9, ws:0.174, off:38, def:26 },
    { name:'Damian Jones', pos:'C', ppg:5.6, rpg:3.7, apg:0.6, usg:11.4, ts:71.2, ws:0.152, off:18, def:27 }
  ],
  Celtics: [
    { name:'Kemba Walker', pos:'PG', ppg:20.4, rpg:3.9, apg:4.8, usg:27.2, ts:57.5, ws:0.162, off:37, def:20 },
    { name:'Marcus Smart', pos:'SG', ppg:12.9, rpg:3.8, apg:4.9, usg:18.9, ts:51.8, ws:0.112, off:26, def:44 },
    { name:'Jaylen Brown', pos:'SF', ppg:20.3, rpg:6.4, apg:2.1, usg:24.7, ts:58.3, ws:0.123, off:35, def:33 },
    { name:'Jayson Tatum', pos:'PF', ppg:23.4, rpg:7.0, apg:3.0, usg:28.6, ts:56.7, ws:0.146, off:39, def:34 },
    { name:'Daniel Theis', pos:'C', ppg:9.2, rpg:6.6, apg:1.7, usg:14.4, ts:63.1, ws:0.201, off:24, def:34 }
  ],
  Nets: [
    { name:'Spencer Dinwiddie', pos:'PG', ppg:20.6, rpg:3.5, apg:6.8, usg:29.2, ts:54.1, ws:0.116, off:34, def:23 },
    { name:'Caris LeVert', pos:'SG', ppg:18.7, rpg:4.2, apg:4.4, usg:29.5, ts:51.4, ws:0.055, off:30, def:26 },
    { name:'Joe Harris', pos:'SF', ppg:14.5, rpg:4.3, apg:2.1, usg:18.3, ts:60.6, ws:0.097, off:30, def:22 },
    { name:'Taurean Prince', pos:'PF', ppg:12.1, rpg:6.0, apg:1.8, usg:20.4, ts:49.7, ws:0.014, off:20, def:27 },
    { name:'Jarrett Allen', pos:'C', ppg:11.1, rpg:9.6, apg:1.6, usg:14.9, ts:66.4, ws:0.212, off:26, def:36 }
  ],
  Hornets: [
    { name:'Terry Rozier', pos:'PG', ppg:18.0, rpg:4.4, apg:4.1, usg:23.7, ts:55.3, ws:0.066, off:33, def:25 },
    { name:'Devonte\' Graham', pos:'SG', ppg:18.2, rpg:3.4, apg:7.5, usg:24.8, ts:53.7, ws:0.073, off:34, def:20 },
    { name:'Nicolas Batum', pos:'SF', ppg:3.6, rpg:4.5, apg:3.0, usg:9.4, ts:46.3, ws:0.055, off:14, def:32 },
    { name:'PJ Washington', pos:'PF', ppg:12.2, rpg:5.4, apg:2.1, usg:18.6, ts:54.7, ws:0.054, off:26, def:31 },
    { name:'Cody Zeller', pos:'C', ppg:11.1, rpg:7.1, apg:1.5, usg:20.8, ts:57.6, ws:0.129, off:28, def:29 }
  ],
  Bulls: [
    { name:'Coby White', pos:'PG', ppg:13.2, rpg:3.5, apg:2.7, usg:24.4, ts:50.6, ws:0.026, off:24, def:17 },
    { name:'Zach LaVine', pos:'SG', ppg:25.5, rpg:4.8, apg:4.2, usg:31.7, ts:56.8, ws:0.091, off:39, def:21 },
    { name:'Otto Porter Jr.', pos:'SF', ppg:11.9, rpg:3.4, apg:1.8, usg:21.0, ts:55.0, ws:0.112, off:26, def:30 },
    { name:'Lauri Markkanen', pos:'PF', ppg:14.7, rpg:6.3, apg:1.5, usg:21.1, ts:56.0, ws:0.084, off:28, def:25 },
    { name:'Wendell Carter Jr.', pos:'C', ppg:11.3, rpg:9.4, apg:1.2, usg:16.4, ts:59.0, ws:0.127, off:25, def:33 }
  ],
  Cavaliers: [
    { name:'Darius Garland', pos:'PG', ppg:12.3, rpg:1.9, apg:3.9, usg:20.7, ts:49.8, ws:-0.034, off:20, def:14 },
    { name:'Collin Sexton', pos:'SG', ppg:20.8, rpg:3.1, apg:3.0, usg:27.2, ts:56.0, ws:0.057, off:33, def:15 },
    { name:'Cedi Osman', pos:'SF', ppg:11.0, rpg:3.6, apg:2.4, usg:16.6, ts:55.2, ws:0.040, off:23, def:24 },
    { name:'Larry Nance Jr.', pos:'PF', ppg:10.1, rpg:7.3, apg:2.2, usg:15.2, ts:60.8, ws:0.128, off:25, def:34 },
    { name:'Tristan Thompson', pos:'C', ppg:12.0, rpg:10.1, apg:2.1, usg:18.3, ts:54.0, ws:0.085, off:27, def:32 }
  ],
  Mavericks: [
    { name:'Luka Doncic', pos:'PG', ppg:28.8, rpg:9.4, apg:8.8, usg:36.8, ts:58.5, ws:0.207, off:47, def:24 },
    { name:'Seth Curry', pos:'SG', ppg:12.4, rpg:2.3, apg:1.9, usg:18.4, ts:64.3, ws:0.130, off:28, def:18 },
    { name:'Dorian Finney-Smith', pos:'SF', ppg:9.5, rpg:5.7, apg:1.6, usg:12.9, ts:59.5, ws:0.110, off:24, def:35 },
    { name:'Kristaps Porzingis', pos:'PF', ppg:20.4, rpg:9.5, apg:1.8, usg:27.0, ts:55.1, ws:0.138, off:33, def:33 },
    { name:'Maxi Kleber', pos:'C', ppg:9.1, rpg:5.2, apg:1.2, usg:13.9, ts:60.5, ws:0.123, off:24, def:34 }
  ],
  Nuggets: [
    { name:'Jamal Murray', pos:'PG', ppg:18.5, rpg:4.0, apg:4.8, usg:25.2, ts:55.9, ws:0.107, off:33, def:24 },
    { name:'Gary Harris', pos:'SG', ppg:10.4, rpg:2.9, apg:2.1, usg:15.1, ts:51.9, ws:0.052, off:20, def:34 },
    { name:'Will Barton', pos:'SF', ppg:15.1, rpg:6.3, apg:3.7, usg:20.1, ts:54.9, ws:0.106, off:30, def:26 },
    { name:'Paul Millsap', pos:'PF', ppg:11.6, rpg:5.7, apg:1.6, usg:20.0, ts:59.1, ws:0.136, off:27, def:33 },
    { name:'Nikola Jokic', pos:'C', ppg:19.9, rpg:9.7, apg:7.0, usg:26.6, ts:60.5, ws:0.202, off:42, def:30 }
  ],
  Pistons: [
    { name:'Derrick Rose', pos:'PG', ppg:18.1, rpg:2.4, apg:5.6, usg:31.6, ts:55.5, ws:0.092, off:34, def:18 },
    { name:'Luke Kennard', pos:'SG', ppg:15.8, rpg:3.5, apg:4.1, usg:19.8, ts:58.9, ws:0.100, off:30, def:17 },
    { name:'Tony Snell', pos:'SF', ppg:8.0, rpg:1.9, apg:2.2, usg:11.4, ts:59.8, ws:0.076, off:20, def:30 },
    { name:'Blake Griffin', pos:'PF', ppg:15.5, rpg:4.7, apg:3.3, usg:28.4, ts:47.6, ws:-0.012, off:22, def:20 },
    { name:'Andre Drummond', pos:'C', ppg:17.8, rpg:15.8, apg:2.8, usg:25.5, ts:55.0, ws:0.116, off:30, def:33 }
  ],
  Warriors: [
    { name:'D\'Angelo Russell', pos:'PG', ppg:23.6, rpg:3.7, apg:6.2, usg:32.2, ts:55.8, ws:0.058, off:37, def:17 },
    { name:'Damion Lee', pos:'SG', ppg:12.7, rpg:4.9, apg:2.7, usg:19.0, ts:54.8, ws:0.058, off:24, def:24 },
    { name:'Eric Paschall', pos:'SF', ppg:14.0, rpg:4.6, apg:2.1, usg:21.4, ts:57.1, ws:0.062, off:27, def:21 },
    { name:'Draymond Green', pos:'PF', ppg:8.0, rpg:6.2, apg:6.2, usg:15.7, ts:48.9, ws:0.044, off:22, def:41 },
    { name:'Willie Cauley-Stein', pos:'C', ppg:7.9, rpg:6.2, apg:1.5, usg:14.4, ts:57.3, ws:0.113, off:21, def:32 }
  ],
  Rockets: [
    { name:'Russell Westbrook', pos:'PG', ppg:27.2, rpg:7.9, apg:7.0, usg:34.4, ts:53.6, ws:0.098, off:40, def:24 },
    { name:'James Harden', pos:'SG', ppg:34.3, rpg:6.6, apg:7.5, usg:36.3, ts:62.6, ws:0.254, off:48, def:25 },
    { name:'Eric Gordon', pos:'SF', ppg:14.4, rpg:2.0, apg:1.5, usg:22.5, ts:51.0, ws:0.024, off:22, def:22 },
    { name:'PJ Tucker', pos:'PF', ppg:6.9, rpg:6.6, apg:1.6, usg:8.7, ts:55.9, ws:0.078, off:17, def:41 },
    { name:'Clint Capela', pos:'C', ppg:13.9, rpg:13.8, apg:1.2, usg:16.1, ts:62.6, ws:0.184, off:29, def:38 }
  ],
  Pacers: [
    { name:'Malcolm Brogdon', pos:'PG', ppg:16.5, rpg:4.9, apg:7.1, usg:25.2, ts:54.1, ws:0.114, off:33, def:28 },
    { name:'Jeremy Lamb', pos:'SG', ppg:12.5, rpg:4.3, apg:2.1, usg:19.6, ts:54.7, ws:0.099, off:25, def:25 },
    { name:'T.J. Warren', pos:'SF', ppg:19.8, rpg:4.2, apg:1.5, usg:23.3, ts:61.0, ws:0.143, off:34, def:25 },
    { name:'Domantas Sabonis', pos:'PF', ppg:18.5, rpg:12.4, apg:5.0, usg:23.3, ts:58.6, ws:0.168, off:38, def:28 },
    { name:'Myles Turner', pos:'C', ppg:12.1, rpg:6.6, apg:1.2, usg:17.9, ts:56.6, ws:0.111, off:25, def:42 }
  ],
  Clippers: [
    { name:'Patrick Beverley', pos:'PG', ppg:7.9, rpg:5.2, apg:3.6, usg:13.3, ts:56.0, ws:0.128, off:24, def:42 },
    { name:'Paul George', pos:'SG', ppg:21.5, rpg:5.7, apg:3.9, usg:29.6, ts:58.9, ws:0.161, off:39, def:38 },
    { name:'Kawhi Leonard', pos:'SF', ppg:27.1, rpg:7.1, apg:4.9, usg:33.0, ts:58.9, ws:0.226, off:45, def:42 },
    { name:'Marcus Morris Sr.', pos:'PF', ppg:10.1, rpg:4.1, apg:1.4, usg:15.8, ts:54.0, ws:0.067, off:23, def:26 },
    { name:'Ivica Zubac', pos:'C', ppg:8.3, rpg:7.5, apg:1.1, usg:16.4, ts:65.1, ws:0.241, off:26, def:34 }
  ],
  Lakers: [
    { name:'Avery Bradley', pos:'PG', ppg:8.6, rpg:2.3, apg:1.3, usg:15.7, ts:53.7, ws:0.062, off:21, def:33 },
    { name:'Danny Green', pos:'SG', ppg:8.0, rpg:3.3, apg:1.3, usg:13.9, ts:55.2, ws:0.096, off:24, def:36 },
    { name:'LeBron James', pos:'SF', ppg:25.3, rpg:7.8, apg:10.2, usg:31.5, ts:57.7, ws:0.204, off:46, def:40 },
    { name:'Anthony Davis', pos:'PF', ppg:26.1, rpg:9.3, apg:3.2, usg:29.3, ts:61.0, ws:0.250, off:43, def:46 },
    { name:'JaVale McGee', pos:'C', ppg:6.6, rpg:5.7, apg:0.5, usg:14.8, ts:65.2, ws:0.198, off:21, def:36 }
  ],
  Grizzlies: [
    { name:'Ja Morant', pos:'PG', ppg:17.8, rpg:3.9, apg:7.3, usg:25.9, ts:55.6, ws:0.088, off:34, def:20 },
    { name:'Dillon Brooks', pos:'SG', ppg:16.2, rpg:3.3, apg:2.1, usg:25.2, ts:51.0, ws:0.027, off:26, def:30 },
    { name:'Jae Crowder', pos:'SF', ppg:9.9, rpg:6.2, apg:2.8, usg:15.6, ts:50.7, ws:0.069, off:23, def:34 },
    { name:'Jaren Jackson Jr.', pos:'PF', ppg:17.4, rpg:4.6, apg:1.4, usg:24.0, ts:59.3, ws:0.103, off:33, def:36 },
    { name:'Jonas Valanciunas', pos:'C', ppg:14.9, rpg:11.3, apg:1.9, usg:21.5, ts:63.1, ws:0.182, off:34, def:30 }
  ],
  Heat: [
    { name:'Kendrick Nunn', pos:'PG', ppg:15.3, rpg:2.7, apg:3.3, usg:24.1, ts:53.4, ws:0.049, off:30, def:20 },
    { name:'Duncan Robinson', pos:'SG', ppg:13.5, rpg:3.2, apg:1.4, usg:16.0, ts:68.4, ws:0.118, off:32, def:21 },
    { name:'Jimmy Butler', pos:'SF', ppg:19.9, rpg:6.7, apg:6.0, usg:25.1, ts:58.5, ws:0.221, off:40, def:40 },
    { name:'Jae Crowder', pos:'PF', ppg:11.9, rpg:5.4, apg:1.8, usg:15.3, ts:63.0, ws:0.145, off:27, def:34 },
    { name:'Bam Adebayo', pos:'C', ppg:15.9, rpg:10.2, apg:5.1, usg:21.2, ts:59.8, ws:0.168, off:34, def:43 }
  ],
  Bucks: [
    { name:'Eric Bledsoe', pos:'PG', ppg:14.9, rpg:4.6, apg:5.4, usg:23.7, ts:57.1, ws:0.157, off:32, def:36 },
    { name:'Wesley Matthews', pos:'SG', ppg:7.4, rpg:2.5, apg:1.4, usg:12.5, ts:54.7, ws:0.093, off:20, def:32 },
    { name:'Khris Middleton', pos:'SF', ppg:20.9, rpg:6.2, apg:4.3, usg:26.4, ts:61.9, ws:0.205, off:40, def:28 },
    { name:'Giannis Antetokounmpo', pos:'PF', ppg:29.5, rpg:13.6, apg:5.6, usg:37.5, ts:61.3, ws:0.279, off:48, def:44 },
    { name:'Brook Lopez', pos:'C', ppg:12.0, rpg:4.6, apg:1.5, usg:18.3, ts:55.1, ws:0.145, off:25, def:42 }
  ],
  Timberwolves: [
    { name:'Jeff Teague', pos:'PG', ppg:13.2, rpg:2.6, apg:6.1, usg:20.2, ts:57.8, ws:0.108, off:30, def:20 },
    { name:'Josh Okogie', pos:'SG', ppg:8.6, rpg:4.3, apg:1.6, usg:15.1, ts:55.3, ws:0.068, off:21, def:33 },
    { name:'Andrew Wiggins', pos:'SF', ppg:22.4, rpg:5.2, apg:3.7, usg:28.0, ts:53.5, ws:0.046, off:34, def:24 },
    { name:'Robert Covington', pos:'PF', ppg:12.8, rpg:6.0, apg:1.2, usg:17.8, ts:57.2, ws:0.078, off:27, def:40 },
    { name:'Karl-Anthony Towns', pos:'C', ppg:26.5, rpg:10.8, apg:4.4, usg:28.8, ts:64.2, ws:0.204, off:45, def:26 }
  ],
  Pelicans: [
    { name:'Lonzo Ball', pos:'PG', ppg:11.8, rpg:6.1, apg:7.0, usg:18.5, ts:51.7, ws:0.058, off:27, def:34 },
    { name:'Jrue Holiday', pos:'SG', ppg:19.1, rpg:4.8, apg:6.7, usg:24.5, ts:53.7, ws:0.088, off:34, def:44 },
    { name:'Brandon Ingram', pos:'SF', ppg:23.8, rpg:6.1, apg:4.2, usg:28.1, ts:58.7, ws:0.115, off:40, def:25 },
    { name:'Zion Williamson', pos:'PF', ppg:22.5, rpg:6.3, apg:2.1, usg:30.5, ts:61.6, ws:0.141, off:40, def:22 },
    { name:'Derrick Favors', pos:'C', ppg:9.0, rpg:9.8, apg:1.6, usg:14.0, ts:62.0, ws:0.162, off:24, def:37 }
  ],
  Knicks: [
    { name:'Elfrid Payton', pos:'PG', ppg:10.0, rpg:4.7, apg:7.2, usg:19.5, ts:47.0, ws:0.065, off:24, def:29 },
    { name:'RJ Barrett', pos:'SG', ppg:14.3, rpg:5.0, apg:2.6, usg:24.0, ts:47.9, ws:-0.015, off:25, def:22 },
    { name:'Marcus Morris Sr.', pos:'SF', ppg:19.6, rpg:5.4, apg:1.4, usg:24.4, ts:58.2, ws:0.101, off:34, def:26 },
    { name:'Julius Randle', pos:'PF', ppg:19.5, rpg:9.7, apg:3.1, usg:27.6, ts:53.8, ws:0.062, off:33, def:23 },
    { name:'Taj Gibson', pos:'C', ppg:6.1, rpg:4.3, apg:0.8, usg:14.8, ts:61.0, ws:0.120, off:21, def:31 }
  ],
  Thunder: [
    { name:'Chris Paul', pos:'PG', ppg:17.6, rpg:5.0, apg:6.7, usg:23.3, ts:61.0, ws:0.193, off:40, def:38 },
    { name:'Shai Gilgeous-Alexander', pos:'SG', ppg:19.0, rpg:5.9, apg:3.3, usg:23.7, ts:56.8, ws:0.121, off:34, def:32 },
    { name:'Terrance Ferguson', pos:'SF', ppg:3.9, rpg:1.3, apg:0.9, usg:9.1, ts:48.1, ws:0.021, off:13, def:30 },
    { name:'Danilo Gallinari', pos:'PF', ppg:18.7, rpg:5.2, apg:1.9, usg:24.6, ts:61.2, ws:0.166, off:38, def:21 },
    { name:'Steven Adams', pos:'C', ppg:10.9, rpg:9.3, apg:2.3, usg:17.3, ts:60.4, ws:0.185, off:28, def:38 }
  ],
  Magic: [
    { name:'Markelle Fultz', pos:'PG', ppg:12.1, rpg:3.3, apg:5.1, usg:21.4, ts:51.7, ws:0.065, off:26, def:29 },
    { name:'Evan Fournier', pos:'SG', ppg:18.5, rpg:2.6, apg:3.2, usg:23.9, ts:59.5, ws:0.106, off:34, def:22 },
    { name:'Jonathan Isaac', pos:'SF', ppg:11.9, rpg:6.8, apg:1.4, usg:18.3, ts:55.2, ws:0.120, off:26, def:44 },
    { name:'Aaron Gordon', pos:'PF', ppg:14.4, rpg:7.7, apg:3.7, usg:20.7, ts:51.6, ws:0.087, off:27, def:33 },
    { name:'Nikola Vucevic', pos:'C', ppg:19.6, rpg:10.9, apg:3.6, usg:25.8, ts:54.9, ws:0.153, off:35, def:24 }
  ],
  Sixers: [
    { name:'Ben Simmons', pos:'PG', ppg:16.4, rpg:7.8, apg:8.0, usg:20.9, ts:60.2, ws:0.165, off:36, def:46 },
    { name:'Josh Richardson', pos:'SG', ppg:13.7, rpg:3.2, apg:2.9, usg:20.6, ts:53.3, ws:0.061, off:26, def:34 },
    { name:'Tobias Harris', pos:'SF', ppg:19.6, rpg:6.9, apg:3.2, usg:23.9, ts:55.6, ws:0.121, off:34, def:26 },
    { name:'Al Horford', pos:'PF', ppg:11.9, rpg:6.8, apg:4.0, usg:17.5, ts:53.6, ws:0.128, off:27, def:38 },
    { name:'Joel Embiid', pos:'C', ppg:23.0, rpg:11.6, apg:3.0, usg:32.9, ts:59.0, ws:0.192, off:41, def:44 }
  ],
  Suns: [
    { name:'Ricky Rubio', pos:'PG', ppg:13.0, rpg:4.7, apg:8.8, usg:20.4, ts:53.5, ws:0.117, off:31, def:31 },
    { name:'Devin Booker', pos:'SG', ppg:26.6, rpg:4.2, apg:6.5, usg:30.0, ts:61.8, ws:0.143, off:45, def:20 },
    { name:'Kelly Oubre Jr.', pos:'SF', ppg:18.7, rpg:6.4, apg:1.5, usg:22.4, ts:56.0, ws:0.093, off:30, def:29 },
    { name:'Dario Saric', pos:'PF', ppg:10.7, rpg:6.2, apg:1.9, usg:17.8, ts:59.2, ws:0.105, off:25, def:22 },
    { name:'Deandre Ayton', pos:'C', ppg:18.2, rpg:11.5, apg:1.9, usg:23.7, ts:56.8, ws:0.121, off:32, def:33 }
  ],
  Blazers: [
    { name:'Damian Lillard', pos:'PG', ppg:30.0, rpg:4.3, apg:8.0, usg:30.3, ts:62.7, ws:0.225, off:47, def:20 },
    { name:'CJ McCollum', pos:'SG', ppg:22.2, rpg:4.2, apg:4.4, usg:25.9, ts:54.1, ws:0.077, off:34, def:21 },
    { name:'Kent Bazemore', pos:'SF', ppg:7.9, rpg:4.0, apg:1.4, usg:15.9, ts:47.5, ws:-0.008, off:16, def:32 },
    { name:'Carmelo Anthony', pos:'PF', ppg:15.4, rpg:6.3, apg:1.5, usg:21.2, ts:52.5, ws:0.033, off:28, def:19 },
    { name:'Hassan Whiteside', pos:'C', ppg:15.5, rpg:13.5, apg:1.2, usg:19.6, ts:64.4, ws:0.204, off:31, def:38 }
  ],
  Kings: [
    { name:'De\'Aaron Fox', pos:'PG', ppg:21.1, rpg:3.8, apg:6.8, usg:29.8, ts:55.8, ws:0.118, off:37, def:26 },
    { name:'Buddy Hield', pos:'SG', ppg:19.2, rpg:4.6, apg:3.0, usg:27.2, ts:56.6, ws:0.064, off:34, def:20 },
    { name:'Harrison Barnes', pos:'SF', ppg:14.5, rpg:4.9, apg:2.2, usg:17.4, ts:57.4, ws:0.088, off:28, def:28 },
    { name:'Nemanja Bjelica', pos:'PF', ppg:11.5, rpg:6.4, apg:2.8, usg:17.0, ts:60.2, ws:0.127, off:27, def:26 },
    { name:'Richaun Holmes', pos:'C', ppg:12.3, rpg:8.1, apg:1.0, usg:15.6, ts:68.1, ws:0.190, off:27, def:33 }
  ],
  Spurs: [
    { name:'DeMar DeRozan', pos:'PG', ppg:22.1, rpg:5.5, apg:5.6, usg:26.3, ts:60.3, ws:0.151, off:39, def:24 },
    { name:'Dejounte Murray', pos:'SG', ppg:10.9, rpg:5.8, apg:4.1, usg:20.8, ts:52.4, ws:0.074, off:23, def:37 },
    { name:'Bryn Forbes', pos:'SF', ppg:11.2, rpg:2.0, apg:1.7, usg:18.5, ts:57.0, ws:0.047, off:25, def:13 },
    { name:'LaMarcus Aldridge', pos:'PF', ppg:18.9, rpg:7.4, apg:2.4, usg:23.4, ts:57.1, ws:0.122, off:34, def:31 },
    { name:'Trey Lyles', pos:'C', ppg:6.4, rpg:5.7, apg:1.1, usg:13.6, ts:55.7, ws:0.083, off:18, def:24 }
  ],
  Raptors: [
    { name:'Kyle Lowry', pos:'PG', ppg:19.4, rpg:5.0, apg:7.5, usg:23.1, ts:59.0, ws:0.171, off:38, def:34 },
    { name:'Fred VanVleet', pos:'SG', ppg:17.6, rpg:3.8, apg:6.6, usg:21.7, ts:55.3, ws:0.145, off:34, def:34 },
    { name:'OG Anunoby', pos:'SF', ppg:10.6, rpg:5.3, apg:1.6, usg:14.3, ts:60.0, ws:0.134, off:26, def:40 },
    { name:'Pascal Siakam', pos:'PF', ppg:22.9, rpg:7.3, apg:3.5, usg:28.1, ts:55.4, ws:0.123, off:38, def:33 },
    { name:'Marc Gasol', pos:'C', ppg:7.5, rpg:6.3, apg:3.3, usg:13.2, ts:55.1, ws:0.124, off:21, def:40 }
  ],
  Jazz: [
    { name:'Mike Conley', pos:'PG', ppg:14.4, rpg:3.2, apg:4.4, usg:23.1, ts:53.7, ws:0.089, off:29, def:26 },
    { name:'Donovan Mitchell', pos:'SG', ppg:24.0, rpg:4.4, apg:4.3, usg:30.8, ts:55.8, ws:0.110, off:38, def:24 },
    { name:'Bojan Bogdanovic', pos:'SF', ppg:20.2, rpg:4.1, apg:2.1, usg:25.5, ts:60.3, ws:0.096, off:36, def:20 },
    { name:'Royce O\'Neale', pos:'PF', ppg:6.3, rpg:5.5, apg:2.5, usg:9.6, ts:57.8, ws:0.101, off:18, def:36 },
    { name:'Rudy Gobert', pos:'C', ppg:15.1, rpg:13.5, apg:1.5, usg:16.2, ts:69.9, ws:0.221, off:28, def:47 }
  ],
  Wizards: [
    { name:'Ish Smith', pos:'PG', ppg:10.9, rpg:3.2, apg:4.9, usg:19.1, ts:50.9, ws:0.051, off:22, def:22 },
    { name:'Bradley Beal', pos:'SG', ppg:30.5, rpg:4.2, apg:6.1, usg:34.4, ts:57.9, ws:0.118, off:43, def:17 },
    { name:'Troy Brown Jr.', pos:'SF', ppg:10.4, rpg:5.6, apg:2.6, usg:17.8, ts:52.4, ws:0.065, off:22, def:27 },
    { name:'Rui Hachimura', pos:'PF', ppg:13.5, rpg:6.1, apg:1.8, usg:19.0, ts:53.5, ws:0.060, off:25, def:20 },
    { name:'Thomas Bryant', pos:'C', ppg:13.2, rpg:7.2, apg:1.8, usg:18.9, ts:64.9, ws:0.164, off:30, def:24 }
  ],
};

// 2020-21 starting fives — stats from Basketball-Reference regular season
const seasonB_corrected = {
  Hawks: [
    { name:'Trae Young', pos:'PG', ppg:25.3, rpg:3.9, apg:9.4, usg:33.0, ts:58.9, ws:0.163, off:42, def:16 },
    { name:'Kevin Huerter', pos:'SG', ppg:11.9, rpg:3.3, apg:3.5, usg:17.2, ts:54.1, ws:0.080, off:25, def:28 },
    { name:'De\'Andre Hunter', pos:'SF', ppg:15.0, rpg:4.8, apg:1.9, usg:20.2, ts:60.3, ws:0.123, off:29, def:32 },
    { name:'John Collins', pos:'PF', ppg:17.6, rpg:7.4, apg:1.2, usg:22.2, ts:64.5, ws:0.174, off:35, def:27 },
    { name:'Clint Capela', pos:'C', ppg:15.2, rpg:14.3, apg:0.8, usg:19.9, ts:60.1, ws:0.207, off:30, def:40 }
  ],
  Celtics: [
    { name:'Kemba Walker', pos:'PG', ppg:19.3, rpg:4.0, apg:4.9, usg:26.1, ts:55.9, ws:0.115, off:33, def:19 },
    { name:'Marcus Smart', pos:'SG', ppg:13.1, rpg:3.5, apg:5.7, usg:18.4, ts:53.9, ws:0.100, off:26, def:42 },
    { name:'Jaylen Brown', pos:'SF', ppg:24.7, rpg:6.0, apg:3.4, usg:29.7, ts:58.6, ws:0.115, off:38, def:32 },
    { name:'Jayson Tatum', pos:'PF', ppg:26.4, rpg:7.4, apg:4.3, usg:30.8, ts:57.6, ws:0.137, off:40, def:33 },
    { name:'Tristan Thompson', pos:'C', ppg:7.6, rpg:8.1, apg:1.2, usg:14.8, ts:54.0, ws:0.107, off:20, def:30 }
  ],
  Nets: [
    { name:'Kyrie Irving', pos:'PG', ppg:26.9, rpg:4.8, apg:6.0, usg:30.4, ts:61.4, ws:0.189, off:43, def:22 },
    { name:'James Harden', pos:'SG', ppg:24.6, rpg:8.5, apg:10.9, usg:28.4, ts:61.9, ws:0.219, off:45, def:27 },
    { name:'Kevin Durant', pos:'SF', ppg:26.9, rpg:7.1, apg:5.6, usg:31.2, ts:66.6, ws:0.206, off:46, def:32 },
    { name:'Joe Harris', pos:'PF', ppg:14.1, rpg:3.6, apg:1.9, usg:16.2, ts:66.3, ws:0.117, off:31, def:22 },
    { name:'DeAndre Jordan', pos:'C', ppg:7.5, rpg:7.5, apg:1.6, usg:13.1, ts:73.6, ws:0.152, off:22, def:31 }
  ],
  Hornets: [
    { name:'LaMelo Ball', pos:'PG', ppg:15.7, rpg:5.9, apg:6.1, usg:26.1, ts:53.9, ws:0.093, off:33, def:24 },
    { name:'Terry Rozier', pos:'SG', ppg:20.4, rpg:4.4, apg:4.2, usg:24.4, ts:57.5, ws:0.105, off:35, def:25 },
    { name:'Gordon Hayward', pos:'SF', ppg:19.6, rpg:5.9, apg:4.1, usg:23.9, ts:58.4, ws:0.114, off:35, def:28 },
    { name:'PJ Washington', pos:'PF', ppg:12.9, rpg:6.5, apg:2.5, usg:19.4, ts:54.9, ws:0.066, off:26, def:33 },
    { name:'Bismack Biyombo', pos:'C', ppg:5.0, rpg:5.3, apg:1.2, usg:11.5, ts:57.4, ws:0.081, off:16, def:33 }
  ],
  Bulls: [
    { name:'Coby White', pos:'PG', ppg:15.1, rpg:4.1, apg:4.8, usg:22.5, ts:54.0, ws:0.052, off:28, def:18 },
    { name:'Zach LaVine', pos:'SG', ppg:27.4, rpg:5.0, apg:4.9, usg:31.0, ts:63.4, ws:0.138, off:43, def:21 },
    { name:'Patrick Williams', pos:'SF', ppg:9.2, rpg:4.6, apg:1.4, usg:14.9, ts:56.2, ws:0.060, off:20, def:32 },
    { name:'Lauri Markkanen', pos:'PF', ppg:13.6, rpg:5.3, apg:0.9, usg:20.2, ts:61.9, ws:0.109, off:29, def:24 },
    { name:'Nikola Vucevic', pos:'C', ppg:21.5, rpg:11.5, apg:3.9, usg:28.2, ts:55.1, ws:0.136, off:36, def:26 }
  ],
  Cavaliers: [
    { name:'Darius Garland', pos:'PG', ppg:17.4, rpg:2.4, apg:6.1, usg:24.9, ts:54.7, ws:0.033, off:30, def:16 },
    { name:'Collin Sexton', pos:'SG', ppg:24.3, rpg:3.1, apg:4.4, usg:29.7, ts:57.3, ws:0.080, off:36, def:16 },
    { name:'Isaac Okoro', pos:'SF', ppg:9.6, rpg:3.1, apg:1.9, usg:14.3, ts:51.4, ws:0.020, off:16, def:33 },
    { name:'Larry Nance Jr.', pos:'PF', ppg:9.3, rpg:6.7, apg:3.1, usg:13.9, ts:55.7, ws:0.080, off:23, def:35 },
    { name:'Andre Drummond', pos:'C', ppg:17.5, rpg:13.5, apg:2.6, usg:31.3, ts:50.3, ws:0.044, off:28, def:33 }
  ],
  Mavericks: [
    { name:'Luka Doncic', pos:'PG', ppg:27.7, rpg:8.0, apg:8.6, usg:36.0, ts:58.7, ws:0.163, off:46, def:25 },
    { name:'Josh Richardson', pos:'SG', ppg:12.1, rpg:3.3, apg:2.6, usg:18.4, ts:53.7, ws:0.066, off:24, def:33 },
    { name:'Dorian Finney-Smith', pos:'SF', ppg:9.8, rpg:5.4, apg:1.7, usg:12.2, ts:60.9, ws:0.110, off:25, def:36 },
    { name:'Kristaps Porzingis', pos:'PF', ppg:20.1, rpg:8.9, apg:1.6, usg:26.5, ts:58.2, ws:0.154, off:34, def:30 },
    { name:'Maxi Kleber', pos:'C', ppg:7.1, rpg:5.2, apg:1.4, usg:10.6, ts:60.6, ws:0.103, off:22, def:34 }
  ],
  Nuggets: [
    { name:'Jamal Murray', pos:'PG', ppg:21.2, rpg:4.0, apg:4.8, usg:24.8, ts:59.2, ws:0.129, off:36, def:25 },
    { name:'Gary Harris', pos:'SG', ppg:9.7, rpg:2.5, apg:1.7, usg:13.8, ts:53.2, ws:0.053, off:19, def:32 },
    { name:'Michael Porter Jr.', pos:'SF', ppg:19.0, rpg:7.3, apg:1.1, usg:21.7, ts:66.3, ws:0.173, off:35, def:22 },
    { name:'Paul Millsap', pos:'PF', ppg:9.0, rpg:4.7, apg:1.8, usg:18.6, ts:56.5, ws:0.133, off:25, def:32 },
    { name:'Nikola Jokic', pos:'C', ppg:26.4, rpg:10.8, apg:8.3, usg:29.6, ts:64.7, ws:0.301, off:48, def:33 }
  ],
  Pistons: [
    { name:'Delon Wright', pos:'PG', ppg:10.4, rpg:4.6, apg:5.0, usg:15.8, ts:56.2, ws:0.134, off:25, def:36 },
    { name:'Saddiq Bey', pos:'SG', ppg:12.2, rpg:4.5, apg:1.4, usg:18.7, ts:56.7, ws:0.082, off:26, def:25 },
    { name:'Jerami Grant', pos:'SF', ppg:22.3, rpg:4.6, apg:2.8, usg:28.5, ts:55.6, ws:0.083, off:34, def:33 },
    { name:'Mason Plumlee', pos:'PF', ppg:10.4, rpg:9.3, apg:3.6, usg:16.3, ts:63.8, ws:0.164, off:26, def:33 },
    { name:'Isaiah Stewart', pos:'C', ppg:7.9, rpg:6.7, apg:0.9, usg:15.5, ts:59.7, ws:0.132, off:22, def:33 }
  ],
  Warriors: [
    { name:'Stephen Curry', pos:'PG', ppg:32.0, rpg:5.5, apg:5.8, usg:34.8, ts:65.5, ws:0.201, off:49, def:26 },
    { name:'Kelly Oubre Jr.', pos:'SG', ppg:15.4, rpg:6.0, apg:1.3, usg:22.1, ts:52.9, ws:0.062, off:25, def:28 },
    { name:'Andrew Wiggins', pos:'SF', ppg:18.6, rpg:4.9, apg:2.4, usg:23.3, ts:56.8, ws:0.080, off:31, def:32 },
    { name:'Draymond Green', pos:'PF', ppg:7.0, rpg:7.1, apg:8.9, usg:13.1, ts:53.0, ws:0.112, off:25, def:45 },
    { name:'Kevon Looney', pos:'C', ppg:4.1, rpg:5.3, apg:2.0, usg:9.4, ts:57.5, ws:0.139, off:15, def:31 }
  ],
  Rockets: [
    { name:'John Wall', pos:'PG', ppg:20.6, rpg:3.2, apg:6.9, usg:31.7, ts:50.3, ws:-0.007, off:28, def:20 },
    { name:'Kevin Porter Jr.', pos:'SG', ppg:16.6, rpg:3.8, apg:6.3, usg:25.4, ts:52.8, ws:0.000, off:25, def:17 },
    { name:'Jae\'Sean Tate', pos:'SF', ppg:11.3, rpg:5.3, apg:2.5, usg:16.4, ts:57.6, ws:0.088, off:24, def:32 },
    { name:'Christian Wood', pos:'PF', ppg:21.0, rpg:9.6, apg:1.7, usg:25.9, ts:59.1, ws:0.100, off:35, def:23 },
    { name:'Kelly Olynyk', pos:'C', ppg:19.0, rpg:8.4, apg:4.1, usg:22.9, ts:66.8, ws:0.176, off:34, def:24 }
  ],
  Pacers: [
    { name:'Malcolm Brogdon', pos:'PG', ppg:21.2, rpg:5.3, apg:5.9, usg:25.9, ts:56.1, ws:0.105, off:35, def:27 },
    { name:'Caris LeVert', pos:'SG', ppg:20.7, rpg:4.6, apg:4.9, usg:27.9, ts:53.5, ws:0.075, off:31, def:25 },
    { name:'Justin Holiday', pos:'SF', ppg:10.5, rpg:3.6, apg:1.7, usg:14.0, ts:57.1, ws:0.069, off:22, def:30 },
    { name:'Domantas Sabonis', pos:'PF', ppg:20.3, rpg:12.0, apg:6.7, usg:24.1, ts:60.1, ws:0.149, off:40, def:28 },
    { name:'Myles Turner', pos:'C', ppg:12.6, rpg:6.5, apg:1.0, usg:16.4, ts:59.9, ws:0.110, off:26, def:45 }
  ],
  Clippers: [
    { name:'Patrick Beverley', pos:'PG', ppg:7.5, rpg:3.2, apg:2.1, usg:14.6, ts:58.0, ws:0.119, off:23, def:39 },
    { name:'Paul George', pos:'SG', ppg:23.3, rpg:6.6, apg:5.2, usg:30.0, ts:59.8, ws:0.139, off:40, def:36 },
    { name:'Kawhi Leonard', pos:'SF', ppg:24.8, rpg:6.5, apg:5.2, usg:28.6, ts:62.2, ws:0.238, off:45, def:41 },
    { name:'Marcus Morris Sr.', pos:'PF', ppg:13.4, rpg:4.1, apg:1.0, usg:20.1, ts:61.4, ws:0.115, off:30, def:26 },
    { name:'Ivica Zubac', pos:'C', ppg:9.0, rpg:7.2, apg:1.3, usg:15.1, ts:69.3, ws:0.206, off:27, def:34 }
  ],
  Lakers: [
    { name:'Dennis Schroder', pos:'PG', ppg:15.4, rpg:3.5, apg:5.8, usg:22.9, ts:54.3, ws:0.093, off:31, def:28 },
    { name:'Kentavious Caldwell-Pope', pos:'SG', ppg:9.7, rpg:2.7, apg:1.9, usg:14.2, ts:58.8, ws:0.107, off:25, def:34 },
    { name:'LeBron James', pos:'SF', ppg:25.0, rpg:7.7, apg:7.8, usg:31.9, ts:60.2, ws:0.179, off:46, def:39 },
    { name:'Anthony Davis', pos:'PF', ppg:21.8, rpg:7.9, apg:3.1, usg:29.2, ts:55.6, ws:0.152, off:36, def:43 },
    { name:'Marc Gasol', pos:'C', ppg:5.0, rpg:4.1, apg:2.1, usg:11.8, ts:60.6, ws:0.133, off:18, def:36 }
  ],
  Grizzlies: [
    { name:'Ja Morant', pos:'PG', ppg:19.1, rpg:4.0, apg:7.4, usg:27.2, ts:53.7, ws:0.074, off:34, def:19 },
    { name:'Dillon Brooks', pos:'SG', ppg:17.2, rpg:2.9, apg:2.3, usg:26.1, ts:51.5, ws:0.033, off:26, def:31 },
    { name:'Justise Winslow', pos:'SF', ppg:6.8, rpg:4.5, apg:1.9, usg:21.9, ts:39.5, ws:-0.066, off:13, def:30 },
    { name:'Kyle Anderson', pos:'PF', ppg:12.4, rpg:5.7, apg:3.6, usg:18.5, ts:57.8, ws:0.143, off:29, def:36 },
    { name:'Jonas Valanciunas', pos:'C', ppg:17.1, rpg:12.5, apg:1.8, usg:22.4, ts:63.6, ws:0.213, off:36, def:30 }
  ],
  Heat: [
    { name:'Goran Dragic', pos:'PG', ppg:13.4, rpg:3.4, apg:4.4, usg:24.5, ts:55.2, ws:0.048, off:30, def:20 },
    { name:'Kendrick Nunn', pos:'SG', ppg:14.6, rpg:3.2, apg:2.6, usg:20.9, ts:59.6, ws:0.084, off:31, def:22 },
    { name:'Jimmy Butler', pos:'SF', ppg:21.5, rpg:6.9, apg:7.1, usg:26.6, ts:60.7, ws:0.255, off:42, def:41 },
    { name:'Kelly Olynyk', pos:'PF', ppg:10.0, rpg:6.1, apg:2.1, usg:17.5, ts:54.9, ws:0.078, off:24, def:24 },
    { name:'Bam Adebayo', pos:'C', ppg:18.7, rpg:9.0, apg:5.4, usg:23.7, ts:62.6, ws:0.197, off:37, def:43 }
  ],
  Bucks: [
    { name:'Jrue Holiday', pos:'PG', ppg:17.7, rpg:4.5, apg:6.1, usg:22.2, ts:59.2, ws:0.165, off:36, def:42 },
    { name:'Donte DiVincenzo', pos:'SG', ppg:10.4, rpg:5.8, apg:3.1, usg:16.7, ts:54.2, ws:0.095, off:25, def:31 },
    { name:'Khris Middleton', pos:'SF', ppg:20.4, rpg:6.0, apg:5.4, usg:25.0, ts:58.8, ws:0.135, off:39, def:28 },
    { name:'Giannis Antetokounmpo', pos:'PF', ppg:28.1, rpg:11.0, apg:5.9, usg:32.5, ts:63.3, ws:0.244, off:47, def:43 },
    { name:'Brook Lopez', pos:'C', ppg:12.3, rpg:5.0, apg:0.7, usg:16.9, ts:61.1, ws:0.133, off:26, def:40 }
  ],
  Timberwolves: [
    { name:'Ricky Rubio', pos:'PG', ppg:8.6, rpg:3.3, apg:6.4, usg:16.0, ts:51.6, ws:0.085, off:24, def:26 },
    { name:'Anthony Edwards', pos:'SG', ppg:19.3, rpg:4.7, apg:2.9, usg:27.0, ts:52.3, ws:0.017, off:31, def:21 },
    { name:'Jaden McDaniels', pos:'SF', ppg:6.8, rpg:3.7, apg:1.1, usg:12.0, ts:55.2, ws:0.046, off:18, def:32 },
    { name:'Jarred Vanderbilt', pos:'PF', ppg:5.4, rpg:5.8, apg:1.2, usg:12.3, ts:61.2, ws:0.132, off:19, def:34 },
    { name:'Karl-Anthony Towns', pos:'C', ppg:24.8, rpg:10.6, apg:4.5, usg:29.1, ts:61.2, ws:0.153, off:43, def:26 }
  ],
  Pelicans: [
    { name:'Lonzo Ball', pos:'PG', ppg:14.6, rpg:4.8, apg:5.7, usg:20.5, ts:55.1, ws:0.089, off:30, def:34 },
    { name:'Eric Bledsoe', pos:'SG', ppg:12.2, rpg:3.4, apg:3.8, usg:18.5, ts:53.3, ws:0.053, off:25, def:31 },
    { name:'Brandon Ingram', pos:'SF', ppg:23.8, rpg:4.9, apg:4.9, usg:28.0, ts:58.4, ws:0.120, off:39, def:25 },
    { name:'Zion Williamson', pos:'PF', ppg:27.0, rpg:7.2, apg:3.7, usg:29.8, ts:64.9, ws:0.205, off:46, def:24 },
    { name:'Steven Adams', pos:'C', ppg:7.6, rpg:8.9, apg:1.9, usg:11.7, ts:59.6, ws:0.119, off:23, def:36 }
  ],
  Knicks: [
    { name:'Elfrid Payton', pos:'PG', ppg:10.1, rpg:3.4, apg:3.2, usg:23.2, ts:47.8, ws:0.032, off:20, def:27 },
    { name:'RJ Barrett', pos:'SG', ppg:17.6, rpg:5.8, apg:3.0, usg:23.4, ts:53.5, ws:0.078, off:30, def:25 },
    { name:'Reggie Bullock', pos:'SF', ppg:10.9, rpg:3.4, apg:1.5, usg:14.4, ts:60.6, ws:0.114, off:28, def:35 },
    { name:'Julius Randle', pos:'PF', ppg:24.1, rpg:10.2, apg:6.0, usg:29.3, ts:56.7, ws:0.140, off:42, def:28 },
    { name:'Nerlens Noel', pos:'C', ppg:5.1, rpg:6.4, apg:0.7, usg:9.2, ts:63.8, ws:0.162, off:20, def:42 }
  ],
  Thunder: [
    { name:'Theo Maledon', pos:'PG', ppg:10.1, rpg:3.2, apg:3.5, usg:19.4, ts:48.9, ws:-0.021, off:17, def:22 },
    { name:'Luguentz Dort', pos:'SG', ppg:14.0, rpg:3.6, apg:1.7, usg:21.7, ts:51.3, ws:0.011, off:22, def:40 },
    { name:'Darius Bazley', pos:'SF', ppg:13.7, rpg:7.2, apg:1.8, usg:22.1, ts:49.1, ws:-0.026, off:20, def:26 },
    { name:'Isaiah Roby', pos:'PF', ppg:8.7, rpg:5.6, apg:1.8, usg:17.7, ts:55.5, ws:0.043, off:22, def:28 },
    { name:'Mike Muscala', pos:'C', ppg:9.7, rpg:3.8, apg:0.8, usg:20.0, ts:59.9, ws:0.096, off:27, def:22 }
  ],
  Magic: [
    { name:'Cole Anthony', pos:'PG', ppg:12.9, rpg:4.7, apg:4.1, usg:24.3, ts:49.6, ws:-0.001, off:22, def:17 },
    { name:'Evan Fournier', pos:'SG', ppg:19.7, rpg:2.9, apg:3.7, usg:26.2, ts:60.3, ws:0.104, off:35, def:22 },
    { name:'Terrence Ross', pos:'SF', ppg:15.6, rpg:3.4, apg:2.3, usg:24.1, ts:53.0, ws:0.030, off:28, def:20 },
    { name:'Aaron Gordon', pos:'PF', ppg:14.6, rpg:6.6, apg:4.2, usg:23.8, ts:53.9, ws:0.042, off:27, def:32 },
    { name:'Nikola Vucevic', pos:'C', ppg:24.5, rpg:11.8, apg:3.8, usg:29.9, ts:56.5, ws:0.125, off:38, def:26 }
  ],
  Sixers: [
    { name:'Ben Simmons', pos:'PG', ppg:14.3, rpg:7.2, apg:6.9, usg:20.2, ts:58.4, ws:0.153, off:34, def:46 },
    { name:'Seth Curry', pos:'SG', ppg:12.5, rpg:2.4, apg:2.7, usg:17.1, ts:60.7, ws:0.118, off:29, def:17 },
    { name:'Danny Green', pos:'SF', ppg:9.5, rpg:3.8, apg:1.7, usg:14.0, ts:58.2, ws:0.115, off:26, def:35 },
    { name:'Tobias Harris', pos:'PF', ppg:19.5, rpg:6.8, apg:3.5, usg:23.9, ts:59.7, ws:0.170, off:36, def:27 },
    { name:'Joel Embiid', pos:'C', ppg:28.5, rpg:10.6, apg:2.8, usg:35.3, ts:63.6, ws:0.266, off:45, def:45 }
  ],
  Suns: [
    { name:'Chris Paul', pos:'PG', ppg:16.4, rpg:4.5, apg:8.9, usg:22.6, ts:59.9, ws:0.201, off:40, def:34 },
    { name:'Devin Booker', pos:'SG', ppg:25.6, rpg:4.2, apg:4.3, usg:32.7, ts:58.7, ws:0.104, off:42, def:21 },
    { name:'Mikal Bridges', pos:'SF', ppg:13.5, rpg:4.3, apg:2.1, usg:14.9, ts:66.7, ws:0.164, off:29, def:40 },
    { name:'Jae Crowder', pos:'PF', ppg:10.1, rpg:4.7, apg:2.1, usg:15.7, ts:57.4, ws:0.097, off:25, def:34 },
    { name:'Deandre Ayton', pos:'C', ppg:14.4, rpg:10.5, apg:1.4, usg:18.2, ts:65.3, ws:0.191, off:30, def:35 }
  ],
  Blazers: [
    { name:'Damian Lillard', pos:'PG', ppg:28.8, rpg:4.2, apg:7.5, usg:31.4, ts:62.3, ws:0.209, off:47, def:19 },
    { name:'CJ McCollum', pos:'SG', ppg:23.1, rpg:3.9, apg:4.7, usg:27.1, ts:57.7, ws:0.141, off:36, def:22 },
    { name:'Robert Covington', pos:'SF', ppg:8.5, rpg:6.7, apg:1.7, usg:11.5, ts:55.3, ws:0.080, off:20, def:38 },
    { name:'Jusuf Nurkic', pos:'PF', ppg:11.5, rpg:9.0, apg:3.4, usg:22.3, ts:55.4, ws:0.133, off:27, def:34 },
    { name:'Enes Kanter', pos:'C', ppg:11.2, rpg:11.0, apg:1.2, usg:17.4, ts:63.6, ws:0.204, off:29, def:16 }
  ],
  Kings: [
    { name:'De\'Aaron Fox', pos:'PG', ppg:25.2, rpg:3.5, apg:7.2, usg:31.0, ts:56.5, ws:0.098, off:39, def:25 },
    { name:'Buddy Hield', pos:'SG', ppg:16.6, rpg:4.7, apg:3.6, usg:20.7, ts:56.7, ws:0.044, off:30, def:19 },
    { name:'Harrison Barnes', pos:'SF', ppg:16.1, rpg:6.6, apg:3.5, usg:17.2, ts:62.6, ws:0.103, off:31, def:28 },
    { name:'Marvin Bagley III', pos:'PF', ppg:14.1, rpg:7.4, apg:1.0, usg:23.5, ts:55.4, ws:0.059, off:27, def:17 },
    { name:'Richaun Holmes', pos:'C', ppg:14.2, rpg:8.3, apg:1.7, usg:17.5, ts:66.9, ws:0.165, off:29, def:33 }
  ],
  Spurs: [
    { name:'Dejounte Murray', pos:'PG', ppg:15.7, rpg:7.1, apg:5.4, usg:23.4, ts:50.9, ws:0.074, off:27, def:38 },
    { name:'Lonnie Walker IV', pos:'SG', ppg:11.2, rpg:2.6, apg:1.7, usg:20.1, ts:52.3, ws:0.012, off:23, def:22 },
    { name:'Keldon Johnson', pos:'SF', ppg:12.8, rpg:6.0, apg:1.8, usg:19.2, ts:55.7, ws:0.079, off:27, def:25 },
    { name:'DeMar DeRozan', pos:'PF', ppg:21.6, rpg:4.2, apg:6.9, usg:26.1, ts:59.1, ws:0.172, off:39, def:25 },
    { name:'Jakob Poeltl', pos:'C', ppg:8.6, rpg:7.9, apg:1.9, usg:13.4, ts:61.2, ws:0.148, off:23, def:39 }
  ],
  Raptors: [
    { name:'Kyle Lowry', pos:'PG', ppg:17.2, rpg:5.4, apg:7.3, usg:21.4, ts:59.3, ws:0.124, off:36, def:32 },
    { name:'Fred VanVleet', pos:'SG', ppg:19.6, rpg:4.2, apg:6.3, usg:23.9, ts:53.4, ws:0.108, off:34, def:34 },
    { name:'OG Anunoby', pos:'SF', ppg:15.9, rpg:5.5, apg:2.2, usg:19.3, ts:60.5, ws:0.104, off:30, def:39 },
    { name:'Pascal Siakam', pos:'PF', ppg:21.4, rpg:7.2, apg:4.5, usg:26.3, ts:54.7, ws:0.101, off:36, def:32 },
    { name:'Aron Baynes', pos:'C', ppg:6.1, rpg:5.2, apg:0.9, usg:16.2, ts:50.3, ws:0.049, off:16, def:24 }
  ],
  Jazz: [
    { name:'Mike Conley', pos:'PG', ppg:16.2, rpg:3.5, apg:6.0, usg:23.1, ts:58.9, ws:0.197, off:35, def:29 },
    { name:'Donovan Mitchell', pos:'SG', ppg:26.4, rpg:4.4, apg:5.2, usg:33.5, ts:56.9, ws:0.167, off:40, def:24 },
    { name:'Bojan Bogdanovic', pos:'SF', ppg:17.0, rpg:3.9, apg:1.9, usg:22.8, ts:58.8, ws:0.113, off:33, def:20 },
    { name:'Royce O\'Neale', pos:'PF', ppg:7.0, rpg:6.8, apg:2.5, usg:9.6, ts:59.9, ws:0.121, off:19, def:36 },
    { name:'Rudy Gobert', pos:'C', ppg:14.3, rpg:13.5, apg:1.3, usg:17.0, ts:68.3, ws:0.248, off:28, def:49 }
  ],
  Wizards: [
    { name:'Russell Westbrook', pos:'PG', ppg:22.2, rpg:11.5, apg:11.7, usg:30.2, ts:50.9, ws:0.075, off:36, def:28 },
    { name:'Bradley Beal', pos:'SG', ppg:31.3, rpg:4.7, apg:4.4, usg:34.1, ts:59.3, ws:0.132, off:44, def:19 },
    { name:'Deni Avdija', pos:'SF', ppg:6.3, rpg:4.9, apg:1.2, usg:12.0, ts:51.5, ws:0.046, off:14, def:28 },
    { name:'Rui Hachimura', pos:'PF', ppg:13.8, rpg:5.5, apg:1.4, usg:18.1, ts:54.9, ws:0.056, off:25, def:21 },
    { name:'Robin Lopez', pos:'C', ppg:9.0, rpg:3.8, apg:0.8, usg:17.1, ts:66.1, ws:0.131, off:24, def:28 }
  ],
};

// 2021-22 starting fives — stats from Basketball-Reference regular season
const seasonC_corrected = {
  Hawks: [
    { name:'Trae Young', pos:'PG', ppg:28.4, rpg:3.7, apg:9.7, usg:34.4, ts:60.3, ws:0.181, off:44, def:15 },
    { name:'Bogdan Bogdanovic', pos:'SG', ppg:15.1, rpg:4.0, apg:3.1, usg:21.6, ts:56.2, ws:0.095, off:29, def:25 },
    { name:'De\'Andre Hunter', pos:'SF', ppg:13.4, rpg:3.3, apg:1.3, usg:19.9, ts:54.7, ws:0.034, off:23, def:31 },
    { name:'John Collins', pos:'PF', ppg:16.2, rpg:7.8, apg:1.8, usg:20.5, ts:61.0, ws:0.146, off:33, def:27 },
    { name:'Clint Capela', pos:'C', ppg:11.1, rpg:11.9, apg:1.2, usg:15.5, ts:60.4, ws:0.195, off:26, def:37 }
  ],
  Celtics: [
    { name:'Marcus Smart', pos:'PG', ppg:12.1, rpg:3.8, apg:5.9, usg:18.3, ts:54.0, ws:0.116, off:25, def:47 },
    { name:'Derrick White', pos:'SG', ppg:11.0, rpg:3.4, apg:3.5, usg:18.2, ts:54.5, ws:0.120, off:25, def:35 },
    { name:'Jaylen Brown', pos:'SF', ppg:23.6, rpg:6.1, apg:3.5, usg:30.5, ts:57.4, ws:0.124, off:37, def:33 },
    { name:'Jayson Tatum', pos:'PF', ppg:26.9, rpg:8.0, apg:4.4, usg:32.1, ts:57.8, ws:0.169, off:41, def:37 },
    { name:'Al Horford', pos:'C', ppg:10.2, rpg:7.7, apg:3.4, usg:14.8, ts:57.4, ws:0.181, off:26, def:40 }
  ],
  Nets: [
    { name:'James Harden', pos:'PG', ppg:22.5, rpg:8.0, apg:10.2, usg:28.3, ts:57.6, ws:0.130, off:40, def:23 },
    { name:'Patty Mills', pos:'SG', ppg:11.4, rpg:1.9, apg:2.3, usg:16.4, ts:56.3, ws:0.058, off:26, def:20 },
    { name:'Kevin Durant', pos:'SF', ppg:29.9, rpg:7.4, apg:6.4, usg:31.2, ts:63.4, ws:0.198, off:47, def:31 },
    { name:'Bruce Brown', pos:'PF', ppg:9.0, rpg:4.8, apg:2.1, usg:15.0, ts:57.5, ws:0.130, off:24, def:36 },
    { name:'Andre Drummond', pos:'C', ppg:11.8, rpg:10.3, apg:1.4, usg:21.5, ts:60.3, ws:0.193, off:27, def:33 }
  ],
  Hornets: [
    { name:'LaMelo Ball', pos:'PG', ppg:20.1, rpg:6.7, apg:7.6, usg:28.2, ts:55.4, ws:0.116, off:38, def:26 },
    { name:'Terry Rozier', pos:'SG', ppg:19.3, rpg:4.3, apg:4.5, usg:23.2, ts:56.6, ws:0.115, off:34, def:25 },
    { name:'Gordon Hayward', pos:'SF', ppg:15.9, rpg:4.6, apg:3.6, usg:20.7, ts:57.0, ws:0.087, off:30, def:27 },
    { name:'Miles Bridges', pos:'PF', ppg:20.2, rpg:7.0, apg:3.8, usg:22.6, ts:59.3, ws:0.123, off:35, def:29 },
    { name:'Mason Plumlee', pos:'C', ppg:6.5, rpg:7.7, apg:3.1, usg:11.7, ts:60.3, ws:0.127, off:18, def:31 }
  ],
  Bulls: [
    { name:'Ayo Dosunmu', pos:'PG', ppg:8.8, rpg:2.8, apg:3.3, usg:14.1, ts:59.6, ws:0.069, off:20, def:28 },
    { name:'Zach LaVine', pos:'SG', ppg:24.4, rpg:4.6, apg:4.5, usg:28.8, ts:60.5, ws:0.120, off:40, def:20 },
    { name:'DeMar DeRozan', pos:'SF', ppg:27.9, rpg:5.2, apg:4.9, usg:31.8, ts:59.0, ws:0.154, off:44, def:24 },
    { name:'Javonte Green', pos:'PF', ppg:7.2, rpg:4.2, apg:0.9, usg:11.5, ts:63.7, ws:0.139, off:17, def:32 },
    { name:'Nikola Vucevic', pos:'C', ppg:17.6, rpg:11.0, apg:3.2, usg:24.5, ts:53.3, ws:0.090, off:32, def:27 }
  ],
  Cavaliers: [
    { name:'Darius Garland', pos:'PG', ppg:21.7, rpg:3.3, apg:8.6, usg:27.8, ts:57.6, ws:0.125, off:41, def:20 },
    { name:'Collin Sexton', pos:'SG', ppg:16.0, rpg:3.3, apg:2.1, usg:27.9, ts:52.3, ws:-0.009, off:26, def:16 },
    { name:'Isaac Okoro', pos:'SF', ppg:8.8, rpg:3.0, apg:1.8, usg:12.4, ts:58.9, ws:0.103, off:18, def:34 },
    { name:'Evan Mobley', pos:'PF', ppg:15.0, rpg:8.3, apg:2.5, usg:20.4, ts:54.9, ws:0.107, off:28, def:40 },
    { name:'Jarrett Allen', pos:'C', ppg:16.1, rpg:10.8, apg:1.6, usg:18.1, ts:69.8, ws:0.224, off:32, def:39 }
  ],
  Mavericks: [
    { name:'Luka Doncic', pos:'PG', ppg:28.4, rpg:9.1, apg:8.7, usg:37.4, ts:57.1, ws:0.159, off:47, def:27 },
    { name:'Jalen Brunson', pos:'SG', ppg:16.3, rpg:3.9, apg:4.8, usg:21.9, ts:58.3, ws:0.143, off:32, def:26 },
    { name:'Reggie Bullock', pos:'SF', ppg:8.6, rpg:3.5, apg:1.2, usg:13.3, ts:55.8, ws:0.080, off:20, def:33 },
    { name:'Dorian Finney-Smith', pos:'PF', ppg:11.0, rpg:4.7, apg:1.9, usg:13.8, ts:60.4, ws:0.121, off:26, def:38 },
    { name:'Dwight Powell', pos:'C', ppg:8.7, rpg:4.9, apg:1.2, usg:14.0, ts:72.5, ws:0.219, off:24, def:27 }
  ],
  Nuggets: [
    { name:'Monte Morris', pos:'PG', ppg:12.6, rpg:3.0, apg:4.4, usg:17.4, ts:58.3, ws:0.116, off:28, def:25 },
    { name:'Will Barton', pos:'SG', ppg:14.7, rpg:4.8, apg:3.9, usg:20.8, ts:54.8, ws:0.067, off:28, def:24 },
    { name:'Aaron Gordon', pos:'SF', ppg:15.0, rpg:5.9, apg:2.5, usg:19.7, ts:60.2, ws:0.105, off:29, def:37 },
    { name:'Jeff Green', pos:'PF', ppg:10.3, rpg:3.1, apg:1.3, usg:16.3, ts:62.7, ws:0.101, off:25, def:24 },
    { name:'Nikola Jokic', pos:'C', ppg:27.1, rpg:13.8, apg:7.9, usg:31.9, ts:66.1, ws:0.296, off:48, def:34 }
  ],
  Pistons: [
    { name:'Cade Cunningham', pos:'PG', ppg:17.4, rpg:5.5, apg:5.6, usg:27.5, ts:50.4, ws:-0.011, off:27, def:26 },
    { name:'Saddiq Bey', pos:'SG', ppg:16.1, rpg:5.4, apg:2.8, usg:21.3, ts:52.9, ws:0.071, off:28, def:23 },
    { name:'Jerami Grant', pos:'SF', ppg:19.2, rpg:4.1, apg:2.4, usg:25.7, ts:55.6, ws:0.075, off:32, def:32 },
    { name:'Isaiah Stewart', pos:'PF', ppg:8.3, rpg:8.7, apg:1.2, usg:14.6, ts:55.0, ws:0.091, off:20, def:33 },
    { name:'Kelly Olynyk', pos:'C', ppg:9.1, rpg:4.4, apg:2.8, usg:21.5, ts:56.1, ws:0.104, off:25, def:24 }
  ],
  Warriors: [
    { name:'Stephen Curry', pos:'PG', ppg:25.5, rpg:5.2, apg:6.3, usg:30.8, ts:60.1, ws:0.173, off:45, def:26 },
    { name:'Klay Thompson', pos:'SG', ppg:20.4, rpg:3.9, apg:2.8, usg:29.6, ts:54.7, ws:0.091, off:31, def:23 },
    { name:'Andrew Wiggins', pos:'SF', ppg:17.2, rpg:4.5, apg:2.2, usg:23.1, ts:56.0, ws:0.105, off:30, def:34 },
    { name:'Draymond Green', pos:'PF', ppg:7.5, rpg:7.3, apg:7.0, usg:14.3, ts:58.2, ws:0.131, off:26, def:46 },
    { name:'Kevon Looney', pos:'C', ppg:6.0, rpg:7.3, apg:2.0, usg:12.2, ts:58.6, ws:0.187, off:17, def:33 }
  ],
  Rockets: [
    { name:'Kevin Porter Jr.', pos:'PG', ppg:15.6, rpg:4.4, apg:6.2, usg:24.1, ts:53.1, ws:0.021, off:26, def:18 },
    { name:'Jalen Green', pos:'SG', ppg:17.3, rpg:3.4, apg:2.6, usg:23.7, ts:54.7, ws:0.015, off:26, def:15 },
    { name:'Jae\'Sean Tate', pos:'SF', ppg:11.8, rpg:5.4, apg:2.8, usg:19.6, ts:56.7, ws:0.071, off:25, def:30 },
    { name:'Christian Wood', pos:'PF', ppg:17.9, rpg:10.1, apg:2.3, usg:23.3, ts:59.5, ws:0.112, off:33, def:23 },
    { name:'Daniel Theis', pos:'C', ppg:8.4, rpg:5.0, apg:0.8, usg:16.5, ts:55.9, ws:0.037, off:20, def:28 }
  ],
  Pacers: [
    { name:'Malcolm Brogdon', pos:'PG', ppg:19.1, rpg:5.1, apg:5.9, usg:24.6, ts:55.7, ws:0.106, off:33, def:27 },
    { name:'Caris LeVert', pos:'SG', ppg:18.7, rpg:3.8, apg:4.4, usg:26.8, ts:53.0, ws:0.060, off:29, def:23 },
    { name:'Chris Duarte', pos:'SF', ppg:13.1, rpg:4.1, apg:2.1, usg:21.1, ts:53.7, ws:0.029, off:24, def:22 },
    { name:'Domantas Sabonis', pos:'PF', ppg:18.9, rpg:12.1, apg:5.0, usg:21.7, ts:64.9, ws:0.168, off:39, def:27 },
    { name:'Myles Turner', pos:'C', ppg:12.9, rpg:7.1, apg:1.0, usg:17.1, ts:61.5, ws:0.120, off:27, def:44 }
  ],
  Clippers: [
    { name:'Reggie Jackson', pos:'PG', ppg:16.8, rpg:3.6, apg:4.8, usg:27.6, ts:48.8, ws:0.008, off:27, def:22 },
    { name:'Terance Mann', pos:'SG', ppg:10.8, rpg:5.2, apg:2.6, usg:16.0, ts:57.2, ws:0.113, off:26, def:32 },
    { name:'Nicolas Batum', pos:'SF', ppg:8.3, rpg:4.3, apg:1.7, usg:13.3, ts:60.8, ws:0.123, off:24, def:35 },
    { name:'Marcus Morris Sr.', pos:'PF', ppg:15.4, rpg:4.4, apg:2.1, usg:23.2, ts:54.9, ws:0.074, off:30, def:25 },
    { name:'Ivica Zubac', pos:'C', ppg:10.3, rpg:8.5, apg:1.6, usg:16.8, ts:66.0, ws:0.187, off:28, def:35 }
  ],
  Lakers: [
    { name:'Russell Westbrook', pos:'PG', ppg:18.5, rpg:7.4, apg:7.1, usg:27.3, ts:51.2, ws:0.030, off:31, def:24 },
    { name:'Avery Bradley', pos:'SG', ppg:6.4, rpg:2.2, apg:0.8, usg:12.1, ts:55.0, ws:0.040, off:17, def:30 },
    { name:'LeBron James', pos:'SF', ppg:30.3, rpg:8.2, apg:6.2, usg:32.3, ts:61.9, ws:0.172, off:47, def:32 },
    { name:'Anthony Davis', pos:'PF', ppg:23.2, rpg:9.9, apg:3.1, usg:27.1, ts:57.8, ws:0.155, off:38, def:43 },
    { name:'DeAndre Jordan', pos:'C', ppg:4.1, rpg:5.4, apg:0.4, usg:12.8, ts:65.7, ws:0.153, off:17, def:27 }
  ],
  Grizzlies: [
    { name:'Ja Morant', pos:'PG', ppg:27.4, rpg:5.7, apg:6.7, usg:33.7, ts:57.5, ws:0.171, off:44, def:22 },
    { name:'Desmond Bane', pos:'SG', ppg:18.2, rpg:4.4, apg:2.7, usg:23.1, ts:59.2, ws:0.153, off:34, def:30 },
    { name:'Ziaire Williams', pos:'SF', ppg:8.1, rpg:2.1, apg:1.0, usg:14.9, ts:55.9, ws:0.080, off:19, def:26 },
    { name:'Jaren Jackson Jr.', pos:'PF', ppg:16.3, rpg:5.8, apg:1.1, usg:25.4, ts:53.5, ws:0.121, off:30, def:42 },
    { name:'Steven Adams', pos:'C', ppg:6.9, rpg:10.0, apg:3.4, usg:12.0, ts:56.0, ws:0.163, off:22, def:36 }
  ],
  Heat: [
    { name:'Kyle Lowry', pos:'PG', ppg:13.4, rpg:4.5, apg:7.5, usg:18.2, ts:60.0, ws:0.143, off:33, def:31 },
    { name:'Duncan Robinson', pos:'SG', ppg:10.9, rpg:2.6, apg:1.6, usg:17.7, ts:57.3, ws:0.092, off:27, def:21 },
    { name:'Jimmy Butler', pos:'SF', ppg:21.4, rpg:5.9, apg:5.5, usg:26.5, ts:59.2, ws:0.228, off:41, def:40 },
    { name:'PJ Tucker', pos:'PF', ppg:7.6, rpg:5.5, apg:2.1, usg:11.7, ts:59.3, ws:0.121, off:20, def:38 },
    { name:'Bam Adebayo', pos:'C', ppg:19.1, rpg:10.1, apg:3.4, usg:25.0, ts:60.8, ws:0.188, off:36, def:42 }
  ],
  Bucks: [
    { name:'Jrue Holiday', pos:'PG', ppg:18.3, rpg:4.5, apg:6.8, usg:23.5, ts:59.3, ws:0.150, off:37, def:42 },
    { name:'Grayson Allen', pos:'SG', ppg:11.1, rpg:3.4, apg:1.5, usg:15.2, ts:60.9, ws:0.110, off:25, def:24 },
    { name:'Khris Middleton', pos:'SF', ppg:20.1, rpg:5.4, apg:5.4, usg:26.7, ts:57.7, ws:0.119, off:38, def:28 },
    { name:'Giannis Antetokounmpo', pos:'PF', ppg:29.9, rpg:11.6, apg:5.8, usg:34.9, ts:63.3, ws:0.281, off:48, def:43 },
    { name:'Brook Lopez', pos:'C', ppg:12.4, rpg:4.1, apg:0.5, usg:21.9, ts:57.0, ws:0.108, off:24, def:37 }
  ],
  Timberwolves: [
    { name:'D\'Angelo Russell', pos:'PG', ppg:18.1, rpg:3.3, apg:7.1, usg:25.1, ts:54.4, ws:0.101, off:34, def:19 },
    { name:'Anthony Edwards', pos:'SG', ppg:21.3, rpg:4.8, apg:3.8, usg:26.4, ts:56.0, ws:0.084, off:35, def:26 },
    { name:'Jaden McDaniels', pos:'SF', ppg:9.2, rpg:4.2, apg:1.1, usg:15.3, ts:55.3, ws:0.065, off:22, def:35 },
    { name:'Jarred Vanderbilt', pos:'PF', ppg:6.9, rpg:8.4, apg:1.3, usg:10.9, ts:61.2, ws:0.153, off:20, def:36 },
    { name:'Karl-Anthony Towns', pos:'C', ppg:24.6, rpg:9.8, apg:3.6, usg:27.8, ts:64.0, ws:0.199, off:44, def:27 }
  ],
  Pelicans: [
    { name:'CJ McCollum', pos:'PG', ppg:24.3, rpg:4.5, apg:5.8, usg:29.4, ts:57.6, ws:0.132, off:40, def:22 },
    { name:'Josh Hart', pos:'SG', ppg:13.4, rpg:7.8, apg:4.1, usg:16.7, ts:60.4, ws:0.119, off:30, def:34 },
    { name:'Brandon Ingram', pos:'SF', ppg:22.7, rpg:5.8, apg:5.6, usg:29.3, ts:55.4, ws:0.099, off:37, def:26 },
    { name:'Herbert Jones', pos:'PF', ppg:9.5, rpg:3.8, apg:2.1, usg:13.7, ts:57.3, ws:0.096, off:24, def:42 },
    { name:'Jonas Valanciunas', pos:'C', ppg:17.8, rpg:11.4, apg:2.6, usg:23.8, ts:61.7, ws:0.156, off:34, def:28 }
  ],
  Knicks: [
    { name:'Kemba Walker', pos:'PG', ppg:11.6, rpg:3.0, apg:3.5, usg:20.8, ts:53.7, ws:0.093, off:28, def:17 },
    { name:'Evan Fournier', pos:'SG', ppg:14.1, rpg:2.6, apg:2.1, usg:20.8, ts:55.4, ws:0.075, off:29, def:22 },
    { name:'RJ Barrett', pos:'SF', ppg:20.0, rpg:5.8, apg:3.0, usg:27.6, ts:51.1, ws:0.046, off:31, def:24 },
    { name:'Julius Randle', pos:'PF', ppg:20.1, rpg:9.9, apg:5.1, usg:28.7, ts:50.9, ws:0.059, off:31, def:26 },
    { name:'Mitchell Robinson', pos:'C', ppg:8.5, rpg:8.6, apg:0.5, usg:11.4, ts:72.2, ws:0.221, off:24, def:40 }
  ],
  Thunder: [
    { name:'Josh Giddey', pos:'PG', ppg:12.5, rpg:7.8, apg:6.4, usg:22.2, ts:47.8, ws:0.010, off:27, def:25 },
    { name:'Luguentz Dort', pos:'SG', ppg:17.2, rpg:4.2, apg:1.7, usg:23.3, ts:54.1, ws:0.040, off:26, def:40 },
    { name:'Shai Gilgeous-Alexander', pos:'SF', ppg:24.5, rpg:5.0, apg:5.9, usg:30.8, ts:55.7, ws:0.113, off:40, def:31 },
    { name:'Darius Bazley', pos:'PF', ppg:10.8, rpg:6.3, apg:1.4, usg:18.3, ts:51.5, ws:0.044, off:21, def:28 },
    { name:'Jeremiah Robinson-Earl', pos:'C', ppg:7.5, rpg:5.6, apg:1.0, usg:15.4, ts:52.6, ws:0.066, off:20, def:26 }
  ],
  Magic: [
    { name:'Cole Anthony', pos:'PG', ppg:16.3, rpg:5.4, apg:5.7, usg:25.1, ts:51.9, ws:0.038, off:28, def:19 },
    { name:'Gary Harris', pos:'SG', ppg:11.1, rpg:2.0, apg:1.8, usg:16.4, ts:57.1, ws:0.060, off:25, def:30 },
    { name:'Franz Wagner', pos:'SF', ppg:15.2, rpg:4.5, apg:2.9, usg:21.2, ts:55.9, ws:0.079, off:30, def:29 },
    { name:'Chuma Okeke', pos:'PF', ppg:8.6, rpg:5.0, apg:1.7, usg:16.4, ts:50.1, ws:0.060, off:19, def:31 },
    { name:'Wendell Carter Jr.', pos:'C', ppg:15.0, rpg:10.5, apg:2.8, usg:20.9, ts:60.1, ws:0.129, off:31, def:33 }
  ],
  Sixers: [
    { name:'Tyrese Maxey', pos:'PG', ppg:17.5, rpg:3.2, apg:4.3, usg:20.2, ts:59.4, ws:0.132, off:33, def:24 },
    { name:'James Harden', pos:'SG', ppg:21.0, rpg:7.1, apg:10.5, usg:24.9, ts:59.6, ws:0.183, off:40, def:23 },
    { name:'Danny Green', pos:'SF', ppg:5.9, rpg:2.5, apg:1.0, usg:12.3, ts:56.1, ws:0.067, off:20, def:32 },
    { name:'Tobias Harris', pos:'PF', ppg:17.2, rpg:6.8, apg:3.5, usg:21.7, ts:56.6, ws:0.105, off:32, def:26 },
    { name:'Joel Embiid', pos:'C', ppg:30.6, rpg:11.7, apg:4.2, usg:37.2, ts:61.6, ws:0.252, off:47, def:44 }
  ],
  Suns: [
    { name:'Chris Paul', pos:'PG', ppg:14.7, rpg:4.4, apg:10.8, usg:19.7, ts:58.1, ws:0.210, off:39, def:35 },
    { name:'Devin Booker', pos:'SG', ppg:26.8, rpg:5.0, apg:4.8, usg:32.0, ts:57.6, ws:0.156, off:43, def:25 },
    { name:'Mikal Bridges', pos:'SF', ppg:14.2, rpg:4.2, apg:2.3, usg:15.0, ts:62.7, ws:0.150, off:28, def:43 },
    { name:'Jae Crowder', pos:'PF', ppg:9.4, rpg:5.3, apg:1.9, usg:14.6, ts:54.1, ws:0.110, off:23, def:35 },
    { name:'Deandre Ayton', pos:'C', ppg:17.2, rpg:10.2, apg:1.4, usg:21.4, ts:65.6, ws:0.203, off:33, def:35 }
  ],
  Blazers: [
    { name:'Damian Lillard', pos:'PG', ppg:24.0, rpg:4.1, apg:7.3, usg:29.3, ts:55.0, ws:0.079, off:38, def:17 },
    { name:'CJ McCollum', pos:'SG', ppg:20.5, rpg:4.3, apg:4.5, usg:26.1, ts:53.2, ws:0.040, off:32, def:22 },
    { name:'Norman Powell', pos:'SF', ppg:18.7, rpg:3.3, apg:2.1, usg:22.5, ts:59.3, ws:0.076, off:32, def:24 },
    { name:'Anfernee Simons', pos:'PF', ppg:17.3, rpg:2.6, apg:3.9, usg:24.8, ts:58.3, ws:0.055, off:32, def:16 },
    { name:'Jusuf Nurkic', pos:'C', ppg:15.0, rpg:11.1, apg:2.8, usg:23.6, ts:58.6, ws:0.110, off:30, def:31 }
  ],
  Kings: [
    { name:'De\'Aaron Fox', pos:'PG', ppg:23.2, rpg:3.9, apg:5.6, usg:29.1, ts:54.9, ws:0.058, off:35, def:24 },
    { name:'Buddy Hield', pos:'SG', ppg:14.4, rpg:4.0, apg:1.9, usg:22.5, ts:54.0, ws:0.023, off:27, def:19 },
    { name:'Harrison Barnes', pos:'SF', ppg:16.4, rpg:5.6, apg:2.4, usg:18.8, ts:62.3, ws:0.112, off:31, def:28 },
    { name:'Richaun Holmes', pos:'PF', ppg:10.4, rpg:7.0, apg:1.1, usg:15.8, ts:68.9, ws:0.145, off:25, def:30 },
    { name:'Chimezie Metu', pos:'C', ppg:8.9, rpg:5.6, apg:1.0, usg:18.5, ts:54.6, ws:0.056, off:20, def:25 }
  ],
  Spurs: [
    { name:'Dejounte Murray', pos:'PG', ppg:21.1, rpg:8.3, apg:9.2, usg:27.3, ts:53.3, ws:0.149, off:36, def:40 },
    { name:'Devin Vassell', pos:'SG', ppg:12.3, rpg:4.3, apg:1.9, usg:18.9, ts:54.0, ws:0.082, off:26, def:31 },
    { name:'Keldon Johnson', pos:'SF', ppg:17.0, rpg:6.1, apg:2.1, usg:21.3, ts:57.4, ws:0.099, off:31, def:24 },
    { name:'Doug McDermott', pos:'PF', ppg:11.3, rpg:2.3, apg:1.3, usg:18.3, ts:59.3, ws:0.062, off:26, def:15 },
    { name:'Jakob Poeltl', pos:'C', ppg:13.5, rpg:9.3, apg:2.8, usg:18.3, ts:61.3, ws:0.168, off:28, def:40 }
  ],
  Raptors: [
    { name:'Fred VanVleet', pos:'PG', ppg:20.3, rpg:4.4, apg:6.7, usg:23.7, ts:55.2, ws:0.131, off:36, def:35 },
    { name:'Gary Trent Jr.', pos:'SG', ppg:18.3, rpg:2.7, apg:2.0, usg:21.8, ts:54.6, ws:0.110, off:31, def:27 },
    { name:'OG Anunoby', pos:'SF', ppg:17.1, rpg:5.5, apg:2.6, usg:20.5, ts:54.9, ws:0.104, off:30, def:39 },
    { name:'Scottie Barnes', pos:'PF', ppg:15.3, rpg:7.5, apg:3.5, usg:19.0, ts:55.2, ws:0.122, off:30, def:35 },
    { name:'Precious Achiuwa', pos:'C', ppg:9.1, rpg:6.5, apg:1.1, usg:18.5, ts:50.3, ws:0.070, off:19, def:31 }
  ],
  Jazz: [
    { name:'Mike Conley', pos:'PG', ppg:13.7, rpg:3.0, apg:5.3, usg:20.9, ts:57.2, ws:0.157, off:32, def:28 },
    { name:'Donovan Mitchell', pos:'SG', ppg:25.9, rpg:4.2, apg:5.3, usg:32.9, ts:57.2, ws:0.152, off:40, def:24 },
    { name:'Royce O\'Neale', pos:'SF', ppg:7.4, rpg:4.8, apg:2.5, usg:9.9, ts:60.8, ws:0.109, off:19, def:35 },
    { name:'Bojan Bogdanovic', pos:'PF', ppg:18.1, rpg:4.3, apg:1.7, usg:23.7, ts:59.9, ws:0.118, off:34, def:20 },
    { name:'Rudy Gobert', pos:'C', ppg:15.6, rpg:14.7, apg:1.1, usg:16.9, ts:73.2, ws:0.264, off:29, def:47 }
  ],
  Wizards: [
    { name:'Spencer Dinwiddie', pos:'PG', ppg:12.6, rpg:4.7, apg:5.8, usg:21.0, ts:50.1, ws:0.058, off:24, def:23 },
    { name:'Bradley Beal', pos:'SG', ppg:23.2, rpg:4.7, apg:6.6, usg:30.8, ts:53.9, ws:0.046, off:33, def:19 },
    { name:'Kentavious Caldwell-Pope', pos:'SF', ppg:13.2, rpg:3.4, apg:1.9, usg:19.0, ts:56.8, ws:0.058, off:27, def:33 },
    { name:'Kyle Kuzma', pos:'PF', ppg:17.1, rpg:8.5, apg:3.5, usg:24.2, ts:54.7, ws:0.044, off:31, def:25 },
    { name:'Daniel Gafford', pos:'C', ppg:9.4, rpg:5.7, apg:0.9, usg:16.7, ts:70.8, ws:0.198, off:25, def:35 }
  ],
};
