// ============================================================================
// PLAYERS.JS — Player Database
// This is the ONLY file you need to edit to add, remove, or adjust players.
//
// FORMAT (one player per line, no commas inside fields):
//   eraTeam, name, pos, cost, ppg, rpg, apg, usg%, ts%, ws/48, off, def, archetype, teamKey, stl, blk
//
// stl/blk are real per-game steals/blocks for that season, sourced via research
// (see NEXT_AUDIT_PROMPT.md history). The 16 pre-1974 entries (before the NBA
// officially tracked STL/BLK) use archetype/role-based estimates instead of
// real recorded numbers — see STEALS_BLOCKS_ESTIMATED list below.
//
// ARCHETYPES:
//   Generational Playmaker | Heliocentric Playmaker | Elite Playmaker | Floor General
//   Secondary Playmaker | Elite Shot Creator | Shot Creator
//   Elite Transition Maestro | Transition Maestro
//   Elite Lockdown Defender | Lockdown Defender | Elite 3&D Wing | 3&D Wing | Two-Way Anchor
//   Elite Off-Ball Sniper | Off-Ball Sniper
//   Elite Post Scorer | Post Scorer | Stretch Big
//   Elite Enforcer | Enforcer | Rim Protector | Elite Rim Runner | Rim Runner | Defensive Unicorn
//   Role Player | Glue Guy
//
// OVR is calculated automatically — do not add it here.
// teamKey must match a key in the teamColors object in script.js.
//
// STEALS_BLOCKS_ESTIMATED — pre-1974 eraTeams whose stl/blk columns are
// archetype/role-based estimates, not real recorded stats (the NBA didn't
// officially track steals/blocks until the 1973-74 season):
//   '62 Lakers Elgin Baylor | '64 Celtics Bill Russell | '64 Royals Oscar Robertson
//   '64 Warriors Wilt Chamberlain | '67 76ers Wilt Chamberlain | '70 Knicks Willis Reed
//   '70 Lakers Jerry West | '70 Warriors Nate Thurmond | '71 Bucks Bob Dandridge
//   '71 Celtics John Havlicek | '72 Knicks Dave DeBusschere | '72 Lakers Gail Goodrich
//   '72 Lakers Happy Hairston | '72 Lakers Jim McMillian | '73 Knicks Earl Monroe
//   '73 Knicks Walt Frazier
// ============================================================================

const PLAYER_CSV = `
'62 Lakers,Elgin Baylor,SF,26,38.3,18.6,4.6,34,49.2,0.179,47,45,Elite Shot Creator,Lakers,1.4,0.5
'64 Celtics,Bill Russell,C,27,15.0,24.7,4.7,17,46.1,0.238,42,51,Elite Enforcer,Celtics,1.7,4.5
'64 Royals,Oscar Robertson,PG,27,31.4,9.9,11.0,31,57.6,0.278,48,32,Generational Playmaker,Royals,2.0,0.4
'64 Warriors,Wilt Chamberlain,C,26,36.9,22.3,5.0,40,53.7,0.325,49,47,Elite Post Scorer,Warriors,1.5,3.5
'67 76ers,Wilt Chamberlain,C,26,24.1,24.2,7.8,23,63.7,0.285,49,49,Elite Post Scorer,76ers,1.5,3.2
'70 Knicks,Willis Reed,C,26,21.7,13.9,2.0,23,55.2,0.227,34,40,Two-Way Anchor,Knicks,1.0,1.8
'70 Lakers,Jerry West,PG/SG,28,31.2,4.6,7.5,32,57.2,0.234,47,47,Elite Shot Creator,Lakers,2.2,0.4
'70 Warriors,Nate Thurmond,C,19,21.9,17.7,3.5,22,48.3,0.093,38,50,Elite Enforcer,Warriors,1.2,3.0
'71 Bucks,Bob Dandridge,SF,16,18.4,8.0,3.5,21,54.5,0.160,36,36,Shot Creator,Bucks,1.5,0.5
'71 Celtics,John Havlicek,SF,27,28.9,9.0,7.5,28,51.3,0.164,44,40,Elite Transition Maestro,Celtics,1.8,0.5
'72 Knicks,Dave DeBusschere,PF,14,15.4,11.3,3.6,18,46.2,0.075,36,44,Two-Way Anchor,Knicks,1.4,0.7
'72 Lakers,Gail Goodrich,SG,22,25.9,3.6,4.5,28,54.8,0.194,44,28,Elite Shot Creator,Lakers,1.3,0.2
'72 Lakers,Happy Hairston,PF,12,13.1,13.1,2.4,16,53.8,0.161,30,38,Enforcer,Lakers,1.0,0.5
'72 Lakers,Jim McMillian,SF,14,18.8,6.5,2.6,21,51.7,0.123,36,34,Shot Creator,Lakers,1.2,0.3
'73 Knicks,Earl Monroe,SG,17,15.5,3.3,3.8,23,52.5,0.158,36,28,Shot Creator,Knicks,1.5,0.3
'73 Knicks,Walt Frazier,PG,26,21.1,7.3,5.9,22,53.4,0.196,39,44,Floor General,Knicks,2.0,0.4
'74 Celtics,Dave Cowens,C,20,19.0,15.7,4.4,23,47.6,0.134,36,42,Two-Way Anchor,Celtics,1.2,1.3
'74 Celtics,Jo Jo White,PG,18,18.1,4.3,5.5,23,48.2,0.108,38,32,Shot Creator,Celtics,1.3,0.3
'74 Knicks,Bill Bradley,SF,10,14.0,3.1,3.0,14,48.5,0.071,28,32,3&D Wing,Knicks,0.5,0.3
'74 Bucks,Kareem Abdul-Jabbar,C,29,27.0,14.5,4.8,28,56.4,0.250,47,44,Elite Post Scorer,Bucks,1.4,3.5
'74 Bucks,Lucius Allen,SG,11,17.6,4.0,5.2,22,53.6,0.164,32,30,Shot Creator,Bucks,1.9,0.3
'74 Bucks,Oscar Robertson,PG,16,12.7,4.0,6.4,18,50.2,0.113,32,30,Floor General,Bucks,1.1,0.1
'74 Bulls,Bob Love,SF,15,21.8,6.0,1.6,26,46.3,0.084,36,32,Shot Creator,Bulls,1.0,0.3
'74 Bulls,Chet Walker,SF,14,19.3,5.0,2.4,24,56.6,0.191,34,26,Shot Creator,Bulls,0.8,0.0
'74 Bulls,Jerry Sloan,SG,10,13.2,7.2,1.9,15,48.9,0.114,24,44,Elite Lockdown Defender,Bulls,2.4,0.1
'74 Bulls,Norm Van Lier,PG,11,14.3,4.7,6.9,17,47.0,0.087,28,44,Elite Lockdown Defender,Bulls,2.0,0.1
'74 Hawks,Lou Hudson,SF,15,25.4,5.4,3.3,26,54.6,0.164,38,30,Off-Ball Sniper,Hawks,2.5,0.4
'74 Hawks,Pete Maravich,SG,20,27.7,4.9,5.2,30,51.6,0.125,42,26,Elite Shot Creator,Hawks,1.5,0.2
'74 Pistons,Bob Lanier,C,20,22.5,13.3,4.2,25,54.8,0.227,38,38,Post Scorer,Pistons,1.4,3.0
'74 Pistons,Curtis Rowe,PF,9,10.7,6.3,1.7,17,52.1,0.117,28,32,Glue Guy,Pistons,0.6,0.4
'74 Pistons,Dave Bing,PG,16,18.8,3.5,6.9,24,49.7,0.113,36,30,Elite Playmaker,Pistons,1.3,0.2
'75 Braves,Bob McAdoo,C,24,34.5,14.1,2.2,30,56.9,0.242,42,30,Elite Post Scorer,Clippers,1.1,2.1
'75 Warriors,Rick Barry,SF,27,30.6,5.7,6.2,28,50.9,0.188,45,32,Elite Shot Creator,Warriors,2.9,0.4
'75 Braves,Garfield Heard,PF,8,11.1,9.9,2.8,18,41.1,0.046,24,36,Enforcer,Clippers,1.6,1.8
'75 Braves,Jim McMillian,SF,10,14.3,6.2,2.5,20,55.7,0.134,30,30,Role Player,Clippers,1.1,0.2
'75 Braves,Randy Smith,PG/SG,13,17.8,4.2,6.5,23,52.3,0.116,34,30,Transition Maestro,Clippers,1.7,0.0
'75 Bucks,Cornell Warner,PF,6,7.6,10.3,1.6,12,49.4,0.090,20,34,Enforcer,Bucks,0.6,0.7
'75 Bullets,Kevin Porter,PG,11,11.6,1.9,8.0,17,51.9,0.120,28,28,Elite Playmaker,Wizards,1.9,0.1
'75 Bullets,Phil Chenier,SG,14,21.8,3.8,3.2,25,49.6,0.147,34,30,Shot Creator,Wizards,2.3,0.8
'75 Kings,Nate Archibald,PG,20,26.5,2.7,6.8,29,54.4,0.165,42,26,Elite Playmaker,Kings,1.5,0.1
'75 Warriors,Butch Beard,PG,9,12.8,3.9,4.2,18,58.5,0.144,28,30,Role Player,Warriors,1.6,0.1
'75 Warriors,Clifford Ray,C,8,9.4,10.6,2.2,12,55.1,0.128,22,38,Enforcer,Warriors,1.2,1.4
'75 Warriors,Jamaal Wilkes,SF/PF,11,14.2,8.2,2.2,19,47.3,0.097,30,34,Glue Guy,Warriors,1.3,0.3
'76 Suns,Alvan Adams,C,16,19.0,9.1,5.6,22,50.7,0.130,34,36,Floor General,Suns,1.5,1.5
'76 Suns,Paul Westphal,PG,18,20.5,3.2,5.4,24,55.1,0.155,40,30,Elite Playmaker,Suns,2.6,0.5
'76 Cavaliers,Bingo Smith,SG,10,13.6,4.2,1.9,21,46.6,0.077,32,28,Off-Ball Sniper,Cavaliers,0.7,0.4
'76 Cavaliers,Campy Russell,SF,10,15.0,4.2,1.3,22,53.4,0.164,32,28,Shot Creator,Cavaliers,0.8,0.1
'76 Cavaliers,Jim Brewer,PF,7,11.5,10.9,2.5,12,48.5,0.130,22,38,Enforcer,Cavaliers,1.1,1.1
'76 Cavaliers,Jim Chones,C,11,15.8,9.0,2.0,20,47.3,0.105,30,34,Two-Way Anchor,Cavaliers,0.5,1.1
'76 Cavaliers,Jim Cleamons,PG,8,12.2,4.3,5.2,15,50.9,0.120,28,34,Floor General,Cavaliers,1.5,0.2
'76 Celtics,Charlie Scott,SG,12,17.6,4.4,4.2,25,49.5,0.106,32,30,Shot Creator,Celtics,1.3,0.3
'76 Celtics,Paul Silas,PF,12,10.7,12.7,2.5,14,48.8,0.129,26,42,Enforcer,Celtics,0.7,0.4
'76 Suns,Garfield Heard,PF,9,12.4,9.9,1.8,16,48.6,0.092,24,38,Enforcer,Suns,1.4,1.1
'76 Suns,Keith Erickson,SF,7,10.1,4.5,2.5,15,51.8,0.098,22,32,Role Player,Suns,1.1,0.1
'76 Suns,Ricky Sobers,SG,8,9.2,3.3,2.8,19,50.7,0.072,28,30,Role Player,Suns,1.4,0.1
'76 Warriors,Phil Smith,SG,13,20.0,4.6,4.4,24,52.5,0.161,34,32,Shot Creator,Warriors,1.3,0.2
'77 Blazers,Bob Gross,SF,11,11.4,4.8,3.0,16,58.0,0.159,30,40,3&D Wing,Blazers,1.3,0.7
'77 Blazers,Dave Twardzik,PG,10,10.3,2.7,3.3,16,68.9,0.186,30,34,Secondary Playmaker,Blazers,1.7,0.2
'77 Bulls,Artis Gilmore,C,25,18.6,13.0,2.4,20,56.6,0.203,30,42,Elite Enforcer,Bulls,0.5,2.5
'77 Jazz,Pete Maravich,SG,26,31.1,5.1,5.4,32,49.2,0.101,45,22,Elite Shot Creator,Jazz,1.2,0.3
'77 Nuggets,David Thompson,SG/SF,24,25.9,4.1,4.1,29,55.9,0.172,42,30,Elite Shot Creator,Nuggets,1.4,0.6
'77 76ers,Darryl Dawkins,C,8,5.3,3.9,0.4,19,62.1,0.150,26,32,Rim Runner,76ers,0.2,0.8
'77 76ers,Doug Collins,SG,15,18.3,3.4,4.7,23,56.9,0.145,36,30,Shot Creator,76ers,1.2,0.3
'77 76ers,George McGinnis,PF,17,21.4,11.5,3.8,27,50.3,0.149,36,34,Post Scorer,76ers,2.1,0.5
'77 76ers,Henry Bibby,PG,7,10.2,3.4,4.4,15,49.9,0.074,26,30,Role Player,76ers,1.3,0.1
'77 76ers,Julius Erving,SF,25,21.6,8.5,3.7,25,55.3,0.188,42,38,Elite Shot Creator,76ers,1.9,1.4
'77 Blazers,Bill Walton,C,26,18.6,14.4,3.8,23,56.3,0.215,38,50,Two-Way Anchor,Blazers,1.0,3.2
'77 Blazers,Lionel Hollins,SG,10,14.7,2.8,4.1,21,47.7,0.086,30,36,Lockdown Defender,Blazers,2.2,0.5
'77 Blazers,Maurice Lucas,PF,16,20.2,11.4,2.9,25,51.6,0.147,34,38,Elite Enforcer,Blazers,1.1,0.7
'77 Nuggets,Bobby Jones,PF,16,15.1,8.3,3.2,19,60.5,0.219,34,46,Two-Way Anchor,Nuggets,2.3,2.0
'77 Nuggets,Dan Issel,C/PF,14,22.3,8.8,2.2,24,57.8,0.208,36,28,Post Scorer,Nuggets,1.2,0.4
'77 Pacers,Billy Knight,SF,16,26.6,7.5,3.3,27,54.3,0.164,38,26,Elite Shot Creator,Pacers,1.5,0.2
'77 Pacers,Don Buse,PG,10,8.0,3.3,8.5,13,46.0,0.076,26,40,Elite Lockdown Defender,Pacers,3.5,0.2
'77 Pistons,Chris Ford,SG,8,12.3,3.3,4.1,16,50.6,0.090,26,32,Role Player,Pistons,2.2,0.3
'77 Pistons,M.L. Carr,SF,8,13.3,7.7,2.2,17,51.8,0.107,28,36,3&D Wing,Pistons,2.0,0.7
'77 Rockets,Calvin Murphy,PG,14,17.9,2.1,4.7,23,54.2,0.134,36,26,Shot Creator,Rockets,1.8,0.1
'77 Rockets,Mike Newlin,SG,10,12.7,2.5,3.9,20,53.0,0.106,30,26,Off-Ball Sniper,Rockets,0.7,0.0
'77 Rockets,Rudy Tomjanovich,PF,14,21.6,8.4,2.1,24,55.2,0.159,36,26,Off-Ball Sniper,Rockets,0.7,0.3
'78 Bullets,Elvin Hayes,PF/C,22,19.7,13.3,1.8,21.6,48.9,0.123,38,40,Elite Post Scorer,Wizards,1.2,2.0
'78 Bullets,Wes Unseld,C,16,7.6,11.9,4.1,10.5,53.5,0.123,28,42,Floor General,Wizards,1.2,0.6
'78 Bullets,Bob Dandridge,SF,14,19.3,5.9,3.8,21.9,52.8,0.118,34,34,Shot Creator,Wizards,1.3,0.6
'78 Bulls,Mickey Johnson,PF,9,18.3,9.1,3.3,23.6,52.6,0.121,30,30,Role Player,Bulls,1.1,0.8
'78 Hawks,Fast Eddie Johnson,PG,10,10.5,1.9,3.0,20.2,53.5,0.091,32,30,Shot Creator,Hawks,1.3,0.1
'78 Hawks,John Drew,SF,14,23.2,7.3,2.0,31,54.5,0.194,36,28,Shot Creator,Hawks,1.7,0.4
'78 Hawks,Tree Rollins,C,8,7.6,6.9,1.0,15.8,52.1,0.133,22,40,Rim Protector,Hawks,0.7,2.7
'78 Jazz,Aaron James,SF,7,12.2,5.3,1.4,19,52.3,0.096,24,26,Role Player,Jazz,0.5,0.3
'78 Jazz,Gail Goodrich,PG,10,16.1,2.2,4.8,20.8,54.5,0.118,30,26,Shot Creator,Jazz,1.0,0.3
'78 Jazz,Rich Kelley,C,8,10.2,9.3,2.8,17.1,57.1,0.146,24,34,Enforcer,Jazz,1.1,1.6
'78 Jazz,Truck Robinson,PF,16,22.7,15.7,2.1,23.3,48.1,0.086,36,36,Elite Enforcer,Jazz,0.9,1.0
'78 Nets,Bernard King,SF,16,24.2,9.5,2.4,26,51.1,0.092,38,26,Elite Shot Creator,Nets,1.5,0.5
'78 Nuggets,Brian Taylor,PG,8,11.6,2.5,3.4,16.6,49.8,0.071,28,34,3&D Wing,Nuggets,1.8,0.2
'78 Spurs,Billy Paultz,C,10,15.8,8.4,2.7,20,56.8,0.166,28,34,Enforcer,Spurs,0.5,2.4
'78 Spurs,George Gervin,SG/SF,24,27.2,5.1,3.7,29.5,59.4,0.201,44,26,Elite Shot Creator,Spurs,1.7,1.3
'78 Spurs,James Silas,PG,12,3.9,0.6,1.0,19.8,56.5,0.095,32,26,Shot Creator,Spurs,0.3,0.0
'78 Spurs,Larry Kenon,SF,14,20.6,9.5,3.3,24.9,53.3,0.126,34,30,Shot Creator,Spurs,1.4,0.3
'78 Spurs,Mark Olberding,PF,7,8.2,4.7,1.7,15.2,55.7,0.105,24,32,Role Player,Spurs,0.6,0.3
'79 Bucks,Marques Johnson,SF,20,25.6,7.6,3.0,25.9,58.6,0.211,40,34,Shot Creator,Bucks,1.5,1.2
'79 Clippers,World B. Free,SG,20,28.8,3.9,4.4,29.9,55.2,0.164,42,24,Elite Shot Creator,Clippers,1.4,0.4
'79 Sonics,Gus Williams,PG,16,19.2,3.2,4.0,26.9,53.4,0.175,38,30,Shot Creator,Sonics,2.1,0.4
'79 Sonics,John Johnson,SF,12,11.0,5.0,4.4,19.5,48.4,0.053,30,36,Secondary Playmaker,Sonics,0.7,0.3
'79 Hawks,Dan Roundfield,PF,13,15.3,10.8,1.6,20.4,55.6,0.164,30,40,Two-Way Anchor,Hawks,1.1,2.2
'79 Kings,Bill Robinzine,PF,7,13.4,7.8,1.3,19.8,58.1,0.151,26,30,Role Player,Kings,1.3,0.2
'79 Kings,Otis Birdsong,SG,14,21.7,4.3,3.4,24.9,54.4,0.148,36,28,Shot Creator,Kings,1.5,0.2
'79 Kings,Sam Lacey,C,9,10.6,8.6,5.2,15.2,54.4,0.119,26,38,Two-Way Anchor,Kings,1.3,1.7
'79 Kings,Scott Wedman,SF,10,18.3,5.3,2.0,19.6,57.2,0.165,30,32,3&D Wing,Kings,1.0,0.4
'79 Nets,Eddie Jordan,PG,8,12.4,2.6,4.5,22,47.0,0.051,26,34,Role Player,Nets,2.5,0.5
'79 Nets,George Johnson,C,7,6.6,7.9,1.1,13.2,47.5,0.061,20,40,Rim Protector,Nets,0.9,3.2
'79 Nets,John Williamson,SG,12,22.2,2.6,3.4,27.4,52.7,0.099,34,24,Shot Creator,Nets,1.2,0.2
'79 Pacers,James Edwards,C,8,16.7,8.5,1.1,21.8,54.2,0.133,28,32,Post Scorer,Pacers,0.7,1.3
'79 Pacers,Mike Bantom,SF/PF,8,14.7,8.0,2.8,21.3,50.3,0.099,26,32,Role Player,Pacers,1.2,0.8
'79 Pacers,Ricky Sobers,SG,9,17.3,3.7,5.6,22.8,52.3,0.074,30,30,Shot Creator,Pacers,1.7,0.3
'79 Rockets,Moses Malone,C,26,24.8,17.6,1.8,23.4,60.4,0.200,44,40,Elite Enforcer,Rockets,1.0,1.5
'79 Rockets,Rick Barry,SF,12,13.5,3.5,6.3,19.6,50.4,0.078,32,28,Shot Creator,Rockets,1.2,0.5
'79 SuperSonics,Dennis Johnson,SG,18,15.9,4.7,3.5,21.3,49.5,0.116,32,48,Elite 3&D Wing,Sonics,1.3,1.2
'79 SuperSonics,Jack Sikma,C,15,15.6,12.4,3.2,19.4,52.9,0.143,30,40,Two-Way Anchor,Sonics,1.0,0.8
'79 SuperSonics,Lonnie Shelton,PF,10,13.5,6.2,1.4,20.5,54.3,0.114,28,36,Enforcer,Sonics,1.0,1.0
'80 Lakers,Kareem Abdul-Jabbar,C,30,24.8,10.8,4.5,24.1,63.9,0.227,50,49,Elite Post Scorer,Lakers,1.0,3.4
'80 Spurs,George Gervin,SG/SF,27,33.1,5.2,2.6,31.7,58.7,0.173,48,28,Elite Shot Creator,Spurs,1.4,1.0
'81 Sixers,Julius Erving,SF,28,24.6,8.0,4.4,28.4,57.2,0.231,46,38,Elite Transition Maestro,76ers,2.1,1.8
'81 Jazz,Adrian Dantley,SF,23,30.7,6.4,4.0,28.4,62.2,0.191,47,26,Elite Post Scorer,Jazz,1.4,0.2
'81 Celtics,Cedric Maxwell,PF/C,14,15.2,6.5,2.7,16.8,65.1,0.193,36,34,Elite Post Scorer,Celtics,1.0,0.8
'81 76ers,Andrew Toney,SG,13,12.9,1.9,3.6,25.7,53.5,0.061,32,28,Shot Creator,76ers,0.8,0.1
'82 Nuggets,Alex English,SF,22,25.4,6.8,5.3,25.3,59.6,0.152,42,30,Elite Shot Creator,Nuggets,1.1,1.5
'82 Nuggets,Dan Issel,C/PF,17,22.9,7.5,2.2,26,60.8,0.190,38,30,Post Scorer,Nuggets,0.8,0.7
'82 Rockets,Robert Reid,SF,12,13.4,6.6,4.1,17,49.2,0.086,32,38,3&D Wing,Rockets,1.5,0.6
'83 Sixers,Marc Iavaroni,PF,8,5.1,4.1,1.0,13.2,50.2,0.045,22,36,Enforcer,76ers,0.4,0.6
'83 Sixers,Mo Cheeks,PG,16,12.5,2.6,6.9,16.6,58.2,0.183,34,42,Floor General,76ers,2.3,0.4
'83 Sixers,Moses Malone,C,26,24.5,15.3,1.3,26,57.8,0.248,46,42,Elite Post Scorer,76ers,1.1,2.0
'83 Bulls,Reggie Theus,SG,18,23.8,3.7,5.9,28.8,54.1,0.110,38,28,Shot Creator,Bulls,1.7,0.2
'83 Spurs,Artis Gilmore,C,17,18.0,12.0,1.5,19.4,66.8,0.189,34,38,Elite Post Scorer,Spurs,0.5,2.3
'83 Spurs,Gene Banks,PF,8,14.9,7.6,3.4,17.7,57.9,0.140,26,30,Role Player,Spurs,1.0,0.3
'83 Spurs,Johnny Moore,PG,12,12.2,3.6,9.8,18,50.7,0.123,28,38,Elite Playmaker,Spurs,2.5,0.4
'83 Spurs,Mike Mitchell,SF,12,19.9,6.7,1.2,22.7,54.1,0.131,32,24,Shot Creator,Spurs,0.7,0.7
'83 76ers,Bobby Jones,PF,13,9.0,4.6,1.9,15,60.3,0.175,26,46,Two-Way Anchor,76ers,1.1,1.2
'84 Jazz,Darrell Griffith,SG,14,20.0,4.1,3.5,26.4,53.9,0.063,38,28,Off-Ball Sniper,Jazz,1.4,0.3
'84 Jazz,Rickey Green,PG,11,13.2,2.8,9.2,16.9,53.2,0.138,34,32,Floor General,Jazz,2.7,0.2
'84 Knicks,Trent Tucker,SG,9,7.6,2.1,2.2,17.6,51.8,0.119,28,30,Off-Ball Sniper,Knicks,1.0,0.1
'84 Nets,Albert King,SF,9,14.7,4.9,2.6,24.3,54.1,0.099,28,26,Shot Creator,Nets,1.2,0.4
'84 Nets,Buck Williams,PF,15,15.7,12.3,1.6,18.3,55.6,0.117,30,40,Elite Enforcer,Nets,1.0,1.5
'84 Nets,Darryl Dawkins,C,10,16.8,6.7,1.5,21.2,64.1,0.156,28,30,Rim Runner,Nets,0.7,1.7
'84 Nets,Micheal Ray Richardson,PG,13,12.0,3.6,4.5,21.5,50.0,0.090,30,42,Elite Lockdown Defender,Nets,2.1,0.4
'84 Nets,Otis Birdsong,SG,11,19.8,2.5,3.9,26.7,53.0,0.100,30,26,Shot Creator,Nets,1.2,0.2
'85 Bucks,Junior Bridgeman,SG,11,12.8,3.2,2.4,20,55.0,0.105,32,28,Off-Ball Sniper,Bucks,0.8,0.2
'85 Celtics,Bill Walton,C,9,7.6,6.8,2.1,12,54.5,0.120,28,36,Post Scorer,Celtics,0.7,1.8
'85 Celtics,Dennis Johnson,PG,16,15.7,4.0,6.8,19.3,52.2,0.103,34,44,Secondary Playmaker,Celtics,1.2,0.5
'85 Clippers,Norm Nixon,PG,10,17.2,2.7,8.8,23.2,50.7,0.061,35,28,Secondary Playmaker,Clippers,1.2,0.0
'85 Jazz,Mark Eaton,C,16,9.7,11.3,1.5,14.1,50.2,0.093,26,50,Elite Enforcer,Jazz,0.4,5.6
'85 Kings,Larry Drew,PG,10,14.9,2.3,6.7,19.6,53.8,0.073,32,28,Floor General,Kings,1.3,0.1
'85 Knicks,Bernard King,SF,23,32.9,5.8,3.7,35.1,58.5,0.166,46,28,Elite Shot Creator,Knicks,1.3,0.3
'85 Nuggets,Calvin Natt,SF,13,23.3,7.8,3.1,24.1,60.4,0.185,38,30,Shot Creator,Nuggets,1.0,0.4
'85 Nuggets,Fat Lever,PG,15,12.8,5.0,7.5,19.2,47.9,0.098,34,38,Floor General,Nuggets,2.5,0.4
'85 Blazers,Jim Paxson,SG,11,17.9,3.3,3.9,21.2,55.5,0.138,32,28,Off-Ball Sniper,Blazers,1.5,0.1
'85 Blazers,Mychal Thompson,C,11,18.4,7.8,2.6,23.3,55.4,0.111,28,34,Post Scorer,Blazers,1.0,1.3
'85 Blazers,Sam Bowie,C,8,10.0,8.6,2.8,14.8,57.8,0.123,24,38,Rim Protector,Blazers,0.7,2.7
'85 Bucks,Bob Lanier,C,10,11.0,4.7,1.9,20,54.5,0.130,26,30,Post Scorer,Bucks,0.6,0.9
'85 Bullets,Jeff Ruland,C,12,18.9,11.1,4.4,21.6,61.7,0.111,28,32,Post Scorer,Wizards,0.8,0.7
'85 Bulls,Orlando Woolridge,SF,12,22.9,5.6,1.8,24.2,60.8,0.153,32,24,Shot Creator,Bulls,0.8,0.5
'86 Bucks,Paul Pressey,SF,16,14.3,5.0,7.8,18.6,56.4,0.174,38,42,Secondary Playmaker,Bucks,2.1,0.9
'86 Bucks,Ricky Pierce,SG,14,13.9,2.9,2.2,19.5,60.3,0.186,36,28,Off-Ball Sniper,Bucks,1.0,0.1
'86 Bucks,Sidney Moncrief,SG,16,20.2,4.6,4.9,21.8,60.4,0.219,37,49,Elite 3&D Wing,Bucks,1.4,0.2
'86 Bucks,Terry Cummings,PF,16,19.8,8.5,2.4,27.2,50.3,0.133,40,30,Post Scorer,Bucks,1.5,0.6
'86 Celtics,Danny Ainge,SG,13,10.7,2.9,5.1,15.2,56.2,0.136,30,31,Off-Ball Sniper,Celtics,1.2,0.1
'86 Celtics,Dennis Johnson,PG,18,15.6,3.4,5.8,20.5,50.9,0.118,35,46,Secondary Playmaker,Celtics,1.4,0.4
'86 Celtics,Kevin McHale,PF,24,21.3,8.1,2.7,22.5,62.3,0.220,40,40,Elite Post Scorer,Celtics,0.4,2.0
'86 Celtics,Larry Bird,SF/PF,30,25.8,9.8,6.8,27.6,58.0,0.244,49,44,Generational Playmaker,Celtics,2.0,0.6
'86 Celtics,Robert Parish,C,18,16.1,9.5,1.8,20.8,58.6,0.171,38,44,Two-Way Anchor,Celtics,0.8,1.4
'86 Hawks,Glenn Rivers,PG,11,11.5,3.1,8.4,19,52.0,0.128,30,34,Secondary Playmaker,Hawks,2.3,0.2
'86 Hawks,Kevin Willis,PF,13,12.3,8.6,0.5,19.6,54.5,0.099,30,32,Post Scorer,Hawks,0.8,0.5
'86 Hawks,Randy Wittman,SG,9,12.9,2.1,3.8,15.6,55.5,0.103,28,28,Off-Ball Sniper,Hawks,1.0,0.2
'86 Mavericks,Rolando Blackman,SG,16,21.5,3.5,3.3,25.2,57.6,0.121,38,32,Off-Ball Sniper,Mavericks,1.0,0.3
'86 Rockets,Hakeem Olajuwon,C,27,23.5,11.5,2.0,25.6,56.0,0.186,44,49,Elite Post Scorer,Rockets,2.0,3.4
'86 Bullets,Manute Bol,C,4,3.7,6.0,0.3,7.6,47.2,0.089,12,48,Enforcer,Wizards,0.4,5.0
'86 Pistons,Vinnie Johnson,SG,14,13.9,2.9,3.4,23.3,50.3,0.115,34,32,Shot Creator,Pistons,1.0,0.3
'86 Clippers,Benoit Benjamin,C,10,11.1,7.6,1.0,18.1,55.1,0.092,26,36,Rim Protector,Clippers,0.8,2.6
'86 Clippers,Derek Smith,SG,11,15.6,3.3,3.1,24,54.5,0.115,30,28,Shot Creator,Clippers,1.1,0.2
'86 Clippers,Marques Johnson,SF,14,20.3,5.5,3.8,24,55.5,0.108,34,30,Shot Creator,Clippers,1.4,0.7
'86 Clippers,Michael Cage,PF,9,6.7,5.3,1.0,15.6,51.8,0.051,28,34,Enforcer,Clippers,0.8,0.4
'86 Kings,Eddie Johnson,SF,13,18.7,5.1,2.6,26.6,52.3,0.077,32,26,Elite Off-Ball Sniper,Kings,0.7,0.2
'86 Kings,LaSalle Thompson,C,8,12.8,9.6,2.1,18.7,55.9,0.113,24,34,Enforcer,Kings,0.9,1.4
'86 Kings,Otis Thorpe,PF,11,9.9,5.6,1.1,17.5,61.7,0.109,28,32,Enforcer,Kings,0.5,0.5
'86 Kings,Reggie Theus,SG,14,18.3,3.7,9.6,23.3,55.6,0.105,34,26,Elite Playmaker,Kings,1.4,0.2
'86 Rockets,John Lucas,PG,9,15.5,2.2,8.8,20.2,53.0,0.130,30,26,Elite Playmaker,Rockets,1.2,0.1
'86 Rockets,Lewis Lloyd,SG,9,16.9,4.0,3.7,22.6,56.7,0.124,28,26,Shot Creator,Rockets,1.2,0.3
'86 Rockets,Ralph Sampson,PF,15,18.9,11.1,3.6,23.6,51.6,0.084,32,40,Two-Way Anchor,Rockets,1.3,1.6
'86 Pistons,Kelly Tripucka,SF,10,20.0,4.3,3.3,24.1,56.7,0.136,30,22,Shot Creator,Pistons,1.1,0.1
'86 Spurs,Alvin Robertson,SG,15,17.0,6.3,5.5,20.9,56.3,0.143,32,48,Elite Lockdown Defender,Spurs,3.7,0.5
'87 Bucks,Terry Cummings,PF,17,20.8,8.5,2.8,26.1,53.6,0.152,38,32,Post Scorer,Bucks,1.6,1.0
'87 Celtics,Danny Ainge,SG,13,14.8,3.4,5.6,18,57.4,0.128,30,29,Off-Ball Sniper,Celtics,1.4,0.2
'87 Celtics,Dennis Johnson,PG,17,13.4,3.3,7.5,18,49.9,0.085,37,47,Secondary Playmaker,Celtics,1.1,0.5
'87 Celtics,Kevin McHale,PF,21,26.1,9.9,2.6,24.1,65.5,0.232,41,40,Elite Post Scorer,Celtics,0.5,2.2
'87 Lakers,Magic Johnson,PG/SF,30,23.9,6.3,12.2,26.3,60.2,0.263,49,38,Generational Playmaker,Lakers,1.7,0.5
'87 Lakers,Michael Cooper,SG,12,10.5,3.1,4.5,16.3,53.6,0.131,32,48,Elite Lockdown Defender,Lakers,1.0,0.5
'87 Lakers,Byron Scott,SG,14,17.0,3.5,3.4,20.6,56.1,0.136,40,34,Off-Ball Sniper,Lakers,1.5,0.2
'87 Pacers,Chuck Person,SF,14,18.8,8.3,3.6,24,51.8,0.088,38,28,Off-Ball Sniper,Pacers,1.1,0.2
'87 Warriors,Sleepy Floyd,PG,14,18.8,3.3,10.3,20.3,60.8,0.157,37,30,Secondary Playmaker,Warriors,1.8,0.2
'87 SuperSonics,Dale Ellis,SG,15,24.9,5.5,2.9,25.3,58.8,0.145,40,26,Off-Ball Sniper,Sonics,1.3,0.4
'87 SuperSonics,Tom Chambers,PF,16,23.3,6.6,3.0,26,55.4,0.118,40,26,Shot Creator,Sonics,1.0,0.6
'87 Bullets,Frank Johnson,PG,7,8.9,1.9,4.7,17,49.0,0.070,24,28,Role Player,Wizards,1.0,0.1
'87 Bullets,Jeff Malone,SG,13,22.0,2.7,3.7,27.3,51.8,0.097,34,24,Elite Off-Ball Sniper,Wizards,0.9,0.2
'87 Bullets,John Williams,SF/PF,8,9.2,4.7,2.4,19.1,49.7,0.096,24,36,Glue Guy,Wizards,1.7,0.4
'87 Bullets,Moses Malone,C,19,24.1,11.3,1.6,29.3,54.5,0.182,38,32,Elite Post Scorer,Wizards,0.8,1.3
'87 Mavericks,Derek Harper,PG,14,16.0,2.6,7.9,19.6,56.1,0.177,32,36,Floor General,Mavericks,2.2,0.3
'87 Mavericks,James Donaldson,C,9,10.8,11.9,0.8,10.5,65.8,0.166,20,38,Rim Protector,Mavericks,0.6,1.7
'87 Mavericks,Mark Aguirre,SF,17,25.7,5.3,3.2,31.3,56.0,0.160,38,24,Elite Shot Creator,Mavericks,1.1,0.4
'87 Mavericks,Sam Perkins,PF,12,14.8,7.7,1.8,18.5,54.5,0.134,28,34,Stretch Big,Mavericks,1.4,1.0
'87 SuperSonics,Alton Lister,C,7,11.6,9.4,1.5,16.7,54.2,0.086,20,36,Rim Protector,Sonics,0.4,2.4
'87 SuperSonics,Nate McMillan,PG,9,5.3,4.7,8.2,10.3,51.4,0.099,24,42,Elite Lockdown Defender,Sonics,1.8,0.6
'87 SuperSonics,Xavier McDaniel,SF,13,23.0,8.6,2.5,25.8,53.8,0.117,34,32,Shot Creator,Sonics,1.4,0.6
'87 Bucks,Jack Sikma,C,13,12.7,10.0,2.5,18.4,53.3,0.141,28,34,Stretch Big,Bucks,1.1,1.1
'87 Kings,Joe Kleine,C,6,7.9,6.1,0.9,16.7,51.4,0.074,20,32,Enforcer,Kings,0.4,0.4
'87 Lakers,A.C. Green,PF,10,10.8,7.8,1.1,14.7,59.9,0.163,26,38,Glue Guy,Lakers,0.9,1.0
'87 Lakers,Mychal Thompson,C,9,10.1,4.1,0.8,22.1,53.1,0.071,26,32,Post Scorer,Lakers,0.4,0.9
'87 Pacers,John Long,SG,7,15.2,2.7,3.2,26.4,47.6,0.044,26,26,Off-Ball Sniper,Pacers,1.2,0.1
'87 Pacers,Steve Stipanovich,C,9,13.2,8.3,2.2,15.9,58.2,0.156,26,32,Stretch Big,Pacers,1.3,1.2
'87 Rockets,Rodney McCray,SF,9,14.4,7.1,5.4,15.2,61.2,0.144,26,36,Glue Guy,Rockets,1.1,0.7
'87 Spurs,Walter Berry,SF,8,17.6,5.4,1.9,26.6,55.9,0.067,28,24,Post Scorer,Spurs,0.6,0.7
'87 Warriors,Purvis Short,SF,10,18.3,4.0,2.5,27.1,54.3,0.111,30,24,Shot Creator,Warriors,1.3,0.2
'88 Trail Blazers,Kiki Vandeweghe,SF,16,20.2,2.9,1.9,26,58.7,0.176,38,24,Off-Ball Sniper,Blazers,0.6,0.2
'88 Cavaliers,Larry Nance,PF,17,16.2,7.9,3.1,19.6,59.7,0.192,34,46,Two-Way Anchor,Cavaliers,0.7,2.3
'88 Hawks,Dominique Wilkins,SF,23,30.7,6.4,2.9,35.2,53.4,0.160,46,34,Elite Shot Creator,Hawks,1.3,0.6
'88 Hawks,Mike McGee,SG,9,10.8,2.5,1.8,18,53.0,0.085,30,26,Off-Ball Sniper,Hawks,0.6,0.1
'88 Hawks,Spud Webb,PG,10,6.0,1.8,4.1,18.5,53.3,0.082,30,28,Secondary Playmaker,Hawks,0.8,0.1
'88 Knicks,Mark Jackson,PG,14,13.6,4.8,10.6,17.3,49.3,0.113,38,30,Floor General,Knicks,2.5,0.1
'88 Lakers,James Worthy,SF,24,19.7,5.0,3.9,22.8,57.1,0.143,46,42,Elite Shot Creator,Lakers,1.0,0.7
'88 Bulls,Michael Jordan,SG,30,35.0,5.5,5.9,34.1,60.3,0.308,49,49,Elite Shot Creator,Bulls,3.2,1.6
'88 Warriors,Joe Barry Carroll,C,10,20.1,7.9,2.5,25,52.5,0.100,30,30,Post Scorer,Warriors,0.8,1.6
'88 Bullets,Terry Catledge,PF,7,10.7,5.7,0.9,20.2,54.2,0.103,26,28,Enforcer,Wizards,0.5,0.1
'88 Bulls,Sam Vincent,PG,7,13.0,3.6,8.4,19.8,53.1,0.115,26,28,Secondary Playmaker,Bulls,1.2,0.4
'88 Clippers,Quintin Dailey,SG,8,13.4,2.3,1.6,32.2,50.5,0.050,28,22,Shot Creator,Clippers,1.0,0.1
'88 Hawks,Jon Koncak,C,6,5.7,6.8,0.4,12.4,53.1,0.104,18,34,Enforcer,Hawks,0.7,1.1
'88 Hawks,Tree Rollins,C,8,4.4,6.0,0.3,8.3,56.9,0.112,20,40,Rim Protector,Hawks,0.4,1.7
'88 Jazz,Karl Malone,PF,24,27.7,12.0,2.4,29.7,56.8,0.152,44,38,Elite Post Scorer,Jazz,1.4,0.6
'88 Jazz,Thurl Bailey,PF,10,19.6,6.5,1.9,24.2,54.7,0.116,30,30,Post Scorer,Jazz,0.6,1.5
'88 Mavericks,Roy Tarpley,PF,12,13.5,11.8,1.1,21.2,54.1,0.163,28,38,Elite Enforcer,Mavericks,1.3,1.1
'88 Nets,Roy Hinson,PF,8,17.6,7.3,1.5,20.9,55.6,0.097,26,32,Post Scorer,Nets,0.9,1.5
'88 Nuggets,Danny Schayes,C,8,13.9,8.2,1.3,18.7,64.0,0.195,24,32,Enforcer,Nuggets,0.8,1.1
'88 Nuggets,Michael Adams,PG,9,13.9,2.7,6.1,16.2,56.0,0.130,28,28,Transition Maestro,Nuggets,2.0,0.2
'88 Nuggets,Walter Davis,SG,12,18.9,2.6,3.4,24,55.5,0.130,32,24,Elite Off-Ball Sniper,Nuggets,1.2,0.2
'88 Spurs,Frank Brickowski,PF,7,16.0,6.9,3.8,20.7,58.4,0.088,24,30,Role Player,Spurs,1.1,0.5
'88 SuperSonics,Sedale Threatt,PG,7,7.5,1.3,2.0,22,55.4,0.176,23,28,Role Player,Sonics,1.3,0.2
'89 Sixers,Mike Gminski,C,11,17.2,9.4,1.7,21.9,53.5,0.122,28,34,Post Scorer,76ers,0.6,1.3
'89 Sixers,Ron Anderson,SF,12,16.2,5.0,1.7,21.9,53.1,0.081,34,26,Off-Ball Sniper,76ers,0.9,0.3
'89 Bucks,Terry Cummings,PF,16,22.9,8.1,2.5,28.9,51.8,0.131,38,32,Post Scorer,Bucks,1.3,0.9
'89 Cavs,Larry Nance,PF,21,17.2,8.0,2.2,19.9,59.0,0.197,38,46,Two-Way Anchor,Cavaliers,0.8,2.8
'89 Hawks,Doc Rivers,PG,13,13.6,3.8,6.9,18.2,54.8,0.167,32,36,Secondary Playmaker,Hawks,2.4,0.5
'89 Pistons,Bill Laimbeer,C,12,13.7,9.6,2.2,18.2,55.7,0.164,28,40,Stretch Big,Pistons,0.6,1.2
'89 Pistons,Joe Dumars,SG,17,17.2,2.5,5.7,21.6,57.1,0.140,34,48,Elite Lockdown Defender,Pistons,0.9,0.1
'89 Pistons,Vinnie Johnson,SG,12,13.8,3.1,3.0,25.1,50.8,0.136,34,32,Shot Creator,Pistons,0.9,0.2
'89 Blazers,Clyde Drexler,SG,23,27.2,7.9,5.8,27.2,55.5,0.197,42,36,Elite Shot Creator,Blazers,2.7,0.7
'89 Blazers,Jerome Kersey,SF/PF,12,17.5,8.3,3.2,20.8,51.1,0.121,32,36,Glue Guy,Blazers,1.8,1.1
'89 Blazers,Kevin Duckworth,C,10,18.1,8.0,0.8,22.4,53.1,0.086,30,30,Post Scorer,Blazers,0.7,0.6
'89 Blazers,Terry Porter,PG,17,17.7,4.5,9.5,19.1,55.5,0.142,38,33,Elite Playmaker,Blazers,1.8,0.1
'89 Bulls,Bill Cartwright,C,9,12.4,6.7,1.2,20.1,53.5,0.042,26,32,Post Scorer,Bulls,0.3,0.5
'89 Bulls,Horace Grant,PF,12,12.0,8.6,2.1,15.2,54.7,0.110,28,38,Glue Guy,Bulls,1.1,0.8
'89 Bulls,John Paxson,PG,8,7.3,1.2,3.9,14.8,53.6,0.091,24,28,Role Player,Bulls,0.7,0.1
'89 Bulls,Scottie Pippen,SF,15,14.4,6.1,3.5,21.3,52.4,0.080,32,42,Elite 3&D Wing,Bulls,1.9,0.8
'89 Cavaliers,Brad Daugherty,C,17,18.9,9.2,3.7,22.2,59.4,0.164,34,30,Post Scorer,Cavaliers,0.8,0.5
'89 Cavaliers,Hot Rod Williams,PF/C,10,11.6,5.8,1.3,18.8,56.6,0.173,26,38,Rim Protector,Cavaliers,0.9,1.6
'89 Cavaliers,Mark Price,PG,20,18.9,3.0,8.4,21,62.3,0.199,41,29,Elite Playmaker,Cavaliers,1.5,0.1
'89 Cavaliers,Ron Harper,SG,15,18.6,5.0,5.3,23.4,57.0,0.171,34,36,Shot Creator,Cavaliers,2.3,0.9
'89 Knicks,Charles Oakley,PF,12,12.9,10.5,2.3,17.8,56.0,0.106,28,40,Elite Enforcer,Knicks,1.3,0.2
'89 Knicks,Patrick Ewing,C,25,22.7,9.3,2.4,23.6,60.7,0.181,40,44,Two-Way Anchor,Knicks,1.5,3.5
'89 Pacers,Reggie Miller,SG,18,16.0,3.9,3.1,18.5,60.2,0.124,36,26,Elite Off-Ball Sniper,Pacers,1.3,0.4
'89 Pacers,Rik Smits,C,10,11.7,6.1,0.9,20.3,55.7,0.101,26,32,Post Scorer,Pacers,0.5,1.8
'89 Pacers,Vern Fleming,PG,9,14.3,4.1,6.5,18.7,57.2,0.106,26,32,Role Player,Pacers,1.0,0.2
'89 Pacers,Wayman Tisdale,PF,11,16.0,6.5,1.6,24.6,57.0,0.113,28,26,Post Scorer,Pacers,0.7,0.7
'89 Pistons,Dennis Rodman,SF/PF,15,9.0,9.4,1.2,14.1,61.3,0.175,24,50,Elite Lockdown Defender,Pistons,0.7,0.9
'89 Pistons,Isiah Thomas,PG,20,18.2,3.4,8.3,24.6,52.8,0.115,40,30,Elite Playmaker,Pistons,1.7,0.3
'89 Pistons,Rick Mahorn,PF,9,7.3,6.9,0.8,13.3,56.6,0.123,22,40,Elite Enforcer,Pistons,0.6,0.9
'89 Suns,Dan Majerle,SG,8,8.6,3.9,2.4,15.7,47.9,0.090,24,34,3&D Wing,Suns,1.2,0.3
'89 Suns,Eddie Johnson,SF,13,21.5,4.4,2.3,28.3,56.4,0.152,34,24,Elite Off-Ball Sniper,Suns,0.7,0.1
'89 Suns,Kevin Johnson,PG,20,20.4,4.2,12.2,21.2,59.7,0.184,42,29,Elite Playmaker,Suns,1.7,0.3
'89 Suns,Mark West,C,8,7.2,6.7,0.5,11.1,64.4,0.131,24,36,Rim Protector,Suns,0.4,2.3
'89 Suns,Tom Chambers,PF,17,25.7,8.4,2.9,28.2,54.7,0.146,38,26,Shot Creator,Suns,1.1,0.7
'89 Warriors,Chris Mullin,SF,20,26.5,5.9,5.1,26.6,58.1,0.165,40,26,Elite Shot Creator,Warriors,2.1,0.5
'89 Warriors,Mitch Richmond,SG,15,22.0,5.9,4.2,26.2,54.1,0.098,36,30,Shot Creator,Warriors,1.0,0.2
'89 Warriors,Rod Higgins,PF,7,10.6,4.6,2.0,16.2,58.3,0.150,24,28,Role Player,Warriors,0.5,0.5
'89 76ers,Charles Barkley,PF,26,25.8,12.5,4.1,24.4,65.3,0.250,44,36,Elite Post Scorer,76ers,1.6,0.8
'89 76ers,Hersey Hawkins,SG,10,15.1,2.8,3.0,20.3,54.4,0.075,30,26,Off-Ball Sniper,76ers,1.5,0.5
'89 Bucks,Jay Humphries,PG,9,11.6,2.6,5.5,17.6,53.9,0.105,28,32,Role Player,Bucks,1.9,0.1
'89 Bullets,Darrell Walker,PG,8,9.0,6.4,6.3,14.8,46.9,0.070,24,40,Elite Lockdown Defender,Wizards,2.0,0.3
'89 Bulls,Craig Hodges,SG,7,10.0,1.7,2.8,18.1,58.7,0.123,26,24,Elite Off-Ball Sniper,Bulls,0.8,0.1
'89 Cavaliers,Craig Ehlo,SG,8,7.4,3.6,3.2,15.7,52.8,0.118,26,36,3&D Wing,Cavaliers,1.3,0.2
'89 Cavaliers,Mike Sanders,SF,7,9.3,3.7,1.6,18.1,48.2,0.071,24,32,Role Player,Cavaliers,1.1,0.4
'89 Clippers,Charles Smith,PF,11,16.3,6.5,1.5,21.8,55.0,0.089,30,34,Post Scorer,Clippers,1.0,1.3
'89 Clippers,Ken Norman,SF,9,18.1,8.3,3.5,20.8,52.2,0.064,28,28,Shot Creator,Clippers,1.3,0.8
'89 Heat,Billy Thompson,SF,6,10.8,7.2,2.2,17.9,52.4,0.060,22,32,Role Player,Heat,0.7,1.3
'89 Heat,Grant Long,PF,7,11.9,6.7,1.8,17.9,56.1,0.091,24,32,Glue Guy,Heat,1.5,0.6
'89 Heat,Kevin Edwards,SG,8,13.8,3.3,4.4,24.8,46.0,-0.003,26,30,Shot Creator,Heat,1.8,0.3
'89 Heat,Rony Seikaly,C,8,10.9,7.0,0.7,22.8,47.1,-0.012,24,32,Rim Protector,Heat,0.6,1.2
'89 Heat,Rory Sparrow,PG,6,12.5,2.7,5.4,19.2,48.6,0.029,20,30,Role Player,Heat,1.3,0.2
'89 Hornets,J.R. Reid,C,7,11.1,6.0,1.2,21,49.5,0.065,24,30,Post Scorer,Hornets,0.8,0.6
'89 Hornets,Kelly Tripucka,SF,10,22.6,3.8,3.2,29.8,55.8,0.069,32,22,Shot Creator,Hornets,1.2,0.2
'89 Hornets,Kurt Rambis,PF,6,11.1,9.4,2.1,16.2,56.5,0.104,18,34,Glue Guy,Hornets,1.3,0.8
'89 Hornets,Muggsy Bogues,PG,7,5.4,2.1,7.8,13.6,46.3,0.070,20,34,Elite Playmaker,Hornets,1.4,0.1
'89 Hornets,Rex Chapman,SG,8,16.9,2.5,2.3,27.1,46.7,-0.005,28,22,Shot Creator,Hornets,0.9,0.3
'89 Kings,Kenny Smith,PG,9,17.3,2.8,7.7,20.7,52.3,0.062,30,24,Elite Playmaker,Kings,1.3,0.1
'89 Knicks,Johnny Newman,SF,8,16.0,2.5,2.0,21,58.2,0.138,28,26,Shot Creator,Knicks,1.4,0.3
'89 Knicks,Rod Strickland,PG,8,8.9,2.0,3.9,23.3,53.9,0.131,26,28,Secondary Playmaker,Knicks,1.2,0.0
'89 Mavericks,Herb Williams,C,8,6.6,6.6,1.2,12.8,43.8,0.025,24,34,Rim Protector,Mavericks,0.5,1.8
'89 Nets,Dennis Hopson,SG,7,12.7,3.3,1.7,24.1,48.6,0.053,26,24,Shot Creator,Nets,1.1,0.5
'89 Pistons,John Salley,PF,8,7.0,5.0,1.1,15.2,55.8,0.115,22,40,Rim Protector,Pistons,0.6,1.1
'89 Rockets,Buck Johnson,SF,7,9.6,4.3,1.9,14.9,55.9,0.094,26,28,Role Player,Rockets,1.0,0.5
'89 Suns,Armon Gilliam,PF,9,15.9,7.3,0.7,22.7,54.8,0.115,28,28,Post Scorer,Suns,0.7,0.4
'89 Suns,Tyrone Corbin,SF,7,8.2,5.2,1.5,15,59.2,0.156,24,32,Role Player,Suns,1.1,0.2
'89 SuperSonics,Derrick McKey,SF,10,15.9,5.7,2.7,18.8,57.5,0.126,28,38,Elite 3&D Wing,Sonics,1.3,0.9
'89 Warriors,Larry Smith,PF,7,5.7,8.2,1.5,10.6,54.0,0.094,18,36,Enforcer,Warriors,0.8,0.7
'89 Warriors,Terry Teagle,SG,8,15.2,4.0,1.5,25.9,52.3,0.095,28,24,Shot Creator,Warriors,1.2,0.3
'90 Blazers,Clyde Drexler,SG,24,23.3,6.9,5.9,25.5,55.1,0.208,43,36,Elite Shot Creator,Blazers,2.0,0.7
'90 Blazers,Terry Porter,PG,18,17.6,3.4,9.1,20.1,59.7,0.202,41,36,Elite Playmaker,Blazers,1.9,0.1
'90 Pistons,Bill Laimbeer,C,13,12.1,9.6,2.1,15.6,56.4,0.182,28,42,Stretch Big,Pistons,0.7,1.0
'90 Pistons,Dennis Rodman,PF,14,8.8,9.7,0.9,12.3,60.8,0.189,30,48,Elite Enforcer,Pistons,0.6,0.7
'90 Pistons,Isiah Thomas,PG,26,18.4,3.8,9.4,26,50.1,0.107,49,41,Elite Playmaker,Pistons,1.7,0.2
'90 Pistons,Joe Dumars,SG,18,17.8,2.8,4.9,22.5,55.5,0.162,35,44,Lockdown Defender,Pistons,0.8,0.0
'90 Pistons,Mark Aguirre,SF,15,14.1,3.9,1.9,24.3,54.4,0.136,34,27,Shot Creator,Pistons,0.4,0.2
'90 Warriors,Chris Mullin,SF,20,25.1,5.9,4.1,24.8,64.3,0.174,42,28,Elite Shot Creator,Warriors,1.6,0.6
'90 Warriors,Mitch Richmond,SG,18,22.1,4.6,2.9,24.1,57.6,0.090,40,28,Shot Creator,Warriors,1.3,0.3
'90 Warriors,Rod Higgins,SF,9,11.1,5.1,1.6,17,60.0,0.121,28,30,3&D Wing,Warriors,0.6,0.6
'91 Blazers,Terry Porter,PG,20,17.0,3.5,8.0,19.6,63.2,0.235,42,38,Elite Playmaker,Blazers,2.0,0.1
'91 Bulls,Horace Grant,PF,14,12.8,8.4,2.3,15.3,58.5,0.188,34,40,Enforcer,Bulls,1.2,0.9
'91 Bulls,Michael Jordan,SG,30,31.5,6.0,5.5,32.9,60.5,0.321,50,48,Elite Shot Creator,Bulls,2.7,1.0
'91 Bulls,Scottie Pippen,SF,21,17.8,7.3,6.2,21.8,56.1,0.179,39,44,3&D Wing,Bulls,2.4,1.1
'91 Jazz,John Stockton,PG,24,17.2,2.9,14.2,20.9,60.4,0.217,44,36,Elite Playmaker,Jazz,2.9,0.2
'91 Jazz,Karl Malone,PF,24,29.0,11.8,3.3,30.1,59.6,0.225,42,40,Elite Post Scorer,Jazz,1.1,1.0
'91 Spurs,David Robinson,C,26,25.6,13.0,2.5,26.6,61.5,0.264,42,44,Elite Enforcer,Spurs,1.5,3.9
'91 Warriors,Chris Mullin,SF,22,25.7,5.4,4.0,23.5,61.8,0.176,42,28,Elite Shot Creator,Warriors,2.1,0.8
'91 Warriors,Mitch Richmond,SG,18,23.9,5.9,3.1,24.5,56.5,0.113,40,30,Shot Creator,Warriors,1.6,0.4
'92 Warriors,Tim Hardaway,PG,18,23.4,3.8,10.0,24.4,53.7,0.132,41,34,Elite Playmaker,Warriors,2.0,0.2
'91 Bullets,Bernard King,SF,17,28.4,5.0,4.6,34.4,52.7,0.070,49,26,Elite Shot Creator,Wizards,0.9,0.3
'91 Bullets,Harvey Grant,SF,11,18.2,7.2,2.6,21.4,52.7,0.112,30,34,3&D Wing,Wizards,1.2,0.8
'91 Bullets,LaBradford Smith,PG,10,11.5,2.5,4.5,18,52.0,0.090,30,28,Shot Creator,Wizards,1.2,0.2
'92 Blazers,Clyde Drexler,SG,25,25.0,6.6,6.7,28.7,56.0,0.223,44,38,Elite Shot Creator,Blazers,1.8,0.9
'92 Bucks,Dale Ellis,SG,13,15.7,3.1,1.3,23.8,56.4,0.105,36,28,Off-Ball Sniper,Bucks,0.7,0.2
'92 Bulls,Michael Jordan,SG,30,30.1,6.4,6.1,31.7,57.9,0.274,50,50,Elite Shot Creator,Bulls,2.3,0.9
'92 Bulls,Scottie Pippen,SF,24,21.0,7.7,7.0,24.6,55.5,0.192,41,46,Elite Lockdown Defender,Bulls,1.9,1.1
'92 Cavs,Brad Daugherty,C,22,21.5,10.4,3.6,23.6,62.9,0.213,42,38,Elite Post Scorer,Cavaliers,0.9,1.1
'92 Cavs,Chucky Brown,PF,8,9.5,6.5,1.0,14,53.5,0.095,24,32,Enforcer,Cavaliers,0.6,0.3
'92 Cavs,John Battle,SG,9,10.3,1.5,2.1,22,53.0,0.059,30,26,Off-Ball Sniper,Cavaliers,0.5,0.1
'92 Cavaliers,Mark Price,PG,21,17.3,2.4,7.4,24.1,61.0,0.205,42,30,Elite Playmaker,Cavaliers,1.3,0.2
'92 Clippers,Danny Manning,PF,17,19.3,6.9,3.5,23.1,57.7,0.162,38,30,Post Scorer,Clippers,1.6,1.5
'92 SuperSonics,Ricky Pierce,SG,13,21.7,3.0,3.1,26.8,56.1,0.142,38,26,Off-Ball Sniper,Sonics,1.1,0.3
'92 SuperSonics,Shawn Kemp,PF,16,15.5,10.4,1.3,24,56.7,0.177,34,36,Rim Runner,Sonics,1.1,1.9
'92 Celtics,Dee Brown,PG,8,11.7,2.5,5.3,21.6,47.2,0.055,26,32,Role Player,Celtics,1.1,0.2
'92 Celtics,Reggie Lewis,SG,15,20.8,4.8,2.3,23.6,55.0,0.143,34,36,Shot Creator,Celtics,1.5,1.3
'92 Blazers,Jerome Kersey,SF,10,12.6,8.2,3.2,17.8,50.2,0.128,28,34,Glue Guy,Blazers,1.5,0.9
'92 Clippers,Ron Harper,SG,12,18.2,5.5,5.1,23.3,51.0,0.085,32,34,Shot Creator,Clippers,1.9,0.9
'93 Blazers,Clifford Robinson,PF,18,19.1,6.6,2.2,27,51.7,0.127,38,40,Stretch Big,Blazers,1.2,2.0
'93 Bulls,Scottie Pippen,SF,23,18.6,7.7,6.3,23.9,51.0,0.132,42,48,Elite Lockdown Defender,Bulls,2.1,0.9
'93 Cavs,Gerald Wilkins,SG,11,11.1,2.7,2.3,20.7,50.8,0.080,32,30,Shot Creator,Cavaliers,1.0,0.2
'93 Cavs,Mark Price,PG,22,18.2,2.7,8.0,24.5,60.9,0.197,43,32,Elite Playmaker,Cavaliers,1.2,0.1
'93 Hornets,Alonzo Mourning,C,21,21.0,10.3,1.0,25.5,58.6,0.148,38,46,Elite Enforcer,Hornets,0.3,3.5
'93 Hornets,Larry Johnson,PF,24,22.1,10.5,4.3,22.4,57.4,0.139,44,36,Elite Post Scorer,Hornets,0.6,0.3
'93 Jazz,John Stockton,PG,24,15.1,2.9,12.0,19.9,58.4,0.177,44,36,Elite Playmaker,Jazz,2.4,0.3
'93 Jazz,Karl Malone,PF,24,27.0,11.2,3.8,28.4,61.2,0.238,42,41,Elite Post Scorer,Jazz,1.5,1.0
'93 Knicks,Charles Oakley,PF,10,6.9,8.6,1.5,12.3,55.6,0.157,26,42,Enforcer,Knicks,1.0,0.2
'93 Knicks,John Starks,SG,12,17.5,2.6,5.1,26.5,51.9,0.145,34,35,Shot Creator,Knicks,1.1,0.2
'93 Magic,Nick Anderson,SG,13,19.9,6.0,3.4,24.5,52.4,0.126,34,28,Shot Creator,Magic,1.6,0.7
'93 Magic,Shaquille O'Neal,C,28,23.4,13.9,1.9,27,58.4,0.163,45,42,Elite Post Scorer,Magic,0.7,3.5
'93 Nets,Drazen Petrovic,SG,18,22.3,2.7,3.5,23.6,60.5,0.152,44,29,Elite Shot Creator,Nets,1.3,0.2
'93 Nets,Kevin Edwards,SG,9,12.0,3.5,2.8,19,51.5,0.090,30,28,Shot Creator,Nets,1,0.2
'93 Pacers,Vern Fleming,PG,11,9.5,2.3,3.0,21.5,55.4,0.091,32,32,Secondary Playmaker,Pacers,0.8,0.1
'93 Sonics,Eddie Johnson,SF,12,14.4,3.3,1.6,27.9,53.3,0.124,36,26,Off-Ball Sniper,Sonics,0.4,0.0
'93 SuperSonics,Gary Payton,PG,16,13.5,3.4,4.9,19.8,52.9,0.147,35,42,Lockdown Defender,Sonics,2.2,0.3
'93 Sonics,Kendall Gill,SG,12,14.0,4.0,3.4,21,52.0,0.11,34,34,Shot Creator,Sonics,1.8,0.4
'93 Spurs,David Robinson,C,25,23.4,11.7,3.7,26.4,56.9,0.197,42,44,Elite Enforcer,Spurs,1.5,3.2
'93 Suns,Cedric Ceballos,SF,13,12.8,5.5,1.0,22.6,61.2,0.186,32,24,Rim Runner,Suns,0.7,0.4
'93 Suns,Charles Barkley,PF,29,25.6,12.2,5.1,26.9,59.6,0.242,48,44,Elite Post Scorer,Suns,1.6,1.0
'93 Suns,Dan Majerle,SG,12,16.9,4.7,3.8,17.3,57.3,0.147,34,36,3&D Wing,Suns,1.7,0.4
'93 Suns,Frank Johnson,PG,9,4.3,1.5,2.4,15.6,48.1,0.064,28,28,Floor General,Suns,0.8,0.1
'93 Suns,Kevin Johnson,PG,20,16.1,2.1,7.8,21,57.6,0.148,44,35,Elite Playmaker,Suns,1.7,0.4
'93 Celtics,Kevin Gamble,SF,8,13.3,3.0,2.8,18,56.2,0.124,26,28,Role Player,Celtics,1.0,0.5
'93 Suns,Mark West,C,7,5.3,5.6,0.4,11.9,60.9,0.104,20,34,Rim Protector,Suns,0.2,1.3
'94 76ers,Shawn Bradley,C,1,10.3,6.2,2.0,22.4,44.6,-0.039,16,30,Enforcer,76ers,0.9,3.0
'94 Clippers,Loy Vaught,PF,11,11.7,8.7,1.0,17,56.6,0.125,28,36,Enforcer,Clippers,1.0,0.3
'94 Hawks,Craig Ehlo,SG,9,10.0,3.4,3.3,18.1,52.9,0.132,28,32,3&D Wing,Hawks,1.7,0.3
'94 Hawks,Stacey Augmon,SF,11,14.8,4.8,2.3,19.8,57.6,0.179,28,40,3&D Wing,Hawks,1.8,0.5
'94 Hornets,Dell Curry,SG,16,16.3,3.2,2.7,26.5,54.3,0.110,38,28,Elite Off-Ball Sniper,Hornets,1.2,0.3
'94 Hornets,Muggsy Bogues,PG,14,10.8,4.1,10.1,15.4,51.0,0.112,34,36,Floor General,Hornets,1.7,0.0
'94 Knicks,Anthony Mason,SF,10,7.2,5.8,2.1,14.1,52.4,0.123,28,38,Glue Guy,Knicks,0.4,0.1
'94 Knicks,Charles Oakley,PF,11,11.8,11.8,2.7,16.3,54.0,0.172,24,44,Enforcer,Knicks,1.3,0.2
'94 Knicks,Derek Harper,PG,15,8.6,1.6,4.4,17.8,51.6,0.146,32,35,Secondary Playmaker,Knicks,1.5,0.1
'94 Knicks,John Starks,SG,12,19.0,3.1,5.9,27.1,51.6,0.135,36,40,Shot Creator,Knicks,1.6,0.1
'94 Knicks,Patrick Ewing,C,27,24.5,11.2,2.3,29.8,55.1,0.211,46,44,Elite Post Scorer,Knicks,1.1,2.7
'94 Nets,Benoit Benjamin,C,10,9.3,6.5,0.6,18.1,52.5,0.107,26,34,Post Scorer,Nets,0.5,1.2
'94 Nets,Derrick Coleman,PF,20,20.2,11.3,3.4,25.3,53.4,0.171,40,32,Elite Post Scorer,Nets,0.9,1.8
'94 Nets,Kenny Anderson,PG,14,18.8,3.9,9.6,24.6,49.1,0.114,38,28,Elite Playmaker,Nets,1.9,0.2
'94 Nuggets,Mahmoud Abdul-Rauf,PG,14,18.0,2.1,4.5,24.9,52.1,0.125,38,26,Shot Creator,Nuggets,1.0,0.1
'94 Pacers,Haywoode Workman,PG,8,7.7,3.1,6.2,16.9,49.0,0.080,28,30,Secondary Playmaker,Pacers,1.3,0.1
'94 Pacers,Pooh Richardson,PG,10,10.0,3.0,6.4,20.4,47.7,0.064,32,28,Floor General,Pacers,0.9,0.1
'94 Rockets,Hakeem Olajuwon,C,30,27.3,11.9,3.6,29.8,56.5,0.210,49,49,Elite Enforcer,Rockets,1.6,3.7
'94 Rockets,Kenny Smith,PG,14,11.6,1.8,4.2,18.1,58.1,0.132,31,28,Secondary Playmaker,Rockets,0.8,0.1
'94 Rockets,Otis Thorpe,PF,15,14.0,10.6,2.3,17.6,59.3,0.162,33,38,Post Scorer,Rockets,0.8,0.3
'94 Rockets,Robert Horry,SF/PF,11,9.9,5.4,2.9,17,52.1,0.120,28,38,3&D Wing,Rockets,1.5,0.9
'94 Rockets,Vernon Maxwell,SG,13,13.6,3.1,5.1,21.4,48.3,0.066,32,33,Shot Creator,Rockets,1.7,0.3
'94 SuperSonics,Gary Payton,PG,18,16.5,3.3,6.0,21.6,52.6,0.155,36,44,Lockdown Defender,Sonics,2.3,0.2
'94 Warriors,Latrell Sprewell,SG,17,21.0,4.9,4.7,21.5,53.2,0.108,40,30,Shot Creator,Warriors,2.2,0.9
'94 Bullets,Tom Gugliotta,PF,14,17.1,9.3,3.5,23.7,51.4,0.066,34,30,Secondary Playmaker,Wizards,2.2,0.7
'94 Kings,Spud Webb,PG,9,12.7,2.8,6.7,17.9,54.6,0.096,26,26,Elite Playmaker,Kings,1.2,0.3
'94 Clippers,Mark Jackson,PG,10,10.9,4.4,8.6,16.1,52.4,0.072,28,28,Elite Playmaker,Clippers,1.5,0.1
'94 Clippers,Stanley Roberts,C,6,9.9,6.0,0.7,20,50.0,0.065,22,30,Post Scorer,Clippers,0.5,1.5
'94 Nets,Chris Morris,SF,8,10.9,4.6,1.7,17.4,53.8,0.137,26,30,Shot Creator,Nets,1.1,1.0
'94 Nuggets,Bryant Stith,SG,8,12.5,4.3,2.4,16.4,53.0,0.114,28,30,Role Player,Nuggets,1.4,0.2
'94 Nuggets,Dikembe Mutombo,C,15,12.0,11.8,1.5,15.6,59.0,0.158,26,50,Rim Protector,Nuggets,0.7,4.1
'94 Nuggets,LaPhonso Ellis,PF,10,15.4,8.6,2.1,20.4,54.2,0.135,28,34,Enforcer,Nuggets,0.8,1.0
'94 Nuggets,Reggie Williams,SF,8,13.0,4.8,3.7,20.5,47.8,0.088,26,28,Off-Ball Sniper,Nuggets,1.4,0.8
'94 Warriors,Chris Webber,PF,16,17.5,9.1,3.6,23.7,55.9,0.154,32,38,Elite Rim Runner,Warriors,1.2,2.2
'95 Bucks,Vin Baker,PF,16,17.7,10.3,3.6,21.6,51.1,0.083,36,34,Post Scorer,Bucks,1.0,1.4
'95 Bulls,B.J. Armstrong,PG,11,14.0,2.3,3.0,19,57.7,0.152,34,28,Off-Ball Sniper,Bulls,1.0,0.1
'95 Bulls,Luc Longley,C,9,6.5,4.8,1.3,19.3,51.3,0.087,30,38,Post Scorer,Bulls,0.4,0.8
'95 Cavaliers,Brad Daugherty,C,18,17.6,9.6,3.2,21,59.5,0.175,40,36,Elite Post Scorer,Cavaliers,0.8,1
'95 Cavaliers,Tyrone Hill,PF,10,13.8,10.9,0.8,20.4,55.4,0.138,30,38,Enforcer,Cavaliers,0.8,0.6
'95 Knicks,Patrick Ewing,C,25,23.9,11.0,2.7,30.7,55.5,0.157,44,42,Elite Post Scorer,Knicks,0.9,2.0
'95 Magic,Anfernee Hardaway,PG/SG,23,20.9,4.4,7.2,23.7,59.9,0.177,42,38,Elite Playmaker,Magic,1.7,0.3
'95 Magic,Horace Grant,PF,14,12.8,9.7,2.3,14.1,59.3,0.169,32,40,Enforcer,Magic,1.0,1.2
'95 Rockets,Clyde Drexler,SG,17,21.4,7.0,4.4,24.2,61.3,0.193,40,36,Elite Shot Creator,Rockets,1.8,0.7
'95 Rockets,Robert Horry,PF,11,10.2,5.1,3.4,15.3,55.6,0.097,32,38,Stretch Big,Rockets,1.5,1.2
'95 Sonics,Detlef Schrempf,SF,20,19.2,6.2,3.8,21,64.1,0.215,41,36,Secondary Playmaker,Sonics,1.1,0.4
'95 Sonics,Hersey Hawkins,SG,14,16.0,3.8,3.2,21,58.5,0.125,37,36,3&D Wing,Sonics,1.6,0.2
'95 SuperSonics,Nate McMillan,PG,9,5.2,3.8,5.3,11.5,49.6,0.119,30,42,Lockdown Defender,Sonics,2.1,0.7
'95 Sonics,Sarunas Marciulionis,SG,12,9.3,1.0,1.7,23.3,56.2,0.092,38,28,Shot Creator,Sonics,1.1,0.0
'95 Spurs,David Robinson,C,29,27.6,10.8,2.9,29.9,60.2,0.273,43,43,Elite Enforcer,Spurs,1.7,3.2
'95 Timberwolves,Isaiah Rider,SG,14,20.4,3.3,3.3,28.2,54.8,0.034,38,26,Shot Creator,Timberwolves,0.9,0.3
'95 Celtics,Dino Radja,C,11,17.2,8.7,1.7,24.5,53.7,0.102,30,28,Post Scorer,Celtics,0.9,1.3
'95 Kings,Mitch Richmond,SG,19,22.8,4.4,3.8,27,55.1,0.120,38,28,Elite Off-Ball Sniper,Kings,1.1,0.4
'95 Kings,Walt Williams,SF,9,16.4,4.5,4.1,22.7,54.4,0.089,26,28,Role Player,Kings,1.6,0.8
'95 Mavericks,Jamal Mashburn,SF,13,24.1,4.1,3.7,28.6,52.6,0.102,34,24,Shot Creator,Mavericks,1.0,0.1
'95 Mavericks,Jason Kidd,PG,17,11.7,5.4,7.7,19,47.1,0.066,32,40,Elite Playmaker,Mavericks,1.9,0.3
'95 Mavericks,Jim Jackson,SG,13,25.7,5.1,3.7,28.2,54.9,0.118,34,28,Elite Shot Creator,Mavericks,0.5,0.2
'95 Mavericks,Popeye Jones,PF,9,10.3,10.6,2.0,17.6,46.2,0.073,24,34,Enforcer,Mavericks,0.4,0.3
'95 Celtics,Rick Fox,SF,8,8.8,2.9,2.6,20.1,57.3,0.128,26,32,Role Player,Celtics,1.0,0.4
'95 Clippers,Lamond Murray,SF,7,14.1,4.4,1.6,23.4,47.2,-0.006,26,24,Shot Creator,Clippers,0.9,0.7
'95 Magic,Dennis Scott,SF,9,12.9,2.4,2.1,21.6,57.7,0.147,26,24,Elite Off-Ball Sniper,Magic,0.7,0.2
'95 Spurs,Sean Elliott,SF,12,18.1,3.5,2.5,21.6,58.7,0.147,32,30,Elite 3&D Wing,Spurs,1.0,0.5
'95 Spurs,Vinny Del Negro,SG,8,12.5,2.6,3.0,16.7,56.0,0.138,26,28,Role Player,Spurs,0.8,0.2
'95 Warriors,Rony Seikaly,C,8,12.1,7.4,1.3,19.9,56.6,0.032,26,30,Post Scorer,Warriors,0.6,1.0
'96 Bulls,Bill Wennington,C,3,5.3,2.5,0.6,16.5,51.9,0.125,30,26,Post Scorer,Bulls,0.3,0.2
'96 Bulls,Dennis Rodman,PF,20,5.5,14.9,2.5,10.3,50.1,0.143,30,49,Elite Enforcer,Bulls,0.6,0.4
'96 Bulls,Jud Buechler,SF,2,3.8,1.5,0.8,17.3,55.2,0.148,27,28,Off-Ball Sniper,Bulls,0.5,0.1
'96 Bulls,Luc Longley,C,8,9.1,5.1,1.9,17.8,51.5,0.101,32,40,Post Scorer,Bulls,0.4,1.4
'96 Bulls,Michael Jordan,SG,30,30.4,6.6,4.3,33.3,58.2,0.317,50,50,Elite Shot Creator,Bulls,2.2,0.5
'96 Bulls,Ron Harper,PG,10,7.4,2.7,2.6,14.9,52.8,0.161,28,46,Lockdown Defender,Bulls,1.3,0.4
'96 Bulls,Scottie Pippen,SF,24,19.4,6.4,5.9,24.4,55.1,0.209,42,48,Floor General,Bulls,1.7,0.7
'96 Bulls,Steve Kerr,PG,10,8.4,1.3,2.3,12.9,66.3,0.208,33,24,Off-Ball Sniper,Bulls,0.8,0.0
'96 Bulls,Toni Kukoc,SF,18,13.1,4.0,3.5,21.4,58.9,0.231,39,32,Secondary Playmaker,Bulls,0.8,0.3
'96 Cavaliers,Terrell Brandon,PG,16,19.3,3.3,6.5,27.6,57.3,0.237,37,28,Floor General,Cavaliers,1.8,0.4
'96 Heat,Bimbo Coles,PG,8,12.8,3.9,5.7,18.3,52.3,0.109,28,30,Secondary Playmaker,Heat,1.2,0.2
'96 Jazz,Jeff Hornacek,SG,16,15.2,2.5,4.1,20.1,61.9,0.190,36,30,Off-Ball Sniper,Jazz,1.3,0.2
'96 Knicks,Allan Houston,SG,16,16.5,3.2,2.5,22,56.0,0.105,36,30,Off-Ball Sniper,Knicks,0.9,0.2
'96 Magic,Anfernee Hardaway,PG/SG,20,21.7,4.3,7.1,25.5,60.5,0.229,42,36,Elite Playmaker,Magic,2.0,0.5
'96 Magic,Shaquille O'Neal,C,29,26.6,11.0,2.9,32.8,57.0,0.171,48,44,Elite Post Scorer,Magic,0.6,2.1
'96 Pacers,Reggie Miller,SG,22,21.1,2.8,3.3,25.8,62.5,0.188,40,34,Elite Off-Ball Sniper,Pacers,1.0,0.2
'96 Rockets,Mario Elie,SF,11,11.1,3.4,3.1,15.1,61.2,0.133,32,36,3&D Wing,Rockets,1.0,0.2
'96 SuperSonics,Gary Payton,PG,24,19.3,4.2,7.5,23.6,55.4,0.174,36,50,Elite Lockdown Defender,Sonics,2.9,0.2
'96 SuperSonics,Shawn Kemp,PF,23,19.6,11.4,2.2,26.2,63.1,0.205,35,39,Elite Rim Runner,Sonics,1.2,1.6
'96 Bullets,Gheorghe Muresan,C,11,14.5,9.6,0.7,21.2,60.0,0.172,28,34,Post Scorer,Wizards,0.7,2.3
'96 Kings,Olden Polynice,C,7,12.2,9.4,0.7,18.6,54.3,0.105,22,32,Enforcer,Kings,0.6,0.8
'96 76ers,Clarence Weatherspoon,PF,10,16.7,9.7,2.0,19.9,54.1,0.089,28,34,Enforcer,76ers,1.4,1.4
'96 76ers,Jerry Stackhouse,SG,10,19.2,3.7,3.9,26,52.5,0.021,32,24,Shot Creator,76ers,1.1,1.1
'96 Bullets,Calbert Cheaney,SG,7,15.1,3.4,2.2,21.7,52.8,0.065,26,30,Role Player,Wizards,1.0,0.3
'96 Cavaliers,Chris Mills,SF,8,15.1,5.5,2.4,19.9,55.4,0.122,26,30,Role Player,Cavaliers,0.9,0.7
'96 Lakers,Cedric Ceballos,SF,11,21.2,6.9,1.5,26.5,59.9,0.180,30,24,Shot Creator,Lakers,1.2,0.3
'96 SuperSonics,Sam Perkins,C,9,11.8,4.5,1.5,20.3,53.7,0.153,26,30,Stretch Big,Sonics,1.0,0.6
'97 Bucks,Vin Baker,PF,17,21.0,10.3,2.7,25.3,55.3,0.127,38,32,Post Scorer,Bucks,1.0,1.4
'97 Bulls,Steve Kerr,PG,9,8.1,1.6,2.1,12.9,66.7,0.192,32,24,Off-Ball Sniper,Bulls,0.8,0.0
'97 Bulls,Toni Kukoc,SF,16,13.2,4.6,4.5,21.4,55.3,0.204,42,30,Secondary Playmaker,Bulls,1.1,0.5
'97 Cavaliers,Bobby Phills,SG,10,12.6,3.6,3.4,20.6,51.4,0.101,32,36,3&D Wing,Cavaliers,1.6,0.3
'97 Cavaliers,Terrell Brandon,PG,17,19.5,3.9,6.3,28.3,52.6,0.181,41,32,Floor General,Cavaliers,1.8,0.4
'97 Hawks,Christian Laettner,PF,13,18.1,8.8,2.7,23.1,56.2,0.177,32,30,Stretch Big,Hawks,1.2,0.8
'97 Hawks,Mookie Blaylock,PG,13,17.4,5.3,5.9,21.9,54.8,0.197,34,40,Lockdown Defender,Hawks,2.7,0.3
'97 Hawks,Steve Smith,SG,14,20.1,3.3,4.2,25,54.8,0.154,38,32,Shot Creator,Hawks,0.9,0.3
'97 Heat,P.J. Brown,PF,11,9.5,8.4,1.2,15.7,50.5,0.139,26,40,Enforcer,Heat,1.1,1.2
'97 Heat,Tim Hardaway,PG,23,20.3,3.4,8.6,26.6,53.2,0.198,39,32,Elite Playmaker,Heat,1.9,0.1
'97 Heat,Voshon Lenard,SG,10,12.3,3.0,2.2,18.7,61.4,0.155,34,30,Off-Ball Sniper,Heat,0.7,0.2
'97 Hornets,Alonzo Mourning,C,23,19.5,10.4,1.7,25,55.5,0.200,38,47,Elite Enforcer,Hornets,0.9,2.9
'97 Hornets,Glen Rice,SF,20,26.8,4.0,2.0,26.9,60.5,0.154,42,28,Elite Off-Ball Sniper,Hornets,0.9,0.3
'97 Jazz,Bryon Russell,SF,11,10.8,4.1,1.5,15.1,60.0,0.140,30,38,3&D Wing,Jazz,1.6,0.3
'97 Jazz,Greg Ostertag,C,9,7.3,7.3,0.4,14.6,56.1,0.156,21,38,Rim Runner,Jazz,0.3,2.0
'97 Jazz,Jeff Hornacek,SG,18,14.5,2.9,4.4,20.3,59.6,0.190,38,30,Off-Ball Sniper,Jazz,1.5,0.3
'97 Jazz,John Stockton,PG,26,14.4,2.8,10.5,18.4,65.6,0.226,44,38,Elite Playmaker,Jazz,2.0,0.2
'97 Jazz,Karl Malone,PF,27,27.4,9.9,4.5,32.7,60.0,0.268,41,40,Elite Post Scorer,Jazz,1.4,0.6
'97 Knicks,Patrick Ewing,C,22,22.4,10.7,2.0,29.8,54.8,0.163,42,40,Elite Post Scorer,Knicks,0.9,2.4
'97 Magic,Anfernee Hardaway,PG/SG,19,20.5,4.5,5.6,25.7,55.4,0.175,41,36,Elite Playmaker,Magic,1.6,0.6
'97 Pistons,Grant Hill,SF,23,21.4,9.0,7.3,28.3,55.6,0.223,41,39,Elite Playmaker,Pistons,1.8,0.6
'97 Sonics,Detlef Schrempf,SF,15,16.8,6.5,4.4,21.1,59.2,0.174,40,32,Secondary Playmaker,Sonics,1.0,0.3
'97 Sonics,Hersey Hawkins,SG,13,13.9,3.9,3.0,17.5,61.6,0.190,36,34,3&D Wing,Sonics,1.9,0.1
'97 Timberwolves,Joe Smith,PF,2,11.4,5.9,1.0,21,49.0,0.060,24,24,Post Scorer,Timberwolves,0.9,1.6
'97 Timberwolves,Stacey King,C,8,7.5,5.5,1.0,14,52.0,0.085,22,32,Enforcer,Timberwolves,0.3,0.5
'97 Timberwolves,Tom Gugliotta,PF,15,20.6,8.7,4.1,27.5,52.6,0.103,38,30,Secondary Playmaker,Timberwolves,1.6,1.1
'97 Warriors,Donyell Marshall,PF,12,7.3,4.5,0.9,22.6,47.8,0.059,32,28,Stretch Big,Warriors,0.4,0.8
'97 Bullets,Juwan Howard,PF,14,19.1,8.0,3.8,23.4,52.9,0.101,34,28,Post Scorer,Wizards,1.1,0.3
'97 Kings,Brian Grant,PF,10,14.2,8.6,1.5,21,53.5,0.115,28,34,Enforcer,Kings,0.9,1.0
'97 Hawks,Dikembe Mutombo,C,16,13.3,11.6,1.4,17.4,58.4,0.183,28,50,Rim Protector,Hawks,0.6,3.3
'97 Heat,Jamal Mashburn,SF,10,13.4,5.6,3.5,18.8,51.1,0.130,28,28,Shot Creator,Heat,1.3,0.2
'97 Lakers,Elden Campbell,PF,9,14.9,8.0,1.6,22,52.0,0.134,26,36,Rim Protector,Lakers,0.6,1.5
'98 Blazers,Arvydas Sabonis,C,19,16.0,10.0,3.0,23.2,58.1,0.200,40,42,Post Scorer,Blazers,0.9,1.1
'98 Bucks,Glenn Robinson,SF,19,23.4,5.5,2.8,28.9,52.2,0.065,40,28,Shot Creator,Bucks,1.2,0.6
'98 Bulls,Bill Wennington,C,3,3.5,1.7,0.4,18.9,46.1,0.085,28,24,Post Scorer,Bulls,0.1,0.1
'98 Bulls,Toni Kukoc,SF,15,13.3,4.4,4.2,21.9,52.5,0.150,40,30,Secondary Playmaker,Bulls,1.0,0.5
'98 Cavaliers,Shawn Kemp,PF,17,18.0,9.3,2.5,28,51.2,0.118,36,34,Elite Post Scorer,Cavaliers,1.4,1.1
'98 Hornets,Bobby Phills,SG,10,10.4,3.5,3.0,17.7,52.3,0.081,32,36,3&D Wing,Hornets,1.3,0.3
'98 Jazz,Bryon Russell,SF,8,9.0,4.0,1.2,15.2,57.0,0.130,30,40,3&D Wing,Jazz,1.1,0.4
'98 Lakers,Eddie Jones,SG,18,16.9,3.8,3.1,19.5,59.2,0.166,38,38,3&D Wing,Lakers,2.0,0.7
'98 Lakers,Nick Van Exel,PG,15,13.8,3.0,6.9,19.8,53.8,0.166,38,28,Shot Creator,Lakers,1.0,0.1
'98 Magic,Anfernee Hardaway,PG/SG,17,16.0,4.0,5.5,22,56.0,0.130,38,34,Secondary Playmaker,Magic,1.9,0.4
'98 Pacers,Reggie Miller,SG,20,19.5,2.9,2.1,23.9,61.9,0.206,45,36,Elite Off-Ball Sniper,Pacers,1.0,0.1
'98 Pacers,Rik Smits,C,16,16.7,6.9,1.4,29.2,53.2,0.141,38,34,Post Scorer,Pacers,0.5,1.2
'98 Suns,Danny Manning,PF,14,13.5,5.6,2.0,24.1,55.4,0.174,34,28,Post Scorer,Suns,1.0,0.7
'98 Timberwolves,Sam Mitchell,SF,10,12.3,4.8,1.3,19.7,53.9,0.131,28,34,3&D Wing,Timberwolves,0.8,0.3
'98 Celtics,Antoine Walker,PF,13,22.4,10.2,3.3,29.2,48.1,0.070,34,30,Shot Creator,Celtics,1.7,0.7
'98 Bucks,Ervin Johnson,C,7,8.0,8.5,0.7,14,56.4,0.136,20,40,Rim Protector,Bucks,1.0,2.0
'98 Celtics,Ron Mercer,SG,8,15.3,3.5,2.2,22.3,49.1,0.073,28,26,Shot Creator,Celtics,1.6,0.2
'98 Grizzlies,Bryant Reeves,C,8,16.3,7.9,2.1,21.8,55.9,0.093,26,30,Post Scorer,Grizzlies,0.5,1.1
'98 Grizzlies,Shareef Abdur-Rahim,SF,13,22.3,7.1,2.6,28.4,56.2,0.113,32,26,Shot Creator,Grizzlies,1.1,0.9
'98 Lakers,Shaquille O'Neal,C,29,28.3,11.4,2.4,32.9,58.7,0.224,47,42,Elite Post Scorer,Lakers,0.7,2.4
'98 Nets,Keith Van Horn,SF,11,19.7,6.6,1.7,25.2,51.6,0.098,30,26,Shot Creator,Nets,1.0,0.4
'98 Raptors,Doug Christie,SG,10,16.5,5.2,3.6,21.5,53.0,0.066,28,40,Elite 3&D Wing,Raptors,2.4,0.7
'98 Timberwolves,Kevin Garnett,PF,20,18.5,9.6,4.2,22.5,52.7,0.143,34,44,Two-Way Anchor,Timberwolves,1.7,1.8
'99 Trail Blazers,Brian Grant,PF,13,11.5,9.8,1.4,17.3,57.1,0.185,30,38,Enforcer,Blazers,0.4,0.7
'99 Trail Blazers,Isaiah Rider,SG,14,13.9,4.2,2.2,25.3,48.6,0.086,36,28,Shot Creator,Blazers,0.5,0.2
'99 Heat,Alonzo Mourning,C,26,20.1,11.0,1.6,27.1,56.3,0.216,40,49,Elite Enforcer,Heat,0.7,3.9
'99 Heat,Clarence Weatherspoon,PF,11,8.1,5.0,0.7,18.4,60.7,0.184,24,35,Enforcer,Heat,0.6,0.3
'99 Heat,Eddie Jones,SG,14,16.5,4.2,3.5,21,55.5,0.135,36,36,3&D Wing,Heat,2.2,0.4
'99 Knicks,Latrell Sprewell,SG,16,16.4,4.2,2.5,26.5,50.3,0.117,38,34,Elite Shot Creator,Knicks,1.2,0.1
'99 Knicks,Marcus Camby,C,12,7.2,5.5,0.3,17.5,53.7,0.176,24,42,Enforcer,Knicks,0.6,1.6
'99 Lakers,Derek Fisher,PG,7,5.9,1.8,3.9,14.9,49.7,0.072,28,34,3&D Wing,Lakers,1.2,0.0
'99 Pacers,Austin Croshere,PF,10,3.4,1.7,0.4,20.8,54.0,0.054,30,32,Stretch Big,Pacers,0.3,0.3
'99 Pacers,Jalen Rose,SF,16,11.1,3.1,1.9,24.7,47.9,0.069,36,28,Shot Creator,Pacers,1.0,0.3
'99 Raptors,Alvin Williams,PG,9,5.0,1.6,2.6,13.6,47.7,0.053,28,32,Secondary Playmaker,Raptors,1.0,0.2
'99 Raptors,Kevin Willis,C,10,12.0,8.3,1.6,22.4,48.9,0.093,28,32,Post Scorer,Raptors,0.7,0.7
'99 Raptors,Oliver Miller,C,9,8.5,7.8,2.5,14,55.5,0.110,22,34,Enforcer,Raptors,1.2,0.8
'99 Spurs,Avery Johnson,PG,12,9.7,2.4,7.4,17,48.7,0.111,36,38,Secondary Playmaker,Spurs,1.0,0.2
'99 Spurs,Tim Duncan,PF/C,29,21.7,11.4,2.4,27.2,54.1,0.213,42,46,Elite Enforcer,Spurs,0.9,2.5
'99 Mavericks,Shawn Bradley,C,8,8.6,8.0,0.8,16.1,52.7,0.157,22,40,Rim Protector,Mavericks,0.7,3.2
'99 76ers,Allen Iverson,PG,22,26.8,4.9,4.6,32.6,50.8,0.173,42,30,Elite Shot Creator,76ers,2.3,0.1
'99 76ers,George Lynch,SF,8,8.3,6.5,1.8,16,46.1,0.096,22,36,Glue Guy,76ers,2.0,0.5
'99 76ers,Theo Ratliff,C,9,11.2,8.1,0.6,17.1,53.9,0.159,22,42,Rim Protector,76ers,0.9,3.0
'99 Bucks,Sam Cassell,PG,13,18.9,3.6,7.3,25,53.5,0.125,32,26,Elite Playmaker,Bucks,1.2,0.1
'99 Grizzlies,Felipe Lopez,SG,6,9.3,3.5,1.3,19.6,49.8,0.021,22,26,Role Player,Grizzlies,1.0,0.3
'99 Grizzlies,Mike Bibby,PG,9,13.2,2.7,6.5,21.5,48.7,0.035,28,26,Floor General,Grizzlies,1.6,0.1
'99 Nuggets,Antonio McDyess,PF,15,21.2,10.7,1.6,27.3,51.5,0.105,32,36,Elite Rim Runner,Nuggets,1.5,2.3
'99 Raptors,Charles Oakley,PF,10,7.0,7.5,3.4,12.8,47.9,0.062,22,38,Elite Enforcer,Raptors,0.9,0.4
'99 Raptors,Tracy McGrady,SF,10,9.3,5.7,2.3,21.9,50.4,0.143,26,32,Role Player,Raptors,1.1,1.3
'99 Raptors,Vince Carter,SG,17,18.3,5.7,3.0,25.6,51.6,0.136,34,30,Elite Shot Creator,Raptors,1.1,1.5
'99 Timberwolves,Terrell Brandon,PG,11,16.6,3.6,8.4,22,52.0,0.130,30,30,Elite Playmaker,Timberwolves,1.7,0.2
'00 Blazers,Damon Stoudamire,PG,12,12.5,3.1,5.2,21.5,50.8,0.124,39,30,Secondary Playmaker,Blazers,1.0,0.0
'00 Blazers,Rasheed Wallace,PF,19,16.4,7.0,1.8,21.9,55.6,0.156,40,44,Stretch Big,Blazers,1.1,1.3
'00 Clippers,Michael Olowokandi,C,1,9.8,8.2,0.5,18.1,46.7,-0.016,18,28,Enforcer,Clippers,0.4,1.8
'00 Hornets,David Wesley,PG,11,13.6,2.7,5.6,20.1,51.9,0.106,35,28,Secondary Playmaker,Hornets,1.3,0.1
'00 Hornets,Jamal Mashburn,SF,19,20.7,6.7,5.0,26,50.0,0.110,40,28,Shot Creator,Hornets,1,0.4
'00 Knicks,Allan Houston,SG,20,19.7,3.3,2.7,24,56.9,0.130,40,32,Off-Ball Sniper,Knicks,0.8,0.2
'00 Lakers,A.C. Green,PF,6,5.0,5.9,1.0,11,48.2,0.124,22,38,Enforcer,Lakers,0.6,0.2
'00 Lakers,Glen Rice,SF,15,15.9,4.1,2.2,22,55.1,0.170,40,30,Off-Ball Sniper,Lakers,0.6,0.2
'00 Lakers,Kobe Bryant,SG,29,22.5,6.3,4.9,26.8,54.6,0.202,41,36,Shot Creator,Lakers,1.6,0.9
'00 Lakers,Ron Harper,PG,5,7.0,4.2,3.4,15.6,46.8,0.093,26,36,Lockdown Defender,Lakers,1.1,0.5
'00 Lakers,Shaquille O'Neal,C,30,29.7,13.6,3.8,31.2,57.8,0.283,50,46,Elite Post Scorer,Lakers,0.5,3.0
'00 Pacers,Jalen Rose,SF,19,18.2,4.8,4.0,23.2,54.7,0.118,40,30,Shot Creator,Pacers,1.1,0.6
'00 Pacers,Reggie Miller,SG,19,18.1,3.0,2.3,20.5,60.3,0.162,40,34,Elite Off-Ball Sniper,Pacers,1.0,0.3
'00 Raptors,Tracy McGrady,SF,14,15.4,6.3,3.3,24.3,50.9,0.129,36,28,Shot Creator,Raptors,1.1,1.9
'00 Raptors,Vince Carter,SF,24,25.7,5.8,3.9,30,54.3,0.182,43,34,Elite Transition Maestro,Raptors,1.3,1.1
'00 Bulls,Elton Brand,PF,13,20.1,10.0,1.9,27,52.8,0.121,32,34,Post Scorer,Bulls,0.8,1.6
'00 Blazers,Arvydas Sabonis,C,12,11.8,7.8,1.8,21.4,56.8,0.203,26,34,Stretch Big,Blazers,0.7,1.2
'00 Blazers,Scottie Pippen,SF,15,12.5,6.3,5.0,19.6,53.3,0.137,28,42,Elite 3&D Wing,Blazers,1.4,0.5
'00 Blazers,Steve Smith,SG,12,14.9,3.8,2.5,20,58.4,0.186,30,28,Off-Ball Sniper,Blazers,0.9,0.4
'01 76ers,Aaron McKie,SG,12,11.6,4.1,5.0,18.9,54.9,0.118,32,40,3&D Wing,76ers,1.4,0.1
'01 76ers,Allen Iverson,SG/PG,27,31.1,3.8,4.6,35.9,51.8,0.190,45,38,Elite Shot Creator,76ers,2.5,0.3
'01 76ers,Dikembe Mutombo,C,22,11.7,12.4,0.8,16.2,58.0,0.201,28,50,Elite Enforcer,76ers,0.3,2.5
'01 76ers,Eric Snow,PG,8,9.8,3.3,7.4,16.3,48.8,0.105,26,34,Secondary Playmaker,76ers,1.5,0.1
'01 Bucks,Glenn Robinson,SF,21,22.0,6.9,3.3,29.2,52.5,0.114,41,30,Shot Creator,Bucks,1.1,0.8
'01 Bucks,Sam Cassell,PG,20,18.2,3.8,7.6,24.9,54.2,0.150,40,32,Shot Creator,Bucks,1.2,0.1
'01 Bucks,Tim Thomas,SF,12,12.6,4.1,1.8,21.3,54.9,0.126,34,28,Stretch Big,Bucks,1.0,0.6
'01 Kings,Chris Webber,PF,28,27.1,11.1,4.2,31.6,51.6,0.186,45,38,Elite Post Scorer,Kings,1.3,1.7
'01 Kings,Peja Stojakovic,SF/PF,20,20.4,5.8,2.2,22.4,57.6,0.168,41,30,Elite Off-Ball Sniper,Kings,1.2,0.2
'01 Lakers,Brian Shaw,SG,3,5.3,3.8,3.2,13.1,47.9,0.067,28,32,Secondary Playmaker,Lakers,0.6,0.3
'01 Lakers,Derek Fisher,PG,8,11.5,3.0,4.4,15,53.5,0.115,31,37,3&D Wing,Lakers,1,0.2
'01 Lakers,Kobe Bryant,SG,29,28.5,5.9,5.0,31.8,55.2,0.196,46,44,Elite Shot Creator,Lakers,1.7,0.6
'01 Lakers,Mark Madsen,PF,2,2.0,2.2,0.3,10.9,53.0,0.085,20,30,Enforcer,Lakers,0.1,0.1
'01 Lakers,Rick Fox,SF,10,9.6,4.0,3.2,16.3,56.2,0.107,31,37,3&D Wing,Lakers,0.9,0.4
'01 Lakers,Robert Horry,PF,10,5.2,3.7,1.6,14,48.9,0.078,32,42,Stretch Big,Lakers,0.7,0.7
'01 Lakers,Shaquille O'Neal,C,30,28.7,12.7,3.7,31.6,57.4,0.245,50,45,Elite Post Scorer,Lakers,0.6,2.8
'01 Lakers,Tyronn Lue,PG,4,3.4,0.8,1.2,14.8,51.0,0.042,34,36,3&D Wing,Lakers,0.5,0.0
'01 Magic,Tracy McGrady,SG/SF,25,26.8,7.5,4.6,31.2,52.1,0.189,44,36,Elite Shot Creator,Magic,1.5,1.5
'01 Mavericks,Michael Finley,SG,20,21.5,5.2,4.4,24.9,52.1,0.119,39,32,Shot Creator,Mavericks,1.4,0.4
'01 Nets,Kerry Kittles,SG,12,13.7,4.0,2.5,18,54.0,0.100,35,38,3&D Wing,Nets,1.5,0.3
'01 Nets,Stephon Marbury,PG,22,23.9,3.1,7.6,29.7,54.0,0.147,41,28,Shot Creator,Nets,1.2,0.1
'01 Pistons,Jerry Stackhouse,SG,24,29.8,3.9,5.1,35.2,52.1,0.137,43,28,Elite Shot Creator,Pistons,1.2,0.7
'01 Raptors,Antonio Davis,C,13,13.7,10.1,1.4,19.5,50.8,0.127,28,38,Enforcer,Raptors,0.3,1.9
'01 Raptors,Vince Carter,SF,25,27.6,5.5,3.9,30.7,55.1,0.208,44,32,Elite Transition Maestro,Raptors,1.5,1.1
'01 Spurs,David Robinson,C,18,14.4,8.6,1.5,22.8,55.9,0.246,33,43,Two-Way Anchor,Spurs,1.0,2.5
'01 Spurs,Tim Duncan,PF/C,28,22.2,12.2,3.0,28.7,53.6,0.200,44,48,Elite Enforcer,Spurs,0.9,2.3
'02 Bucks,Ray Allen,SG,21,21.8,4.5,3.9,26.2,59.8,0.169,41,32,Elite Off-Ball Sniper,Bucks,1.3,0.3
'02 Celtics,Antoine Walker,PF,22,22.1,8.8,5.0,27.8,49.0,0.094,32,32,Shot Creator,Celtics,1.5,0.5
'02 Grizzlies,Shane Battier,SF,11,14.4,5.4,2.8,18.2,51.8,0.074,26,44,Elite Lockdown Defender,Grizzlies,1.6,1.0
'02 Hornets,Jamaal Magloire,C,11,8.5,5.6,0.4,20,62.4,0.177,23,31,Enforcer,Hornets,0.3,1.0
'02 Kings,Lawrence Funderburke,PF,8,4.7,3.5,0.6,18.2,49.0,0.105,28,34,Enforcer,Kings,0.2,0.3
'02 Kings,Mike Bibby,PG,18,13.7,2.8,5.0,19.7,51.3,0.113,38,30,Secondary Playmaker,Kings,1.1,0.2
'02 Kings,Vlade Divac,C,16,11.1,8.4,3.7,18.4,51.3,0.145,36,38,Floor General,Kings,1.0,1.2
'02 Lakers,Rick Fox,SF,8,7.9,4.7,3.5,15.2,50.2,0.091,30,34,3&D Wing,Lakers,0.8,0.3
'02 Lakers,Robert Horry,PF,8,6.8,5.9,2.9,12.8,52.8,0.154,30,38,Stretch Big,Lakers,1.0,1.1
'02 Magic,Pat Garrity,SF,7,11.1,4.2,1.2,16.1,55.3,0.101,28,28,Stretch Big,Magic,0.8,0.4
'02 Mavericks,Michael Finley,SG,20,20.6,5.2,3.3,23.9,53.2,0.110,40,34,Shot Creator,Mavericks,0.9,0.4
'02 Nets,Jason Kidd,PG,19,14.7,7.3,9.9,22.5,48.4,0.140,38,40,Elite Playmaker,Nets,2.1,0.2
'02 Nets,Kenyon Martin,PF,18,14.9,5.3,2.6,22.4,50.3,0.093,34,44,Rim Runner,Nets,1.2,1.7
'02 Nets,Richard Jefferson,SF,14,9.4,3.7,1.8,19.1,52.4,0.117,34,32,Secondary Playmaker,Nets,0.8,0.6
'02 Nets,Todd MacCulloch,C,8,9.7,6.1,1.3,18,56.2,0.179,26,32,Rim Runner,Nets,0.4,1.4
'02 Pacers,Jermaine O'Neal,PF,24,19.0,10.5,1.6,24.9,52.1,0.113,38,43,Elite Post Scorer,Pacers,0.6,2.3
'02 Rockets,Steve Francis,PG,23,21.6,7.0,6.4,28,51.7,0.091,42,32,Elite Transition Maestro,Rockets,1.2,0.4
'02 Warriors,Antawn Jamison,PF,14,19.7,6.8,2.0,24,51.6,0.101,40,24,Post Scorer,Warriors,0.9,0.5
'02 Warriors,Jason Richardson,SG,15,14.4,4.3,3.0,21.5,48.7,0.052,37,28,Shot Creator,Warriors,1.3,0.4
'02 Wizards,Kwame Brown,C,1,4.5,3.5,0.8,18.6,45.0,0.048,15,24,Enforcer,Wizards,0.3,0.5
'02 Grizzlies,Jason Williams,PG,8,14.8,3.0,8.0,25.3,46.6,0.020,26,26,Elite Playmaker,Grizzlies,1.7,0.1
'03 76ers,Allen Iverson,SG/PG,24,27.6,4.2,5.5,32.9,50.0,0.127,40,34,Elite Shot Creator,76ers,2.7,0.2
'03 Sixers,Keith Van Horn,SF,13,15.9,7.1,1.3,23.2,55.6,0.133,35,30,Stretch Big,76ers,0.9,0.4
'03 Blazers,Damon Stoudamire,PG,12,6.9,2.6,3.5,18.5,46.0,0.059,42,32,Secondary Playmaker,Blazers,0.7,0.1
'03 Bucks,Sam Cassell,PG,18,19.7,4.4,5.8,26.5,56.5,0.171,40,30,Shot Creator,Bucks,1.1,0.2
'03 Cavaliers,Carlos Boozer,PF,12,10.0,7.5,1.3,17.1,57.7,0.139,36,30,Post Scorer,Cavaliers,0.7,0.6
'03 Celtics,Paul Pierce,SF,22,25.9,7.3,4.4,33.2,53.2,0.157,42,34,Shot Creator,Celtics,1.8,0.8
'03 Grizzlies,Mike Miller,SF,12,13.5,5.0,2.5,19,58.0,0.130,34,30,Off-Ball Sniper,Grizzlies,1,0.3
'03 Hornets,Baron Davis,PG,16,17.1,3.7,6.4,24,50.0,0.113,40,28,Transition Maestro,Hornets,1.8,0.4
'03 Hornets,Jamaal Magloire,C,12,10.3,8.8,1.1,17.4,54.1,0.133,28,38,Enforcer,Hornets,0.6,1.4
'03 Hornets,Jamal Mashburn,SF,22,21.6,6.1,5.6,27.1,50.7,0.130,41,34,Shot Creator,Hornets,1.0,0.2
'03 Kings,Doug Christie,SG,16,9.4,4.3,4.7,12.7,59.0,0.157,32,48,Elite Lockdown Defender,Kings,2.3,0.5
'03 Kings,Peja Stojakovic,SF/PF,22,19.2,5.5,2.0,22.5,60.0,0.199,43,32,Elite Off-Ball Sniper,Kings,1.0,0.1
'03 Magic,Tracy McGrady,SG/SF,29,32.1,6.5,5.5,35.2,56.4,0.262,48,36,Elite Shot Creator,Magic,1.7,0.8
'03 Mavericks,Michael Finley,SG,19,19.3,5.8,3.0,24.2,51.4,0.123,39,34,Shot Creator,Mavericks,1.1,0.3
'03 Mavericks,Steve Nash,PG,20,17.7,2.9,7.3,24.4,57.6,0.206,47,28,Elite Playmaker,Mavericks,1.0,0.1
'03 Nets,Jason Collins,C,7,5.7,4.5,1.1,12.5,52.1,0.119,18,42,Enforcer,Nets,0.6,0.5
'03 Nets,Jason Kidd,PG,20,18.7,6.3,8.9,25.9,52.6,0.182,41,40,Elite Playmaker,Nets,2.2,0.3
'03 Nets,Kenyon Martin,PF,20,16.7,8.3,2.4,24.8,51.1,0.129,36,45,Elite Rim Runner,Nets,1.3,0.9
'03 Nets,Lucious Harris,SG,8,10.3,3.0,2.0,20,49.4,0.114,30,28,Off-Ball Sniper,Nets,0.7,0.1
'03 Nets,Richard Jefferson,SF,15,15.5,6.4,2.5,19.7,56.3,0.164,34,32,Secondary Playmaker,Nets,1.0,0.6
'03 Pistons,Cliff Robinson,PF,10,12.2,3.9,3.3,20.4,47.7,0.075,30,38,Stretch Big,Pistons,1.1,1.1
'03 Spurs,Hedo Turkoglu,SF,9,7.5,3.7,2.5,14,53.5,0.085,30,30,Role Player,Spurs,0.8,0.3
'03 Spurs,Stephen Jackson,SG,14,11.8,3.6,2.3,22.1,52.6,0.102,34,38,3&D Wing,Spurs,1.6,0.4
'03 Spurs,Tim Duncan,PF/C,30,23.3,12.9,3.9,28,56.4,0.248,45,48,Elite Enforcer,Spurs,0.7,2.9
'03 Spurs,Tony Parker,PG,16,15.5,2.6,5.3,22.9,54.2,0.134,38,30,Transition Maestro,Spurs,0.9,0.0
'04 Bucks,Michael Redd,SG,21,21.7,5.0,2.3,26.3,54.4,0.154,40,28,Shot Creator,Bucks,1.0,0.1
'04 Hornets,Baron Davis,PG,17,22.9,4.3,7.5,30.1,49.2,0.133,40,30,Transition Maestro,Hornets,2.4,0.4
'04 Hornets,David Wesley,PG,12,14.0,2.2,2.9,22.4,48.3,0.067,34,28,Secondary Playmaker,Hornets,1.2,0.2
'04 Jazz,Andrei Kirilenko,PF,20,16.5,8.1,3.1,21.9,55.9,0.192,36,49,Defensive Unicorn,Jazz,1.9,2.8
'04 Kings,Peja Stojakovic,SF/PF,24,24.2,6.3,2.1,23.9,62.4,0.198,44,32,Elite Off-Ball Sniper,Kings,1.3,0.2
'04 Knicks,Stephon Marbury,PG,18,19.8,3.1,9.3,26.3,52.3,0.144,40,26,Elite Shot Creator,Knicks,1.4,0.1
'04 Lakers,Kobe Bryant,SG,26,24.0,5.5,5.1,29.1,55.1,0.210,45,38,Elite Shot Creator,Lakers,1.7,0.4
'04 Magic,Grant Hill,SF,17,19.7,5.9,4.5,24,54.5,0.150,38,36,Secondary Playmaker,Magic,1.4,0.3
'04 Magic,Tracy McGrady,SG/SF,27,28.0,6.0,5.5,33.2,52.6,0.151,47,34,Elite Shot Creator,Magic,1.4,0.6
'04 Pacers,Jermaine O'Neal,PF,26,20.1,10.0,2.1,30.2,48.9,0.155,38,43,Elite Post Scorer,Pacers,0.8,2.6
'04 Pacers,Ron Artest,SF,15,18.3,5.3,3.7,26.2,51.1,0.141,34,48,Elite Lockdown Defender,Pacers,2.1,0.7
'04 Pistons,Ben Wallace,C,20,9.5,12.4,1.7,15.3,44.1,0.160,34,49,Elite Enforcer,Pistons,1.8,3.0
'04 Pistons,Carlos Delfino,SG,5,5.0,2.4,1.5,13,52.0,0.080,28,28,Role Player,Pistons,0.4,0.2
'04 Pistons,Chauncey Billups,PG,20,16.9,3.5,5.7,23.5,55.0,0.198,37,37,Secondary Playmaker,Pistons,1.1,0.1
'04 Pistons,Corliss Williamson,SF,5,9.5,3.2,0.7,23.8,54.6,0.124,34,32,Post Scorer,Pistons,0.4,0.3
'04 Pistons,Darko Milicic,C,1,1.4,1.3,0.2,26,31.8,-0.049,12,20,Enforcer,Pistons,0.2,0.4
'04 Pistons,Elden Campbell,C,7,5.6,3.2,0.7,22.6,49.0,0.115,24,32,Enforcer,Pistons,0.3,0.8
'04 Pistons,Lindsey Hunter,PG,3,3.5,2.0,2.6,12.8,39.9,0.067,32,45,Lockdown Defender,Pistons,1.2,0.2
'04 Pistons,Rasheed Wallace,PF,21,13.7,7.0,1.8,20,52.0,0.120,40,46,Stretch Big,Pistons,1,1.5
'04 Pistons,Richard Hamilton,SG,17,17.6,3.6,4.0,25.7,52.2,0.141,39,36,Shot Creator,Pistons,1.3,0.2
'04 Pistons,Tayshaun Prince,SF,12,10.3,4.8,2.3,15.6,53.6,0.134,35,48,Lockdown Defender,Pistons,0.8,0.8
'04 Timberwolves,Kevin Garnett,PF/C,29,24.2,13.9,5.0,29.6,54.7,0.272,46,50,Two-Way Anchor,Timberwolves,1.5,2.2
'04 Timberwolves,Troy Hudson,PG,9,7.5,1.2,2.4,23.9,49.2,0.058,32,26,Secondary Playmaker,Timberwolves,0.2,0.0
'04 Timberwolves,Wally Szczerbiak,SF,13,10.2,3.1,1.2,22.1,53.9,0.126,36,28,Off-Ball Sniper,Timberwolves,0.4,0.0
'04 Clippers,Corey Maggette,SF,10,20.7,5.9,3.1,25.2,58.6,0.157,30,22,Shot Creator,Clippers,0.9,0.2
'04 Pacers,Jamaal Tinsley,PG,8,8.3,2.6,5.8,17.5,54.1,0.154,24,32,Secondary Playmaker,Pacers,1.6,0.3
'04 Pacers,Jeff Foster,C,7,6.1,7.4,0.8,11.8,57.8,0.202,20,34,Enforcer,Pacers,0.9,0.3
'05 Blazers,Shareef Abdur-Rahim,PF,16,16.8,7.3,2.1,22.1,58.1,0.139,38,32,Post Scorer,Blazers,0.9,0.5
'05 Clippers,Elton Brand,PF,24,20.0,9.5,2.6,25.4,55.4,0.169,36,40,Elite Post Scorer,Clippers,0.8,2.1
'05 Hawks,Josh Smith,PF,10,9.7,6.2,1.7,18.4,50.6,0.055,26,44,Rim Runner,Hawks,0.8,1.9
'05 Bobcats,Emeka Okafor,C,11,15.1,10.9,0.9,21.8,47.9,0.074,24,44,Rim Runner,Hornets,0.8,1.7
'05 Mavericks,Jason Terry,SG,15,12.4,2.4,5.4,18,60.6,0.171,38,34,Off-Ball Sniper,Mavericks,1.4,0.2
'05 Pacers,Jermaine O'Neal,PF,22,24.3,8.8,1.9,36.2,52.0,0.118,38,42,Elite Post Scorer,Pacers,0.6,2.0
'05 Pacers,Stephen Jackson,SG,14,18.7,4.9,2.3,27.7,51.8,0.082,34,36,3&D Wing,Pacers,1.3,0.3
'05 Rockets,Yao Ming,C,24,18.3,8.4,0.8,26.8,61.4,0.210,34,38,Elite Post Scorer,Rockets,0.4,2.0
'05 SuperSonics,Luke Ridnour,PG,10,10.0,2.5,5.9,17.4,50.4,0.100,32,28,Secondary Playmaker,Sonics,1.1,0.3
'05 Spurs,Bruce Bowen,SF,11,8.2,3.5,1.5,12.5,52.1,0.111,30,46,3&D Wing,Spurs,0.7,0.5
'05 Spurs,Dejan Bodiroga,SG,8,7.0,2.4,2.0,16,55.0,0.100,30,28,3&D Wing,Spurs,0,0
'05 Spurs,Manu Ginobili,SG,22,16.0,4.4,3.9,24.3,60.9,0.240,37,34,Secondary Playmaker,Spurs,1.6,0.4
'05 Spurs,Nazr Mohammed,C,7,7.5,6.0,0.5,14,55.0,0.095,26,34,Enforcer,Spurs,0.5,0.7
'05 Spurs,Robert Horry,PF,8,6.0,3.6,1.1,16.4,53.3,0.157,28,36,Stretch Big,Spurs,0.9,0.8
'05 Spurs,Tony Parker,PG,19,16.6,3.7,6.1,25.1,52.8,0.141,41,32,Elite Transition Maestro,Spurs,1.2,0.1
'05 Suns,Amar'e Stoudemire,PF/C,20,26.0,8.9,1.6,28.3,61.7,0.243,43,34,Elite Rim Runner,Suns,1.0,1.6
'05 Suns,Kurt Thomas,C,12,9.0,7.9,1.4,14,53.0,0.080,27,40,Enforcer,Suns,0.6,0.9
'05 Suns,Quentin Richardson,SG,14,14.9,6.1,2.0,18.9,52.2,0.098,33,31,3&D Wing,Suns,1.2,0.3
'05 Suns,Shawn Marion,SF/PF,22,19.4,11.3,1.9,21.3,55.6,0.191,40,42,Elite 3&D Wing,Suns,2.0,1.5
'05 Suns,Steve Nash,PG,27,15.5,3.3,11.5,20.5,60.6,0.203,47,28,Elite Transition Maestro,Suns,1.0,0.1
'05 Bulls,Tyson Chandler,C,8,8.0,9.7,0.8,14,56.5,0.183,20,40,Rim Protector,Bulls,0.9,1.8
'05 Wizards,Larry Hughes,SG,12,22.0,6.3,4.7,26.6,52.3,0.157,32,38,Lockdown Defender,Wizards,2.9,0.3
'06 Trail Blazers,Sebastian Telfair,PG,1,9.5,1.8,3.6,22.2,49.1,0.017,18,16,Secondary Playmaker,Blazers,1.0,0.1
'06 Bucks,Michael Redd,SG,23,25.4,4.3,2.9,28.3,57.4,0.166,42,28,Elite Off-Ball Sniper,Bucks,1.2,0.1
'06 Cavaliers,Drew Gooden,PF,11,10.7,8.4,0.7,18.6,55.2,0.145,30,32,Post Scorer,Cavaliers,0.7,0.6
'06 Cavaliers,Larry Hughes,SG,14,15.5,4.5,3.6,23.6,50.4,0.067,36,34,Shot Creator,Cavaliers,1.5,0.6
'06 Clippers,Elton Brand,PF,26,24.7,10.0,2.6,27.7,58.0,0.229,42,38,Elite Post Scorer,Clippers,1.0,2.5
'06 Hawks,Marvin Williams,SF,3,8.5,4.8,0.8,16.9,52.3,0.069,24,26,3&D Wing,Hawks,0.6,0.3
'06 Heat,Antoine Walker,SF,14,12.2,5.1,2.0,23.2,52.4,0.080,34,28,Shot Creator,Heat,0.6,0.4
'06 Heat,Dwyane Wade,SG/PG,29,27.2,5.7,6.7,32.5,57.7,0.239,42,39,Elite Shot Creator,Heat,1.9,0.8
'06 Heat,Shaquille O'Neal,C,24,20.0,9.2,1.9,30,58.6,0.164,46,40,Elite Post Scorer,Heat,0.4,1.8
'06 Heat,Udonis Haslem,PF,9,9.3,7.8,1.2,14.1,55.8,0.134,30,36,Enforcer,Heat,0.6,0.2
'06 Bobcats,Raymond Felton,PG,11,11.9,3.3,5.6,21.4,48.3,0.051,34,26,Secondary Playmaker,Hornets,1.3,0.1
'06 Kings,Ron Artest,SF,16,16.9,5.2,4.2,22.8,47.4,0.067,34,48,Lockdown Defender,Kings,2.0,0.8
'06 Lakers,Kobe Bryant,SG,29,35.4,5.3,4.5,38.7,55.9,0.224,48,44,Elite Shot Creator,Lakers,1.8,0.4
'06 Magic,Jameer Nelson,PG,12,14.6,2.9,4.9,25.1,56.7,0.132,34,28,Shot Creator,Magic,1.1,0.1
'06 Mavericks,Jason Terry,SG,14,17.1,2.0,3.8,22.2,57.5,0.165,38,34,Off-Ball Sniper,Mavericks,1.3,0.3
'06 Nets,Richard Jefferson,SF,17,19.5,6.8,3.8,22.1,60.3,0.184,40,34,Transition Maestro,Nets,0.8,0.2
'06 Nets,Vince Carter,SF,21,24.2,5.8,4.3,32.3,53.6,0.153,42,30,Elite Shot Creator,Nets,1.2,0.7
'06 Nuggets,Carmelo Anthony,SF,24,26.5,4.9,2.7,32,56.3,0.153,43,29,Elite Shot Creator,Nuggets,1.1,0.5
'06 Nuggets,Marcus Camby,C,14,12.8,11.9,2.1,19.5,49.9,0.141,26,44,Elite Enforcer,Nuggets,1.4,3.3
'06 Pacers,Jermaine O'Neal,PF,20,20.1,9.3,2.6,28.9,53.0,0.131,37,41,Elite Enforcer,Pacers,0.5,2.3
'06 Rockets,Yao Ming,C,26,22.3,10.2,1.5,29.9,59.2,0.211,36,40,Elite Post Scorer,Rockets,0.5,1.6
'06 SuperSonics,Ray Allen,SG,24,25.1,4.3,3.7,27.4,59.0,0.150,42,36,Elite Off-Ball Sniper,Sonics,1.3,0.2
'06 Suns,Leandro Barbosa,PG,11,13.1,2.6,2.8,20.3,58.9,0.115,37,26,Transition Maestro,Suns,0.8,0.1
'06 Suns,Raja Bell,SG,12,14.7,3.2,2.6,16.4,58.4,0.110,32,38,3&D Wing,Suns,1.0,0.3
'06 Warriors,Jason Richardson,SG,18,23.2,5.8,3.1,27.6,53.8,0.122,41,28,Shot Creator,Warriors,1.3,0.5
'06 Wizards,Gilbert Arenas,PG,26,29.3,3.5,6.1,30.5,58.1,0.193,46,26,Elite Shot Creator,Wizards,2.0,0.3
'06 Bulls,Ben Gordon,SG,12,16.9,2.7,3.0,26.3,53.1,0.086,32,22,Elite Off-Ball Sniper,Bulls,0.9,0.1
'06 Grizzlies,Lorenzen Wright,C,7,5.8,5.1,0.6,15.1,49.6,0.106,20,32,Enforcer,Grizzlies,0.7,0.6
'06 Grizzlies,Pau Gasol,PF,18,20.4,8.9,4.6,26.4,55.5,0.184,34,34,Post Scorer,Grizzlies,0.6,1.9
'06 Bucks,Andrew Bogut,C,9,9.4,7.0,2.3,15.9,55.5,0.113,24,32,Post Scorer,Bucks,0.6,0.8
'06 Clippers,Cuttino Mobley,SG,9,14.8,4.3,3.0,19.8,51.9,0.086,28,30,Off-Ball Sniper,Clippers,1.2,0.5
'06 Clippers,Sam Cassell,PG,12,17.2,3.7,6.3,25,53.4,0.137,30,26,Elite Playmaker,Clippers,0.9,0.1
'06 Knicks,Quentin Richardson,SF,7,8.2,4.2,1.6,17.4,45.2,0.023,22,28,Off-Ball Sniper,Knicks,0.7,0.1
'06 Mavericks,Erick Dampier,C,8,5.7,7.8,0.6,13.4,53.1,0.119,22,34,Rim Protector,Mavericks,0.3,1.3
'06 Mavericks,Josh Howard,SF,12,15.6,6.3,1.9,22.9,53.6,0.168,28,36,Elite 3&D Wing,Mavericks,1.2,0.4
'07 Blazers,LaMarcus Aldridge,PF,16,9.0,5.0,0.4,19.3,53.3,0.118,33,34,Post Scorer,Blazers,0.3,1.2
'07 Cavaliers,LeBron James,SF/PF,27,27.3,6.7,6.0,31,55.2,0.206,48,40,Generational Playmaker,Cavaliers,1.6,0.7
'07 Bobcats,Adam Morrison,SF,1,11.8,2.9,2.1,22.4,45.0,-0.030,22,14,Shot Creator,Hornets,0.4,0.1
'07 Hornets,Chris Paul,PG,22,17.3,4.4,8.9,23.1,53.7,0.179,42,38,Elite Playmaker,Hornets,1.8,0.0
'07 Bobcats,Gerald Wallace,SF,11,18.1,7.2,2.6,22.5,56.8,0.141,32,36,Lockdown Defender,Hornets,2.0,1.0
'07 Jazz,Andrei Kirilenko,PF,16,8.3,4.7,2.9,14.4,55.8,0.104,34,48,Defensive Unicorn,Jazz,1.1,2.1
'07 Jazz,Carlos Boozer,PF,24,20.9,11.7,3.0,26.5,58.8,0.185,43,34,Elite Post Scorer,Jazz,0.9,0.3
'07 Jazz,Deron Williams,PG,22,16.2,3.3,9.3,22.2,53.5,0.117,41,31,Heliocentric Playmaker,Jazz,1.0,0.2
'07 Jazz,Kirk Snyder,SG,7,6.5,2.4,1.2,14,48.5,0.065,24,28,3&D Wing,Jazz,0.7,0.2
'07 Jazz,Matt Harpring,SF,11,11.6,4.6,1.3,20.8,56.4,0.115,32,34,Post Scorer,Jazz,0.7,0.1
'07 Jazz,Mehmet Okur,C,18,17.6,7.2,2.0,22.8,57.1,0.158,38,32,Stretch Big,Jazz,0.5,0.5
'07 Mavericks,Dirk Nowitzki,PF,28,24.6,8.9,3.4,28.9,60.5,0.278,43,33,Stretch Big,Mavericks,0.7,0.8
'07 Mavericks,Jason Terry,SG,14,16.7,2.9,5.2,21.3,58.7,0.182,38,32,Off-Ball Sniper,Mavericks,1.0,0.2
'07 Nuggets,Allen Iverson,SG/PG,20,24.8,3.0,7.2,27.1,54.5,0.105,42,28,Elite Shot Creator,Nuggets,1.8,0.2
'07 Nuggets,Carmelo Anthony,SF,22,28.9,6.0,3.8,33.4,55.2,0.140,44,26,Elite Shot Creator,Nuggets,1.2,0.4
'07 Nuggets,Chucky Atkins,PG,7,7.2,1.8,3.0,16,46.0,0.058,26,26,Secondary Playmaker,Nuggets,0.7,0.1
'07 Nuggets,Marcus Camby,C,17,11.2,11.7,3.2,15.9,51.9,0.155,28,46,Elite Enforcer,Nuggets,1.2,3.3
'07 Raptors,Jorge Garbajosa,PF,9,8.5,4.9,1.9,15.2,50.3,0.074,30,34,Stretch Big,Raptors,1.2,0.2
'07 Rockets,Luis Scola,PF,11,13.5,7.5,1.8,18,55.5,0.105,32,30,Post Scorer,Rockets,0.5,0.3
'07 Rockets,Shane Battier,SF,13,10.1,4.1,2.1,12.1,58.9,0.144,31,44,3&D Wing,Rockets,1.0,0.7
'07 Spurs,Manu Ginobili,SG,18,16.5,4.4,3.5,27.1,60.9,0.246,38,32,Shot Creator,Spurs,1.5,0.4
'07 Spurs,Michael Finley,SF,12,9.0,2.7,1.3,19.6,52.4,0.125,32,30,Off-Ball Sniper,Spurs,0.4,0.2
'07 Spurs,Tim Duncan,PF/C,24,20.0,10.6,3.4,27.9,57.9,0.230,42,48,Elite Enforcer,Spurs,0.8,2.4
'07 Spurs,Tony Parker,PG,20,18.6,3.2,5.5,27.4,57.2,0.185,42,30,Elite Transition Maestro,Spurs,1.1,0.1
'07 Suns,Boris Diaw,PF,12,9.7,4.3,4.8,15.4,57.0,0.097,37,32,Secondary Playmaker,Suns,0.4,0.5
'07 Suns,Leandro Barbosa,PG,10,18.1,2.7,4.0,23.4,59.5,0.151,37,26,Transition Maestro,Suns,1.2,0.2
'07 Warriors,Baron Davis,PG,19,20.1,4.4,8.1,26.5,53.0,0.139,42,34,Elite Transition Maestro,Warriors,2.1,0.5
'07 Warriors,Jason Richardson,SG,20,16.0,5.1,3.4,22.3,51.2,0.085,38,30,Elite Transition Maestro,Warriors,1.1,0.6
'07 Warriors,Matt Barnes,SF,10,9.8,4.6,2.1,18.5,54.7,0.099,28,38,3&D Wing,Warriors,1.0,0.5
'07 Bulls,Kirk Hinrich,PG,12,16.6,3.4,6.3,21.6,55.9,0.171,30,38,Floor General,Bulls,1.3,0.3
'07 Bulls,Luol Deng,SF,14,18.8,7.1,2.5,22.2,56.0,0.176,32,34,Glue Guy,Bulls,1.2,0.6
'07 Wizards,Antawn Jamison,PF,14,19.8,8.0,1.9,22.8,54.5,0.123,32,28,Stretch Big,Wizards,1.1,0.5
'07 Wizards,Caron Butler,SF,13,19.1,7.4,3.7,23.1,53.7,0.103,30,34,Glue Guy,Wizards,2.1,0.3
'07 Bucks,Charlie Villanueva,PF,8,11.8,5.8,0.9,21.8,54.7,0.085,26,24,Stretch Big,Bucks,0.6,0.3
'08 Blazers,LaMarcus Aldridge,PF,18,17.8,7.6,1.6,25.3,52.3,0.113,38,34,Post Scorer,Blazers,0.7,1.2
'08 Cavaliers,Ben Wallace,C,9,4.0,7.9,1.0,9,44.0,0.080,22,46,Enforcer,Cavaliers,1,1.7
'08 Celtics,Eddie House,PG,4,7.5,2.1,1.9,19.6,53.4,0.127,32,25,Off-Ball Sniper,Celtics,0.8,0.1
'08 Celtics,James Posey,SF,8,7.4,4.4,1.5,13.5,58.7,0.164,32,38,3&D Wing,Celtics,1.0,0.3
'08 Celtics,Kevin Garnett,PF/C,27,18.8,9.2,3.4,25.5,58.8,0.265,39,49,Elite Enforcer,Celtics,1.4,1.3
'08 Celtics,Leon Powe,PF,4,7.9,4.1,0.3,22.8,62.9,0.256,17,23,Enforcer,Celtics,0.3,0.3
'08 Celtics,Paul Pierce,SF,24,19.6,5.1,4.5,24.8,59.9,0.207,39,38,Shot Creator,Celtics,1.3,0.5
'08 Celtics,Rajon Rondo,PG,15,10.6,4.2,5.1,18.9,51.5,0.150,33,38,Elite Playmaker,Celtics,1.7,0.2
'08 Celtics,Ray Allen,SG,22,17.4,3.7,3.1,21.6,58.4,0.177,40,28,Off-Ball Sniper,Celtics,0.9,0.2
'08 Celtics,Tony Allen,SG,10,6.6,2.2,1.5,19.6,52.7,0.093,28,48,Elite Lockdown Defender,Celtics,0.8,0.3
'08 Hawks,Mike Bibby,PG,14,14.1,3.2,6.5,21.5,52.6,0.076,36,28,Secondary Playmaker,Hawks,1.1,0.1
'08 Hornets,Chris Paul,PG,27,21.1,4.0,11.6,25.7,57.6,0.284,46,46,Elite Playmaker,Hornets,2.7,0.1
'08 Hornets,David West,PF,15,20.6,8.9,2.3,26.3,53.5,0.140,36,36,Post Scorer,Hornets,0.8,1.3
'08 Hornets,Jannero Pargo,PG,7,8.1,1.6,2.4,24.2,46.8,0.037,30,26,Shot Creator,Hornets,0.6,0.1
'08 Hornets,Morris Peterson,SG,10,8.0,2.7,0.9,15.4,54.9,0.101,32,32,3&D Wing,Hornets,0.6,0.1
'08 Jazz,Deron Williams,PG,25,18.8,3.0,10.5,23.1,59.5,0.177,44,34,Elite Playmaker,Jazz,1.1,0.3
'08 Magic,Hedo Turkoglu,SF,17,19.5,5.7,5.0,24.8,57.6,0.143,41,32,Secondary Playmaker,Magic,0.9,0.3
'08 Magic,Rashard Lewis,PF,18,18.2,5.4,2.4,20.7,59.1,0.153,40,32,Stretch Big,Magic,1.2,0.5
'08 Nuggets,Kenyon Martin,PF,12,12.4,6.5,1.3,17.4,55.3,0.111,28,40,Enforcer,Nuggets,1.2,1.2
'08 Raptors,Andrea Bargnani,C,2,10.2,3.7,1.1,22.5,49.5,0.036,24,16,Stretch Big,Raptors,0.3,0.5
'08 Spurs,Manu Ginobili,SG,24,19.5,4.8,4.5,28.7,61.2,0.232,37,36,Elite Shot Creator,Spurs,1.5,0.4
'08 Spurs,Tony Parker,PG,19,18.8,3.2,6.0,28.2,54.2,0.146,40,32,Elite Transition Maestro,Spurs,0.8,0.1
'08 Timberwolves,Randy Foye,SG,11,13.1,3.3,4.2,20.4,52.0,0.042,34,28,Shot Creator,Timberwolves,0.9,0.1
'08 Warriors,Monta Ellis,SG,16,20.2,5.0,3.9,21.7,58.0,0.140,41,30,Transition Maestro,Warriors,1.5,0.3
'08 Warriors,Stephen Jackson,SG,14,20.1,4.4,4.1,23.1,53.6,0.077,35,32,Shot Creator,Warriors,1.3,0.4
'08 Knicks,Zach Randolph,PF,11,17.6,10.3,2.0,27.4,51.3,0.063,30,24,Post Scorer,Knicks,0.9,0.2
'08 Raptors,Anthony Parker,SG,8,12.5,4.1,2.2,17.4,58.0,0.113,26,32,3&D Wing,Raptors,1.0,0.2
'08 Raptors,Jose Calderon,PG,11,11.2,2.9,8.3,16.8,60.7,0.197,33,26,Elite Playmaker,Raptors,1.1,0.1
'08 SuperSonics,Kevin Durant,SF,14,20.3,4.4,2.4,28.1,51.9,0.040,32,24,Elite Shot Creator,Sonics,1.0,0.9
'08 SuperSonics,Nick Collison,PF,7,9.8,9.4,1.4,16.2,53.7,0.098,22,34,Glue Guy,Sonics,0.6,0.8
'09 Cavaliers,Anderson Varejao,C,10,8.6,7.2,1.0,14.2,56.5,0.166,26,38,Enforcer,Cavaliers,0.9,0.8
'09 Cavaliers,Antawn Jamison,PF,13,17.0,7.5,2.0,23,53.0,0.090,35,28,Post Scorer,Cavaliers,1.1,0.5
'09 Cavaliers,Delonte West,SG,8,11.7,3.2,3.5,16.7,55.9,0.142,35,34,3&D Wing,Cavaliers,1.5,0.2
'09 Cavs,LeBron James,SF/PF/PG,30,28.4,7.6,7.2,33.8,59.1,0.318,49,48,Generational Playmaker,Cavaliers,1.7,1.1
'09 Cavaliers,Mo Williams,PG,14,17.8,3.4,4.1,23.4,58.8,0.165,38,26,Shot Creator,Cavaliers,0.9,0.1
'09 Celtics,Paul Pierce,SF,22,20.5,5.6,3.6,25.4,58.2,0.164,41,36,Shot Creator,Celtics,1.0,0.3
'09 Hawks,Joe Johnson,SG,20,21.4,4.4,5.8,26.6,53.4,0.116,40,32,Shot Creator,Hawks,1.1,0.2
'09 Hawks,Marvin Williams,SF,12,13.9,6.3,1.3,18.2,56.9,0.140,32,32,3&D Wing,Hawks,0.9,0.6
'09 Bobcats,Gerald Wallace,SF,13,16.6,7.8,2.7,20.5,58.5,0.172,34,40,Lockdown Defender,Hornets,1.7,0.9
'09 Bobcats,Raymond Felton,PG,12,14.2,3.8,6.7,21.9,48.3,0.066,34,28,Secondary Playmaker,Hornets,1.5,0.4
'09 Kings,Kevin Martin,SG,17,24.6,3.6,2.7,27.4,60.1,0.117,42,22,Elite Shot Creator,Kings,1.2,0.2
'09 Knicks,Nate Robinson,PG,10,17.2,3.9,4.1,25.6,54.9,0.128,34,24,Shot Creator,Knicks,1.3,0.1
'09 Lakers,Derek Fisher,PG,9,9.9,2.3,3.2,14.7,54.6,0.123,28,32,3&D Wing,Lakers,1.2,0.1
'09 Lakers,Kobe Bryant,SG,27,26.8,5.2,4.9,32.2,56.1,0.206,44,38,Elite Shot Creator,Lakers,1.5,0.5
'09 Lakers,Lamar Odom,PF,16,11.3,8.2,2.6,18.1,54.2,0.143,34,38,Secondary Playmaker,Lakers,1.0,1.3
'09 Lakers,Pau Gasol,PF/C,24,18.9,9.6,3.5,20.4,61.7,0.223,37,38,Elite Post Scorer,Lakers,0.6,1.0
'09 Lakers,Shannon Brown,SF,8,8.2,2.6,1.4,14,53.5,0.085,28,32,3&D Wing,Lakers,0.5,0.2
'09 Magic,Courtney Lee,SG,6,8.4,2.3,1.2,15.5,55.6,0.108,30,32,3&D Wing,Magic,1.0,0.2
'09 Magic,Dwight Howard,C,22,20.6,13.8,1.4,26.1,60.0,0.234,38,49,Elite Enforcer,Magic,1.0,2.9
'09 Magic,Hedo Turkoglu,SF,12,16.8,5.3,4.9,23,54.1,0.125,38,34,Secondary Playmaker,Magic,0.8,0.2
'09 Magic,Jameer Nelson,PG,14,16.7,3.5,5.4,23.2,61.2,0.220,36,29,Secondary Playmaker,Magic,1.2,0.1
'09 Magic,Mickael Pietrus,SG,10,9.4,3.3,1.2,18.4,53.8,0.108,28,38,3&D Wing,Magic,0.6,0.4
'09 Magic,Rashard Lewis,PF,15,17.7,5.7,2.6,22,58.0,0.160,40,36,Off-Ball Sniper,Magic,1.0,0.6
'09 Nuggets,Carmelo Anthony,SF,25,22.8,6.8,3.4,31.5,53.2,0.105,47,30,Elite Shot Creator,Nuggets,1.1,0.4
'09 Rockets,Luis Scola,PF,12,12.7,8.8,1.5,19.3,57.2,0.165,34,28,Post Scorer,Rockets,0.8,0.1
'09 Spurs,Manu Ginobili,SG,20,15.5,4.5,3.6,27.2,59.4,0.203,39,33,Shot Creator,Spurs,1.5,0.4
'09 Spurs,Tim Duncan,PF/C,19,19.3,10.7,3.5,28.5,54.9,0.191,38,46,Elite Enforcer,Spurs,0.5,1.7
'09 Thunder,Robert Swift,C,1,3.3,3.4,0.3,11.1,55.1,0.104,10,20,Enforcer,Thunder,0.2,0.7
'09 Warriors,Anthony Randolph,PF,2,7.9,5.8,0.8,21.7,50.6,0.069,24,22,Enforcer,Warriors,0.7,1.2
'09 Knicks,David Lee,C,13,16.0,11.7,2.1,19.2,59.0,0.154,28,26,Rim Runner,Knicks,1.0,0.3
'10 Trail Blazers,Greg Oden,C,1,6.2,5.1,0.5,16,55.0,0.060,18,28,Enforcer,Blazers,0.5,2.3
'10 Cavaliers,Mo Williams,PG,16,15.8,3.0,5.3,22,58.0,0.136,38,28,Secondary Playmaker,Cavaliers,1.0,0.3
'10 Cavaliers,Zydrunas Ilgauskas,C,8,7.4,5.4,0.8,19,49.1,0.088,34,38,Post Scorer,Cavaliers,0.2,0.8
'10 Grizzlies,Hasheem Thabeet,C,1,3.1,3.6,0.2,10.7,60.5,0.109,10,26,Enforcer,Grizzlies,0.2,1.3
'10 Hawks,Jamal Crawford,SG,14,18.0,2.5,3.0,25.8,57.3,0.143,38,24,Shot Creator,Hawks,0.8,0.2
'10 Hawks,Joe Johnson,SG,21,21.3,4.6,4.9,26.3,53.8,0.140,40,32,Shot Creator,Hawks,1.1,0.1
'10 Hornets,David West,PF,14,19.0,7.5,3.0,24,56.0,0.122,35,34,Post Scorer,Hornets,0.9,0.7
'10 Lakers,Metta World Peace,SF,14,11.0,4.3,3.0,16.2,51.4,0.098,28,48,Elite Lockdown Defender,Lakers,1.4,0.3
'10 Lakers,Pau Gasol,PF/C,22,18.3,11.3,3.4,21.4,59.3,0.220,39,38,Elite Post Scorer,Lakers,0.6,1.7
'10 Magic,Dwight Howard,C,26,18.3,13.2,1.8,23.9,63.0,0.223,40,49,Elite Enforcer,Magic,0.9,2.8
'10 Magic,Jason Williams,PG,9,6.0,1.5,3.6,14.5,55.5,0.127,30,26,Secondary Playmaker,Magic,0.6,0.0
'10 Magic,Rashard Lewis,PF,14,14.1,4.4,1.5,19.4,57.3,0.132,38,30,Stretch Big,Magic,1.1,0.4
'10 Magic,Vince Carter,SG/SF,16,16.6,3.9,3.1,25.2,54.1,0.154,38,30,Shot Creator,Magic,0.7,0.2
'10 Nuggets,Chauncey Billups,PG,18,19.5,3.1,5.6,24.3,60.1,0.182,38,36,Secondary Playmaker,Nuggets,1.1,0.1
'10 Nuggets,Nene,PF,14,13.8,7.6,2.5,16.5,63.1,0.188,34,36,Post Scorer,Nuggets,1.4,1.0
'10 Suns,Amar'e Stoudemire,PF/C,20,23.1,8.9,1.0,27.3,61.5,0.181,42,29,Elite Rim Runner,Suns,0.6,1.0
'10 Wizards,Gilbert Arenas,PG,17,22.6,4.2,7.2,31.9,51.1,0.072,42,24,Elite Shot Creator,Wizards,1.3,0.3
'11 Bulls,Derrick Rose,PG,26,25.0,4.1,7.7,32.2,55.0,0.208,45,34,Heliocentric Playmaker,Bulls,1.0,0.6
'11 Bulls,Joakim Noah,C,14,11.7,10.4,2.2,16.8,57.9,0.205,28,44,Two-Way Anchor,Bulls,1.0,1.5
'11 Bulls,Taj Gibson,PF,8,7.1,5.7,0.7,16.8,50.2,0.143,26,38,Enforcer,Bulls,0.5,1.3
'11 Cavaliers,Mo Williams,PG,14,13.3,2.7,7.1,26,47.1,-0.005,37,26,Secondary Playmaker,Cavaliers,0.9,0.3
'11 Grizzlies,Zach Randolph,PF,18,20.1,12.2,2.2,25,55.2,0.185,42,33,Post Scorer,Grizzlies,0.8,0.3
'11 Hornets,Chris Paul,PG,24,15.9,4.1,9.8,21.1,57.8,0.232,44,40,Elite Playmaker,Hornets,2.4,0.1
'11 Magic,Hedo Turkoglu,SF,10,11.4,4.6,5.1,16.6,55.0,0.142,34,28,Secondary Playmaker,Magic,1.0,0.4
'11 Magic,Jameer Nelson,PG,12,13.1,3.0,6.0,22,54.8,0.136,35,28,Secondary Playmaker,Magic,1.0,0.0
'11 Mavericks,Brian Cardinal,PF,4,2.6,1.1,0.7,9.5,67.2,0.132,24,28,Glue Guy,Mavericks,0.4,0.1
'11 Mavericks,DeShawn Stevenson,SG,7,5.3,1.5,1.1,15.9,54.9,0.074,30,40,Lockdown Defender,Mavericks,0.3,0.1
'11 Mavericks,Dirk Nowitzki,PF,27,23.0,7.0,2.6,28.2,61.2,0.213,47,38,Stretch Big,Mavericks,0.5,0.6
'11 Mavs,J.J. Barea,PG,7,9.5,2.0,3.9,23.9,53.5,0.093,32,26,Role Player,Mavericks,0.4,0.0
'11 Mavericks,Jason Kidd,PG,14,7.9,4.4,8.2,14.3,50.0,0.116,31,40,Elite Playmaker,Mavericks,1.7,0.4
'11 Mavericks,Jason Terry,SG,10,15.8,1.9,4.1,24.7,54.5,0.100,38,34,Off-Ball Sniper,Mavericks,1.1,0.2
'11 Mavericks,Peja Stojakovic,SF/PF,8,8.6,2.6,0.9,18.7,56.3,0.118,35,26,Off-Ball Sniper,Mavericks,0.4,0.1
'11 Mavericks,Shawn Marion,SF/PF,19,12.5,6.9,1.4,21.5,55.1,0.120,38,44,Elite 3&D Wing,Mavericks,0.9,0.6
'11 Mavericks,Tyson Chandler,C,19,10.1,9.4,0.4,14.2,69.7,0.218,32,46,Elite Rim Runner,Mavericks,0.5,1.1
'11 Thunder,James Harden,SG/PG,14,12.2,3.1,2.1,19.5,59.8,0.156,34,28,Off-Ball Sniper,Thunder,1.1,0.3
'11 Thunder,Serge Ibaka,PF,15,9.9,7.6,0.3,15.7,57.9,0.164,32,46,Elite Enforcer,Thunder,0.4,2.4
'11 Timberwolves,Jonny Flynn,PG,1,5.3,1.5,3.4,18.5,44.4,-0.064,18,16,Secondary Playmaker,Timberwolves,0.6,0.1
'12 76ers,Andre Iguodala,SF,18,12.4,6.1,5.5,17.7,53.7,0.158,36,44,Elite Lockdown Defender,76ers,1.7,0.5
'12 Bobcats,Bismack Biyombo,C,8,5.2,5.8,0.4,13.1,48.0,0.019,18,42,Rim Runner,Hornets,0.3,1.8
'12 Bucks,Brandon Jennings,PG,14,19.1,3.4,5.5,25.9,51.4,0.114,37,26,Shot Creator,Bucks,1.6,0.3
'12 Bucks,Luc Richard Mbah a Moute,SF,9,7.7,5.3,0.7,15.1,54.4,0.112,24,40,3&D Wing,Bucks,0.9,0.5
'12 Bulls,Luol Deng,SF,17,15.3,6.5,2.9,19.8,50.0,0.132,36,42,3&D Wing,Bulls,1.0,0.7
'10 Celtics,Glen Davis,PF,8,6.3,3.8,0.6,19.7,50.0,0.084,26,28,Post Scorer,Celtics,0.4,0.3
'12 Celtics,Kevin Garnett,PF/C,18,15.8,8.2,2.9,24.9,55.0,0.178,35,46,Two-Way Anchor,Celtics,0.9,1.0
'12 Celtics,Paul Pierce,SF,19,19.4,5.2,4.5,28.1,56.7,0.161,40,34,Shot Creator,Celtics,1.1,0.4
'12 Celtics,Rajon Rondo,PG,17,11.9,4.8,11.7,20.7,48.3,0.121,40,38,Elite Playmaker,Celtics,1.8,0.1
'12 Celtics,Ray Allen,SG,16,14.2,3.1,2.4,18.6,60.7,0.145,36,32,Off-Ball Sniper,Celtics,1.1,0.2
'12 Clippers,Caron Butler,SF,12,12.0,3.7,1.2,20.4,50.1,0.059,35,36,3&D Wing,Clippers,0.8,0.1
'12 Clippers,Chauncey Billups,PG,13,10.5,2.7,3.9,18,56.5,0.115,36,34,Secondary Playmaker,Clippers,0.7,0.1
'12 Grizzlies,Marc Gasol,C,22,14.6,8.9,3.1,19.1,54.1,0.166,39,44,Elite Post Scorer,Grizzlies,1.0,1.9
'12 Grizzlies,Mike Conley,PG,17,12.7,2.5,6.5,18.3,52.3,0.141,40,42,Secondary Playmaker,Grizzlies,2.2,0.2
'12 Grizzlies,Rudy Gay,SF,20,19.0,6.4,2.3,25.1,52.1,0.120,43,34,Elite Shot Creator,Grizzlies,1.5,0.8
'12 Grizzlies,Tony Allen,SG,11,9.8,4.0,1.4,18.4,54.1,0.131,24,49,Elite Lockdown Defender,Grizzlies,1.8,0.6
'12 Knicks,Jeremy Lin,PG,10,14.6,3.1,6.2,28.1,55.2,0.140,36,26,Shot Creator,Knicks,1.6,0.3
'12 Knicks,Tyson Chandler,C,17,11.3,9.9,0.9,13,70.8,0.220,32,46,Two-Way Anchor,Knicks,0.9,1.4
'12 Knicks,Steve Novak,SF/PF,7,8.8,1.9,0.2,16.2,68.4,0.181,30,22,Elite Off-Ball Sniper,Knicks,0.3,0.2
'12 Lakers,Kobe Bryant,SG,25,27.9,5.4,4.6,35.7,52.7,0.132,46,38,Elite Shot Creator,Lakers,1.2,0.3
'12 Lakers,Andrew Bynum,C,20,18.7,11.8,1.4,23.8,59.4,0.183,37,39,Elite Post Scorer,Lakers,0.5,1.9
'12 Pacers,Danny Granger,SF,16,18.7,5.0,1.8,25.9,54.2,0.155,38,32,Shot Creator,Pacers,1.0,0.6
'12 Pacers,Darren Collison,PG,11,10.4,3.1,4.8,17,52.6,0.098,34,28,Secondary Playmaker,Pacers,0.8,0.2
'12 Suns,Wesley Johnson,SF,1,6.5,3.0,0.9,16,48.0,0.030,18,22,3&D Wing,Suns,0.7,0.4
'12 Thunder,James Harden,SG/PG,15,16.8,4.1,3.7,21.6,66.0,0.230,38,30,Shot Creator,Thunder,1.0,0.2
'12 Thunder,Kendrick Perkins,C,9,5.1,6.6,1.2,11.1,52.8,0.056,20,44,Enforcer,Thunder,0.4,1.1
'12 Thunder,Kevin Durant,SF/PF,27,28.0,8.0,3.5,31.3,61.0,0.230,45,36,Elite Shot Creator,Thunder,1.3,1.2
'12 Thunder,Nick Collison,PF,6,4.5,4.3,1.3,10,62.2,0.130,26,38,Glue Guy,Thunder,0.5,0.4
'12 Thunder,Russell Westbrook,PG/SG,24,23.6,4.6,5.5,32.7,53.8,0.163,44,30,Heliocentric Playmaker,Thunder,1.7,0.3
'12 Thunder,Serge Ibaka,PF,18,9.1,7.5,0.4,15.7,55.6,0.167,30,45,Elite Enforcer,Thunder,0.5,3.7
'12 Wizards,Jan Vesely,PF,1,4.7,4.4,0.8,12.7,54.4,0.076,12,22,Rim Runner,Wizards,0.7,0.6
'13 Celtics,Kevin Garnett,PF/C,17,14.8,7.8,2.3,24.5,53.5,0.133,34,46,Two-Way Anchor,Celtics,1.1,0.9
'13 Clippers,Caron Butler,SF,10,10.4,2.9,1.0,20.2,53.5,0.091,34,38,3&D Wing,Clippers,0.7,0.1
'13 Grizzlies,Mike Conley,PG,18,14.6,2.8,6.1,21,54.9,0.172,38,42,Floor General,Grizzlies,2.2,0.3
'13 Grizzlies,Tony Allen,SG,10,8.9,4.6,1.2,17.8,48.9,0.115,25,49,Elite Lockdown Defender,Grizzlies,1.5,0.6
'13 Grizzlies,Zach Randolph,PF,17,15.4,11.2,1.4,23.1,50.6,0.145,40,34,Post Scorer,Grizzlies,0.8,0.4
'13 Hawks,Al Horford,C/PF,17,17.4,10.2,3.2,21.8,56.0,0.153,33,40,Two-Way Anchor,Hawks,1.1,1.1
'13 Heat,Chris Andersen,C,4,4.9,4.1,0.4,14.4,63.1,0.207,18,28,Rim Runner,Heat,0.4,1.0
'13 Heat,Chris Bosh,PF/C,20,16.6,6.8,1.7,22.7,59.2,0.175,39,39,Stretch Big,Heat,0.9,1.4
'13 Heat,Dwyane Wade,SG/PG,24,21.2,5.0,5.1,29.5,57.1,0.192,42,38,Shot Creator,Heat,1.9,0.8
'13 Heat,LeBron James,SF/PF/PG,30,26.8,8.0,7.3,30.2,64.0,0.322,50,50,Generational Playmaker,Heat,1.7,0.9
'13 Heat,Mario Chalmers,PG,8,8.6,2.2,3.5,16.1,57.6,0.120,30,40,3&D Wing,Heat,1.5,0.2
'13 Heat,Mike Miller,SF,3,4.8,2.7,1.7,14.4,59.6,0.137,32,28,Off-Ball Sniper,Heat,0.4,0.1
'13 Heat,Norris Cole,PG,4,5.6,1.6,2.1,17,48.3,0.019,34,38,3&D Wing,Heat,0.7,0.1
'13 Heat,Ray Allen,SG,13,10.9,2.7,1.7,19.3,59.9,0.126,38,30,Off-Ball Sniper,Heat,0.8,0.2
'13 Heat,Shane Battier,SF,10,6.6,2.3,1.0,11,62.3,0.119,30,39,3&D Wing,Heat,0.6,0.8
'13 Heat,Udonis Haslem,PF,8,3.9,5.4,0.5,10.7,53.5,0.108,28,38,Enforcer,Heat,0.4,0.2
'13 Bobcats,Bismack Biyombo,C,1,4.8,7.3,0.4,10.2,47.2,0.031,12,40,Enforcer,Hornets,0.4,1.8
'13 Jazz,Alec Burks,SG,12,7.0,2.3,1.4,20.7,50.7,0.044,33,28,Shot Creator,Jazz,0.5,0.2
'13 Knicks,Carmelo Anthony,SF,27,28.7,6.9,2.6,35.6,56.0,0.184,47,30,Elite Shot Creator,Knicks,0.8,0.5
'13 Knicks,J.R. Smith,SG,13,18.1,5.3,2.7,26.5,52.2,0.120,38,32,Shot Creator,Knicks,1.3,0.3
'13 Magic,Arron Afflalo,SG,14,16.5,3.7,3.2,22.5,52.7,0.042,36,30,Shot Creator,Magic,0.6,0.2
'13 Nuggets,Kenneth Faried,PF,13,11.5,9.2,1.0,17.7,57.3,0.167,28,34,Rim Runner,Nuggets,1.0,1.0
'13 Nuggets,Ty Lawson,PG,16,16.7,2.7,6.9,22.3,54.9,0.141,38,28,Elite Transition Maestro,Nuggets,1.5,0.1
'13 Rockets,Royce White,PF,1,0.5,0.8,0.5,15,40.0,0.000,10,16,Enforcer,Rockets,0,0
'13 Suns,Goran Dragic,PG,16,14.7,3.1,7.4,21.7,54.0,0.106,40,28,Transition Maestro,Suns,1.6,0.3
'13 Thunder,Serge Ibaka,PF,18,13.2,7.7,0.5,18.1,61.2,0.181,36,48,Elite Enforcer,Thunder,0.4,3.0
'13 Kings,Isaiah Thomas,PG,10,13.9,2.0,4.0,23,57.4,0.114,28,20,Shot Creator,Kings,0.8,0.0
'14 Trail Blazers,LaMarcus Aldridge,PF,22,23.2,11.1,2.6,29.8,50.7,0.144,42,36,Elite Post Scorer,Blazers,0.9,1.0
'14 Blazers,Wesley Matthews,SG,14,16.4,3.5,2.4,19.6,58.8,0.142,36,38,3&D Wing,Blazers,0.9,0.2
'14 Bulls,Carlos Boozer,PF,14,13.7,8.3,1.6,26.3,48.9,0.076,36,28,Post Scorer,Bulls,0.7,0.3
'14 Bulls,Joakim Noah,C,19,12.6,11.3,5.4,18.7,53.1,0.190,34,48,Two-Way Anchor,Bulls,1.2,1.5
'14 Cavaliers,Anthony Bennett,PF,1,4.2,3.0,0.3,20.3,42.5,-0.028,14,18,Enforcer,Cavaliers,0.4,0.2
'14 Clippers,Blake Griffin,PF,21,24.1,9.5,3.9,29,58.3,0.205,43,34,Elite Post Scorer,Clippers,1.2,0.6
'14 Grizzlies,Marc Gasol,C,21,14.6,7.2,3.6,21.7,52.6,0.137,40,44,Elite Post Scorer,Grizzlies,1.0,1.3
'14 Grizzlies,Zach Randolph,PF,16,17.4,10.1,2.5,26.1,51.0,0.113,40,30,Post Scorer,Grizzlies,0.7,0.3
'14 Jazz,Trey Burke,PG,2,12.8,3.0,5.7,21.8,47.3,0.020,24,18,Shot Creator,Jazz,0.6,0.1
'14 Mavs,Monta Ellis,SG,16,19.0,3.6,5.7,26,53.2,0.078,38,28,Transition Maestro,Mavericks,1.7,0.3
'14 Pacers,David West,PF,14,14.0,6.8,2.8,21.9,53.3,0.157,38,42,Post Scorer,Pacers,0.8,0.9
'14 Pacers,George Hill,PG,13,10.3,3.7,3.5,14.8,56.3,0.154,35,35,Secondary Playmaker,Pacers,1.0,0.3
'14 Pacers,Paul George,SF/SG,22,21.7,6.8,3.5,28.3,55.5,0.178,41,44,Elite 3&D Wing,Pacers,1.9,0.3
'14 Pacers,Roy Hibbert,C,14,10.8,6.6,1.1,19.4,49.9,0.108,30,41,Elite Enforcer,Pacers,0.4,2.2
'14 Raptors,Terrence Ross,SG,11,10.9,3.1,1.0,18.6,55.3,0.094,33,28,Off-Ball Sniper,Raptors,0.8,0.3
'14 Rockets,Chandler Parsons,SF,14,16.6,5.5,4.0,19.3,56.5,0.131,36,30,3&D Wing,Rockets,1.2,0.4
'14 Rockets,Omer Asik,C,10,5.8,7.9,0.5,13.8,57.0,0.121,26,36,Enforcer,Rockets,0.3,0.8
'14 Spurs,Boris Diaw,PF,14,9.1,4.1,2.8,17,57.8,0.120,38,38,Secondary Playmaker,Spurs,0.6,0.4
'14 Spurs,Danny Green,SG,12,9.1,3.4,1.5,16.7,58.0,0.122,36,42,3&D Wing,Spurs,1.0,0.9
'14 Spurs,Kawhi Leonard,SF,18,12.8,6.2,2.0,18.3,60.2,0.193,39,48,Elite Lockdown Defender,Spurs,1.7,0.8
'14 Spurs,Marco Belinelli,SG,10,11.4,2.8,2.2,19,60.5,0.140,35,28,Off-Ball Sniper,Spurs,0.6,0.1
'14 Spurs,Matt Bonner,PF,6,3.2,2.1,0.5,12.1,58.2,0.123,28,26,Stretch Big,Spurs,0.2,0.2
'14 Spurs,Patty Mills,PG,6,10.2,2.1,1.8,22.6,58.8,0.175,35,27,Off-Ball Sniper,Spurs,0.8,0.1
'14 Spurs,Tiago Splitter,C,5,8.2,6.2,1.5,17.7,57.2,0.163,32,40,Rim Runner,Spurs,0.5,0.5
'14 Suns,Goran Dragic,PG,18,20.3,3.2,5.9,24.5,60.4,0.186,43,32,Elite Transition Maestro,Suns,1.4,0.3
'14 Thunder,Kevin Durant,SF/PF,29,32.0,7.4,5.5,33,63.5,0.295,47,38,Elite Shot Creator,Thunder,1.3,0.7
'14 Thunder,Reggie Jackson,PG,11,13.1,3.9,4.1,22.6,52.7,0.104,36,28,Secondary Playmaker,Thunder,1.1,0.1
'14 Timberwolves,Kevin Love,PF,26,26.1,12.5,4.4,28.8,59.1,0.245,44,31,Stretch Big,Timberwolves,0.8,0.5
'14 Warriors,David Lee,PF,15,18.2,9.3,2.1,24.3,56.6,0.160,38,30,Post Scorer,Warriors,0.7,0.4
'14 Wizards,John Wall,PG,22,19.3,4.1,8.8,27.4,52.4,0.128,40,36,Elite Playmaker,Wizards,1.8,0.5
'14 Nets,Paul Pierce,PF,11,13.5,4.6,2.4,22.4,59.5,0.119,28,30,Off-Ball Sniper,Nets,1.1,0.4
'15 Trail Blazers,Nicolas Batum,SF,14,9.4,5.9,4.8,14.6,51.6,0.105,33,32,3&D Wing,Blazers,1.1,0.6
'15 Cavaliers,Kyrie Irving,PG/SG,22,21.7,3.2,5.2,26.2,58.3,0.183,42,28,Elite Shot Creator,Cavaliers,1.5,0.3
'15 Clippers,Blake Griffin,PF,19,21.9,7.6,5.3,28.4,55.1,0.183,42,34,Elite Post Scorer,Clippers,0.9,0.5
'15 Clippers,Chris Paul,PG,29,19.1,4.6,10.2,23.7,59.6,0.270,42,40,Elite Playmaker,Clippers,1.9,0.2
'15 Clippers,DeAndre Jordan,C,19,11.5,15.0,0.7,13.6,63.8,0.217,22,44,Rim Runner,Clippers,1.0,2.2
'15 Hawks,Jeff Teague,PG,14,15.9,2.5,7.0,25.3,56.6,0.166,37,30,Floor General,Hawks,1.7,0.4
'15 Hawks,Kyle Korver,SG,13,12.1,4.1,2.6,14.4,69.9,0.148,42,34,Elite Off-Ball Sniper,Hawks,0.7,0.6
'15 Kings,Rudy Gay,SF,15,21.1,5.9,3.7,27,55.6,0.122,37,30,Shot Creator,Kings,1.0,0.6
'15 Magic,Tobias Harris,SF,14,17.1,6.3,1.8,22.5,55.1,0.098,36,30,Shot Creator,Magic,1.0,0.5
'15 Pacers,C.J. Miles,SF,10,13.5,3.1,1.1,23.9,52.5,0.093,34,30,Off-Ball Sniper,Pacers,0.9,0.4
'15 Pelicans,Anthony Davis,PF/C,25,24.4,10.2,2.2,27.8,59.1,0.274,42,44,Elite Enforcer,Pelicans,1.5,2.9
'15 Pelicans,Ryan Anderson,PF,14,13.7,4.8,0.9,23.4,52.4,0.100,36,26,Stretch Big,Pelicans,0.5,0.3
'15 Suns,Goran Dragic,PG,17,16.2,3.6,4.1,21.5,57.3,0.111,40,28,Transition Maestro,Suns,1.0,0.2
'15 Warriors,Andre Iguodala,SF,12,7.8,3.3,3.0,13.3,55.3,0.117,32,42,Glue Guy,Warriors,1.2,0.3
'15 Warriors,Klay Thompson,SG,22,21.7,3.2,2.9,27.6,59.1,0.172,41,40,Elite Off-Ball Sniper,Warriors,1.1,0.8
'15 Warriors,Shaun Livingston,PG,9,5.9,2.3,3.3,15.9,52.9,0.107,33,34,Role Player,Warriors,0.6,0.3
'16 Blazers,CJ McCollum,SG,16,20.8,3.2,4.3,27.1,54.4,0.104,39,28,Shot Creator,Blazers,1.2,0.3
'16 Bulls,Jimmy Butler,SF/SG,20,20.9,5.3,4.8,24.4,56.2,0.177,39,40,Elite 3&D Wing,Bulls,1.6,0.6
'16 Cavs,Channing Frye,PF,7,7.5,3.6,1.0,18.3,58.6,0.157,29,26,Stretch Big,Cavaliers,0.3,0.3
'16 Cavs,Iman Shumpert,SG,8,5.8,3.8,1.7,13.2,47.5,0.063,26,40,3&D Wing,Cavaliers,1.0,0.4
'16 Cavs,J.R. Smith,SG,10,12.4,2.8,1.7,18,54.2,0.111,36,40,3&D Wing,Cavaliers,1.1,0.3
'16 Cavs,Kevin Love,PF,17,16.0,9.9,2.4,23.4,55.3,0.169,42,32,Stretch Big,Cavaliers,0.8,0.5
'16 Cavs,Kyrie Irving,PG/SG,22,19.6,3.0,4.7,29.5,54.0,0.143,42,26,Shot Creator,Cavaliers,1.1,0.3
'16 Cavs,LeBron James,SF/PF/PG,29,25.3,7.4,6.8,31.4,58.8,0.242,49,46,Generational Playmaker,Cavaliers,1.4,0.6
'16 Cavs,Matthew Dellavedova,PG,5,7.5,2.1,4.4,15.9,52.7,0.098,30,38,Lockdown Defender,Cavaliers,0.6,0.1
'16 Cavs,Richard Jefferson,SF,4,5.5,1.7,0.8,13.4,58.5,0.099,28,32,3&D Wing,Cavaliers,0.4,0.2
'16 Cavs,Timofey Mozgov,C,6,6.3,4.4,0.4,16.1,59.3,0.133,20,32,Rim Runner,Cavaliers,0.3,0.8
'16 Cavs,Tristan Thompson,C,10,7.8,9.0,0.8,11.7,61.1,0.185,28,44,Enforcer,Cavaliers,0.5,0.6
'16 Celtics,Avery Bradley,SG,13,15.2,2.9,2.1,19.8,53.8,0.090,33,40,Lockdown Defender,Celtics,1.5,0.3
'16 Celtics,Isaiah Thomas,PG,17,22.2,3.0,6.2,29.6,56.2,0.177,40,20,Elite Shot Creator,Celtics,1.1,0.1
'16 Clippers,J.J. Redick,SG,13,16.3,1.9,1.4,22.6,63.2,0.154,36,26,Elite Off-Ball Sniper,Clippers,0.6,0.1
'16 Hornets,Jeremy Lin,PG,10,11.7,3.2,3.0,22.2,53.4,0.082,33,26,Shot Creator,Hornets,0.7,0.5
'16 Hornets,Spencer Hawes,C,9,6.0,4.3,1.9,17.1,50.8,0.090,30,28,Stretch Big,Hornets,0.4,0.5
'16 Kings,DeMarcus Cousins,C/PF,25,26.9,11.5,3.3,35.4,53.8,0.122,44,30,Elite Post Scorer,Kings,1.6,1.4
'16 Lakers,D'Angelo Russell,PG,2,13.2,3.4,3.3,24.1,50.7,0.001,26,16,Shot Creator,Lakers,1.2,0.2
'16 Nets,Brook Lopez,C,16,20.6,7.8,2.0,27.3,56.2,0.121,39,30,Post Scorer,Nets,0.8,1.7
'16 Pacers,Paul George,SF/SG,22,23.1,7.0,4.1,30.4,55.7,0.157,39,43,Elite 3&D Wing,Pacers,1.9,0.4
'16 Raptors,Bismack Biyombo,C,7,5.5,8.0,0.4,11.5,58.6,0.156,22,38,Rim Runner,Raptors,0.2,1.6
'16 Raptors,DeMar DeRozan,SG/SF,21,23.5,4.5,4.0,29.8,55.0,0.169,40,28,Shot Creator,Raptors,1.0,0.3
'16 Raptors,Kyle Lowry,PG,19,21.2,4.7,6.4,26.1,57.8,0.196,41,35,Floor General,Raptors,2.1,0.4
'16 Raptors,Patrick Patterson,PF,10,6.9,4.3,1.2,12.9,53.4,0.086,28,36,Stretch Big,Raptors,0.7,0.4
'16 Spurs,Boban Marjanovic,C,4,5.5,3.6,0.4,22.8,66.2,0.325,22,20,Post Scorer,Spurs,0.2,0.4
'16 Suns,Eric Bledsoe,PG,16,20.4,4.0,6.1,27.2,55.7,0.116,40,34,Elite Playmaker,Suns,2.0,0.6
'16 Suns,T.J. Warren,SF,13,11.0,3.1,0.9,19.9,54.9,0.101,36,28,Shot Creator,Suns,0.8,0.3
'16 Suns,Tyson Chandler,C,10,7.2,8.7,1.0,12.7,60.6,0.112,24,42,Rim Runner,Suns,0.5,0.7
'16 Timberwolves,Andrew Wiggins,SF,16,20.7,3.6,2.0,27.2,54.3,0.069,38,28,Shot Creator,Timberwolves,1.0,0.6
'16 Warriors,Andrew Bogut,C,14,5.4,7.0,2.3,11.4,62.3,0.180,28,46,Enforcer,Warriors,0.5,1.6
'16 Warriors,Draymond Green,PF/C,20,14.0,9.5,7.4,18.8,58.7,0.190,36,48,Floor General,Warriors,1.5,1.4
'16 Warriors,Harrison Barnes,SF,12,11.7,4.9,1.8,15.9,55.9,0.116,35,38,3&D Wing,Warriors,0.6,0.2
'16 Warriors,Klay Thompson,SG,24,22.1,3.8,2.1,26.3,59.7,0.144,43,43,Elite Off-Ball Sniper,Warriors,0.8,0.6
'16 Warriors,Shaun Livingston,PG,8,6.3,2.2,3.0,14.2,58.1,0.145,32,34,Role Player,Warriors,0.7,0.3
'16 Warriors,Stephen Curry,PG,30,30.1,5.4,6.7,32.6,66.9,0.318,51,31,Elite Off-Ball Sniper,Warriors,2.1,0.2
'16 Pistons,Kentavious Caldwell-Pope,SG,9,14.5,3.7,1.8,18.2,52.1,0.092,26,36,3&D Wing,Pistons,1.4,0.2
'16 Pistons,Marcus Morris,SF,8,14.1,5.1,2.5,18.4,53.1,0.091,26,30,Role Player,Pistons,0.8,0.3
'16 Pistons,Reggie Jackson,PG,12,18.8,3.2,6.2,29.1,53.5,0.136,32,26,Heliocentric Playmaker,Pistons,0.7,0.1
'17 Bucks,Greg Monroe,C,12,11.7,6.6,2.3,24.3,57.2,0.147,32,30,Post Scorer,Bucks,1.1,0.5
'17 Cavs,Deron Williams,PG,7,10.0,2.0,4.5,17,52.0,0.070,36,26,Secondary Playmaker,Cavaliers,0.7,0.1
'17 Cavs,Kyle Korver,SG,9,10.7,2.8,1.0,15.8,67.7,0.114,36,28,Off-Ball Sniper,Cavaliers,0.3,0.2
'17 Cavs,Kyrie Irving,PG/SG,23,25.2,3.2,5.8,30.8,58.0,0.170,42,26,Elite Shot Creator,Cavaliers,1.2,0.3
'17 Celtics,Avery Bradley,SG,12,16.3,6.1,2.2,21.9,54.8,0.081,32,40,Lockdown Defender,Celtics,1.2,0.2
'17 Celtics,Isaiah Thomas,PG,18,28.9,2.7,5.9,34,62.5,0.234,44,18,Elite Shot Creator,Celtics,0.9,0.2
'17 Celtics,Jaylen Brown,SF/SG,10,6.6,2.8,0.8,18.1,53.9,0.053,28,30,Role Player,Celtics,0.4,0.2
'17 Clippers,Austin Rivers,PG,10,12.0,2.2,2.8,20.3,54.5,0.059,33,30,Role Player,Clippers,0.6,0.1
'17 Clippers,Chris Paul,PG,22,18.1,5.0,9.2,24.4,61.4,0.264,40,36,Elite Playmaker,Clippers,2.0,0.1
'17 Jazz,Gordon Hayward,SF,20,21.9,5.4,3.5,27.6,59.5,0.199,40,36,Shot Creator,Jazz,1.0,0.3
'17 Nets,Timofey Mozgov,C,8,6.5,5.8,0.5,13,56.0,0.095,22,36,Rim Runner,Nets,0.4,0.9
'17 Pelicans,DeMarcus Cousins,C/PF,23,25.2,12.9,4.8,31,53.5,0.160,42,28,Elite Post Scorer,Pelicans,1.5,1.4
'17 Raptors,DeMar DeRozan,SG/SF,24,27.3,5.2,3.9,34.3,55.2,0.166,43,30,Elite Shot Creator,Raptors,1.1,0.2
'17 Raptors,P.J. Tucker,SF,8,5.0,6.0,1.5,10,52.0,0.065,24,42,3&D Wing,Raptors,1,0.4
'17 Rockets,Eric Gordon,SG,16,16.2,2.7,2.5,22.1,55.7,0.079,40,30,Off-Ball Sniper,Rockets,0.6,0.5
'17 Spurs,Kawhi Leonard,SF/PF,27,25.5,5.8,3.5,31.1,61.0,0.264,46,48,Elite Shot Creator,Spurs,1.8,0.7
'17 Thunder,Russell Westbrook,PG/SG,27,31.6,10.7,10.4,41.7,55.4,0.224,48,27,Heliocentric Playmaker,Thunder,1.6,0.4
'17 Timberwolves,Andrew Wiggins,SF,14,23.6,4.0,2.3,29,53.4,0.066,37,28,Shot Creator,Timberwolves,1.0,0.4
'17 Timberwolves,Karl-Anthony Towns,C/PF,21,25.1,12.3,2.7,27.5,61.8,0.201,42,28,Stretch Big,Timberwolves,0.7,1.3
'17 Warriors,Andre Iguodala,SF,12,7.6,4.0,3.4,11.2,62.4,0.167,32,42,Glue Guy,Warriors,1.0,0.5
'17 Warriors,David West,PF,4,4.6,3.0,2.2,17.9,57.1,0.148,30,36,Enforcer,Warriors,0.6,0.7
'17 Warriors,Draymond Green,PF/C,19,10.2,7.9,7.0,16.2,52.2,0.160,34,48,Floor General,Warriors,2.0,1.4
'17 Warriors,Ian Clark,SG,3,6.8,1.6,1.2,19.5,57.5,0.099,32,26,Off-Ball Sniper,Warriors,0.5,0.1
'17 Warriors,Kevin Durant,SF/PF,29,25.1,8.3,4.8,27.8,65.1,0.278,46,42,Elite Shot Creator,Warriors,1.1,1.6
'17 Warriors,Klay Thompson,SG,23,22.3,3.7,2.1,26.1,59.2,0.129,42,42,Elite Off-Ball Sniper,Warriors,0.8,0.5
'17 Warriors,Patrick McCaw,SG,3,4.0,1.4,1.1,11.9,54.0,0.077,28,28,Role Player,Warriors,0.5,0.2
'17 Warriors,Stephen Curry,PG,29,25.3,4.5,6.6,30.1,62.4,0.229,49,30,Elite Off-Ball Sniper,Warriors,1.8,0.2
'17 Warriors,Zaza Pachulia,C,7,6.1,5.9,1.9,15.3,58.8,0.178,20,28,Enforcer,Warriors,0.8,0.5
'17 Wizards,John Wall,PG,25,23.1,4.2,10.7,30.6,54.1,0.149,43,36,Elite Playmaker,Wizards,2.0,0.6
'17 Jazz,Derrick Favors,PF,8,9.5,6.1,1.1,20.7,51.2,0.109,24,32,Enforcer,Jazz,0.9,0.8
'17 Jazz,Rudy Gobert,C,17,14.0,12.8,1.2,16.7,68.1,0.250,28,50,Rim Protector,Jazz,0.6,2.6
'17 Wizards,Bradley Beal,SG,15,23.1,3.1,3.5,26.5,60.4,0.152,34,26,Elite Off-Ball Sniper,Wizards,1.1,0.3
'17 Wizards,Marcin Gortat,C,9,10.8,10.4,1.5,14.7,59.3,0.127,24,32,Enforcer,Wizards,0.5,0.7
'17 Wizards,Otto Porter Jr.,SF,11,13.4,6.4,1.5,15.1,62.8,0.173,26,34,Elite 3&D Wing,Wizards,1.5,0.5
'18 76ers,Ben Simmons,PG/SF,14,15.8,8.1,8.2,22.3,55.7,0.162,28,43,Floor General,76ers,1.7,0.9
'18 Blazers,CJ McCollum,SG,17,21.4,4.0,3.4,26.5,53.6,0.108,40,28,Shot Creator,Blazers,1.0,0.4
'18 Cavs,LeBron James,SF/PF/PG,30,27.5,8.6,9.1,31.6,62.1,0.221,50,42,Generational Playmaker,Cavaliers,1.4,0.9
'18 Clippers,Danilo Gallinari,SF,15,15.4,5.4,2.1,22,58.0,0.125,38,28,Stretch Big,Clippers,0.7,0.2
'18 Clippers,Lou Williams,SG,13,22.6,2.5,5.3,29.8,57.4,0.125,43,22,Shot Creator,Clippers,1.1,0.2
'18 Grizzlies,Dillon Brooks,SF,10,11.0,3.1,1.6,18.5,53.1,0.025,28,38,3&D Wing,Grizzlies,0.9,0.2
'18 Grizzlies,Mike Conley,PG,18,17.1,2.9,5.5,21,53.0,0.130,38,36,Floor General,Grizzlies,1.2,0.3
'18 Knicks,Kristaps Porzingis,C/PF,19,22.7,6.6,1.2,31,53.9,0.099,40,38,Defensive Unicorn,Knicks,0.8,2.4
'18 Lakers,Lonzo Ball,PG,9,10.2,6.9,7.2,17.4,44.4,0.053,26,36,Secondary Playmaker,Lakers,1.7,0.8
'18 Pacers,Victor Oladipo,SG,23,23.1,5.2,4.3,30.1,57.7,0.155,34,38,Elite Shot Creator,Pacers,2.4,0.8
'18 Pelicans,E'Twaun Moore,SG,8,12.5,2.9,2.3,16.1,59.3,0.081,32,28,Role Player,Pelicans,1.0,0.1
'18 Pelicans,Nikola Mirotic,PF,14,14.6,8.2,1.4,21.8,53.9,0.106,36,28,Stretch Big,Pelicans,1.0,0.9
'18 Raptors,Kyle Lowry,PG,18,16.2,5.6,6.9,21.7,59.8,0.194,38,38,Floor General,Raptors,1.1,0.2
'18 Rockets,Chris Paul,PG,26,18.6,5.4,7.9,24.5,60.4,0.265,41,39,Elite Playmaker,Rockets,1.7,0.2
'18 Rockets,Clint Capela,C,20,13.9,10.8,0.9,19.4,65.0,0.242,34,43,Rim Runner,Rockets,0.8,1.9
'18 Rockets,Eric Gordon,SG,14,18.0,2.5,2.2,24.7,57.8,0.104,42,32,Off-Ball Sniper,Rockets,0.6,0.4
'18 Rockets,James Harden,SG/PG,27,30.4,5.4,8.8,36.1,61.9,0.289,45,28,Heliocentric Playmaker,Rockets,1.8,0.7
'18 Rockets,P.J. Tucker,PF,10,6.1,5.6,0.9,10.5,53.7,0.082,30,44,3&D Wing,Rockets,1.0,0.3
'18 Rockets,Trevor Ariza,SF,12,11.7,4.4,1.6,14.4,56.7,0.113,34,42,3&D Wing,Rockets,1.5,0.2
'18 Spurs,LaMarcus Aldridge,PF,21,23.1,8.5,2.0,29.1,57.0,0.209,39,32,Post Scorer,Spurs,0.6,1.2
'18 Thunder,Russell Westbrook,PG/SG,24,25.4,10.1,10.3,34.1,52.4,0.166,42,28,Heliocentric Playmaker,Thunder,1.8,0.3
'18 Timberwolves,Karl-Anthony Towns,C/PF,21,21.3,12.3,2.4,22.9,64.6,0.230,40,28,Stretch Big,Timberwolves,0.8,1.4
'18 Pistons,Blake Griffin,PF,20,19.8,6.6,6.2,28.4,53.1,0.113,38,30,Elite Shot Creator,Pistons,0.4,0.4
'18 76ers,Dario Saric,PF,9,14.6,6.7,2.6,20.9,58.2,0.137,26,26,Stretch Big,76ers,0.7,0.3
'18 76ers,JJ Redick,SG,10,17.1,2.5,3.0,21.7,61.4,0.150,33,24,Elite Off-Ball Sniper,76ers,0.5,0.1
'18 76ers,Joel Embiid,C,22,22.9,11.0,3.2,33.4,57.3,0.155,38,42,Two-Way Anchor,76ers,0.6,1.8
'19 76ers,Ben Simmons,PG/SF,16,16.9,8.8,7.7,22.1,58.2,0.146,31,44,Floor General,76ers,1.4,0.8
'19 Blazers,Al-Farouq Aminu,PF,11,9.4,7.5,1.3,13.7,56.8,0.121,26,40,3&D Wing,Blazers,0.8,0.4
'19 Blazers,CJ McCollum,SG,17,21.0,4.0,3.0,25.5,55.3,0.114,40,30,Shot Creator,Blazers,0.8,0.4
'19 Blazers,Damian Lillard,PG,22,25.8,4.6,6.9,29.3,58.8,0.205,46,31,Heliocentric Playmaker,Blazers,1.1,0.4
'19 Blazers,Enes Kanter,C,14,14.4,10.1,0.9,18,57.0,0.100,38,24,Post Scorer,Blazers,0.5,0.4
'19 Blazers,Maurice Harkless,SF,10,7.7,4.5,1.2,13.9,54.7,0.114,28,38,3&D Wing,Blazers,1.1,0.9
'19 Blazers,Rodney Hood,SG,12,9.6,1.7,1.3,16.3,54.9,0.077,33,27,Shot Creator,Blazers,0.8,0.3
'19 Bucks,Khris Middleton,SF,17,18.3,6.0,4.3,25.1,55.8,0.123,38,34,Shot Creator,Bucks,1.0,0.1
'19 Celtics,Al Horford,C/PF,15,13.6,6.7,4.2,18.9,60.5,0.181,35,42,Two-Way Anchor,Celtics,0.9,1.3
'19 Hornets,Jeremy Lamb,SG,11,15.3,5.5,2.2,22.5,55.2,0.113,35,28,Shot Creator,Hornets,1.1,0.4
'19 Hornets,Kemba Walker,PG,24,25.6,4.4,5.9,31.5,55.8,0.123,43,28,Elite Shot Creator,Hornets,1.2,0.4
'19 Jazz,Donovan Mitchell,SG/PG,21,23.8,4.1,4.2,31.6,53.7,0.092,40,30,Shot Creator,Jazz,1.4,0.4
'19 Kings,Buddy Hield,SG,15,20.7,5.0,2.5,25.1,58.7,0.108,37,26,Elite Off-Ball Sniper,Kings,0.7,0.4
'19 Magic,Markelle Fultz,PG,2,8.2,3.7,3.1,21,49.0,0.040,22,24,Secondary Playmaker,Magic,0.9,0.3
'19 Magic,Nikola Vucevic,C,18,20.8,12.0,3.8,28,57.3,0.193,40,31,Post Scorer,Magic,1.0,1.1
'19 Nets,Spencer Dinwiddie,PG,14,16.8,2.4,4.6,24.9,58.0,0.121,36,28,Shot Creator,Nets,0.6,0.3
'19 Pelicans,Jrue Holiday,PG,17,21.2,5.0,7.7,25.4,55.5,0.108,36,44,Elite Lockdown Defender,Pelicans,1.6,0.8
'19 Pistons,Andre Drummond,C,16,17.3,15.6,1.4,22.9,55.5,0.181,25,40,Rim Runner,Pistons,1.7,1.7
'19 Raptors,Kawhi Leonard,SF/PF,27,26.6,7.3,3.3,30.3,60.6,0.224,46,46,Elite Shot Creator,Raptors,1.8,0.4
'19 Raptors,Kyle Lowry,PG,17,14.2,4.8,8.7,19.6,56.2,0.144,37,38,Secondary Playmaker,Raptors,1.4,0.5
'19 Raptors,Marc Gasol,C,15,9.1,6.6,3.9,16.3,56.5,0.157,35,45,Floor General,Raptors,0.9,0.9
'19 Raptors,Norman Powell,SG,12,8.6,2.3,1.5,19,59.6,0.102,32,33,Shot Creator,Raptors,0.7,0.2
'19 Raptors,Pascal Siakam,PF/SF,16,16.9,6.9,3.1,20.8,62.8,0.175,36,36,Shot Creator,Raptors,0.9,0.7
'19 Raptors,Serge Ibaka,PF,13,15.0,8.1,1.3,22.9,58.2,0.146,33,42,Stretch Big,Raptors,0.4,1.4
'19 Thunder,Steven Adams,C,15,13.9,9.5,1.6,16.4,59.1,0.163,32,42,Rim Runner,Thunder,1.5,1.0
'19 Thunder,Paul George,SF/SG,26,28.0,8.2,4.1,29.5,58.3,0.201,42,42,Elite 3&D Wing,Thunder,2.2,0.4
'19 Thunder,Russell Westbrook,PG/SG,23,22.9,11.1,10.7,30.9,50.1,0.124,44,27,Heliocentric Playmaker,Thunder,1.9,0.5
'19 Warriors,D'Angelo Russell,PG,15,23.6,3.9,5.7,28,55.0,0.130,40,24,Shot Creator,Warriors,1.3,0.2
'19 Warriors,Draymond Green,PF/C,15,7.4,7.3,6.9,13.1,52.6,0.100,30,44,Floor General,Warriors,1.4,1.1
'19 Bucks,Giannis Antetokounmpo,PF,28,27.7,12.5,5.9,32.3,64.4,0.292,46,44,Elite Rim Runner,Bucks,1.3,1.5
'19 Bucks,Malcolm Brogdon,SG,10,15.6,4.5,3.2,20.7,61.4,0.171,32,32,3&D Wing,Bucks,0.7,0.2
'19 Nets,Joe Harris,SG,9,13.7,3.8,2.4,17,64.5,0.116,28,24,Elite Off-Ball Sniper,Nets,0.5,0.2
'19 Nets,Rondae Hollis-Jefferson,SF,7,8.9,5.3,1.6,21.6,46.4,0.047,22,34,Lockdown Defender,Nets,0.7,0.5
'19 Nuggets,Gary Harris,SG,8,12.9,2.8,2.2,20,52.6,0.076,26,34,3&D Wing,Nuggets,1.0,0.3
'19 Nuggets,Nikola Jokic,C,25,20.1,10.8,7.3,27.4,58.9,0.226,42,34,Generational Playmaker,Nuggets,1.4,0.7
'19 Nuggets,Will Barton,SF,8,11.5,4.6,2.9,20,50.1,0.049,26,26,Role Player,Nuggets,0.4,0.5
'20 Blazers,Damian Lillard,PG,29,30.0,4.3,8.0,30.3,62.7,0.225,48,27,Heliocentric Playmaker,Blazers,1.1,0.3
'20 Bucks,Giannis Antetokounmpo,PF/SF,28,29.5,13.6,5.6,37.5,61.3,0.279,45,46,Generational Playmaker,Bucks,1.0,1.0
'20 Bucks,Khris Middleton,SF,18,20.9,6.2,4.3,26.4,61.9,0.205,38,34,Shot Creator,Bucks,0.9,0.1
'20 Clippers,Kawhi Leonard,SF/PF,27,27.1,7.1,4.9,33,58.9,0.226,46,45,Elite Shot Creator,Clippers,1.8,0.6
'20 Heat,Bam Adebayo,C/PF,18,15.9,10.2,5.1,21.2,59.8,0.168,36,42,Two-Way Anchor,Heat,1.1,1.3
'20 Jazz,Donovan Mitchell,SG/PG,22,24.0,4.4,4.3,30.8,55.8,0.110,40,28,Elite Shot Creator,Jazz,1.0,0.2
'20 Lakers,Anthony Davis,PF/C,27,26.1,9.3,3.2,29.3,61.0,0.250,44,48,Elite Enforcer,Lakers,1.5,2.3
'20 Lakers,Danny Green,SF,8,8.0,3.3,1.3,13.9,55.2,0.096,30,40,3&D Wing,Lakers,1.3,0.5
'20 Lakers,Dwight Howard,C,17,7.5,7.3,0.7,14.7,69.6,0.197,24,40,Enforcer,Lakers,0.4,1.1
'20 Lakers,Kentavious Caldwell-Pope,SG,10,9.3,2.1,1.6,14.7,58.4,0.102,32,42,3&D Wing,Lakers,0.8,0.2
'20 Lakers,Kyle Kuzma,PF,12,12.8,4.5,1.3,22.9,53.1,0.063,35,36,Shot Creator,Lakers,0.5,0.4
'20 Lakers,LeBron James,PG/SF/PF,29,25.3,7.8,10.2,31.5,57.7,0.204,46,40,Generational Playmaker,Lakers,1.2,0.5
'20 Lakers,Rajon Rondo,PG,8,7.1,3.0,5.0,18.7,49.4,0.068,31,38,Secondary Playmaker,Lakers,0.8,0.0
'20 Mavericks,Luka Doncic,PG/SG,27,28.8,9.4,8.8,36.8,58.5,0.207,45,30,Heliocentric Playmaker,Mavericks,1.0,0.2
'20 Nets,Caris LeVert,SG,14,18.7,4.2,4.4,29.5,51.4,0.055,36,30,Shot Creator,Nets,1.2,0.2
'20 Nuggets,Jamal Murray,PG,17,18.5,4.0,4.8,25.2,55.9,0.107,37,30,Shot Creator,Nuggets,1.1,0.3
'20 Nuggets,Michael Porter Jr.,SF,12,9.3,4.7,0.8,22.3,61.7,0.154,29,28,Off-Ball Sniper,Nuggets,0.5,0.5
'20 Suns,Devin Booker,SG/PG,22,26.6,4.2,6.5,30,61.8,0.143,40,28,Elite Shot Creator,Suns,0.7,0.3
'20 Thunder,Shai Gilgeous-Alexander,PG,18,19.0,5.9,3.3,23.7,56.8,0.121,37,32,Shot Creator,Thunder,1.1,0.7
'20 Wizards,Rui Hachimura,SF,11,13.5,6.1,1.8,19,53.5,0.060,32,28,Shot Creator,Wizards,0.8,0.2
'20 Blazers,Jusuf Nurkic,C,11,15.6,10.3,3.2,23,55.5,0.125,28,34,Post Scorer,Blazers,1.1,1.4
'21 Bucks,Brook Lopez,C,14,12.3,5.0,0.7,16.9,61.1,0.133,38,46,Stretch Big,Bucks,0.6,1.5
'21 Bucks,Donte DiVincenzo,SG,11,10.4,5.8,3.1,16.7,54.2,0.095,28,34,3&D Wing,Bucks,1.1,0.2
'21 Bucks,Giannis Antetokounmpo,PF/SF,30,28.1,11.0,5.9,32.5,63.3,0.244,47,46,Generational Playmaker,Bucks,1.2,1.2
'21 Bucks,Jrue Holiday,PG,19,17.7,4.5,6.1,22.2,59.2,0.165,39,45,Elite Lockdown Defender,Bucks,1.6,0.6
'21 Bucks,Khris Middleton,SF,19,20.4,6.0,5.4,25,58.8,0.135,40,38,Shot Creator,Bucks,1.1,0.1
'21 Bucks,P.J. Tucker,SF,12,7.6,5.5,1.5,13,57.0,0.075,24,44,3&D Wing,Bucks,0.7,0.3
'21 Bulls,Zach LaVine,SG,22,27.4,5.0,4.9,31,63.4,0.138,43,26,Elite Shot Creator,Bulls,0.8,0.5
'21 Celtics,Jaylen Brown,SF/SG,18,24.7,6.0,3.4,29.7,58.6,0.115,40,32,Shot Creator,Celtics,1.2,0.6
'21 Celtics,Marcus Smart,PG,12,13.1,3.5,5.7,18.4,53.9,0.100,28,44,Elite Lockdown Defender,Celtics,1.5,0.5
'21 Clippers,Paul George,SF/SG,24,23.3,6.6,5.2,30,59.8,0.139,41,42,Elite 3&D Wing,Clippers,1.1,0.4
'21 Hawks,Bogdan Bogdanovic,SG,14,16.4,3.6,3.3,21.3,61.6,0.142,38,30,Off-Ball Sniper,Hawks,1.1,0.3
'21 Heat,Jimmy Butler,SF/SG,26,21.5,6.9,7.1,26.6,60.7,0.255,38,40,Secondary Playmaker,Heat,2.1,0.3
'21 Jazz,Bojan Bogdanovic,SF,15,17.0,3.9,1.9,22.8,58.8,0.113,36,28,Off-Ball Sniper,Jazz,0.6,0.1
'21 Jazz,Donovan Mitchell,SG/PG,23,26.4,4.4,5.2,33.5,56.9,0.167,41,30,Elite Shot Creator,Jazz,1.0,0.3
'21 Jazz,Royce O'Neale,PF,10,7.0,6.8,2.5,9.6,59.9,0.121,26,38,3&D Wing,Jazz,0.8,0.5
'21 Jazz,Rudy Gobert,C,14,14.3,13.5,1.3,17,68.3,0.248,34,47,Elite Enforcer,Jazz,0.6,2.7
'21 Knicks,Julius Randle,PF,22,24.1,10.2,6.0,29.3,56.7,0.140,41,30,Shot Creator,Knicks,0.9,0.3
'21 Lakers,Alex Caruso,PG,10,6.4,2.9,2.8,14.8,54.7,0.095,26,46,Lockdown Defender,Lakers,1.1,0.3
'21 Nets,Blake Griffin,C,13,10.0,4.7,2.4,18.9,61.0,0.142,31,30,Stretch Big,Nets,0.7,0.5
'21 Nets,James Harden,PG/SG,22,24.6,8.5,10.9,28.4,61.9,0.219,45,29,Heliocentric Playmaker,Nets,1.3,0.8
'21 Nets,Kevin Durant,SF/PF,30,26.9,7.1,5.6,31.2,66.6,0.206,48,38,Elite Shot Creator,Nets,0.7,1.3
'21 Nuggets,Nikola Jokic,C,28,26.4,10.8,8.3,29.6,64.7,0.301,49,38,Generational Playmaker,Nuggets,1.3,0.7
'21 Raptors,Pascal Siakam,PF/SF,19,21.4,7.2,4.5,26.3,54.7,0.101,39,34,Shot Creator,Raptors,1.1,0.7
'21 Suns,Cameron Payne,PG,7,8.4,2.4,3.6,19.8,60.2,0.158,32,28,Role Player,Suns,0.6,0.3
'21 Suns,Deandre Ayton,C,16,14.4,10.5,1.4,18.2,65.3,0.191,36,42,Rim Runner,Suns,0.6,1.2
'21 Suns,E'Twaun Moore,SG,6,4.9,1.7,1.5,17.2,52.3,0.049,32,28,Role Player,Suns,0.6,0.2
'21 Suns,Jae Crowder,PF,11,10.1,4.7,2.1,15.7,57.4,0.097,28,36,3&D Wing,Suns,0.8,0.5
'21 Suns,Mikal Bridges,SF/SG,14,13.5,4.3,2.1,14.9,66.7,0.164,32,42,Elite 3&D Wing,Suns,1.1,0.9
'21 Wizards,Bradley Beal,SG,26,31.3,4.7,4.4,34.1,59.3,0.132,46,26,Elite Shot Creator,Wizards,1.2,0.4
'21 Blazers,Carmelo Anthony,SF,9,13.4,3.1,1.5,23.1,54.7,0.073,28,20,Shot Creator,Blazers,0.7,0.6
'21 Blazers,CJ McCollum,SG,15,23.1,3.9,4.7,27.1,57.7,0.141,36,24,Elite Shot Creator,Blazers,0.9,0.4
'21 Blazers,Robert Covington,PF,10,8.5,6.7,1.7,11.5,55.3,0.080,24,42,Elite 3&D Wing,Blazers,1.4,1.2
'21 Wizards,Russell Westbrook,PG,17,22.2,11.5,11.7,30.2,50.9,0.075,40,29,Generational Playmaker,Wizards,1.4,0.4
'22 76ers,Joel Embiid,C,28,30.6,11.7,4.2,37.2,61.6,0.252,45,40,Elite Post Scorer,76ers,1.1,1.5
'22 76ers,Tyrese Maxey,PG,16,17.5,3.2,4.3,20.2,59.4,0.132,35,28,Shot Creator,76ers,0.7,0.4
'22 Bucks,Bobby Portis,PF,11,14.6,9.1,1.2,21.3,57.1,0.131,33,26,Stretch Big,Bucks,0.7,0.7
'22 Bucks,Jrue Holiday,PG,17,18.3,4.5,6.8,23.5,59.3,0.150,38,44,Elite Lockdown Defender,Bucks,1.6,0.4
'22 Celtics,Grant Williams,PF,6,7.8,3.6,1.0,12.6,63.5,0.130,24,34,3&D Wing,Celtics,0.5,0.7
'22 Celtics,Jaylen Brown,SF/SG,21,23.6,6.1,3.5,30.5,57.4,0.124,41,34,Shot Creator,Celtics,1.1,0.3
'22 Celtics,Marcus Smart,PG,15,12.1,3.8,5.9,18.3,54.0,0.116,30,47,Elite Lockdown Defender,Celtics,1.7,0.3
'22 Celtics,Robert Williams III,C,12,10.0,9.6,2.0,11.5,74.5,0.262,28,43,Rim Protector,Celtics,0.9,2.2
'22 Grizzlies,Brandon Clarke,PF,9,10.4,5.3,1.3,17.7,66.0,0.241,24,34,Rim Runner,Grizzlies,0.6,1.1
'22 Grizzlies,Desmond Bane,SG,15,18.2,4.4,2.7,23.1,59.2,0.153,34,34,Off-Ball Sniper,Grizzlies,1.2,0.4
'22 Grizzlies,Dillon Brooks,SF,13,18.4,3.2,2.8,28.8,51.5,0.087,30,38,Lockdown Defender,Grizzlies,1.1,0.3
'22 Grizzlies,Ja Morant,PG,22,27.4,5.7,6.7,33.7,57.5,0.171,43,31,Heliocentric Playmaker,Grizzlies,1.2,0.4
'22 Grizzlies,Jaren Jackson Jr.,PF,17,16.3,5.8,1.1,25.4,53.5,0.121,32,46,Defensive Unicorn,Grizzlies,0.9,2.3
'22 Grizzlies,Kyle Anderson,PF,10,7.6,5.3,2.7,16.2,50.6,0.113,30,36,Glue Guy,Grizzlies,1.1,0.7
'22 Grizzlies,Steven Adams,C,12,6.9,10.0,3.4,12,56.0,0.163,24,38,Rim Runner,Grizzlies,0.9,0.8
'22 Grizzlies,Tyus Jones,PG,9,8.7,2.4,4.4,16.6,54.4,0.158,32,32,Secondary Playmaker,Grizzlies,0.9,0.0
'22 Heat,Jimmy Butler,SF/SG,27,21.4,5.9,5.5,26.5,59.2,0.228,40,40,Secondary Playmaker,Heat,1.6,0.5
'22 Heat,Tyler Herro,SG,18,20.7,5.0,4.0,28.8,56.1,0.084,40,28,Shot Creator,Heat,0.7,0.1
'22 Hornets,LaMelo Ball,PG,21,20.1,6.7,7.6,28.2,55.4,0.116,40,24,Elite Playmaker,Hornets,1.6,0.4
'22 Jazz,Rudy Gobert,C,13,15.6,14.7,1.1,16.9,73.2,0.264,33,46,Elite Enforcer,Jazz,0.7,2.1
'22 Knicks,RJ Barrett,SF/SG,15,20.0,5.8,3.0,27.6,51.1,0.046,36,30,Shot Creator,Knicks,0.6,0.2
'22 Nets,Ben Simmons,PG/SF,14,7.9,6.9,6.1,14,62.5,0.130,30,42,Lockdown Defender,Nets,0,0
'22 Nuggets,Nikola Jokic,C,29,27.1,13.8,7.9,31.9,66.1,0.296,49,38,Generational Playmaker,Nuggets,1.5,0.9
'22 Pelicans,Herbert Jones,SF,10,9.5,3.8,2.1,13.7,57.3,0.096,26,46,Lockdown Defender,Pelicans,1.7,0.8
'22 Raptors,Fred VanVleet,PG,17,20.3,4.4,6.7,23.7,55.2,0.131,36,38,Floor General,Raptors,1.7,0.5
'22 Spurs,Dejounte Murray,PG,20,21.1,8.3,9.2,27.3,53.3,0.149,38,42,Elite Playmaker,Spurs,2.0,0.3
'22 Suns,Devin Booker,SG/PG,24,26.8,5.0,4.8,32,57.6,0.156,44,31,Elite Shot Creator,Suns,1.1,0.4
'22 Suns,Mikal Bridges,SF/SG,16,14.2,4.2,2.3,15,62.7,0.150,35,44,Elite 3&D Wing,Suns,1.2,0.4
'22 Thunder,Shai Gilgeous-Alexander,PG,22,24.5,5.0,5.9,30.8,55.7,0.113,42,33,Elite Shot Creator,Thunder,1.3,0.8
'22 Warriors,Andrew Wiggins,SF,19,17.2,4.5,2.2,23.1,56.0,0.105,35,42,3&D Wing,Warriors,1.0,0.7
'22 Warriors,Draymond Green,PF/C,15,7.5,7.3,7.0,14.3,58.2,0.131,32,46,Floor General,Warriors,1.3,1.1
'22 Warriors,Jordan Poole,SG,17,18.5,3.4,4.0,26,59.8,0.126,38,26,Shot Creator,Warriors,0.8,0.3
'22 Warriors,Kevon Looney,C,7,6.0,7.3,2.0,12.2,58.6,0.187,22,27,Enforcer,Warriors,0.6,0.6
'22 Warriors,Klay Thompson,SG,19,20.4,3.9,2.8,29.6,54.7,0.091,39,38,Elite Off-Ball Sniper,Warriors,0.5,0.5
'22 Warriors,Stephen Curry,PG,26,25.5,5.2,6.3,30.8,60.1,0.173,47,34,Elite Shot Creator,Warriors,1.3,0.4
'22 Wizards,Daniel Gafford,C,8,9.4,5.7,0.9,16.7,70.8,0.198,24,38,Rim Runner,Wizards,0.4,1.4
'22 Bulls,DeMar DeRozan,SF,18,27.9,5.2,4.9,31.8,59.0,0.154,43,28,Elite Shot Creator,Bulls,0.9,0.3
'22 Bulls,Nikola Vucevic,C,11,17.6,11.0,3.2,24.5,53.3,0.090,30,26,Stretch Big,Bulls,1.0,1.0
'22 Hornets,Mason Plumlee,C,7,6.5,7.7,3.1,11.7,60.3,0.127,22,30,Rim Runner,Hornets,0.8,0.7
'22 Pelicans,Jonas Valanciunas,C,11,17.8,11.4,2.6,23.8,61.7,0.156,33,31,Post Scorer,Pelicans,0.6,0.8
'22 Raptors,Gary Trent Jr.,SG,9,18.3,2.7,2.0,21.8,54.6,0.110,28,30,Off-Ball Sniper,Raptors,1.7,0.3
'23 76ers,Tobias Harris,PF,16,14.7,5.7,2.5,18.2,60.2,0.116,39,34,3&D Wing,76ers,0.9,0.5
'23 Bucks,Khris Middleton,SF,17,15.1,4.2,4.9,27.4,55.1,0.117,39,36,Shot Creator,Bucks,0.7,0.2
'23 Bulls,Alex Caruso,PG,11,5.6,2.9,2.9,11.1,58.8,0.109,28,46,Elite Lockdown Defender,Bulls,1.5,0.7
'23 Celtics,Marcus Smart,PG,13,11.5,3.1,6.3,17.8,53.8,0.092,28,44,Elite Lockdown Defender,Celtics,1.5,0.4
'23 Heat,Bam Adebayo,C/PF,23,20.4,9.2,3.2,25.2,59.2,0.137,38,46,Two-Way Anchor,Heat,1.2,0.8
'23 Heat,Jimmy Butler,SF/SG,29,22.9,5.9,5.3,25.6,64.7,0.277,39,38,Secondary Playmaker,Heat,1.8,0.3
'23 Heat,Kyle Lowry,PG,14,11.2,4.1,5.1,16.7,56.5,0.096,32,31,Secondary Playmaker,Heat,1.0,0.4
'23 Knicks,Immanuel Quickley,PG/SG,12,14.9,4.2,3.4,20.9,57.8,0.137,28,26,Shot Creator,Knicks,1.0,0.2
'23 Magic,Wendell Carter Jr.,C,12,15.2,8.7,2.3,20.5,62.1,0.130,30,36,Enforcer,Magic,0.5,0.6
'23 Nuggets,Aaron Gordon,PF,15,16.3,6.6,3.0,21.1,61.7,0.158,35,41,Elite Lockdown Defender,Nuggets,0.8,0.8
'23 Nuggets,Bruce Brown,SG,14,11.5,4.1,3.4,17.8,57.1,0.090,38,42,Secondary Playmaker,Nuggets,1.1,0.6
'23 Nuggets,Jamal Murray,PG,20,20.0,4.0,6.2,26.1,57.1,0.116,38,32,Shot Creator,Nuggets,1.0,0.2
'23 Nuggets,Jeff Green,PF,8,7.8,2.6,1.2,17,57.6,0.074,32,34,Stretch Big,Nuggets,0.3,0.3
'23 Nuggets,Kentavious Caldwell-Pope,SG,10,10.8,2.7,2.4,14.1,59.8,0.091,30,44,3&D Wing,Nuggets,1.5,0.5
'23 Nuggets,Michael Porter Jr.,SF,15,17.4,5.5,1.0,22.7,62.1,0.116,35,34,Off-Ball Sniper,Nuggets,0.6,0.5
'23 Nuggets,Nikola Jokic,C,30,24.5,11.8,9.8,27.2,70.1,0.308,49,38,Generational Playmaker,Nuggets,1.3,0.7
'23 Timberwolves,Karl-Anthony Towns,C/PF,20,20.8,8.1,4.8,25.6,61.8,0.133,40,30,Stretch Big,Timberwolves,0.7,0.6
'23 Wizards,Kyle Kuzma,PF,10,21.2,7.2,3.7,27.9,54.4,0.019,30,26,Shot Creator,Wizards,0.6,0.5
'24 76ers,Joel Embiid,C,27,34.7,11.0,5.6,39.6,64.4,0.275,48,40,Elite Post Scorer,76ers,1.2,1.7
'24 76ers,Tyrese Maxey,PG,20,25.9,3.7,6.2,28,57.3,0.147,39,28,Shot Creator,76ers,1.0,0.5
'24 Celtics,Al Horford,C/PF,15,8.6,6.4,2.6,12,65.0,0.172,38,44,Stretch Big,Celtics,0.6,1.0
'24 Celtics,Derrick White,SG,19,15.2,4.2,5.2,18.6,61.1,0.171,35,38,Lockdown Defender,Celtics,1.0,1.2
'24 Celtics,Jaylen Brown,SF/SG,24,23.0,5.5,3.6,28.9,58.0,0.121,44,39,Shot Creator,Celtics,1.2,0.5
'24 Celtics,Jayson Tatum,PF/SF,30,26.9,8.1,4.9,30.2,60.4,0.189,44,36,Elite Shot Creator,Celtics,1.0,0.6
'24 Celtics,Jrue Holiday,PG,17,12.5,5.4,4.8,16.3,59.7,0.133,33,43,3&D Wing,Celtics,0.9,0.8
'24 Celtics,Kristaps Porzingis,C/PF,20,20.1,7.2,2.0,25.1,64.7,0.226,37,37,Stretch Big,Celtics,0.7,1.9
'24 Celtics,Luke Kornet,C,3,5.3,4.1,1.1,11,73.6,0.248,16,26,Rim Runner,Celtics,0.4,1.0
'24 Celtics,Payton Pritchard,PG,7,9.6,3.2,3.4,17.2,59.7,0.160,38,32,Off-Ball Sniper,Celtics,0.5,0.1
'24 Celtics,Sam Hauser,SF,8,9.0,3.5,1.0,15,62.9,0.134,36,34,Off-Ball Sniper,Celtics,0.5,0.3
'24 Hornets,Brandon Miller,SF/SG,15,17.3,4.3,2.4,23.9,55.2,0.015,35,30,Shot Creator,Hornets,0.9,0.6
'24 Kings,De'Aaron Fox,PG,20,26.6,4.6,5.6,31,56.7,0.117,42,30,Elite Transition Maestro,Kings,2.0,0.4
'24 Kings,Domantas Sabonis,C,19,19.4,13.7,8.2,22.2,63.7,0.206,40,30,Floor General,Kings,0.9,0.6
'24 Kings,Harrison Barnes,PF,13,12.2,3.0,1.2,15.7,61.1,0.094,33,34,3&D Wing,Kings,0.7,0.1
'24 Kings,Keegan Murray,SF,14,15.2,5.5,1.7,18.1,56.9,0.096,34,32,3&D Wing,Kings,1.0,0.8
'24 Kings,Malik Monk,SG,16,15.4,2.9,5.1,25.9,56.4,0.090,36,27,Shot Creator,Kings,0.6,0.5
'24 Knicks,Donte DiVincenzo,SG,10,15.5,3.7,2.7,21.3,59.7,0.135,34,32,3&D Wing,Knicks,1.3,0.4
'24 Knicks,Precious Achiuwa,C,8,7.6,7.2,1.1,14,56.4,0.122,24,32,Enforcer,Knicks,0.6,1.1
'24 Magic,Franz Wagner,SF,17,19.7,5.3,3.7,25.7,57.5,0.131,38,34,Shot Creator,Magic,1.1,0.4
'24 Magic,Paolo Banchero,PF/SF,22,22.6,6.9,5.4,29.7,54.6,0.090,42,33,Shot Creator,Magic,0.9,0.6
'24 Mavericks,Daniel Gafford,C,14,11.2,6.9,1.6,16.4,76.9,0.257,21,34,Rim Runner,Mavericks,0.7,1.9
'24 Mavericks,Dereck Lively II,C,10,8.8,6.9,1.1,12.6,72.8,0.183,25,34,Rim Runner,Mavericks,0.7,1.4
'24 Mavericks,Klay Thompson,SG/SF,15,17.5,3.1,2.0,21,52.6,0.085,36,32,Off-Ball Sniper,Mavericks,0.6,0.4
'24 Mavericks,Kyrie Irving,PG/SG,24,25.6,5.0,5.2,28.1,60.8,0.163,41,30,Elite Shot Creator,Mavericks,1.3,0.5
'24 Mavericks,Luka Doncic,PG/SG,30,33.9,9.2,9.8,36,61.7,0.220,49,32,Heliocentric Playmaker,Mavericks,1.4,0.5
'24 Mavericks,P.J. Washington,PF,12,11.7,6.2,1.5,16.3,52.2,0.056,29,35,3&D Wing,Mavericks,1.2,0.9
'24 Pelicans,Brandon Ingram,SF,19,20.8,5.1,5.7,27.2,57.8,0.117,35,30,Shot Creator,Pelicans,0.8,0.6
'24 Pelicans,Zion Williamson,PF,20,22.9,5.8,5.0,29.7,61.0,0.164,40,28,Elite Rim Runner,Pelicans,1.1,0.7
'24 Raptors,Scottie Barnes,PF/SF,18,19.9,8.2,6.1,24.8,56.6,0.098,36,40,Secondary Playmaker,Raptors,1.3,1.5
'24 Rockets,Jalen Green,SG,16,19.6,5.2,3.5,27.4,54.1,0.056,38,28,Shot Creator,Rockets,0.8,0.3
'24 Suns,Kevin Durant,SF/PF,27,27.1,6.6,5.0,29,62.6,0.142,45,36,Elite Shot Creator,Suns,0.9,1.2
'24 Thunder,Isaiah Hartenstein,C,10,9.2,8.3,3.2,13,65.0,0.160,24,42,Enforcer,Thunder,0.7,1.1
'24 Thunder,Isaiah Joe,SG,6,8.2,2.3,1.3,16.6,62.6,0.116,28,30,Off-Ball Sniper,Thunder,0.6,0.3
'24 Thunder,Kenrich Williams,SF,7,4.7,3.0,1.3,13.4,56.8,0.115,26,38,Glue Guy,Thunder,0.6,0.1
'24 Warriors,Jonathan Kuminga,PF/SF,12,16.1,4.8,2.2,24.1,59.8,0.113,33,32,Shot Creator,Warriors,0.7,0.5
'24 Hornets,Miles Bridges,PF,9,21.0,7.3,3.3,24.7,55.6,0.040,28,24,Shot Creator,Hornets,0.9,0.5
'24 Pelicans,CJ McCollum,SG,10,20.0,4.3,4.6,24.7,59.2,0.132,34,24,Shot Creator,Pelicans,0.9,0.6
'24 Raptors,Jakob Poeltl,C,9,11.1,8.6,2.5,16.2,65.3,0.138,24,36,Rim Protector,Raptors,0.7,1.5
'25 Bulls,Josh Giddey,PG,13,14.6,8.1,7.2,21.7,57.0,0.121,33,28,Floor General,Bulls,1.2,0.6
'25 Cavs,Darius Garland,PG,20,20.6,2.9,6.7,27.2,60.0,0.169,39,30,Secondary Playmaker,Cavaliers,1.2,0.1
'25 Cavs,De'Andre Hunter,SF,15,14.3,4.2,1.3,20.5,63.4,0.157,36,37,3&D Wing,Cavaliers,0.7,0.3
'25 Cavs,Donovan Mitchell,SG/PG,24,24.0,4.5,5.0,30.9,57.5,0.163,43,29,Elite Shot Creator,Cavaliers,1.3,0.2
'25 Cavs,Evan Mobley,PF,19,18.5,9.3,3.2,23.2,63.3,0.200,34,46,Elite Enforcer,Cavaliers,0.9,1.6
'25 Cavs,Jarrett Allen,C,17,13.5,9.7,1.9,15.9,72.4,0.243,28,40,Rim Runner,Cavaliers,0.9,0.9
'25 Clippers,James Harden,PG/SG,18,22.8,5.8,8.7,29.6,58.2,0.143,42,27,Elite Shot Creator,Clippers,1.5,0.7
'25 Clippers,Ivica Zubac,C,16,16.8,12.6,2.7,19.5,64.1,0.215,31,42,Elite Enforcer,Clippers,0.7,1.1
'25 Hawks,Dyson Daniels,SG,13,14.1,5.9,4.4,18.2,54.5,0.093,28,46,Elite Lockdown Defender,Hawks,3.0,0.7
'25 Hawks,Jalen Johnson,PF/SF,16,18.9,10.0,5.0,22.5,56.9,0.089,35,36,Secondary Playmaker,Hawks,1.6,1.0
'25 Hawks,Trae Young,PG,20,24.2,3.1,11.6,29.6,56.7,0.100,42,24,Heliocentric Playmaker,Hawks,1.2,0.2
'25 Knicks,Jalen Brunson,PG,24,26.0,2.9,7.3,29.5,60.5,0.172,44,25,Elite Shot Creator,Knicks,0.9,0.1
'25 Knicks,Josh Hart,SG,12,13.6,9.6,5.9,15.3,61.1,0.153,30,39,Secondary Playmaker,Knicks,1.5,0.4
'25 Knicks,Karl-Anthony Towns,C/PF,22,24.4,12.8,3.1,27.4,63.0,0.193,39,32,Stretch Big,Knicks,1.0,0.7
'25 Knicks,Landry Shamet,SG,7,5.7,1.2,0.5,14.8,60.1,0.065,30,28,Off-Ball Sniper,Knicks,0.5,0.0
'25 Knicks,Mikal Bridges,SF/SG,17,17.6,3.2,3.7,19.6,58.5,0.090,34,37,3&D Wing,Knicks,0.9,0.5
'25 Knicks,Miles McBride,SG,6,9.5,2.5,2.9,16.8,53.1,0.098,32,32,3&D Wing,Knicks,1.0,0.3
'25 Knicks,OG Anunoby,SF/PF,17,18.0,4.8,2.2,19.7,59.1,0.116,32,39,Elite Lockdown Defender,Knicks,1.5,0.9
'25 Lakers,Austin Reaves,SG/PG,17,20.2,4.5,5.8,23.7,61.6,0.144,39,30,Secondary Playmaker,Lakers,1.1,0.3
'25 Magic,Franz Wagner,SF/PF,21,24.2,5.7,4.7,31,55.8,0.133,40,34,Shot Creator,Magic,1.3,0.4
'25 Pacers,Aaron Nesmith,SF,10,12.0,4.0,1.2,17.4,65.3,0.126,28,36,3&D Wing,Pacers,0.8,0.4
'25 Pacers,Andrew Nembhard,SG,7,10.0,3.3,5.0,16.3,54.5,0.071,34,36,3&D Wing,Pacers,1.2,0.2
'25 Pacers,Ben Sheppard,SG,6,5.3,2.8,1.3,11.3,55.5,0.081,28,30,Role Player,Pacers,0.6,0.2
'25 Pacers,Myles Turner,C,15,15.6,6.5,1.5,20.7,61.2,0.104,33,42,Stretch Big,Pacers,0.8,2.0
'25 Pacers,Pascal Siakam,PF/SF,20,20.2,6.9,3.4,24.2,59.9,0.142,38,38,Shot Creator,Pacers,0.9,0.5
'25 Pacers,Tyrese Haliburton,PG,26,18.6,3.5,9.2,21.6,61.6,0.204,40,28,Elite Playmaker,Pacers,1.4,0.7
'25 Pistons,Ausar Thompson,SF/SG,11,10.1,5.1,2.3,19.1,56.8,0.138,25,46,Elite Lockdown Defender,Pistons,1.7,0.7
'25 Pistons,Cade Cunningham,PG/SG,25,26.1,6.1,9.1,33.2,56.5,0.115,45,31,Heliocentric Playmaker,Pistons,1.0,0.8
'25 Pistons,Jalen Duren,C,14,11.8,10.3,2.7,16.4,70.3,0.218,27,38,Rim Runner,Pistons,0.7,1.1
'25 Rockets,Alperen Sengun,C,18,19.1,10.3,4.9,26.2,54.5,0.166,38,32,Floor General,Rockets,1.1,0.8
'25 Rockets,Amen Thompson,PG/SF,17,14.1,8.2,3.8,17.5,60.2,0.172,32,46,Elite Lockdown Defender,Rockets,1.4,1.3
'25 Spurs,Stephon Castle,PG/SG,15,14.7,3.7,4.1,26,52.2,0.025,34,38,Shot Creator,Spurs,0.9,0.3
'25 Suns,Devin Booker,SG/PG,26,25.6,4.1,7.1,29.3,58.9,0.111,42,26,Elite Shot Creator,Suns,0.9,0.2
'25 Thunder,Aaron Wiggins,SG,7,12.0,3.9,1.8,20.3,59.6,0.148,32,34,3&D Wing,Thunder,0.8,0.2
'25 Thunder,Alex Caruso,PG,9,7.1,2.9,2.5,15.2,56.8,0.180,28,46,Elite Lockdown Defender,Thunder,1.6,0.6
'25 Thunder,Cason Wallace,PG/SG,9,8.4,3.4,2.5,12.8,56.2,0.133,26,35,3&D Wing,Thunder,1.8,0.5
'25 Thunder,Chet Holmgren,C,17,15.0,8.0,2.0,22,59.9,0.173,37,45,Stretch Big,Thunder,0.7,2.2
'25 Thunder,Isaiah Hartenstein,C,8,11.2,10.7,3.8,16.7,59.9,0.205,30,38,Enforcer,Thunder,0.8,1.1
'25 Thunder,Jalen Williams,SF,20,21.6,5.3,5.1,27.5,57.3,0.168,38,42,Secondary Playmaker,Thunder,1.6,0.7
'25 Thunder,Lu Dort,SG,11,10.1,4.1,1.6,13.6,58.6,0.129,30,46,3&D Wing,Thunder,1.1,0.5
'25 Thunder,Shai Gilgeous-Alexander,PG,30,32.7,5.0,6.4,34.8,63.7,0.309,48,36,Elite Shot Creator,Thunder,1.7,1.0
'25 Timberwolves,Anthony Edwards,SG,27,27.6,5.7,4.5,31.4,59.5,0.140,43,36,Elite Shot Creator,Timberwolves,1.2,0.6
'25 Timberwolves,Jaden McDaniels,SF,12,12.2,5.7,2.0,16.3,56.2,0.115,28,44,Elite Lockdown Defender,Timberwolves,1.3,0.9
'25 Timberwolves,Mike Conley,PG,12,8.2,2.6,4.5,14.4,57.3,0.142,30,28,Secondary Playmaker,Timberwolves,1.1,0.2
'25 Timberwolves,Naz Reid,PF,12,14.2,6.0,2.3,21.5,57.7,0.125,33,35,Stretch Big,Timberwolves,0.7,0.9
'25 Timberwolves,Rudy Gobert,C,15,12.0,10.9,1.8,13,68.7,0.204,36,48,Elite Enforcer,Timberwolves,0.8,1.4
'25 Bulls,Patrick Williams,PF,6,9.0,3.8,2.0,16.9,51.2,0.012,22,30,Role Player,Bulls,0.8,0.5
'25 Magic,Anthony Black,SG,6,9.4,2.9,3.1,19.6,52.1,0.061,22,32,Role Player,Magic,1.1,0.6
'25 Magic,Jalen Suggs,PG,9,16.2,4.0,3.7,27.5,53.6,0.052,26,42,Elite Lockdown Defender,Magic,1.5,0.9
'25 Pelicans,Dejounte Murray,PG,11,17.5,6.5,7.4,27.3,49.4,0.009,32,35,Floor General,Pelicans,2.0,0.4
'25 Pistons,Tobias Harris,PF,8,13.7,5.9,2.2,17.6,57.1,0.108,26,28,Role Player,Pistons,1.0,0.8
'25 Rockets,Jabari Smith Jr.,PF,8,12.2,7.0,1.1,16.4,56.2,0.117,24,32,Stretch Big,Rockets,0.4,0.7
'26 76ers,VJ Edgecombe,SG/PG,15,16.0,5.6,4.2,20.1,54.0,0.081,35,36,Shot Creator,76ers,1.4,0.5
'26 Hornets,Kon Knueppel,SG/SF,16,18.5,5.3,3.4,22.3,63.3,0.151,38,28,Off-Ball Sniper,Hornets,0.7,0.2
'26 Knicks,Jalen Brunson,PG,25,26.0,3.3,6.8,30.4,58.0,0.163,44,26,Elite Shot Creator,Knicks,0.8,0.1
'26 Knicks,Jose Alvarado,PG,8,6.6,2.0,3.8,18.9,52.0,0.119,30,38,Lockdown Defender,Knicks,1.0,0.1
'26 Knicks,Josh Hart,SG/SF,13,12.0,7.4,4.8,16.7,61.2,0.147,32,40,Secondary Playmaker,Knicks,1.1,0.3
'26 Knicks,Karl-Anthony Towns,C/PF,22,20.1,11.9,3.0,25.9,61.9,0.197,40,32,Stretch Big,Knicks,0.9,0.5
'26 Knicks,Landry Shamet,SG,7,9.3,1.8,1.4,15.7,59.8,0.106,30,28,Off-Ball Sniper,Knicks,0.6,0.2
'26 Knicks,Mikal Bridges,SF/SG,16,14.4,3.8,3.7,17.3,58.7,0.143,34,40,Elite 3&D Wing,Knicks,1.3,0.8
'26 Knicks,Mitchell Robinson,C,12,5.7,8.8,0.9,10.7,67.6,0.236,26,46,Elite Rim Runner,Knicks,0.9,1.2
'26 Knicks,OG Anunoby,PF/SF,18,16.7,5.2,2.2,19.7,62.0,0.135,34,40,Elite Lockdown Defender,Knicks,1.6,0.7
'26 Lakers,Luka Doncic,PG/SG,29,33.5,7.7,8.3,38.1,61.6,0.199,48,30,Heliocentric Playmaker,Lakers,1.6,0.5
'26 Mavericks,Cooper Flagg,PF/SF,22,21.0,6.7,4.5,26.9,54.8,0.078,39,40,Shot Creator,Mavericks,1.2,0.9
'26 Spurs,De'Aaron Fox,PG,20,18.6,3.8,6.2,24.9,57.8,0.138,40,32,Elite Transition Maestro,Spurs,1.2,0.3
'26 Spurs,Dylan Harper,PG/SG,12,11.8,3.4,3.9,21.8,57.4,0.130,33,32,Secondary Playmaker,Spurs,0.8,0.3
'26 Spurs,Victor Wembanyama,C/PF,28,25.0,11.5,3.1,32.4,62.6,0.257,41,50,Defensive Unicorn,Spurs,1.0,3.1
'80 76ers,Henry Bibby,PG,7,9.0,2.5,3.7,17.7,49.1,0.079,27,28,Role Player,76ers,0.8,0.1
'80 Bullets,Kevin Grevey,SG,8,14.0,2.9,2.7,22,49.9,0.088,30,27,Off-Ball Sniper,Wizards,0.9,0.2
'80 Knicks,Bill Cartwright,C,17,21.7,8.9,2.0,20.6,60.8,0.148,38,34,Post Scorer,Knicks,0.6,1.2
'80 Knicks,Micheal Ray Richardson,PG,17,15.3,6.6,10.1,19.7,51.7,0.094,36,44,Floor General,Knicks,3.2,0.4
'80 Rockets,Calvin Murphy,SG/PG,14,20.0,2.0,3.9,23.1,54.3,0.129,36,31,Shot Creator,Rockets,1.9,0.1
'80 SuperSonics,Dennis Johnson,SG,20,19.0,5.1,4.1,24.2,48.9,0.120,36,46,Elite 3&D Wing,Sonics,1.8,1.0
'80 SuperSonics,Lonnie Shelton,PF,13,13.6,7.7,1.9,18.9,57.0,0.161,31,36,Enforcer,Sonics,1.2,1.0
'81 Bucks,Marques Johnson,SF,24,20.3,6.8,4.6,23.3,58.3,0.211,40,36,Shot Creator,Bucks,1.5,0.5
'81 Bucks,Mickey Johnson,PF,10,12.5,6.6,3.5,22.6,51.6,0.121,30,31,Role Player,Bucks,1.1,0.9
'81 Bulls,Artis Gilmore,C,22,17.9,10.1,2.1,18.5,69.9,0.208,38,42,Post Scorer,Bulls,0.6,2.4
'81 Cavaliers,Mike Mitchell,SF,13,24.5,6.1,1.7,26.9,51.3,0.091,37,27,Shot Creator,Cavaliers,0.8,0.6
'81 Celtics,Chris Ford,SG,8,8.9,2.0,3.6,13,48.8,0.066,27,31,Role Player,Celtics,1.2,0.3
'81 Celtics,Nate Archibald,PG,11,13.8,2.2,7.7,17.5,58.2,0.118,34,30,Floor General,Celtics,0.9,0.2
'81 Kings,Otis Birdsong,SG,18,24.6,3.6,3.3,26.8,58.0,0.152,40,30,Shot Creator,Kings,1.3,0.3
'81 Kings,Reggie King,PF,13,14.9,9.7,1.5,18.1,58.3,0.145,32,36,Post Scorer,Kings,1.3,0.5
'81 Kings,Scott Wedman,SF,12,19.0,5.3,2.8,24.1,50.3,0.077,34,30,Shot Creator,Kings,1.2,0.6
'81 Lakers,Jamaal Wilkes,SF,17,22.6,5.4,2.9,24.5,55.6,0.135,38,33,Shot Creator,Lakers,1.5,0.4
'81 Pacers,Johnny Davis,PG,11,14.4,2.2,6.3,19.2,52.2,0.107,33,29,Secondary Playmaker,Pacers,1.3,0.2
'81 Pistons,Kent Benson,C,11,15.7,6.8,2.9,22.2,52.4,0.075,32,32,Post Scorer,Pistons,1.2,1.1
'81 Pistons,Ron Lee,PG,7,4.2,2.7,4.4,12.5,43.5,0.037,22,37,Lockdown Defender,Pistons,2.0,0.4
'81 Spurs,George Johnson,C,11,5.0,7.3,1.1,10.4,51.7,0.112,24,45,Rim Protector,Spurs,0.6,3.4
'81 Warriors,Bernard King,SF,18,21.9,6.8,3.5,23.2,61.7,0.150,39,31,Elite Shot Creator,Warriors,0.9,0.4
'82 Bullets,Greg Ballard,SF,14,18.8,8.0,3.2,22,51.9,0.154,35,33,Glue Guy,Wizards,1.7,0.3
'82 Hawks,John Drew,SF,13,18.5,5.4,1.4,28.7,55.3,0.130,35,27,Shot Creator,Hawks,0.9,0.0
'82 Knicks,Maurice Lucas,PF,13,15.8,11.3,2.2,20.5,54.7,0.133,32,37,Enforcer,Knicks,0.9,0.9
'82 Lakers,Norm Nixon,PG,13,17.6,2.1,8.0,21.1,52.5,0.104,36,31,Floor General,Lakers,1.6,0.1
'82 Mavericks,Jay Vincent,SF,13,21.4,7.0,2.2,28.6,53.2,0.102,36,28,Shot Creator,Mavericks,1.1,0.3
'82 Rockets,Elvin Hayes,PF,11,16.1,9.1,1.8,20.2,51.3,0.081,31,32,Post Scorer,Rockets,0.8,1.3
'82 Rockets,Moses Malone,C,29,31.1,14.7,1.8,29.9,57.6,0.218,46,42,Elite Enforcer,Rockets,0.9,1.5
'82 SuperSonics,Gus Williams,PG,20,23.4,3.1,6.9,28.5,52.6,0.171,42,35,Shot Creator,Sonics,2.2,0.5
'82 SuperSonics,Jack Sikma,C,24,19.6,12.7,3.4,22.5,55.9,0.199,38,42,Two-Way Anchor,Sonics,1.2,1.3
'83 Hawks,Dan Roundfield,PF,18,19.0,11.4,2.9,24.2,52.6,0.127,35,41,Two-Way Anchor,Hawks,0.8,1.5
'83 Nets,Darwin Cook,PG,14,13.2,2.9,5.5,19.9,49.4,0.110,32,41,Lockdown Defender,Nets,2.4,0.6
'83 Pacers,Clark Kellogg,SF,13,20.1,10.6,2.8,25.5,51.6,0.119,35,33,Shot Creator,Pacers,1.7,0.5
'84 Blazers,Darnell Valentine,PG,8,10.2,1.9,5.8,17.4,52.0,0.093,30,30,Floor General,Blazers,1.6,0.1
'84 Blazers,Kenny Carr,PF,11,15.6,7.8,1.9,21.1,59.2,0.131,32,29,Post Scorer,Blazers,0.8,0.4
'84 Celtics,Gerald Henderson,PG,11,11.6,1.9,3.8,18.8,57.0,0.121,31,32,Secondary Playmaker,Celtics,1.5,0.2
'84 Kings,Mike Woodson,SG/SF,10,14.5,2.5,2.5,23.3,54.1,0.110,31,28,Shot Creator,Kings,1.2,0.4
'84 Mavericks,Brad Davis,PG,11,11.1,2.3,6.9,14.4,59.3,0.112,32,33,Floor General,Mavericks,1.2,0.2
'84 Nuggets,Kiki Vandeweghe,SF,20,29.4,4.8,3.1,27.8,61.8,0.181,44,26,Elite Shot Creator,Nuggets,0.7,0.6
'84 Suns,James Edwards,C,11,14.7,4.8,2.6,23.1,57.0,0.112,32,26,Post Scorer,Suns,0.3,0.4
'84 Suns,Kyle Macy,PG,9,10.1,2.3,4.3,15,54.5,0.099,29,33,Floor General,Suns,1.5,0.1
'84 Suns,Walter Davis,SG,14,20.0,2.6,5.5,25.9,55.9,0.118,37,29,Shot Creator,Suns,1.4,0.2
'85 Cavaliers,John Bagley,PG,9,9.9,3.6,8.6,16.3,52.4,0.092,31,32,Floor General,Cavaliers,1.6,0.1
'85 Cavaliers,World B. Free,SG,13,22.5,3.0,4.5,29.4,52.9,0.127,38,25,Shot Creator,Cavaliers,1.1,0.2
'85 Clippers,James Donaldson,C,12,11.3,8.1,0.6,15.2,67.9,0.101,29,38,Enforcer,Clippers,0.3,1.6
'85 Lakers,Kurt Rambis,PF,9,5.2,6.4,0.8,11.7,57.7,0.120,25,35,Glue Guy,Lakers,1.0,0.6
'85 Nuggets,T.R. Dunn,SG,11,5.4,4.8,1.9,7.8,53.1,0.092,24,45,Lockdown Defender,Nuggets,1.7,0.2
'85 Pacers,Herb Williams,PF,11,18.3,8.5,3.4,25,50.5,0.041,33,31,Post Scorer,Pacers,0.7,1.8
'86 Celtics,Scott Wedman,SF,8,8.0,2.4,1.1,20.2,49.9,0.093,26,27,Off-Ball Sniper,Celtics,0.5,0.3
'86 Mavericks,Dale Ellis,SG,4,7.1,2.3,0.5,20.4,50.2,0.071,24,25,Off-Ball Sniper,Mavericks,0.6,0.1
'86 Nets,Mike Gminski,C,16,16.5,8.2,1.6,19.9,59.4,0.175,35,35,Post Scorer,Nets,0.7,0.9
'86 Nuggets,Wayne Cooper,PF/C,13,13.1,7.8,1.0,20.4,50.9,0.116,30,40,Rim Protector,Nuggets,0.5,2.9
'87 Bucks,John Lucas,PG,13,17.5,2.9,6.7,23.8,53.7,0.152,36,30,Secondary Playmaker,Bucks,1.7,0.1
'87 Jazz,Kelly Tripucka,SF,8,10.1,3.1,3.1,18.9,55.4,0.085,28,29,Role Player,Jazz,1.1,0.1
'87 Nets,Orlando Woolridge,SF,15,20.7,4.9,3.5,23.4,59.0,0.124,37,31,Shot Creator,Nets,0.7,1.1
'87 Suns,Larry Nance,PF,24,22.5,8.7,3.4,22.6,60.7,0.190,40,44,Two-Way Anchor,Suns,1.2,2.1
'88 Bulls,Charles Oakley,PF,11,12.4,13.0,3.0,17.9,54.3,0.114,30,38,Enforcer,Bulls,0.8,0.3
'88 Knicks,Gerald Wilkins,SG,8,17.4,3.3,4.0,24.7,49.3,0.061,32,26,Shot Creator,Knicks,1.1,0.3
'88 Pistons,Adrian Dantley,SF,16,20.0,3.3,2.5,24.2,61.9,0.210,37,28,Elite Post Scorer,Pistons,0.6,0.1
'88 Spurs,Johnny Dawkins,PG,11,15.8,3.1,7.4,19.7,55.1,0.095,34,29,Elite Playmaker,Spurs,1.4,0.0
'89 Bullets,Bernard King,SF,12,20.7,4.7,3.6,28.1,53.5,0.092,36,25,Elite Shot Creator,Wizards,0.8,0.2
'89 Clippers,Gary Grant,PG,2,11.9,3.4,7.1,23.8,46.9,-0.009,28,26,Secondary Playmaker,Clippers,2.0,0.1
'89 Hawks,Moses Malone,C,20,20.2,11.8,1.4,23.4,58.1,0.178,37,37,Elite Post Scorer,Hawks,1.0,1.2
'89 Heat,Jon Sundvold,SG,2,10.4,1.3,2.0,23.9,50.6,0.037,26,21,Off-Ball Sniper,Heat,0.4,0.0
'89 Heat,Pat Cummings,PF,2,8.8,5.3,0.9,20.3,53.4,0.026,24,24,Role Player,Heat,0.5,0.3
'89 Heat,Pearl Washington,PG,2,7.6,2.3,4.2,21.2,47.5,0.021,25,26,Secondary Playmaker,Heat,1.4,0.1
'89 Heat,Scott Hastings,C,2,5.1,3.1,0.8,14.9,51.5,0.061,23,27,Role Player,Heat,0.4,0.6
'89 Heat,Sylvester Gray,SF,2,8.0,5.2,2.1,18.9,47.1,0.028,24,27,Role Player,Heat,0.7,0.5
'89 Hornets,Dell Curry,SG,7,11.9,2.2,1.0,29.5,52.7,0.052,28,22,Off-Ball Sniper,Hornets,0.9,0.1
'89 Hornets,Earl Cureton,C,7,6.5,6.0,1.6,12.7,51.2,0.035,23,33,Enforcer,Hornets,0.6,0.7
'89 Hornets,Michael Holton,PG,4,8.3,1.6,6.3,16.6,48.8,0.038,27,27,Floor General,Hornets,1.0,0.2
'89 Hornets,Robert Reid,SF,2,14.7,3.7,1.9,26.8,46.4,-0.002,28,20,Shot Creator,Hornets,0.6,0.2
'89 Hornets,Tim Kempton,PF,2,6.1,3.8,1.3,16.7,56.8,0.036,23,25,Role Player,Hornets,0.5,0.2
'89 Jazz,Bob Hansen,SG,7,7.4,2.8,1.1,16.5,51.2,0.083,25,29,Role Player,Jazz,0.8,0.1
'89 Jazz,John Stockton,PG,27,17.1,3.0,13.6,19.1,62.4,0.236,44,45,Elite Playmaker,Jazz,3.2,0.2
'89 Jazz,Mike Brown,C,2,4.5,3.9,0.6,15.4,49.1,0.064,22,27,Role Player,Jazz,0.4,0.3
'89 Rockets,Otis Thorpe,PF,13,16.7,9.6,2.5,17.7,59.1,0.133,34,34,Post Scorer,Rockets,1.0,0.5
'89 Rockets,Sleepy Floyd,PG,12,14.2,3.7,8.6,18.5,56.5,0.133,34,31,Elite Playmaker,Rockets,1.5,0.1
'89 Spurs,Willie Anderson,SG/SF,13,18.6,5.1,4.6,23.8,53.4,0.085,35,33,Shot Creator,Spurs,1.9,0.8
'89 Warriors,Manute Bol,C,9,3.9,5.8,0.3,9.7,42.1,0.046,21,44,Rim Protector,Warriors,0.1,4.3
'89 Warriors,Winston Garland,PG,11,14.5,4.2,6.4,19.5,48.3,0.082,33,33,Floor General,Warriors,2.2,0.2
'90 76ers,Charles Barkley,PF,29,25.2,11.5,3.9,24,66.1,0.269,45,43,Elite Post Scorer,76ers,1.9,0.6
'90 76ers,Hersey Hawkins,SG,15,18.5,3.7,3.2,22.5,57.0,0.135,36,33,Off-Ball Sniper,76ers,1.6,0.3
'90 76ers,Johnny Dawkins,PG,12,14.3,3.0,7.4,18.8,54.9,0.107,34,32,Floor General,76ers,1.5,0.1
'90 76ers,Rick Mahorn,PF,12,10.8,7.6,1.3,15.8,54.6,0.113,29,39,Enforcer,76ers,0.6,1.4
'90 76ers,Ron Anderson,SF,8,11.9,3.8,1.8,20.4,49.9,0.086,29,28,Shot Creator,76ers,0.9,0.2
'90 Celtics,Larry Bird,SF/PF,20,24.3,9.5,7.5,27.4,54.6,0.154,42,35,Elite Shot Creator,Celtics,1.4,0.8
'90 Clippers,Benoit Benjamin,C,14,13.5,9.3,2.2,18.4,57.8,0.113,31,42,Rim Protector,Clippers,0.8,2.6
'90 Clippers,Gary Grant,PG,9,13.1,4.4,10.0,21.1,50.7,0.039,32,32,Elite Playmaker,Clippers,2.5,0.1
'90 Hawks,Moses Malone,C,16,18.9,10.0,1.6,24.3,56.4,0.134,35,35,Post Scorer,Hawks,0.6,1.0
'90 Jazz,Mark Eaton,C,11,4.8,7.3,0.5,8.2,56.1,0.112,24,46,Rim Protector,Jazz,0.4,2.5
'90 Lakers,A.C. Green,PF,13,12.9,8.7,1.1,17.1,54.8,0.137,31,38,Enforcer,Lakers,0.8,0.6
'90 Lakers,Magic Johnson,PG/SF,29,22.3,6.6,11.5,24.8,62.2,0.270,49,40,Generational Playmaker,Lakers,1.7,0.4
'90 Magic,Terry Catledge,PF,8,19.4,7.6,1.0,24.6,52.5,0.049,32,24,Post Scorer,Magic,0.5,0.2
'90 Mavericks,Derek Harper,PG,20,18.0,3.0,7.4,22,56.7,0.158,38,40,Floor General,Mavericks,2.3,0.3
'90 Mavericks,James Donaldson,C,10,9.1,8.6,0.8,13.4,58.1,0.094,27,36,Enforcer,Mavericks,0.3,0.6
'90 Mavericks,Rolando Blackman,SG,13,19.4,3.5,3.6,23.6,55.2,0.111,36,29,Shot Creator,Mavericks,1.0,0.3
'90 Mavericks,Sam Perkins,PF,14,15.9,7.5,2.3,20,56.4,0.146,34,35,Stretch Big,Mavericks,1.2,0.8
'90 Nuggets,Alex English,SF,11,17.9,3.6,2.8,26,52.2,0.110,34,26,Shot Creator,Nuggets,0.6,0.3
'90 Pistons,James Edwards,C,10,14.5,4.2,0.8,22.9,54.9,0.117,31,25,Post Scorer,Pistons,0.3,0.5
'90 Spurs,Terry Cummings,PF,18,22.4,8.4,2.7,28.3,52.7,0.149,38,32,Post Scorer,Spurs,1.4,0.6
'90 Spurs,Willie Anderson,SG/SF,13,15.7,4.5,4.4,20.9,53.2,0.111,33,33,Shot Creator,Spurs,1.4,0.7
'91 Blazers,Buck Williams,PF,16,11.7,9.4,1.2,13.7,63.9,0.158,32,42,Enforcer,Blazers,0.6,0.6
'91 Blazers,Kevin Duckworth,C,8,15.8,6.6,1.1,22.8,52.5,0.082,31,26,Post Scorer,Blazers,0.4,0.4
'91 Bucks,Alvin Robertson,SG,18,13.6,5.7,5.5,20.3,53.8,0.142,33,47,Elite Lockdown Defender,Bucks,3.0,0.2
'91 Bucks,Frank Brickowski,C/PF,12,12.6,5.7,1.7,21.9,57.8,0.119,31,33,Post Scorer,Bucks,1.1,0.6
'91 Bucks,Fred Roberts,SF,10,10.8,3.4,1.6,18.2,58.3,0.096,29,31,Role Player,Bucks,0.8,0.4
'91 Celtics,Brian Shaw,PG,11,13.8,4.7,7.6,19.3,51.9,0.102,34,32,Secondary Playmaker,Celtics,1.3,0.4
'91 Celtics,Kevin McHale,PF,20,18.4,7.1,1.9,23.9,60.6,0.182,37,35,Elite Post Scorer,Celtics,0.4,2.1
'91 Celtics,Robert Parish,C,20,14.9,10.6,0.8,19,63.7,0.198,34,43,Two-Way Anchor,Celtics,0.8,1.3
'91 Hawks,Doc Rivers,PG,13,15.2,3.2,4.3,20.1,52.7,0.116,33,35,Secondary Playmaker,Hawks,1.9,0.6
'91 Hawks,Dominique Wilkins,SF,22,25.9,9.0,3.3,28.1,55.5,0.177,42,36,Elite Shot Creator,Hawks,1.5,0.8
'91 Hornets,Johnny Newman,SF,10,16.9,3.1,2.3,24.3,55.9,0.080,32,27,Shot Creator,Hornets,1.2,0.2
'91 Jazz,Jeff Malone,SG,13,18.6,3.0,2.1,22.5,56.0,0.100,35,28,Shot Creator,Jazz,0.7,0.1
'91 Kings,Antoine Carr,PF,11,20.1,5.5,2.5,27.2,55.4,0.103,35,26,Post Scorer,Kings,0.6,1.3
'91 Kings,Lionel Simmons,SF,10,18.0,8.8,4.0,25.3,47.6,0.044,32,31,Shot Creator,Kings,1.4,1.1
'91 Kings,Travis Mays,SG,8,14.3,2.8,4.0,21,52.6,0.047,30,27,Shot Creator,Kings,1.3,0.2
'91 Lakers,Byron Scott,SG,11,14.5,3.0,2.2,19.9,53.4,0.120,32,31,Off-Ball Sniper,Lakers,1.2,0.3
'91 Lakers,James Worthy,SF,17,21.4,4.6,3.5,24.6,53.1,0.143,38,32,Transition Maestro,Lakers,1.3,0.4
'91 Magic,Scott Skiles,PG,14,17.2,3.4,8.4,21.8,56.3,0.124,37,30,Floor General,Magic,1.1,0.1
'91 Mavericks,Rodney McCray,SF/PF,10,11.4,7.6,3.5,15.5,55.1,0.100,30,34,Glue Guy,Mavericks,0.9,0.7
'91 Nets,Sam Bowie,C,10,12.9,7.7,2.4,20.3,48.6,0.066,29,35,Rim Protector,Nets,0.7,1.5
'91 Nuggets,Michael Adams,PG,20,26.5,3.9,10.5,28.5,53.0,0.128,44,32,Transition Maestro,Nuggets,2.2,0.1
'91 Spurs,Rod Strickland,PG,13,13.8,3.8,8.0,18.1,53.8,0.132,34,33,Elite Playmaker,Spurs,2.0,0.2
'91 Timberwolves,Tony Campbell,SF,10,21.8,4.5,2.8,28.1,49.4,0.062,35,26,Shot Creator,Timberwolves,1.6,0.6
'92 Bullets,Michael Adams,PG,13,18.1,4.0,7.6,24.2,50.6,0.090,36,30,Transition Maestro,Wizards,1.9,0.1
'92 Bullets,Pervis Ellison,C,20,20.0,11.2,2.9,22.6,57.4,0.131,36,42,Two-Way Anchor,Wizards,0.9,2.7
'92 Cavaliers,Larry Nance,PF,20,17.0,8.3,2.9,19.1,58.6,0.204,36,46,Two-Way Anchor,Cavaliers,1.0,3.0
'92 Hawks,Kevin Willis,PF,18,18.3,15.5,2.1,22,53.5,0.143,35,40,Enforcer,Hawks,0.9,0.7
'92 Heat,Glen Rice,SF,15,22.3,5.0,2.3,23.9,56.1,0.126,37,31,Shot Creator,Heat,1.1,0.4
'92 Heat,Rony Seikaly,C,12,16.4,11.8,1.4,20.7,55.4,0.106,32,33,Post Scorer,Heat,0.5,1.5
'92 Hornets,Kendall Gill,SG,13,20.5,5.1,4.2,24.7,50.9,0.077,35,32,Shot Creator,Hornets,1.9,0.6
'92 Jazz,Blue Edwards,SF,10,12.6,3.7,1.7,19.2,56.9,0.110,30,31,Role Player,Jazz,1.0,0.6
'92 Knicks,Mark Jackson,PG,11,11.3,3.8,8.6,18.7,54.2,0.149,32,31,Floor General,Knicks,1.4,0.2
'92 Knicks,Xavier McDaniel,SF,8,13.7,5.6,1.8,23.3,50.9,0.093,30,27,Shot Creator,Knicks,0.7,0.3
'92 Pacers,Detlef Schrempf,SF/PF,17,17.3,9.6,3.9,21.1,61.7,0.181,36,35,Secondary Playmaker,Pacers,0.8,0.5
'92 Suns,Andrew Lang,C,13,7.7,6.7,0.5,13.4,56.8,0.140,27,44,Rim Protector,Suns,0.6,2.5
'92 Suns,Jeff Hornacek,SG,20,20.1,5.0,5.1,20.9,59.2,0.181,39,38,Off-Ball Sniper,Suns,2.0,0.4
'92 SuperSonics,Benoit Benjamin,C,12,14.0,8.1,1.2,22.2,51.7,0.054,30,37,Rim Protector,Sonics,0.6,1.9
'92 Timberwolves,Pooh Richardson,PG,10,16.5,3.7,8.4,22.5,50.4,0.068,34,29,Floor General,Timberwolves,1.5,0.3
'93 Timberwolves,Doug West,SG,11,19.3,3.1,2.9,22.1,55.9,0.066,34,27,Shot Creator,Timberwolves,1.1,0.3
'94 Blazers,Harvey Grant,SF,9,10.4,4.6,1.4,17.1,48.0,0.089,27,35,3&D Wing,Blazers,0.9,0.6
'94 Bulls,Pete Myers,SG,7,7.9,2.2,3.0,16.9,50.7,0.072,26,29,Role Player,Bulls,1.0,0.2
'94 Clippers,Dominique Wilkins,SF,18,29.1,7.0,2.2,31.9,53.5,0.130,42,28,Elite Shot Creator,Clippers,1.2,0.3
'94 Heat,Steve Smith,SG,15,17.3,4.5,5.1,22.1,55.2,0.141,36,32,Shot Creator,Heat,1.1,0.4
'94 Spurs,Dennis Rodman,PF,15,4.7,17.3,2.3,7.1,54.9,0.140,27,49,Elite Enforcer,Spurs,0.7,0.4
'94 Timberwolves,Christian Laettner,C/PF,11,16.8,8.6,4.4,24.4,53.6,0.081,33,30,Post Scorer,Timberwolves,1.2,1.2
'95 76ers,Dana Barros,PG,20,20.6,3.3,7.5,21.2,63.2,0.183,41,36,Shot Creator,76ers,1.8,0.0
'95 Blazers,Rod Strickland,PG,17,18.9,5.0,8.8,24.6,54.4,0.179,39,33,Floor General,Blazers,1.9,0.1
'95 Lakers,Vlade Divac,C,18,16.0,10.4,4.1,20.4,56.8,0.162,35,41,Post Scorer,Lakers,1.4,2.2
'95 Pacers,Byron Scott,SG,9,10.0,1.9,1.4,24,58.7,0.124,28,28,Off-Ball Sniper,Pacers,0.8,0.2
'95 Pacers,Derrick McKey,SF,14,13.3,4.9,3.4,18.5,55.8,0.127,31,42,Lockdown Defender,Pacers,1.5,0.6
'96 Cavaliers,Danny Ferry,SF/PF,9,13.3,3.8,2.3,20.7,55.7,0.098,30,29,Off-Ball Sniper,Cavaliers,0.7,0.5
'96 Grizzlies,Blue Edwards,SG/SF,7,12.7,4.2,2.6,20,49.8,0.032,28,29,Role Player,Grizzlies,1.4,0.6
'96 Grizzlies,Greg Anthony,PG,13,14.0,2.5,6.9,23.3,53.0,0.111,34,31,Floor General,Grizzlies,1.7,0.2
'96 Nuggets,Dale Ellis,SG,11,14.9,3.9,1.7,19.3,58.0,0.114,32,29,Off-Ball Sniper,Nuggets,0.7,0.1
'96 Pistons,Allan Houston,SG,12,19.7,3.7,3.0,25.4,57.6,0.112,35,27,Off-Ball Sniper,Pistons,0.7,0.2
'96 Pistons,Otis Thorpe,PF,13,14.2,8.4,1.9,20.3,57.3,0.128,32,35,Post Scorer,Pistons,0.6,0.5
'96 Rockets,Sam Cassell,PG,11,14.5,3.1,4.6,25.1,56.5,0.110,33,26,Shot Creator,Rockets,0.9,0.1
'96 Spurs,Chuck Person,SF,8,10.9,5.2,1.3,17.8,58.1,0.125,28,28,Off-Ball Sniper,Spurs,0.6,0.3
'96 Suns,A.C. Green,SF/PF,8,7.5,6.8,0.9,13.2,55.8,0.100,26,32,Glue Guy,Suns,0.5,0.3
'96 Warriors,B.J. Armstrong,PG,9,12.3,2.2,4.9,18.8,59.5,0.149,31,28,Off-Ball Sniper,Warriors,0.8,0.1
'96 Warriors,Joe Smith,PF,10,15.3,8.7,1.0,20.6,52.3,0.116,30,32,Post Scorer,Warriors,1.0,1.6
'97 Bullets,Chris Webber,PF,20,20.1,10.3,4.6,24.6,55.4,0.159,38,39,Elite Rim Runner,Wizards,1.7,1.9
'97 Celtics,David Wesley,PG,13,16.8,3.6,7.3,18.8,56.3,0.097,35,35,Secondary Playmaker,Celtics,2.2,0.2
'97 Clippers,Malik Sealy,SG/SF,8,13.5,3.0,2.1,22.3,50.4,0.063,29,30,Shot Creator,Clippers,1.6,0.6
'97 Grizzlies,Anthony Peeler,SG,7,14.5,3.4,3.6,24.9,48.7,0.012,29,25,Off-Ball Sniper,Grizzlies,1.5,0.2
'97 Grizzlies,George Lynch,SF,8,8.3,6.4,1.9,17.4,51.2,0.070,26,33,Glue Guy,Grizzlies,1.5,0.4
'97 Hornets,Anthony Mason,PF,17,16.2,11.4,5.7,17.6,58.5,0.173,37,37,Secondary Playmaker,Hornets,1.0,0.5
'97 Hornets,Vlade Divac,C,15,12.6,9.0,3.7,19.1,53.3,0.123,31,43,Two-Way Anchor,Hornets,1.3,2.2
'97 Magic,Rony Seikaly,C,14,17.3,9.5,1.2,23.7,56.7,0.125,33,33,Post Scorer,Magic,0.7,1.4
'97 Nets,Kendall Gill,SG,17,21.8,6.1,4.0,25.4,53.0,0.132,38,34,Shot Creator,Nets,1.9,0.6
'97 Nuggets,Ervin Johnson,C,12,7.1,11.1,0.9,11.2,54.3,0.096,25,46,Rim Protector,Nuggets,0.8,2.8
'97 Pacers,Dale Davis,PF,11,10.4,9.7,0.7,15.9,53.2,0.124,28,40,Enforcer,Pacers,0.8,1.0
'97 Pistons,Lindsey Hunter,PG,12,14.2,2.8,1.9,20.1,51.5,0.101,30,40,Lockdown Defender,Pistons,1.6,0.3
'97 Raptors,Damon Stoudamire,PG,11,20.2,4.1,8.8,25.3,51.6,0.110,37,27,Elite Playmaker,Raptors,1.5,0.2
'97 Raptors,Popeye Jones,PF,9,7.8,8.6,1.1,13.1,52.2,0.083,26,37,Enforcer,Raptors,0.7,0.5
'97 Raptors,Walt Williams,SF,11,16.4,5.0,2.7,21.4,55.1,0.098,32,30,Off-Ball Sniper,Raptors,1.3,0.8
'97 Rockets,Charles Barkley,PF,24,19.2,13.5,4.7,23.2,58.1,0.224,39,37,Elite Post Scorer,Rockets,1.3,0.5
'97 Timberwolves,Stephon Marbury,PG,10,15.8,2.7,7.8,24.2,51.9,0.077,34,26,Shot Creator,Timberwolves,1.0,0.3
'98 Bucks,Ray Allen,SG,13,19.5,4.9,4.3,24.3,53.9,0.102,36,30,Off-Ball Sniper,Bucks,1.4,0.1
'98 Bucks,Terrell Brandon,PG,14,16.8,3.5,7.7,24.2,52.6,0.136,36,33,Floor General,Bucks,2.2,0.3
'98 Bucks,Tyrone Hill,PF,11,10.0,10.7,1.5,14.1,53.8,0.113,28,39,Enforcer,Bucks,1.2,0.5
'98 Cavaliers,Zydrunas Ilgauskas,C,13,13.9,8.8,0.9,22.4,56.4,0.189,31,34,Post Scorer,Cavaliers,0.6,1.6
'98 Grizzlies,Otis Thorpe,PF,8,11.2,7.9,3.4,17.5,52.3,0.041,28,32,Enforcer,Grizzlies,0.6,0.5
'98 Jazz,Adam Keefe,PF,9,7.8,5.5,1.1,13.2,60.5,0.153,27,32,Glue Guy,Jazz,0.7,0.3
'98 Jazz,Howard Eisley,PG,8,7.7,2.0,4.2,20,54.1,0.081,27,27,Secondary Playmaker,Jazz,0.7,0.2
'98 Jazz,Shandon Anderson,SG/SF,8,8.3,2.8,1.1,19.5,58.6,0.127,27,29,Role Player,Jazz,0.8,0.2
'98 Knicks,Charlie Ward,PG,11,7.8,3.3,5.7,15,56.7,0.148,29,36,Floor General,Knicks,1.8,0.5
'98 Knicks,Larry Johnson,PF/SF,10,15.5,5.7,2.1,22.1,53.9,0.137,32,27,Post Scorer,Knicks,0.6,0.2
'98 Nets,Jayson Williams,PF,16,12.9,13.6,1.0,16.1,54.1,0.172,32,42,Elite Enforcer,Nets,0.7,0.8
'98 Nets,Sam Cassell,PG,18,19.6,3.0,8.0,27.5,53.3,0.152,39,31,Shot Creator,Nets,1.6,0.3
'98 Pacers,Antonio Davis,C/PF,11,9.6,6.8,0.7,17.5,55.8,0.163,28,37,Enforcer,Pacers,0.5,0.9
'98 Pacers,Mark Jackson,PG,10,8.3,3.9,8.7,16.8,50.1,0.150,31,32,Floor General,Pacers,1.0,0.0
'98 Raptors,Marcus Camby,C/PF,11,12.1,7.4,1.8,21.6,44.8,0.022,27,43,Rim Protector,Raptors,1.1,3.7
'98 Rockets,Kevin Willis,C/PF,11,16.1,8.4,1.0,24.1,55.5,0.114,32,29,Post Scorer,Rockets,0.7,0.5
'98 Suns,Rex Chapman,SG,10,15.9,2.5,3.0,23.1,52.1,0.095,32,27,Shot Creator,Suns,1.0,0.2
'98 SuperSonics,Vin Baker,PF,17,19.2,8.0,1.9,24.7,56.4,0.169,36,33,Post Scorer,Sonics,1.1,1.0
'98 Warriors,Erick Dampier,C,10,11.8,8.7,1.1,18.7,50.2,0.072,28,35,Rim Protector,Warriors,0.5,1.7
'98 Wizards,Rod Strickland,PG,16,17.8,5.3,10.5,23.7,50.1,0.129,39,32,Elite Playmaker,Wizards,1.7,0.3
'99 Grizzlies,Cherokee Parks,C,1,5.5,5.1,0.8,14.3,44.5,0.010,21,27,Role Player,Grizzlies,0.6,0.6
'99 Grizzlies,Tony Massenburg,PF,8,11.2,6.0,0.5,20.9,52.7,0.076,27,28,Role Player,Grizzlies,0.6,0.9
'99 Hornets,David Wesley,PG,13,14.1,3.2,6.4,19.8,56.1,0.124,34,35,Secondary Playmaker,Hornets,2.0,0.2
'99 Kings,Chris Webber,PF,18,20.0,13.0,4.1,24.9,49.1,0.102,37,39,Elite Post Scorer,Kings,1.4,2.1
'99 Kings,Jason Williams,PG,8,12.8,3.1,6.0,19.1,48.3,0.055,30,30,Transition Maestro,Kings,1.9,0.0
'99 Kings,Vlade Divac,C,14,14.3,10.0,4.3,19.4,53.3,0.142,34,36,Floor General,Kings,0.9,1.0
'99 Magic,Darrell Armstrong,PG,20,13.8,3.6,6.7,22.9,57.5,0.205,37,38,Secondary Playmaker,Magic,2.2,0.1
'99 Magic,Matt Harpring,SF,8,8.2,4.3,0.9,18.6,53.3,0.113,27,29,Role Player,Magic,0.6,0.1
'99 Mavericks,Michael Finley,SG/SF,15,20.2,5.3,4.4,24.2,51.7,0.126,37,31,Shot Creator,Mavericks,1.3,0.3
'99 Nuggets,Nick Van Exel,PG,8,16.5,2.3,7.4,24.3,48.8,0.058,34,24,Shot Creator,Nuggets,0.8,0.1
'99 Rockets,Scottie Pippen,SF,15,14.5,6.5,5.9,19.7,53.0,0.116,33,40,Elite Lockdown Defender,Rockets,2.0,0.7
'99 Suns,Jason Kidd,PG,20,16.9,6.8,10.8,21.4,52.7,0.188,40,40,Elite Playmaker,Suns,2.3,0.4
'99 Wizards,Mitch Richmond,SG,11,19.7,3.4,2.4,25.7,52.7,0.082,34,27,Shot Creator,Wizards,1.3,0.2
'00 Cavaliers,Lamond Murray,SF,11,15.9,5.7,1.8,24.3,51.7,0.067,31,31,Shot Creator,Cavaliers,1.4,0.5
'00 Celtics,Kenny Anderson,PG,13,14.0,2.7,5.1,20.5,52.4,0.136,33,33,Floor General,Celtics,1.7,0.1
'00 Hawks,Dikembe Mutombo,C,18,11.5,14.1,1.3,13.8,62.1,0.160,31,50,Rim Protector,Hawks,0.3,3.3
'00 Hawks,Jim Jackson,SG/SF,8,16.7,5.0,2.9,24.2,49.6,0.049,31,24,Shot Creator,Hawks,0.7,0.1
'00 Heat,Alonzo Mourning,C,29,21.7,9.5,1.6,28.1,59.6,0.226,40,49,Elite Enforcer,Heat,0.5,3.7
'00 Heat,Tim Hardaway,PG,12,13.4,2.9,7.4,22.8,50.0,0.123,34,28,Floor General,Heat,0.9,0.1
'00 Hornets,Derrick Coleman,PF,14,16.7,8.5,2.4,25.2,54.1,0.133,34,32,Post Scorer,Hornets,0.5,1.8
'00 Hornets,Eddie Jones,SG,22,20.1,4.8,4.2,23.4,55.5,0.172,38,45,Elite 3&D Wing,Hornets,2.7,0.7
'00 Jazz,Bryon Russell,SF,13,14.1,5.2,1.9,18.4,55.0,0.146,31,39,3&D Wing,Jazz,1.6,0.3
'00 Jazz,Jeff Hornacek,SG,11,12.4,2.4,2.6,19.9,59.0,0.147,31,30,Off-Ball Sniper,Jazz,0.9,0.2
'00 Jazz,Karl Malone,PF,25,25.5,9.5,3.7,31.9,58.2,0.249,42,33,Elite Post Scorer,Jazz,1.0,0.9
'00 Jazz,Olden Polynice,C,8,5.3,5.5,0.5,12.9,49.7,0.084,23,35,Enforcer,Jazz,0.4,1.0
'00 Magic,Bo Outlaw,PF,12,6.0,6.4,3.0,9.8,59.7,0.140,27,42,Glue Guy,Magic,1.4,1.8
'00 Magic,John Amaechi,C,7,10.5,3.3,1.2,24.1,50.5,0.067,27,23,Post Scorer,Magic,0.4,0.5
'00 Nets,Keith Van Horn,PF,12,19.2,8.5,2.0,26.8,53.7,0.096,34,28,Shot Creator,Nets,0.8,0.8
'00 Nuggets,Raef LaFrentz,C/PF,13,12.4,7.9,1.2,19.3,51.2,0.116,30,39,Rim Protector,Nuggets,0.5,2.2
'00 Pacers,Mark Jackson,PG,10,8.1,3.7,8.0,16.3,53.8,0.146,31,32,Floor General,Pacers,0.9,0.1
'00 Spurs,Avery Johnson,PG,9,11.2,1.9,6.0,19,50.0,0.117,30,33,Secondary Playmaker,Spurs,0.9,0.2
'00 Suns,Anfernee Hardaway,SG/SF,17,16.9,5.8,5.3,21.1,54.9,0.165,36,37,Secondary Playmaker,Suns,1.6,0.6
'00 SuperSonics,Gary Payton,PG,27,24.2,6.5,8.9,26.8,53.5,0.195,42,39,Elite Lockdown Defender,Sonics,1.9,0.2
'00 SuperSonics,Vin Baker,PF,11,16.6,7.7,1.9,23.6,50.0,0.059,32,30,Post Scorer,Sonics,0.6,0.8
'00 Wizards,Juwan Howard,PF,8,14.9,5.7,3.0,22.2,49.6,0.031,30,26,Post Scorer,Wizards,0.8,0.3
'00 Wizards,Rod Strickland,PG,8,12.6,3.8,7.5,22,48.5,0.081,31,29,Floor General,Wizards,1.4,0.3
'01 Clippers,Lamar Odom,SF/PF,14,17.2,7.8,5.2,24.1,53.6,0.111,35,34,Secondary Playmaker,Clippers,1.0,1.6
'01 Hawks,Jason Terry,PG/SG,13,19.7,3.3,4.9,25.5,53.1,0.100,36,28,Shot Creator,Hawks,1.3,0.1
'01 Heat,Brian Grant,PF,16,15.2,8.8,1.2,23.4,53.6,0.151,33,37,Enforcer,Heat,0.7,0.9
'01 Heat,Eddie Jones,SG,20,17.4,4.6,2.7,23.9,55.3,0.166,36,40,3&D Wing,Heat,1.7,0.9
'01 Jazz,John Stockton,PG,18,11.5,2.8,8.7,18.8,61.0,0.216,36,37,Floor General,Jazz,1.6,0.3
'01 Kings,Jason Williams,PG,8,9.4,2.4,5.4,17,49.8,0.079,28,29,Transition Maestro,Kings,1.2,0.1
'01 Knicks,Latrell Sprewell,SF/SG,12,17.7,4.5,3.5,25.8,49.7,0.082,33,33,Shot Creator,Knicks,1.4,0.4
'01 Knicks,Marcus Camby,C,17,12.0,11.5,0.8,17,55.9,0.233,31,46,Rim Protector,Knicks,1.0,2.2
'01 Mavericks,Shawn Bradley,C,13,7.1,7.4,0.5,13.9,55.1,0.151,27,44,Rim Protector,Mavericks,0.4,2.8
'01 Nuggets,Antonio McDyess,PF,17,20.8,12.1,2.1,26.5,53.8,0.146,37,33,Elite Rim Runner,Nuggets,0.6,1.5
'01 Nuggets,James Posey,SF,9,8.1,5.3,2.0,14.9,51.1,0.080,26,37,3&D Wing,Nuggets,1.1,0.5
'01 Rockets,Cuttino Mobley,SG,13,19.5,5.0,2.5,24.3,54.1,0.130,35,29,Shot Creator,Rockets,1.1,0.3
'01 Rockets,Hakeem Olajuwon,C,13,11.9,7.4,1.2,21.9,52.6,0.155,29,41,Enforcer,Rockets,1.2,1.5
'01 SuperSonics,Patrick Ewing,C,8,9.6,7.4,1.2,20.3,47.8,0.046,26,30,Post Scorer,Sonics,0.7,1.2
'02 Raptors,Alvin Williams,PG,9,11.8,3.4,5.7,18.4,47.0,0.086,30,32,Secondary Playmaker,Raptors,1.6,0.3
'02 SuperSonics,Brent Barry,SG,18,14.4,5.4,5.3,16.2,65.2,0.191,36,39,Off-Ball Sniper,Sonics,1.8,0.5
'02 Timberwolves,Chauncey Billups,PG,13,12.5,2.8,5.5,20.4,55.5,0.156,33,30,Secondary Playmaker,Timberwolves,0.8,0.2
'02 Wizards,Richard Hamilton,SG,11,20.0,3.4,2.7,28.6,51.1,0.087,35,24,Shot Creator,Wizards,0.6,0.2
'03 Bulls,Jalen Rose,SF,10,22.1,4.3,4.8,27.4,50.8,0.052,36,24,Shot Creator,Bulls,0.9,0.3
'03 Clippers,Andre Miller,PG,9,13.6,4.0,6.7,20.3,49.5,0.076,32,29,Floor General,Clippers,1.2,0.1
'03 Grizzlies,Stromile Swift,PF,10,9.7,5.7,0.7,21.2,54.2,0.108,28,32,Rim Runner,Grizzlies,0.8,1.6
'03 Hawks,Glenn Robinson,SF,10,20.8,6.6,3.0,28.8,51.9,0.055,34,26,Shot Creator,Hawks,1.3,0.4
'03 Hawks,Shareef Abdur-Rahim,PF,17,19.9,8.4,3.0,24.2,56.6,0.151,37,32,Post Scorer,Hawks,1.1,0.5
'03 Kings,Bobby Jackson,PG,16,15.2,3.7,3.1,23.8,56.1,0.157,35,32,Shot Creator,Kings,1.2,0.1
'03 Knicks,Kurt Thomas,PF,12,14.0,7.9,2.0,22.4,51.1,0.100,30,36,Enforcer,Knicks,1.0,1.2
'03 Pacers,Brad Miller,C,13,13.1,8.3,2.6,18.7,57.9,0.202,32,34,Post Scorer,Pacers,0.9,0.6
'03 Suns,Stephon Marbury,PG,18,22.3,3.2,8.1,27.7,52.0,0.142,41,29,Elite Shot Creator,Suns,1.3,0.2
'03 Warriors,Gilbert Arenas,PG,14,18.3,4.7,6.3,24.9,54.0,0.109,36,30,Shot Creator,Warriors,1.5,0.2
'03 Wizards,Jerry Stackhouse,SG,12,21.5,3.7,4.5,27.9,52.8,0.114,37,25,Shot Creator,Wizards,0.9,0.4
'03 Wizards,Michael Jordan,SF,11,20.0,6.1,3.8,28.7,49.1,0.099,35,28,Elite Shot Creator,Wizards,1.5,0.5
'04 Bucks,Brian Skinner,C,9,10.5,7.3,0.9,18.7,51.3,0.083,27,35,Rim Protector,Bucks,0.5,1.1
'04 Bucks,Joe Smith,PF,10,10.9,8.5,1.0,18,51.0,0.134,28,33,Role Player,Bucks,0.6,1.2
'04 Bulls,Jamal Crawford,SG,8,17.3,3.5,5.1,25.7,48.6,0.069,32,26,Shot Creator,Bulls,1.4,0.4
'04 Heat,Lamar Odom,SF/PF,15,17.1,9.7,4.1,24.5,51.6,0.134,35,34,Secondary Playmaker,Heat,1.1,0.9
'04 Kings,Brad Miller,C,16,14.1,10.3,4.3,17.6,57.9,0.184,34,38,Floor General,Kings,0.9,1.2
'04 Mavericks,Antawn Jamison,SF/PF,16,14.8,6.3,0.9,20.7,58.1,0.183,34,35,Shot Creator,Mavericks,1.0,0.4
'04 Mavericks,Antoine Walker,PF,8,14.0,8.3,4.5,21.8,47.5,0.066,31,29,Secondary Playmaker,Mavericks,0.8,0.8
'04 Pacers,Al Harrington,PF,11,13.3,6.4,1.7,22.9,51.4,0.116,31,29,Shot Creator,Pacers,1.0,0.3
'04 Timberwolves,Latrell Sprewell,SG,11,16.8,3.8,3.5,23.6,49.3,0.088,33,29,Shot Creator,Timberwolves,1.1,0.3
'04 Timberwolves,Sam Cassell,PG,20,19.8,3.3,7.3,27.2,56.6,0.205,40,31,Elite Playmaker,Timberwolves,1.3,0.2
'04 Warriors,Erick Dampier,C,16,12.3,12.0,0.8,17.8,57.3,0.178,31,43,Rim Protector,Warriors,0.4,1.9
'04 Warriors,Mike Dunleavy,SF,8,11.7,5.9,2.9,18.6,54.7,0.107,29,30,Glue Guy,Warriors,0.9,0.2
'05 Cavaliers,Zydrunas Ilgauskas,C,16,16.9,8.6,1.3,24.1,55.0,0.149,34,35,Post Scorer,Cavaliers,0.7,2.1
'05 Magic,Steve Francis,PG,14,21.3,5.8,7.0,28,52.1,0.100,38,29,Shot Creator,Magic,1.4,0.4
'05 Raptors,Jalen Rose,SG/SF,10,18.5,3.4,2.6,25.5,56.2,0.085,33,25,Shot Creator,Raptors,0.8,0.1
'05 Raptors,Morris Peterson,SG,10,12.5,4.1,2.1,18.9,54.3,0.098,29,35,3&D Wing,Raptors,1.1,0.2
'05 Rockets,Tracy McGrady,SG/SF,20,25.7,6.2,5.7,31.2,52.6,0.180,42,32,Elite Shot Creator,Rockets,1.7,0.7
'05 SuperSonics,Rashard Lewis,SF,16,20.5,5.5,1.3,24,57.1,0.150,36,31,Off-Ball Sniper,Sonics,1.1,0.9
'06 76ers,Chris Webber,PF,11,20.2,9.9,3.4,27.7,48.2,0.074,34,30,Post Scorer,76ers,1.4,0.8
'06 Grizzlies,Eddie Jones,SG,14,11.8,3.7,2.4,18.1,54.2,0.141,31,40,3&D Wing,Grizzlies,1.7,0.4
'06 Raptors,Mike James,PG,14,20.3,3.3,5.8,25,58.3,0.125,38,27,Shot Creator,Raptors,0.9,0.0
'06 Rockets,Juwan Howard,PF,8,11.8,6.7,1.4,20.2,49.9,0.069,28,27,Post Scorer,Rockets,0.6,0.1
'07 Blazers,Zach Randolph,PF,13,23.6,10.1,2.2,33.1,53.7,0.112,37,26,Post Scorer,Blazers,0.8,0.2
'07 Bulls,Ben Wallace,C,13,6.4,10.7,2.4,10.6,45.6,0.146,26,48,Enforcer,Bulls,1.4,2.0
'07 Knicks,Eddy Curry,C,11,19.5,7.0,0.8,25.5,60.3,0.079,34,25,Post Scorer,Knicks,0.4,0.5
'07 Knicks,Jamal Crawford,SG,8,17.6,3.2,4.4,24.1,51.7,0.069,33,25,Shot Creator,Knicks,1.0,0.1
'07 Mavericks,Devin Harris,PG,13,10.2,2.5,3.7,19.1,57.4,0.151,31,33,Role Player,Mavericks,1.2,0.3
'07 Raptors,Chris Bosh,PF,20,22.6,10.7,2.5,26.7,57.7,0.174,39,34,Elite Post Scorer,Raptors,0.6,1.3
'07 Rockets,Rafer Alston,PG,9,13.3,3.4,5.4,19.4,49.6,0.104,31,30,Secondary Playmaker,Rockets,1.6,0.1
'08 76ers,Andre Iguodala,SF,18,19.9,5.4,4.8,23.8,54.3,0.143,37,40,Transition Maestro,76ers,2.1,0.6
'08 76ers,Andre Miller,PG,14,17.0,4.0,6.9,22.6,53.7,0.131,36,31,Floor General,76ers,1.3,0.1
'08 76ers,Samuel Dalembert,C,14,10.5,10.4,0.5,15.4,55.6,0.121,29,43,Rim Protector,76ers,0.5,2.3
'08 Bobcats,Jason Richardson,SG,15,21.8,5.4,3.1,25.9,55.4,0.113,37,31,Shot Creator,Hornets,1.4,0.7
'08 Bucks,Mo Williams,PG,11,17.2,3.5,6.3,22.1,56.6,0.091,34,26,Shot Creator,Bucks,1.2,0.2
'08 Clippers,Chris Kaman,C,12,15.7,12.7,1.9,21.7,53.8,0.083,31,36,Post Scorer,Clippers,0.6,2.8
'08 Grizzlies,Rudy Gay,SF,12,20.1,6.2,2.0,25,54.6,0.080,34,31,Shot Creator,Grizzlies,1.4,1.0
'08 Jazz,Ronnie Brewer,SG,15,12.0,2.9,1.8,17.5,61.2,0.178,31,40,3&D Wing,Jazz,1.7,0.3
'08 Suns,Grant Hill,SF,12,13.1,5.0,2.9,18,57.6,0.127,32,33,Glue Guy,Suns,0.9,0.8
'08 Warriors,Andris Biedrins,C,13,10.5,9.8,1.0,14.4,63.7,0.185,30,39,Rim Runner,Warriors,0.7,1.2
'08 Wizards,Brendan Haywood,C,13,10.6,7.2,0.9,17.3,58.2,0.146,29,39,Rim Protector,Wizards,0.4,1.7
'09 76ers,Thaddeus Young,PF,10,15.3,5.0,1.1,20.5,54.9,0.102,31,29,Rim Runner,76ers,1.3,0.3
'09 Blazers,Brandon Roy,SG,24,22.6,4.7,5.1,27.4,57.3,0.223,42,33,Elite Shot Creator,Blazers,1.1,0.3
'09 Blazers,Joel Przybilla,C,13,5.5,8.7,0.3,10.2,65.2,0.163,27,43,Rim Protector,Blazers,0.4,1.2
'09 Blazers,Travis Outlaw,SF,10,12.8,4.1,1.0,22,54.1,0.113,30,28,Shot Creator,Blazers,0.6,0.7
'09 Bulls,Derrick Rose,PG,10,16.8,3.9,6.3,22.6,51.6,0.078,34,25,Shot Creator,Bulls,0.8,0.2
'09 Bulls,Tyrus Thomas,PF,11,10.8,6.4,1.0,19.4,52.5,0.101,27,38,Rim Protector,Bulls,1.2,1.9
'09 Celtics,Kendrick Perkins,C,12,8.5,8.1,1.3,14.8,59.1,0.119,28,40,Enforcer,Celtics,0.3,2.0
'09 Clippers,Eric Gordon,SG,10,16.1,2.6,2.8,20.7,59.3,0.082,32,28,Shot Creator,Clippers,1.0,0.4
'09 Clippers,Marcus Camby,C,13,10.3,11.1,2.0,15.8,55.6,0.129,29,43,Rim Protector,Clippers,0.8,2.1
'09 Clippers,Zach Randolph,PF,11,20.9,9.4,2.3,28.4,53.5,0.076,35,25,Post Scorer,Clippers,0.8,0.3
'09 Grizzlies,Marc Gasol,C,13,11.9,7.4,1.7,18.3,59.0,0.121,30,38,Two-Way Anchor,Grizzlies,0.8,1.1
'09 Grizzlies,Mike Conley,PG,8,10.9,3.4,4.3,17.9,54.8,0.086,29,30,Secondary Playmaker,Grizzlies,1.1,0.1
'09 Grizzlies,O.J. Mayo,SG,9,18.5,3.8,3.2,24.5,53.9,0.052,33,26,Shot Creator,Grizzlies,1.1,0.2
'09 Hawks,Al Horford,C/PF,14,11.5,9.3,2.4,16.4,56.5,0.145,31,41,Two-Way Anchor,Hawks,0.8,1.4
'09 Knicks,Wilson Chandler,SF,8,14.4,5.4,2.1,20.5,51.5,0.054,29,29,Role Player,Knicks,0.9,0.9
'09 Mavericks,Jason Kidd,PG,13,9.0,6.2,8.7,13.5,55.0,0.141,32,40,Floor General,Mavericks,2.0,0.5
'09 Nets,Devin Harris,PG,18,21.3,3.3,6.9,28.4,56.3,0.145,40,31,Shot Creator,Nets,1.7,0.2
'09 Nuggets,Chauncey Billups,PG,18,17.9,3.0,6.4,21.8,59.5,0.176,38,33,Floor General,Nuggets,1.2,0.2
'09 Nuggets,J.R. Smith,SG,13,15.2,3.7,2.8,24.2,57.6,0.124,33,29,Shot Creator,Nuggets,1.0,0.2
'09 Pacers,Danny Granger,SF,18,25.8,5.1,2.7,29.6,58.4,0.158,40,30,Elite Shot Creator,Pacers,1.0,1.4
'09 Pacers,Troy Murphy,PF,14,14.3,11.8,2.4,16.9,61.4,0.165,33,36,Stretch Big,Pacers,0.8,0.5
'09 Rockets,Ron Artest,SF,14,17.1,5.2,3.3,24.5,51.2,0.108,33,39,Lockdown Defender,Rockets,1.5,0.3
'09 Thunder,Russell Westbrook,PG,8,15.3,4.9,5.3,25.8,48.9,0.035,32,26,Transition Maestro,Thunder,1.3,0.2
'09 Timberwolves,Al Jefferson,C,16,23.1,11.0,1.6,28.9,53.2,0.128,37,32,Elite Post Scorer,Timberwolves,0.8,1.7
'09 Timberwolves,Kevin Love,PF,11,11.1,9.1,1.0,21,53.8,0.124,29,31,Stretch Big,Timberwolves,0.4,0.6
'09 Timberwolves,Ryan Gomes,SF,8,13.3,4.8,1.6,20.4,51.8,0.046,29,29,Role Player,Timberwolves,0.8,0.3
'10 Blazers,Andre Miller,PG,11,14.0,3.2,5.4,23.8,53.0,0.134,33,29,Floor General,Blazers,1.1,0.1
'10 Bobcats,Gerald Wallace,SF,20,18.2,10.0,2.1,20.3,58.6,0.177,36,44,Lockdown Defender,Hornets,1.5,1.1
'10 Bucks,Andrew Bogut,C,18,15.9,10.2,1.8,23.3,54.0,0.161,34,42,Two-Way Anchor,Bucks,0.6,2.5
'10 Jazz,Deron Williams,PG,20,18.7,4.0,10.5,23.8,57.4,0.177,41,33,Elite Playmaker,Jazz,1.3,0.2
'10 Kings,Omri Casspi,SF,7,10.3,4.5,1.2,19.4,52.9,0.063,27,27,Role Player,Kings,0.7,0.2
'10 Kings,Tyreke Evans,PG/SG,13,20.1,5.3,5.8,26.2,52.9,0.097,36,29,Shot Creator,Kings,1.5,0.4
'10 Pistons,Richard Hamilton,SG,9,18.1,2.7,4.4,27.9,50.5,0.043,33,26,Shot Creator,Pistons,0.7,0.1
'10 Raptors,Chris Bosh,PF,22,24.0,10.8,2.4,28.7,59.2,0.182,41,34,Elite Post Scorer,Raptors,0.6,1.0
'10 Spurs,Richard Jefferson,SF,8,12.3,4.4,2.0,18.3,55.1,0.113,29,29,Role Player,Spurs,0.6,0.5
'10 Suns,Jason Richardson,SG,13,15.7,5.1,1.8,20.8,57.4,0.128,33,31,Off-Ball Sniper,Suns,0.8,0.4
'10 Suns,Steve Nash,PG,18,16.5,3.3,11.0,22.9,61.5,0.178,40,30,Elite Playmaker,Suns,0.5,0.1
'11 Hornets,Marco Belinelli,SG,8,10.5,1.9,1.2,20,56.0,0.084,28,26,Off-Ball Sniper,Hornets,0.5,0.1
'11 Jazz,Al Jefferson,C,13,18.6,9.7,1.8,24.2,52.8,0.128,34,33,Post Scorer,Jazz,0.6,1.9
'11 Jazz,Paul Millsap,PF,16,17.3,7.6,2.5,22.6,57.8,0.143,35,35,Post Scorer,Jazz,1.4,0.9
'11 Knicks,Amar'e Stoudemire,PF,18,25.3,8.2,2.6,30.9,56.5,0.134,40,31,Elite Post Scorer,Knicks,0.9,1.9
'11 Knicks,Raymond Felton,PG,14,17.1,3.6,9.0,22.6,52.4,0.093,37,32,Secondary Playmaker,Knicks,1.8,0.2
'11 Lakers,Lamar Odom,PF,16,14.4,8.7,3.0,19.7,58.9,0.184,34,35,Secondary Playmaker,Lakers,0.6,0.7
'11 Nets,Kris Humphries,PF,12,10.0,10.4,1.1,17.3,55.5,0.125,28,38,Enforcer,Nets,0.4,1.1
'11 Nuggets,Arron Afflalo,SG,12,12.6,3.6,2.4,14.8,62.0,0.128,31,36,3&D Wing,Nuggets,0.5,0.4
'11 Pistons,Rodney Stuckey,SG/PG,10,15.5,3.1,5.2,24.5,54.4,0.111,33,27,Shot Creator,Pistons,1.1,0.1
'11 Pistons,Tayshaun Prince,SF,11,14.1,4.2,2.8,21,51.1,0.062,30,35,3&D Wing,Pistons,0.4,0.5
'11 Spurs,Manu Ginobili,SG,20,17.4,3.7,4.9,26,58.1,0.195,38,34,Elite Shot Creator,Spurs,1.5,0.4
'11 Timberwolves,Michael Beasley,SF,8,19.2,5.6,2.2,28.3,51.0,0.035,32,23,Shot Creator,Timberwolves,0.7,0.7
'11 Wizards,Nick Young,SG,8,17.4,2.7,1.2,24.4,53.8,0.065,31,23,Shot Creator,Wizards,0.7,0.3
'12 76ers,Lou Williams,SG,16,14.9,2.4,3.5,27.4,52.5,0.174,35,28,Shot Creator,76ers,0.8,0.3
'12 Hawks,Josh Smith,PF,18,18.8,9.6,3.9,28.4,49.9,0.139,36,39,Two-Way Anchor,Hawks,1.4,1.7
'12 Kings,Marcus Thornton,SG,11,18.7,3.7,1.9,23.4,54.4,0.103,33,29,Shot Creator,Kings,1.4,0.2
'12 Magic,Ryan Anderson,PF,18,16.1,7.7,0.9,21.2,58.9,0.219,36,35,Stretch Big,Magic,0.8,0.4
'12 Pistons,Greg Monroe,C,14,15.4,9.7,2.3,23.6,56.3,0.161,33,35,Post Scorer,Pistons,1.3,0.7
'12 Raptors,Jose Calderon,PG,11,10.5,3.0,8.8,16,54.7,0.136,33,30,Elite Playmaker,Raptors,0.9,0.1
'13 76ers,Evan Turner,SG/SF,7,13.3,6.3,4.3,21.2,47.8,0.035,29,27,Secondary Playmaker,76ers,0.9,0.2
'13 76ers,Jrue Holiday,PG,11,17.7,4.2,8.0,26.6,49.6,0.055,35,28,Floor General,76ers,1.6,0.4
'13 76ers,Spencer Hawes,C,8,11.0,7.2,2.2,20.9,51.4,0.096,28,29,Stretch Big,76ers,0.3,1.4
'13 76ers,Thaddeus Young,PF,13,14.8,7.5,1.6,19.8,54.1,0.136,32,36,Glue Guy,76ers,1.8,0.7
'13 Bucks,Ersan Ilyasova,PF,12,13.2,7.1,1.6,20.5,55.2,0.159,31,32,Stretch Big,Bucks,0.9,0.5
'13 Bucks,Larry Sanders,C,13,9.8,9.5,1.2,16.9,52.3,0.149,28,44,Rim Protector,Bucks,0.7,2.8
'13 Bucks,Monta Ellis,SG,11,19.2,3.9,6.0,26.3,49.3,0.071,35,30,Transition Maestro,Bucks,2.1,0.4
'13 Nets,Deron Williams,PG,20,18.9,3.0,7.7,24.4,57.4,0.184,40,32,Elite Playmaker,Nets,1.0,0.4
'13 Nets,Joe Johnson,SG,10,16.3,3.0,3.5,21.7,52.1,0.092,33,27,Shot Creator,Nets,0.7,0.2
'13 Nuggets,Andre Iguodala,SF,14,13.0,5.3,5.4,18.8,52.0,0.097,32,42,Elite 3&D Wing,Nuggets,1.7,0.7
'13 Nuggets,Danilo Gallinari,SF,14,16.2,5.2,2.5,21.3,56.1,0.151,34,32,Off-Ball Sniper,Nuggets,0.9,0.5
'13 Spurs,Tim Duncan,PF/C,24,17.8,9.9,2.7,27.8,55.4,0.191,37,44,Elite Enforcer,Spurs,0.7,2.7
'13 Spurs,Tony Parker,PG,20,20.3,3.0,7.6,27.7,58.8,0.206,41,28,Elite Playmaker,Spurs,0.8,0.1
'13 Timberwolves,Nikola Pekovic,C,13,16.3,8.8,0.9,22.5,57.2,0.163,33,32,Post Scorer,Timberwolves,0.7,0.8
'13 Wizards,Emeka Okafor,C,11,9.7,8.8,1.2,19.5,49.6,0.104,28,38,Rim Protector,Wizards,0.6,1.0
'14 Bobcats,Al Jefferson,C,18,21.8,10.8,2.1,29.3,53.2,0.146,38,32,Elite Post Scorer,Hornets,0.9,1.1
'14 Bulls,Kirk Hinrich,PG,7,9.1,2.6,3.9,17.3,49.4,0.085,27,30,Floor General,Bulls,1.1,0.4
'14 Nuggets,Timofey Mozgov,C,10,9.4,6.4,0.8,18.8,58.4,0.123,28,31,Rim Runner,Nuggets,0.3,1.2
'14 Pacers,Lance Stephenson,SG,11,13.8,7.2,4.6,19.4,56.4,0.130,32,30,Secondary Playmaker,Pacers,0.7,0.1
'14 Pistons,Brandon Jennings,PG,9,15.5,3.1,7.6,23.4,48.6,0.068,33,26,Elite Playmaker,Pistons,1.3,0.1
'14 Suns,Channing Frye,PF,9,11.1,5.1,1.2,17.3,55.5,0.109,29,31,Stretch Big,Suns,0.7,0.8
'14 Suns,Gerald Green,SG,13,15.8,3.4,1.5,23.6,58.5,0.126,33,29,Off-Ball Sniper,Suns,0.9,0.5
'14 Timberwolves,Ricky Rubio,PG,10,9.5,4.2,8.6,16.4,49.1,0.107,30,35,Floor General,Timberwolves,2.3,0.1
'14 Wizards,Trevor Ariza,SF,15,14.4,6.2,2.5,17.8,59.0,0.141,32,41,Elite 3&D Wing,Wizards,1.6,0.3
'15 Bulls,Pau Gasol,C,18,18.5,11.8,2.7,24.7,55.0,0.187,36,34,Elite Post Scorer,Bulls,0.3,1.9
'15 Grizzlies,Courtney Lee,SG,10,10.1,2.3,2.0,15.2,55.5,0.099,28,35,3&D Wing,Grizzlies,1.0,0.2
'15 Hawks,DeMarre Carroll,SF,15,12.6,5.3,1.7,16.9,60.3,0.154,32,40,3&D Wing,Hawks,1.3,0.2
'15 Hawks,Paul Millsap,PF,20,16.7,7.8,3.1,23.8,56.5,0.166,35,41,Two-Way Anchor,Hawks,1.8,0.9
'15 Hornets,Michael Kidd-Gilchrist,SF,11,10.9,7.6,1.4,18.4,51.9,0.114,28,38,Lockdown Defender,Hornets,0.5,0.7
'15 Pelicans,Eric Gordon,SG,9,13.4,2.6,3.8,19.8,54.4,0.069,31,28,Off-Ball Sniper,Pelicans,0.8,0.2
'15 Timberwolves,Kevin Martin,SG,11,20.0,3.6,2.3,26.6,54.9,0.069,34,25,Shot Creator,Timberwolves,0.8,0.0
'15 Wizards,Nene,PF,9,11.0,5.1,1.8,21.8,53.4,0.086,29,30,Post Scorer,Wizards,1.0,0.3
'16 Grizzlies,Mario Chalmers,PG,13,10.8,2.6,3.8,22.3,57.0,0.141,31,32,Secondary Playmaker,Grizzlies,1.5,0.2
'16 Hawks,Kent Bazemore,SF,11,11.6,5.1,2.3,20,55.1,0.094,29,36,3&D Wing,Hawks,1.3,0.5
'16 Hornets,Marvin Williams,PF,12,11.7,6.4,1.4,16.8,58.5,0.161,31,34,Stretch Big,Hornets,0.7,1.0
'16 Hornets,Nicolas Batum,SF/SG,13,14.9,6.1,5.8,21.4,54.6,0.097,34,31,Secondary Playmaker,Hornets,0.9,0.6
'16 Lakers,Jordan Clarkson,SG,8,15.5,4.0,2.4,22.8,51.6,0.039,30,26,Shot Creator,Lakers,1.1,0.1
'16 Mavericks,Zaza Pachulia,C,12,8.6,9.4,1.7,16.2,55.0,0.145,28,38,Enforcer,Mavericks,0.8,0.3
'16 Nets,Bojan Bogdanovic,SF,2,11.2,3.2,1.3,19.4,55.0,0.021,26,23,Off-Ball Sniper,Nets,0.4,0.1
'17 Bulls,Dwyane Wade,SG,13,18.3,4.5,3.8,29.6,50.8,0.090,35,28,Shot Creator,Bulls,1.4,0.7
'17 Grizzlies,JaMychal Green,PF,10,8.9,7.1,1.1,14.4,60.1,0.132,28,33,Role Player,Grizzlies,0.6,0.4
'17 Hawks,Dennis Schroder,PG,11,17.9,3.1,6.3,27.8,53.3,0.071,35,24,Shot Creator,Hawks,0.9,0.2
'17 Hawks,Dwight Howard,C,18,13.5,12.7,1.4,19.2,62.7,0.181,33,43,Rim Protector,Hawks,0.9,1.2
'17 Knicks,Courtney Lee,SG,11,10.8,3.4,2.3,14.4,55.9,0.081,29,37,3&D Wing,Knicks,1.1,0.3
'17 Mavericks,Harrison Barnes,SF/PF,12,19.2,5.0,1.5,25.3,54.1,0.078,33,32,Shot Creator,Mavericks,0.8,0.2
'17 Pelicans,Solomon Hill,SF,8,7.0,3.8,1.8,11.5,52.7,0.055,25,36,3&D Wing,Pelicans,0.9,0.4
'17 Pistons,Tobias Harris,PF,11,16.1,5.1,1.7,21.7,56.8,0.128,32,28,Shot Creator,Pistons,0.7,0.5
'17 Timberwolves,Zach LaVine,SG,11,18.9,3.4,3.0,21.7,57.6,0.082,34,27,Shot Creator,Timberwolves,0.9,0.2
'18 Jazz,Joe Ingles,SF/SG,12,11.5,4.2,4.8,15.9,62.3,0.141,32,34,Off-Ball Sniper,Jazz,1.1,0.2
'18 Knicks,Tim Hardaway Jr.,SG,9,17.5,3.9,2.7,23.8,53.3,0.067,32,26,Shot Creator,Knicks,1.1,0.2
'18 Pacers,Thaddeus Young,PF,11,11.8,6.3,1.9,17.3,52.8,0.101,29,35,Glue Guy,Pacers,1.7,0.4
'18 Pelicans,Darius Miller,SF,8,7.8,2.0,1.4,12.8,61.7,0.075,26,29,Off-Ball Sniper,Pelicans,0.3,0.2
'18 Pelicans,Rajon Rondo,PG,8,8.3,4.0,8.2,16.9,52.2,0.101,30,30,Floor General,Pelicans,1.1,0.2
'18 Timberwolves,Jimmy Butler,SG/SF,22,22.2,5.3,4.9,24.9,59.0,0.198,42,43,Elite 3&D Wing,Timberwolves,2.0,0.4
'19 Bucks,Eric Bledsoe,PG,20,15.9,4.6,5.5,22.9,57.7,0.173,36,42,Lockdown Defender,Bucks,1.5,0.4
'19 Bulls,Zach LaVine,SG,13,23.7,4.7,4.5,30.5,57.4,0.062,38,25,Shot Creator,Bulls,1.0,0.4
'19 Clippers,Montrezl Harrell,C/PF,20,16.6,6.5,2.0,23.5,63.6,0.193,36,35,Rim Runner,Clippers,0.9,1.3
'19 Clippers,Patrick Beverley,PG,12,7.6,5.0,3.8,12.2,56.1,0.108,28,42,Lockdown Defender,Clippers,0.9,0.6
'19 Clippers,Tobias Harris,PF,15,20.9,7.9,2.7,23.5,60.5,0.127,37,29,Shot Creator,Clippers,0.7,0.4
'19 Grizzlies,Jaren Jackson Jr.,PF/C,12,13.8,4.7,1.1,22.8,59.1,0.105,31,31,Stretch Big,Grizzlies,0.9,1.4
'19 Jazz,Ricky Rubio,PG,9,12.7,3.6,6.1,22.7,52.0,0.095,31,28,Floor General,Jazz,1.3,0.1
'19 Kings,De'Aaron Fox,PG,13,17.3,3.8,7.3,24.5,54.4,0.106,36,31,Transition Maestro,Kings,1.6,0.6
'19 Kings,Nemanja Bjelica,PF,10,9.6,5.8,1.9,16.5,58.5,0.122,28,32,Stretch Big,Kings,0.7,0.7
'19 Kings,Willie Cauley-Stein,C,9,11.9,8.4,2.4,17.5,56.6,0.146,29,32,Rim Runner,Kings,1.2,0.6
'19 Lakers,Brandon Ingram,SF,8,18.3,5.1,3.0,23.2,55.5,0.055,33,25,Shot Creator,Lakers,0.5,0.6
'19 Lakers,LeBron James,SF/PG/PF,25,27.4,8.5,8.3,31.6,58.8,0.179,46,36,Generational Playmaker,Lakers,1.3,0.6
'19 Magic,Aaron Gordon,PF,11,16.0,7.4,3.7,21.8,53.8,0.093,33,29,Glue Guy,Magic,0.7,0.7
'19 Nets,D'Angelo Russell,PG,13,21.1,3.9,7.0,31.9,53.3,0.097,38,25,Shot Creator,Nets,1.2,0.2
'19 Pacers,Domantas Sabonis,C/PF,16,14.1,9.3,2.9,23.5,63.0,0.197,34,33,Post Scorer,Pacers,0.6,0.4
'19 Pacers,Myles Turner,C,17,13.3,7.2,1.6,20,56.7,0.144,31,45,Rim Protector,Pacers,0.8,2.7
'19 Pelicans,Julius Randle,PF,17,21.4,8.7,3.1,27.8,60.0,0.131,38,29,Post Scorer,Pelicans,0.7,0.6
'19 Raptors,Fred VanVleet,PG,9,11.0,2.6,4.8,17.9,53.9,0.117,30,29,Secondary Playmaker,Raptors,0.9,0.3
'20 Cavs,Tristan Thompson,C,10,12.0,10.1,2.1,18.3,54.0,0.085,29,35,Enforcer,Cavaliers,0.6,0.9
'20 Clippers,Montrezl Harrell,C/PF,20,18.6,7.1,1.7,25.7,60.7,0.191,37,33,Rim Runner,Clippers,0.6,1.1
'20 Heat,Duncan Robinson,SG,12,13.5,3.2,1.4,16,68.4,0.118,35,30,Elite Off-Ball Sniper,Heat,0.5,0.3
'20 Heat,Goran Dragic,PG,12,16.2,3.2,5.1,25.9,57.3,0.102,34,26,Shot Creator,Heat,0.7,0.2
'20 Hornets,Devonte' Graham,PG,11,18.2,3.4,7.5,24.8,53.7,0.073,36,26,Secondary Playmaker,Hornets,1.0,0.2
'20 Kings,Buddy Hield,SG,11,19.2,4.6,3.0,27.2,56.6,0.064,34,25,Elite Off-Ball Sniper,Kings,0.9,0.2
'20 Nuggets,Mason Plumlee,C,11,7.2,5.2,2.5,18,61.3,0.153,29,32,Rim Runner,Nuggets,0.5,0.6
'20 Pelicans,JJ Redick,SG,11,15.3,2.5,2.0,20.4,64.4,0.125,33,27,Elite Off-Ball Sniper,Pelicans,0.3,0.2
'20 Thunder,Chris Paul,PG,24,17.6,5.0,6.7,23.3,61.0,0.193,39,39,Floor General,Thunder,1.6,0.2
'20 Thunder,Danilo Gallinari,PF,15,18.7,5.2,1.9,24.6,61.2,0.166,36,29,Stretch Big,Thunder,0.7,0.1
'20 Thunder,Steven Adams,C,14,10.9,9.3,2.3,17.3,60.4,0.185,31,37,Rim Runner,Thunder,0.8,1.1
'20 Wizards,Davis Bertans,PF,13,15.4,4.5,1.7,19,62.8,0.107,33,30,Stretch Big,Wizards,0.7,0.6
'21 76ers,Danny Green,SF,11,9.5,3.8,1.7,14,58.2,0.115,28,40,3&D Wing,76ers,1.3,0.8
'21 76ers,Dwight Howard,C,11,7.0,8.4,0.9,18.2,61.0,0.159,27,36,Enforcer,76ers,0.4,0.9
'21 76ers,Seth Curry,SG,10,12.5,2.4,2.7,17.1,60.7,0.118,31,29,Off-Ball Sniper,76ers,0.8,0.1
'21 Bulls,Lauri Markkanen,PF,9,13.6,5.3,0.9,20.2,61.9,0.109,30,27,Stretch Big,Bulls,0.5,0.3
'21 Cavs,Collin Sexton,SG,11,24.3,3.1,4.4,29.7,57.3,0.080,38,23,Shot Creator,Cavaliers,1.0,0.2
'21 Grizzlies,Grayson Allen,SG,9,10.6,3.2,2.2,16.8,58.6,0.101,29,30,Off-Ball Sniper,Grizzlies,0.9,0.2
'21 Grizzlies,Jonas Valanciunas,C,20,17.1,12.5,1.8,22.4,63.6,0.213,35,33,Post Scorer,Grizzlies,0.6,0.9
'21 Hawks,Clint Capela,C,24,15.2,14.3,0.8,19.9,60.1,0.207,35,46,Rim Protector,Hawks,0.7,2.0
'21 Hawks,John Collins,PF,18,17.6,7.4,1.2,22.2,64.5,0.174,36,33,Rim Runner,Hawks,0.5,1.0
'21 Hornets,Gordon Hayward,SF,16,19.6,5.9,4.1,23.9,58.4,0.114,37,31,Shot Creator,Hornets,1.2,0.3
'21 Hornets,P.J. Washington,PF,10,12.9,6.5,2.5,19.4,54.9,0.066,30,32,Stretch Big,Hornets,1.1,1.2
'21 Hornets,Terry Rozier,PG/SG,15,20.4,4.4,4.2,24.4,57.5,0.105,37,30,Shot Creator,Hornets,1.3,0.4
'21 Jazz,Joe Ingles,SF,14,12.1,3.6,4.7,16.6,67.2,0.180,34,33,Off-Ball Sniper,Jazz,0.7,0.2
'21 Jazz,Jordan Clarkson,SG,11,18.4,4.0,2.5,29.7,54.9,0.111,34,25,Shot Creator,Jazz,0.9,0.1
'21 Jazz,Mike Conley,PG,18,16.2,3.5,6.0,23.1,58.9,0.197,37,33,Floor General,Jazz,1.4,0.2
'21 Kings,Marvin Bagley III,PF,8,14.1,7.4,1.0,23.5,55.4,0.059,30,26,Post Scorer,Kings,0.5,0.5
'21 Kings,Richaun Holmes,C,16,14.2,8.3,1.7,17.5,66.9,0.165,34,37,Rim Runner,Kings,0.6,1.6
'21 Kings,Tyrese Haliburton,PG,11,13.0,3.0,5.3,18.1,58.5,0.096,32,32,Secondary Playmaker,Kings,1.3,0.5
'21 Magic,Terrence Ross,SG,8,15.6,3.4,2.3,24.1,53.0,0.030,30,25,Shot Creator,Magic,1.0,0.5
'21 Mavericks,Kristaps Porzingis,C/PF,17,20.1,8.9,1.6,26.5,58.2,0.154,37,31,Stretch Big,Mavericks,0.5,1.3
'21 Nets,Kyrie Irving,PG/SG,25,26.9,4.8,6.0,30.4,61.4,0.189,45,33,Elite Shot Creator,Nets,1.4,0.7
'21 Nuggets,Monte Morris,PG,9,10.2,2.0,3.2,16.5,57.4,0.115,29,30,Role Player,Nuggets,0.7,0.3
'21 Nuggets,Will Barton,SF,8,12.7,4.0,3.2,19,53.8,0.061,29,28,Shot Creator,Nuggets,0.9,0.4
'21 Pacers,Domantas Sabonis,C/PF,20,20.3,12.0,6.7,24.1,60.1,0.149,39,34,Floor General,Pacers,1.2,0.5
'21 Pacers,Malcolm Brogdon,PG,13,21.2,5.3,5.9,25.9,56.1,0.105,38,26,Shot Creator,Pacers,0.9,0.3
'21 Pelicans,Lonzo Ball,PG,11,14.6,4.8,5.7,20.5,55.1,0.089,33,32,Secondary Playmaker,Pelicans,1.5,0.6
'21 Pelicans,Steven Adams,C,10,7.6,8.9,1.9,11.7,59.6,0.119,27,36,Rim Runner,Pelicans,0.9,0.7
'21 Pistons,Jerami Grant,PF/SF,13,22.3,4.6,2.8,28.5,55.6,0.083,36,29,Shot Creator,Pistons,0.6,1.1
'21 Raptors,Chris Boucher,C/PF,15,13.6,6.7,1.1,20.5,63.4,0.201,32,35,Stretch Big,Raptors,0.6,1.9
'21 Raptors,Kyle Lowry,PG,16,17.2,5.4,7.3,21.4,59.3,0.124,37,32,Floor General,Raptors,1.0,0.3
'21 Raptors,Norman Powell,SG,16,19.6,3.0,1.8,24.2,64.5,0.120,36,30,Shot Creator,Raptors,1.1,0.2
'21 Rockets,Christian Wood,C/PF,15,21.0,9.6,1.7,25.9,59.1,0.100,36,31,Stretch Big,Rockets,0.8,1.2
'21 Rockets,John Wall,PG,8,20.6,3.2,6.9,31.7,50.3,-0.007,35,23,Shot Creator,Rockets,1.1,0.8
'21 Spurs,DeMar DeRozan,SF/SG,18,21.6,4.2,6.9,26.1,59.1,0.172,40,29,Shot Creator,Spurs,0.9,0.2
'21 Thunder,Darius Bazley,PF,2,13.7,7.2,1.8,22.1,49.1,-0.026,27,24,Role Player,Thunder,0.5,0.5
'22 Bulls,Javonte Green,SF/PF,11,7.2,4.2,0.9,11.5,63.7,0.139,26,39,3&D Wing,Bulls,1.0,0.5
'22 Cavs,Isaac Okoro,SF,8,8.8,3.0,1.8,12.4,58.9,0.103,26,35,3&D Wing,Cavaliers,0.8,0.3
'22 Cavs,Kevin Love,PF,14,13.6,7.2,2.2,25.1,59.4,0.164,33,29,Stretch Big,Cavaliers,0.4,0.2
'22 Cavs,Lauri Markkanen,SF/PF,10,14.8,5.7,1.3,19.5,58.2,0.127,31,30,Off-Ball Sniper,Cavaliers,0.7,0.5
'22 Clippers,Marcus Morris,PF,8,15.4,4.4,2.1,23.2,54.9,0.074,31,24,Stretch Big,Clippers,0.5,0.3
'22 Clippers,Reggie Jackson,PG,4,16.8,3.6,4.8,27.6,48.8,0.008,31,20,Shot Creator,Clippers,0.7,0.2
'22 Heat,P.J. Tucker,PF,12,7.6,5.5,2.1,11.7,59.3,0.121,27,41,Glue Guy,Heat,0.8,0.2
'22 Magic,Cole Anthony,PG,8,16.3,5.4,5.7,25.1,51.9,0.038,32,24,Shot Creator,Magic,0.7,0.3
'22 Magic,Mo Bamba,C,13,10.6,8.1,1.2,17.2,58.2,0.118,29,39,Rim Protector,Magic,0.5,1.7
'22 Mavericks,Jalen Brunson,PG,13,16.3,3.9,4.8,21.9,58.3,0.143,35,29,Shot Creator,Mavericks,0.8,0.0
'22 Pistons,Isaiah Stewart,C,9,8.3,8.7,1.2,14.6,55.0,0.091,26,37,Enforcer,Pistons,0.3,1.1
'22 Pistons,Saddiq Bey,SF,8,16.1,5.4,2.8,21.3,52.9,0.071,31,28,Off-Ball Sniper,Pistons,0.9,0.2
'22 Raptors,OG Anunoby,SF,13,17.1,5.5,2.6,20.5,54.9,0.104,32,40,3&D Wing,Raptors,1.5,0.5
'22 Rockets,Eric Gordon,SG,9,13.4,2.0,2.7,18.6,61.4,0.040,31,27,Off-Ball Sniper,Rockets,0.5,0.3
'22 Spurs,Jakob Poeltl,C,16,13.5,9.3,2.8,18.3,61.3,0.168,33,41,Rim Protector,Spurs,0.7,1.7
'22 Suns,Chris Paul,PG,20,14.7,4.4,10.8,19.7,58.1,0.210,39,37,Elite Playmaker,Suns,1.9,0.3
'22 Timberwolves,D'Angelo Russell,PG,12,18.1,3.3,7.1,25.1,54.4,0.101,36,26,Shot Creator,Timberwolves,1.0,0.3
'22 Timberwolves,Malik Beasley,SG,7,12.1,2.9,1.5,19.4,54.4,0.069,28,25,Off-Ball Sniper,Timberwolves,0.5,0.2
'22 Timberwolves,Patrick Beverley,PG,11,9.2,4.1,4.6,16.1,53.9,0.132,29,39,Lockdown Defender,Timberwolves,1.2,0.9
'23 76ers,James Harden,PG,24,21.0,6.1,10.7,25,60.7,0.188,44,34,Elite Playmaker,76ers,1.2,0.5
'23 76ers,P.J. Tucker,PF,7,3.5,3.9,0.8,6.5,56.6,0.064,22,36,3&D Wing,76ers,0.5,0.2
'23 Bucks,Grayson Allen,SG,9,10.4,3.3,2.3,14.6,61.2,0.123,29,32,Off-Ball Sniper,Bucks,0.9,0.2
'23 Hawks,De'Andre Hunter,SF,8,15.4,4.2,1.4,19.7,56.3,0.057,30,30,3&D Wing,Hawks,0.5,0.3
'23 Hawks,Dejounte Murray,PG/SG,13,20.5,5.3,6.1,24.4,54.0,0.084,37,30,Secondary Playmaker,Hawks,1.5,0.3
'23 Heat,Caleb Martin,SF,10,9.6,4.8,1.6,14.4,57.1,0.086,27,37,3&D Wing,Heat,1.0,0.4
'23 Jazz,Lauri Markkanen,PF,24,25.6,8.6,1.9,26.6,64.0,0.173,42,31,Stretch Big,Jazz,0.6,0.6
'23 Jazz,Walker Kessler,C,18,9.2,8.4,0.9,13.3,70.2,0.200,31,45,Rim Protector,Jazz,0.4,2.3
'23 Kings,Kevin Huerter,SG/SF,12,15.2,3.3,2.9,19.9,61.7,0.107,33,31,Off-Ball Sniper,Kings,1.1,0.3
'23 Magic,Markelle Fultz,PG,12,14.0,3.9,5.7,21.3,56.4,0.100,33,32,Secondary Playmaker,Magic,1.5,0.4
'23 Nets,Nic Claxton,C,20,12.6,9.2,1.9,15.4,69.1,0.195,34,48,Rim Protector,Nets,0.9,2.5
'23 Pelicans,Larry Nance Jr.,PF,11,6.8,5.4,1.8,11.9,64.9,0.171,28,35,Glue Guy,Pelicans,0.9,0.6
'23 Pelicans,Trey Murphy III,SF,13,14.5,3.6,1.4,16.6,65.0,0.150,32,34,Off-Ball Sniper,Pelicans,1.1,0.5
'23 Pistons,Bojan Bogdanovic,SF,13,21.6,3.8,2.6,25.9,62.7,0.090,37,25,Off-Ball Sniper,Pistons,0.6,0.1
'23 Pistons,Jaden Ivey,SG/PG,7,16.3,3.9,5.2,25.4,52.8,-0.001,31,22,Shot Creator,Pistons,0.8,0.2
'23 Pistons,Killian Hayes,PG,2,10.3,2.9,6.2,20.5,45.5,-0.012,27,27,Secondary Playmaker,Pistons,1.4,0.4
'23 Spurs,Keldon Johnson,SF,8,22.0,5.0,2.9,27.9,55.1,0.030,34,21,Shot Creator,Spurs,0.7,0.2
'23 Timberwolves,Taurean Prince,SF,8,9.1,2.4,1.6,17.3,59.7,0.052,27,32,3&D Wing,Timberwolves,0.5,0.3
'23 Wizards,Kristaps Porzingis,C/PF,20,23.2,8.4,2.7,27.4,62.7,0.174,40,34,Stretch Big,Wizards,0.9,1.5
'24 76ers,Kelly Oubre Jr.,SF,8,15.4,5.0,1.5,22.4,53.5,0.070,30,29,Shot Creator,76ers,1.1,0.7
'24 Bucks,Damian Lillard,PG,20,24.3,4.4,7.0,28.4,59.0,0.143,42,28,Elite Shot Creator,Bucks,1.0,0.2
'24 Bucks,Malik Beasley,SG,8,11.3,3.7,1.4,14.6,60.3,0.073,29,30,Off-Ball Sniper,Bucks,0.7,0.1
'24 Bulls,Andre Drummond,C,13,8.4,9.0,0.5,21.3,57.6,0.175,29,35,Rim Runner,Bulls,0.9,0.6
'24 Bulls,Ayo Dosunmu,SG,10,12.2,2.8,3.2,17.2,60.4,0.089,30,31,Glue Guy,Bulls,0.9,0.5
'24 Bulls,Coby White,SG/PG,12,19.1,4.5,5.1,22.7,57.0,0.078,36,26,Shot Creator,Bulls,0.7,0.2
'24 Hornets,Nick Richards,C,13,9.7,8.0,0.8,13.3,71.7,0.140,30,36,Rim Runner,Hornets,0.4,1.1
'24 Jazz,Collin Sexton,SG,13,18.7,2.6,4.9,27.5,60.7,0.127,36,25,Shot Creator,Jazz,0.8,0.2
'24 Nets,Cameron Johnson,PF/SF,10,13.4,4.3,2.4,19.6,58.2,0.100,31,28,Off-Ball Sniper,Nets,0.8,0.3
'24 Nets,Mikal Bridges,SF/SG,15,19.6,4.5,3.6,24.3,56.0,0.070,34,40,3&D Wing,Nets,1.0,0.4
'24 Pacers,Obi Toppin,PF,11,10.3,3.9,1.6,16.8,67.7,0.132,30,31,Rim Runner,Pacers,0.6,0.5
'24 Pacers,T.J. McConnell,PG,13,10.2,2.7,5.5,23.7,58.6,0.143,32,29,Secondary Playmaker,Pacers,1.0,0.1
'24 Raptors,Immanuel Quickley,PG,12,18.6,4.8,6.8,23.5,56.4,0.095,36,27,Shot Creator,Raptors,0.9,0.2
'24 Rockets,Dillon Brooks,SF,11,12.7,3.4,1.7,17.6,54.9,0.058,29,37,Lockdown Defender,Rockets,0.9,0.1
'24 Rockets,Fred VanVleet,PG,16,17.4,3.8,8.1,19.7,56.8,0.150,37,36,Floor General,Rockets,1.4,0.8
'24 Spurs,Devin Vassell,SG,11,19.5,3.8,4.1,23.5,57.8,0.077,35,29,Shot Creator,Spurs,1.1,0.3
'24 Spurs,Jeremy Sochan,PF,7,11.6,6.4,3.4,18.8,51.3,0.030,28,28,Glue Guy,Spurs,0.8,0.5
'24 Suns,Jusuf Nurkic,C,11,10.9,11.0,4.0,19.1,55.9,0.133,30,35,Post Scorer,Suns,1.1,1.1
'24 Warriors,Brandin Podziemski,SG,8,9.2,5.8,3.7,15.4,54.0,0.100,28,32,Glue Guy,Warriors,0.8,0.2
'24 Warriors,Chris Paul,PG,10,9.2,3.9,6.8,15.6,54.4,0.136,31,32,Floor General,Warriors,1.2,0.1
'24 Wizards,Deni Avdija,SF,12,14.7,7.2,3.8,20.2,59.7,0.068,33,31,Glue Guy,Wizards,0.8,0.5
'24 Wizards,Jordan Poole,SG,7,17.4,2.7,4.4,26.4,52.9,-0.013,31,23,Shot Creator,Wizards,1.1,0.3
'24 Wizards,Tyus Jones,PG,11,12.0,2.7,7.3,16.3,57.8,0.113,33,32,Secondary Playmaker,Wizards,1.1,0.3
'25 Blazers,Anfernee Simons,PG,10,19.3,2.7,4.8,24.6,55.7,0.087,35,23,Shot Creator,Blazers,0.9,0.1
'25 Blazers,Deandre Ayton,C,11,14.4,10.2,1.6,19.4,58.3,0.113,31,32,Rim Runner,Blazers,0.8,1.0
'25 Blazers,Deni Avdija,SF,13,16.9,7.3,3.9,23.2,60.5,0.124,34,31,Secondary Playmaker,Blazers,1.0,0.5
'25 Blazers,Scoot Henderson,PG,7,12.7,3.0,5.1,22.5,54.0,0.049,29,24,Secondary Playmaker,Blazers,1.0,0.2
'25 Blazers,Shaedon Sharpe,SG,8,18.5,4.5,2.8,25.1,55.1,0.064,32,24,Shot Creator,Blazers,0.9,0.2
'25 Blazers,Toumani Camara,PF,12,11.3,5.8,2.2,14.4,57.2,0.097,29,42,Lockdown Defender,Blazers,1.5,0.6
'25 Clippers,Norman Powell,SG/SF,16,21.8,3.2,2.1,26.1,61.5,0.129,37,29,Shot Creator,Clippers,1.2,0.2
'25 Grizzlies,Jaylen Wells,SF,9,10.4,3.4,1.7,15.9,56.0,0.083,28,33,3&D Wing,Grizzlies,0.6,0.1
'25 Grizzlies,Zach Edey,C,13,9.2,8.3,1.0,16.4,62.4,0.165,30,36,Rim Runner,Grizzlies,0.5,1.3
'25 Hawks,Onyeka Okongwu,C,15,13.4,8.9,2.3,17.3,63.4,0.168,33,37,Rim Runner,Hawks,0.9,0.9
'25 Heat,Kel'el Ware,C,11,9.3,7.4,0.9,17.2,60.3,0.140,29,34,Rim Runner,Heat,0.6,1.1
'25 Kings,DeMar DeRozan,SF/SG,14,22.2,3.9,4.4,25,56.9,0.123,38,28,Shot Creator,Kings,0.8,0.4
'25 Nuggets,Christian Braun,SG,16,15.4,5.2,2.6,15.8,66.5,0.144,34,40,3&D Wing,Nuggets,1.1,0.5
'25 Rockets,Tari Eason,PF,13,12.0,6.4,1.5,19.4,56.7,0.169,30,35,Glue Guy,Rockets,1.7,0.9
'25 Spurs,Harrison Barnes,SF/PF,9,12.3,3.8,1.7,15.7,65.6,0.120,30,30,Off-Ball Sniper,Spurs,0.5,0.2
'26 Bucks,Myles Turner,C,12,11.9,5.3,1.5,18.6,58.4,0.076,29,40,Stretch Big,Bucks,0.7,1.6
`;