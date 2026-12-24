# Rating audit — December 2026

Regenerate the full list below with `node tools/rating-audit.js`. Every flag is a
lead, not a fix: the "full list" includes plenty that are fine on reflection
(box scores undersell great defenders, so a high DEF is often right). The
shortlist is the ones that look like real mistakes after a basketball read.

## Applied after this audit: 19 cards

Every stat on these cards now matches Basketball-Reference (regular season, that
team's games only for the traded '21 Harden and '24 Gafford); OFF/DEF are judgment
calls. The full list further down was generated before these edits.

| Card | OVR | OFF/DEF |
|---|---|---|
| '22 Suns Devin Booker | 37 → 42 | 40/28 → 44/31 |
| '25 Cavs Evan Mobley | 36 → 43 | 32/40 → 34/46 |
| '25 Thunder Jalen Williams | 37 → 43 | 34/34 → 38/42 |
| '22 Bulls DeMar DeRozan | 36 → 40 | 38/24 → 43/28 |
| '21 Nets James Harden | 40 → 44 | 44/28 → 45/29 |
| '25 Timberwolves Anthony Edwards | 40 → 43 | 40/34 → 43/36 |
| '19 Nuggets Nikola Jokic | 42 → 45 | 40/32 → 42/34 |
| '22 Pelicans Jonas Valanciunas | 29 → 34 | 28/28 → 33/31 |
| '24 Pelicans CJ McCollum | 26 → 30 | 30/22 → 34/24 |
| '24 Mavericks Daniel Gafford | 27 → 30 | 20/34 → 21/34 |
| '19 Bucks Malcolm Brogdon | 29 → 33 | 28/30 → 32/32 |
| '18 76ers JJ Redick | 26 → 29 | 30/22 → 33/24 |
| '08 Raptors Jose Calderon | 26 → 29 | 28/24 → 33/26 |
| '89 Cavaliers Mark Price | 36 → 38 | 38/26 → 41/29 |
| '25 Knicks Jalen Brunson | 39 → 40 | 42/24 → 44/25 |
| '24 Spurs Devin Vassell | 29 → 30 | 35/27 → 35/29 |
| '25 Hawks Trae Young | 40 → 34 | 42/30 → 42/24 |
| '21 Grizzlies Jonas Valanciunas | 41 → 38 | 37/37 → 35/33 |
| '25 Pistons Cade Cunningham | 42 → 40 | 45/31 unchanged; WS/48 .155 → .115 |

## Shortlist — most likely real problems

**Bargains that make the budget modes easier than they should be**
- **'09 Magic Dwight Howard** — OVR 49 for $22. Every other 49 costs $27–30. The single best value card in the game; shows up in top Roulette and budget fives.
- **'21 / '22 Jazz Rudy Gobert** — OVR 42 for $14 / $13 (same-OVR cards cost ~$24). Back-to-back seasons both underpriced.
- **'04 Pacers Ron Artest** — HARD_LOCK to OVR 42 but priced $15. Either the lock or the price is wrong.
- **'17 Warriors David West** ($4, OVR 30) and **'25 Thunder Isaiah Hartenstein** ($8, OVR 33) — the filler cards the best $90/$100 lineups lean on.

**OFF far above what the season was**
- **'13 Heat Norris Cole** OFF 34 on 5.6 ppg, 48 TS% (stats say ~23). Also $4 at OVR 29.
- **'01 Lakers Tyronn Lue** OFF 34 on 5.9 ppg (~24). **'04 Pistons Lindsey Hunter** OFF 32 on 3.5 ppg / 45 TS% (~22).
- **'11 Mavericks Peja Stojakovic** OFF 35 on 6.9 ppg in 25 games (~26).

**OFF / DEF far below a reasonable read**
- **'15 Clippers DeAndre Jordan** OFF 22 on 71.8 TS% and 15 rpg — lowest OFF of any starting center that year in the file.
- **'24 Celtics Luke Kornet**, **'13 Heat Chris Andersen**, **'17 Warriors Zaza Pachulia**, **'22 Warriors Kevon Looney** — DEF 26–28 on real rim/rebounding roles (model ~38).
- **'96 Bulls Steve Kerr** DEF 24 — low, but Kerr really was a target; borderline.

**Same player, same kind of season, very different card**
- **'23 76ers → '25 Pistons Tobias Harris**: OFF 39 → 26 on near-identical lines (14.5 vs 13.7 ppg).
- **'06 SuperSonics → '08 Celtics Ray Allen**: DEF 36 → 28, though Boston's Allen was the better defender.
- **'89 → '90 Pistons Isiah Thomas**: OFF 40→46 and DEF 30→38 on the same stat line.
- **'16 → '17 Celtics Isaiah Thomas**: DEF 20 → 29 with no change in role.
- **'09 → '10 Magic Rashard Lewis** and **'09 → '11 Magic Hedo Turkoglu**: DEF drops 6 with similar seasons.

**Price clearly off the other way**
- **'02 Celtics Antoine Walker** $22 at OVR 30 (~$12 expected). **'22 Hornets LaMelo Ball** $21 at OVR 33.

**Labels that don't match the player**
- **'08 SuperSonics Kevin Durant** "Elite Shot Creator" on an OVR 26 rookie card.
- "Elite Playmaker" on modest OVR-22–24 point guards ('94 Spud Webb, '94 Mark Jackson Clippers, '02 Jason Williams, '89 Kenny Smith) — "Floor General" fits better.
- **'19 Raptors Marc Gasol** "Floor General" (2.7 apg in Toronto) and **'02 Kings Vlade Divac** "Floor General" (3.7 apg): passing bigs, but the label drives playmaking credit.

## About the 559 new cards (this pass)

Added for Dynasty Roulette depth so every franchise-decade from the 1980s on has
8+ unique players and 2+ options at every slot. off/def/cost come from the stat
model in `tools/rating-model.js` (fitted on the existing cards), with small,
noted defensive bumps for All-Defensive players, and 11 cards aligned to the same
player's existing card where the model ran low. Basketball-Reference
rate-limited the lookups, so for many rows USG%, TS% and WS/48 are best
estimates (per-game lines were checked against Wikipedia / StatMuse /
StatsCrew); groups 2 and 4 (Celtics, Clippers, Grizzlies, Hawks, Heat, Lakers,
Magic, Mavericks, Nets, Nuggets) are fully verified.

---

## Full list — — 1868 player-seasons, 238 flags

Generated by `node tools/rating-audit.js`. Leads for a human, not fixes; deliberate exceptions from RATING_PHILOSOPHY.md are skipped.

## OFF far from the stat line (36)

|OFF − model| ≥ 2.5 SD (model fitted on all rows: ppg, apg, TS, WS/48, USG; SD 3.0).

- **'24 Mavericks Daniel Gafford** (OVR 27, $14): OFF 20, stats say ~34 (-13.8) — 10.9/7.2/1.3, USG 13, TS 73.2, WS/48 0.24, 0.6 stl 1.3 blk
- **'24 Celtics Luke Kornet** (OVR 20, $3): OFF 16, stats say ~29 (-12.7) — 5.3/4.1/1.1, USG 10, TS 72, WS/48 0.2, 0.5 stl 1.3 blk
- **'13 Heat Norris Cole** (OVR 29, $4): OFF 34, stats say ~23 (+10.8) — 5.6/1.6/2.1, USG 14, TS 48, WS/48 0.05, 0.8 stl 0.1 blk
- **'13 Bobcats Bismack Biyombo** (OVR 23, $1): OFF 12, stats say ~23 (-10.7) — 4.8/7.3/0.4, USG 11, TS 50, WS/48 0.08, 0.6 stl 1.8 blk
- **'15 Clippers DeAndre Jordan** (OVR 36, $19): OFF 22, stats say ~32 (-10.5) — 11.5/15/0.7, USG 13, TS 71.8, WS/48 0.2, 0.7 stl 2.2 blk
- **'03 Blazers Damon Stoudamire** (OVR 35, $12): OFF 42, stats say ~32 (+10.0) — 13.1/2.8/5.1, USG 22, TS 51, WS/48 0.11, 1 stl 0.1 blk
- **'86 Bullets Manute Bol** (OVR 25, $4): OFF 12, stats say ~22 (-9.9) — 3.7/6/0.3, USG 12, TS 49, WS/48 0.08, 0.4 stl 5 blk
- **'01 Lakers Tyronn Lue** (OVR 29, $4): OFF 34, stats say ~24 (+9.9) — 5.9/1.2/1.2, USG 13, TS 52, WS/48 0.08, 0.7 stl 0.1 blk
- **'04 Pistons Lindsey Hunter** (OVR 31, $3): OFF 32, stats say ~22 (+9.8) — 3.5/2/2.6, USG 12, TS 45, WS/48 0.06, 0.8 stl 0.1 blk
- **'88 Lakers James Worthy** (OVR 45, $24): OFF 46, stats say ~36 (+9.6) — 19.7/5.2/3, USG 24, TS 56.1, WS/48 0.141, 1.4 stl 0.6 blk
- **'11 Mavericks Peja Stojakovic** (OVR 26, $8): OFF 35, stats say ~26 (+9.4) — 6.9/2.4/1.2, USG 14, TS 57, WS/48 0.095, 0.4 stl 0.1 blk
- **'13 Heat Chris Andersen** (OVR 21, $4): OFF 18, stats say ~27 (-9.3) — 4.9/4.1/0.4, USG 10, TS 61, WS/48 0.2, 0.4 stl 1.4 blk
- **'00 Lakers Glen Rice** (OVR 36, $15): OFF 42, stats say ~33 (+9.2) — 15.9/4.1/2.2, USG 21, TS 55.5, WS/48 0.12, 0.8 stl 0.2 blk
- **'04 Pistons Rasheed Wallace** (OVR 40, $21): OFF 40, stats say ~31 (+9.1) — 13.7/7/1.8, USG 20, TS 52, WS/48 0.12, 1 stl 1.5 blk
- **'14 Spurs Boris Diaw** (OVR 34, $14): OFF 38, stats say ~29 (+9.1) — 9.1/4.1/2.8, USG 15, TS 56.4, WS/48 0.13, 0.8 stl 0.2 blk
- **'15 Hawks Kyle Korver** (OVR 37, $13): OFF 42, stats say ~33 (+9.0) — 12.1/4.1/2.6, USG 14, TS 69.9, WS/48 0.174, 0.6 stl 0.2 blk
- **'08 Celtics Leon Powe** (OVR 22, $4): OFF 20, stats say ~29 (-8.9) — 7.9/4.1/0.3, USG 16, TS 62, WS/48 0.18, 0.4 stl 0.4 blk
- **'10 Grizzlies Hasheem Thabeet** (OVR 13, $1): OFF 10, stats say ~19 (-8.8) — 2.1/2.8/0.1, USG 11, TS 48, WS/48 0.02, 0.2 stl 1.1 blk
- **'12 Grizzlies Rudy Gay** (OVR 38, $20): OFF 43, stats say ~35 (+8.4) — 19/6.1/3.1, USG 27, TS 51.5, WS/48 0.1, 1.3 stl 0.7 blk
- **'12 Wizards Jan Vesely** (OVR 13, $1): OFF 12, stats say ~20 (-8.4) — 2.7/3/0.6, USG 12, TS 52, WS/48 0.04, 0.3 stl 0.5 blk
- **'11 Grizzlies Zach Randolph** (OVR 40, $18): OFF 44, stats say ~36 (+8.3) — 20.1/12.2/2.2, USG 26, TS 52.5, WS/48 0.13, 0.9 stl 0.3 blk
- **'24 Celtics Al Horford** (OVR 40, $15): OFF 38, stats say ~30 (+8.2) — 8.6/6.4/2.6, USG 12, TS 63, WS/48 0.16, 0.6 stl 0.9 blk
- **'08 Celtics Eddie House** (OVR 25, $4): OFF 34, stats say ~26 (+8.1) — 7.5/2.1/1.9, USG 17, TS 51, WS/48 0.09, 0.5 stl 0.1 blk
- **'14 Spurs Patty Mills** (OVR 33, $6): OFF 38, stats say ~30 (+8.0) — 10.2/2.1/1.8, USG 18, TS 58, WS/48 0.15, 0.7 stl 0.1 blk
- **'13 Heat Ray Allen** (OVR 32, $13): OFF 38, stats say ~30 (+8.0) — 10.9/2.7/1.7, USG 17, TS 58.2, WS/48 0.14, 0.7 stl 0.1 blk
- **'10 Cavaliers Zydrunas Ilgauskas** (OVR 31, $8): OFF 34, stats say ~26 (+7.9) — 7.4/5.4/0.8, USG 15, TS 51, WS/48 0.12, 0.3 stl 1 blk
- **'13 Grizzlies Zach Randolph** (OVR 36, $17): OFF 40, stats say ~32 (+7.9) — 15.4/11.2/1.4, USG 24, TS 52, WS/48 0.126, 0.6 stl 0.4 blk
- **'24 Celtics Sam Hauser** (OVR 31, $8): OFF 36, stats say ~28 (+7.9) — 9/3.5/1, USG 13, TS 61, WS/48 0.13, 0.5 stl 0.2 blk
- **'01 Lakers Robert Horry** (OVR 31, $10): OFF 32, stats say ~24 (+7.8) — 5.2/3.7/1.6, USG 12, TS 50.1, WS/48 0.095, 0.9 stl 0.7 blk
- **'03 Mavericks Steve Nash** (OVR 41, $20): OFF 47, stats say ~39 (+7.8) — 17.7/3/7.3, USG 22, TS 58.5, WS/48 0.19, 0.6 stl 0.1 blk
- **'16 Cavs Kevin Love** (OVR 38, $17): OFF 42, stats say ~34 (+7.8) — 16/9.9/2.4, USG 22, TS 55.3, WS/48 0.16, 0.8 stl 0.5 blk
- **'17 Cavs Deron Williams** (OVR 26, $7): OFF 36, stats say ~28 (+7.7) — 10/2/4.5, USG 17, TS 52, WS/48 0.07, 0.7 stl 0.1 blk
- **'94 76ers Shawn Bradley** (OVR 19, $1): OFF 16, stats say ~24 (-7.7) — 7.7/6.2/0.5, USG 17, TS 47, WS/48 0.05, 0.5 stl 3.4 blk
- **'21 Bucks Brook Lopez** (OVR 39, $14): OFF 38, stats say ~30 (+7.7) — 12.3/5/1.7, USG 17, TS 59.5, WS/48 0.12, 0.5 stl 1.9 blk
- **'22 Hornets Mason Plumlee** (OVR 23, $7): OFF 22, stats say ~30 (-7.6) — 9/7.7/3, USG 15, TS 63, WS/48 0.135, 0.7 stl 0.7 blk
- **'17 Warriors Zaza Pachulia** (OVR 21, $7): OFF 20, stats say ~28 (-7.6) — 6.1/5.9/1.9, USG 12, TS 58.8, WS/48 0.161, 0.5 stl 0.4 blk

## DEF far from the stat line (55)

|DEF − model| ≥ 2.5 SD (stl, blk, rpg, WS/48, big/wing, defensive archetype; SD 3.6). Box scores undersell some defenders, so a + here is often fine — a − on a known stopper is the more likely bug.

- **'87 Celtics Dennis Johnson** (OVR 38, $17): DEF 46, stats say ~32 (+13.8) — 15/4/7.1, USG 20, TS 53.5, WS/48 0.12, 1.3 stl 0.3 blk, Secondary Playmaker
- **'86 Celtics Dennis Johnson** (OVR 38, $18): DEF 46, stats say ~33 (+13.3) — 15.6/4.2/6.1, USG 22, TS 52.5, WS/48 0.125, 1.5 stl 0.4 blk, Secondary Playmaker
- **'24 Celtics Luke Kornet** (OVR 20, $3): DEF 26, stats say ~39 (-12.9) — 5.3/4.1/1.1, USG 10, TS 72, WS/48 0.2, 0.5 stl 1.3 blk, Rim Runner
- **'17 Warriors Klay Thompson** (OVR 44, $23): DEF 42, stats say ~29 (+12.7) — 22.3/3.7/2.1, USG 26, TS 59.8, WS/48 0.15, 0.8 stl 0.5 blk, Elite Off-Ball Sniper
- **'25 Spurs Stephon Castle** (OVR 31, $15): DEF 38, stats say ~26 (+12.4) — 14.7/3.7/4.1, USG 26, TS 52.2, WS/48 0.045, 1.1 stl 0.5 blk, Shot Creator
- **'06 Kings Ron Artest** (OVR 39, $16): DEF 48, stats say ~36 (+12.2) — 19/4.3/3.2, USG 25, TS 51, WS/48 0.115, 1.6 stl 0.4 blk, Lockdown Defender
- **'26 Mavericks Cooper Flagg** (OVR 37, $22): DEF 40, stats say ~28 (+12.1) — 21/6.7/4.5, USG 27, TS 54.8, WS/48 0.078, 1 stl 1 blk, Shot Creator
- **'21 Bucks Brook Lopez** (OVR 39, $14): DEF 46, stats say ~34 (+12.0) — 12.3/5/1.7, USG 17, TS 59.5, WS/48 0.12, 0.5 stl 1.9 blk, Stretch Big
- **'16 Warriors Klay Thompson** (OVR 46, $24): DEF 43, stats say ~31 (+11.9) — 22.1/3.8/2.1, USG 26, TS 59.7, WS/48 0.16, 1.1 stl 0.5 blk, Elite Off-Ball Sniper
- **'06 Lakers Kobe Bryant** (OVR 49, $29): DEF 44, stats say ~32 (+11.8) — 35.4/5.3/4.5, USG 38, TS 55.9, WS/48 0.224, 1.8 stl 0.4 blk, Elite Shot Creator
- **'03 Nets Kenyon Martin** (OVR 38, $20): DEF 45, stats say ~33 (+11.6) — 16.7/8.3/2.4, USG 22, TS 51, WS/48 0.13, 0.9 stl 1.2 blk, Elite Rim Runner
- **'04 Pistons Rasheed Wallace** (OVR 40, $21): DEF 46, stats say ~34 (+11.5) — 13.7/7/1.8, USG 20, TS 52, WS/48 0.12, 1 stl 1.5 blk, Stretch Big
- **'70 Lakers Jerry West** (OVR 48, $28): DEF 47, stats say ~36 (+11.5) — 31.2/4.6/7.5, USG 32, TS 52, WS/48 0.21, 2.2 stl 0.4 blk, Elite Shot Creator
- **'08 Celtics Tony Allen** (OVR 32, $10): DEF 48, stats say ~37 (+11.3) — 9.1/3.4/1.3, USG 14, TS 50, WS/48 0.09, 1.1 stl 0.3 blk, Elite Lockdown Defender
- **'04 Pistons Lindsey Hunter** (OVR 31, $3): DEF 45, stats say ~34 (+11.3) — 3.5/2/2.6, USG 12, TS 45, WS/48 0.06, 0.8 stl 0.1 blk, Lockdown Defender
- **'22 Warriors Kevon Looney** (OVR 21, $7): DEF 27, stats say ~38 (-11.3) — 6.1/6/2, USG 11.5, TS 62, WS/48 0.145, 0.5 stl 0.4 blk, Enforcer
- **'89 Pistons Joe Dumars** (OVR 42, $17): DEF 48, stats say ~37 (+11.0) — 17.2/2.5/5.7, USG 21, TS 53, WS/48 0.165, 1.2 stl 0.2 blk, Elite Lockdown Defender
- **'08 Celtics Leon Powe** (OVR 22, $4): DEF 26, stats say ~37 (-10.8) — 7.9/4.1/0.3, USG 16, TS 62, WS/48 0.18, 0.4 stl 0.4 blk, Enforcer
- **'17 Warriors Zaza Pachulia** (OVR 21, $7): DEF 28, stats say ~39 (-10.8) — 6.1/5.9/1.9, USG 12, TS 58.8, WS/48 0.161, 0.5 stl 0.4 blk, Enforcer
- **'13 Heat Chris Andersen** (OVR 21, $4): DEF 28, stats say ~39 (-10.7) — 4.9/4.1/0.4, USG 10, TS 61, WS/48 0.2, 0.4 stl 1.4 blk, Rim Runner
- **'86 Bucks Sidney Moncrief** (OVR 41, $16): DEF 49, stats say ~38 (+10.5) — 20.2/4.6/4.9, USG 21, TS 57.5, WS/48 0.155, 1.4 stl 0.3 blk, Elite 3&D Wing
- **'90 Pistons Bill Laimbeer** (OVR 30, $13): DEF 42, stats say ~32 (+10.4) — 10.4/9.4/1.7, USG 15, TS 51.5, WS/48 0.095, 0.5 stl 0.5 blk, Stretch Big
- **'09 Warriors Anthony Randolph** (OVR 20, $2): DEF 22, stats say ~32 (-10.4) — 11.6/6.5/1.5, USG 24, TS 48, WS/48 0.04, 0.9 stl 1.4 blk, Enforcer
- **'96 Bulls Steve Kerr** (OVR 27, $10): DEF 24, stats say ~34 (-10.4) — 8.4/1.3/2.3, USG 12, TS 66.7, WS/48 0.18, 0.7 stl 0.1 blk, Off-Ball Sniper
- **'89 Warriors Chris Mullin** (OVR 38, $20): DEF 26, stats say ~36 (-10.4) — 26.5/5.9/5.1, USG 28, TS 58.5, WS/48 0.18, 2.2 stl 0.4 blk, Elite Shot Creator
- **'20 Lakers Kyle Kuzma** (OVR 31, $12): DEF 36, stats say ~26 (+10.3) — 12.8/4.5/1.3, USG 20, TS 53, WS/48 0.07, 0.5 stl 0.3 blk, Shot Creator
- **'85 Celtics Dennis Johnson** (OVR 36, $16): DEF 44, stats say ~34 (+10.2) — 14.2/4.8/6, USG 21, TS 53, WS/48 0.115, 1.7 stl 0.4 blk, Secondary Playmaker
- **'89 Cavaliers Mark Price** (OVR 36, $20): DEF 26, stats say ~36 (-10.2) — 18.9/3.1/8.4, USG 22, TS 63, WS/48 0.215, 1.6 stl 0.1 blk, Elite Playmaker
- **'19 Warriors Draymond Green** (OVR 30, $15): DEF 44, stats say ~34 (+10.2) — 7.4/6.9/6.9, USG 14, TS 46.5, WS/48 0.075, 1.4 stl 0.5 blk, Floor General
- **'16 Cavs LeBron James** (OVR 49, $29): DEF 46, stats say ~36 (+10.2) — 25.3/7.4/6.8, USG 31, TS 58.8, WS/48 0.242, 1.4 stl 0.6 blk, Generational Playmaker
- **'22 Warriors Draymond Green** (OVR 33, $15): DEF 46, stats say ~36 (+10.0) — 7.5/7.3/7.1, USG 14, TS 49.5, WS/48 0.09, 1.3 stl 1.1 blk, Floor General
- **'19 Raptors Kawhi Leonard** (OVR 49, $27): DEF 46, stats say ~36 (+9.9) — 26.6/7.3/3.3, USG 31, TS 60.6, WS/48 0.224, 1.8 stl 0.4 blk, Elite Shot Creator
- **'10 Lakers Metta World Peace** (OVR 33, $14): DEF 48, stats say ~38 (+9.9) — 10.9/4/2.2, USG 16, TS 53, WS/48 0.11, 1.3 stl 0.4 blk, Elite Lockdown Defender
- **'02 Nets Kenyon Martin** (OVR 36, $18): DEF 44, stats say ~34 (+9.8) — 14.9/5.3/2.6, USG 20, TS 50, WS/48 0.12, 1.1 stl 1.5 blk, Rim Runner
- **'94 76ers Shawn Bradley** (OVR 19, $1): DEF 30, stats say ~40 (-9.7) — 7.7/6.2/0.5, USG 17, TS 47, WS/48 0.05, 0.5 stl 3.4 blk, Enforcer
- **'08 Raptors Jose Calderon** (OVR 26, $11): DEF 24, stats say ~34 (-9.6) — 11.2/2.6/8.3, USG 17, TS 62.5, WS/48 0.18, 0.9 stl 0.1 blk, Elite Playmaker
- **'97 Bulls Steve Kerr** (OVR 25, $9): DEF 24, stats say ~33 (-9.4) — 7.8/1.3/2, USG 11, TS 65, WS/48 0.16, 0.6 stl 0.1 blk, Off-Ball Sniper
- **'96 Bulls Luc Longley** (OVR 31, $8): DEF 40, stats say ~31 (+9.4) — 9.1/5.1/1.9, USG 16, TS 51.5, WS/48 0.105, 0.4 stl 0.9 blk, Post Scorer
- **'23 Nuggets Bruce Brown** (OVR 37, $14): DEF 42, stats say ~33 (+9.4) — 11.5/4.1/3.4, USG 17, TS 57.5, WS/48 0.13, 0.9 stl 0.4 blk, Secondary Playmaker
- **'12 Suns Wesley Johnson** (OVR 15, $1): DEF 22, stats say ~31 (-9.4) — 6.5/3/0.9, USG 16, TS 48, WS/48 0.03, 0.7 stl 0.4 blk, 3&D Wing
- **'16 Spurs Boban Marjanovic** (OVR 32, $4): DEF 26, stats say ~35 (-9.3) — 5.5/3.6/0.4, USG 20, TS 66.2, WS/48 0.27, 0.4 stl 0.6 blk, Post Scorer
- **'02 Wizards Kwame Brown** (OVR 15, $1): DEF 24, stats say ~33 (-9.3) — 4.5/3.5/0.4, USG 13, TS 46, WS/48 0.03, 0.5 stl 1.2 blk, Enforcer
- **'96 Bulls Scottie Pippen** (OVR 47, $24): DEF 48, stats say ~39 (+9.3) — 19.4/6.4/5.9, USG 23, TS 55.1, WS/48 0.194, 1.9 stl 0.6 blk, Floor General
- **'15 Warriors Andre Iguodala** (OVR 32, $12): DEF 42, stats say ~33 (+9.3) — 7.8/3.3/3.3, USG 13, TS 54, WS/48 0.109, 0.9 stl 0.3 blk, Glue Guy
- **'21 Bucks Giannis Antetokounmpo** (OVR 49, $30): DEF 46, stats say ~37 (+9.2) — 28.1/11/5.9, USG 32, TS 63.3, WS/48 0.244, 1.2 stl 1.2 blk, Generational Playmaker
- **'17 Spurs Kawhi Leonard** (OVR 49, $27): DEF 48, stats say ~39 (+9.2) — 25.5/5.8/3.5, USG 31, TS 61, WS/48 0.277, 1.8 stl 0.7 blk, Elite Shot Creator
- **'01 Lakers Robert Horry** (OVR 31, $10): DEF 42, stats say ~33 (+9.2) — 5.2/3.7/1.6, USG 12, TS 50.1, WS/48 0.095, 0.9 stl 0.7 blk, Stretch Big
- **'10 Trail Blazers Greg Oden** (OVR 19, $1): DEF 28, stats say ~37 (-9.1) — 6.2/5.1/0.5, USG 16, TS 55, WS/48 0.06, 0.5 stl 2.3 blk, Enforcer
- **'16 Warriors Stephen Curry** (OVR 50, $30): DEF 31, stats say ~40 (-9.1) — 30.1/5.4/6.7, USG 32, TS 66.9, WS/48 0.318, 2.1 stl 0.2 blk, Elite Off-Ball Sniper
- **'18 Rockets James Harden** (OVR 49, $27): DEF 28, stats say ~37 (-9.1) — 30.4/5.4/8.8, USG 36, TS 61.9, WS/48 0.289, 1.8 stl 0.7 blk, Heliocentric Playmaker
- **'93 Spurs David Robinson** (OVR 49, $25): DEF 44, stats say ~53 (-9.0) — 23.4/11.7/2.4, USG 26, TS 57.5, WS/48 0.23, 1.7 stl 3.9 blk, Elite Enforcer
- **'19 Raptors Marc Gasol** (OVR 35, $15): DEF 45, stats say ~36 (+9.0) — 8.3/6.4/2.7, USG 12, TS 56, WS/48 0.13, 0.8 stl 1 blk, Floor General
- **'87 Lakers Michael Cooper** (OVR 35, $12): DEF 48, stats say ~39 (+9.0) — 10.5/3.1/4.7, USG 15, TS 53.5, WS/48 0.095, 1.6 stl 0.5 blk, Elite Lockdown Defender
- **'01 Lakers Kobe Bryant** (OVR 49, $29): DEF 44, stats say ~35 (+8.9) — 28.5/5.9/5, USG 31, TS 54.6, WS/48 0.212, 1.7 stl 0.6 blk, Elite Shot Creator
- **'77 Jazz Pete Maravich** (OVR 36, $26): DEF 22, stats say ~31 (-8.9) — 31.1/5.1/5.4, USG 32, TS 53.5, WS/48 0.13, 2.1 stl 0.2 blk, Elite Shot Creator

## Cost out of line with OVR (20)

Cost differs from the median cost of same-OVR cards by $7+. Bargains matter most: they are what make the $100 / $135 budgets easy.

- **'22 Jazz Rudy Gobert** (OVR 42, $13): $13 at OVR 42 — cards at that OVR usually cost ~$24 (BARGAIN by $11)
- **'04 Pistons Lindsey Hunter** (OVR 31, $3): $3 at OVR 31 — cards at that OVR usually cost ~$13 (BARGAIN by $10)
- **'21 Jazz Rudy Gobert** (OVR 42, $14): $14 at OVR 42 — cards at that OVR usually cost ~$24 (BARGAIN by $10)
- **'04 Pacers Ron Artest** (OVR 42, $15): $15 at OVR 42 — cards at that OVR usually cost ~$24 (BARGAIN by $9)
- **'14 Spurs Tiago Splitter** (OVR 33, $5): $5 at OVR 33 — cards at that OVR usually cost ~$14 (BARGAIN by $9)
- **'16 Spurs Boban Marjanovic** (OVR 32, $4): $4 at OVR 32 — cards at that OVR usually cost ~$13 (BARGAIN by $9)
- **'14 Spurs Patty Mills** (OVR 33, $6): $6 at OVR 33 — cards at that OVR usually cost ~$14 (BARGAIN by $8)
- **'17 Warriors David West** (OVR 30, $4): $4 at OVR 30 — cards at that OVR usually cost ~$12 (BARGAIN by $8)
- **'89 Pistons Joe Dumars** (OVR 42, $17): $17 at OVR 42 — cards at that OVR usually cost ~$24 (BARGAIN by $7)
- **'01 Lakers Tyronn Lue** (OVR 29, $4): $4 at OVR 29 — cards at that OVR usually cost ~$11 (BARGAIN by $7)
- **'04 Pistons Corliss Williamson** (OVR 30, $5): $5 at OVR 30 — cards at that OVR usually cost ~$12 (BARGAIN by $7)
- **'09 Magic Dwight Howard** (OVR 49, $22): $22 at OVR 49 — cards at that OVR usually cost ~$29 (BARGAIN by $7)
- **'13 Heat Norris Cole** (OVR 29, $4): $4 at OVR 29 — cards at that OVR usually cost ~$11 (BARGAIN by $7)
- **'24 Celtics Payton Pritchard** (OVR 33, $7): $7 at OVR 33 — cards at that OVR usually cost ~$14 (BARGAIN by $7)
- **'07 Warriors Jason Richardson** (OVR 32, $20): $20 at OVR 32 — cards at that OVR usually cost ~$13 (overpriced by $7)
- **'22 Hornets LaMelo Ball** (OVR 33, $21): $21 at OVR 33 — cards at that OVR usually cost ~$14 (overpriced by $7)
- **'25 Timberwolves Anthony Edwards** (OVR 40, $27): $27 at OVR 40 — cards at that OVR usually cost ~$20 (overpriced by $7)
- **'77 Bulls Artis Gilmore** (OVR 36, $25): $25 at OVR 36 — cards at that OVR usually cost ~$17 (overpriced by $8)
- **'77 Jazz Pete Maravich** (OVR 36, $26): $26 at OVR 36 — cards at that OVR usually cost ~$17 (overpriced by $9)
- **'02 Celtics Antoine Walker** (OVR 30, $22): $22 at OVR 30 — cards at that OVR usually cost ~$12 (overpriced by $10)

## Same player, similar seasons, big rating swing (61)

Seasons ≤2 years apart where the stats barely move but OFF or DEF jumps 5+ (RATING_PHILOSOPHY §5).

- **'25 Pistons Tobias Harris** (OVR 23, $8): '23 76ers → '25 Pistons: OFF 39→26, DEF 34→28; stats 14.5/6.4/2.1 TS 58 → 13.7/6.1/2.5 TS 54.5
- **'04 Mavericks Antawn Jamison** (OVR 35, $16): '02 Warriors → '04 Mavericks: OFF 40→34, DEF 24→35; stats 24.9/7.7/2.2 TS 52.5 → 14.8/6.3/0.9 TS 58.1
- **'11 Bulls Derrick Rose** (OVR 46, $26): '09 Bulls → '11 Bulls: OFF 34→45, DEF 25→34; stats 16.8/3.9/6.3 TS 51.6 → 25/4.1/7.7 TS 55
- **'91 Bullets Bernard King** (OVR 38, $17): '89 Bullets → '91 Bullets: OFF 36→46, DEF 25→24; stats 20.7/5/4.3 TS 53.1 → 24/5.2/2.2 TS 55
- **'06 Clippers Sam Cassell** (OVR 27, $12): '04 Timberwolves → '06 Clippers: OFF 40→30, DEF 31→26; stats 19.8/3.3/7.3 TS 55.5 → 17.2/3.1/6.3 TS 52.5
- **'11 Grizzlies Zach Randolph** (OVR 40, $18): '09 Clippers → '11 Grizzlies: OFF 35→44, DEF 25→34; stats 20.9/9.4/2.3 TS 53.5 → 20.1/12.2/2.2 TS 52.5
- **'17 Celtics Isaiah Thomas** (OVR 41, $18): '16 Celtics → '17 Celtics: OFF 40→44, DEF 20→29; stats 22.8/2.7/6 TS 57.5 → 28.9/2.7/5.9 TS 59
- **'21 Nuggets Nikola Jokic** (OVR 49, $28): '19 Nuggets → '21 Nuggets: OFF 40→49, DEF 32→38; stats 20.1/10.8/7.3 TS 58.5 → 26.4/10.8/8.3 TS 64
- **'22 Pelicans Jonas Valanciunas** (OVR 29, $11): '21 Grizzlies → '22 Pelicans: OFF 37→28, DEF 37→28; stats 17.1/12.5/1.8 TS 63.6 → 17.8/11.4/2.6 TS 58.5
- **'24 Raptors Jakob Poeltl** (OVR 28, $9): '22 Spurs → '24 Raptors: OFF 33→24, DEF 41→36; stats 13.5/9.3/2.8 TS 59 → 11.1/8.6/2.4 TS 63
- **'90 Pistons Isiah Thomas** (OVR 44, $26): '89 Pistons → '90 Pistons: OFF 40→46, DEF 30→38; stats 18.2/3.4/8.3 TS 52.5 → 18.2/3.2/9.4 TS 51.3
- **'01 76ers Allen Iverson** (OVR 47, $27): '99 76ers → '01 76ers: OFF 42→45, DEF 30→38; stats 26.8/4.9/4.6 TS 50.5 → 31.1/3.8/4.6 TS 51.8
- **'01 Bucks Sam Cassell** (OVR 39, $20): '99 Bucks → '01 Bucks: OFF 32→40, DEF 26→32; stats 18.9/3.6/7.3 TS 53.5 → 21.7/4/5.1 TS 58
- **'01 Magic Tracy McGrady** (OVR 45, $25): '00 Raptors → '01 Magic: OFF 36→44, DEF 28→36; stats 15.4/6.3/3.3 TS 54 → 26.8/7.5/4.6 TS 54.5
- **'01 Lakers Kobe Bryant** (OVR 49, $29): '00 Lakers → '01 Lakers: OFF 41→46, DEF 36→44; stats 22.5/6.3/4.9 TS 52.4 → 28.5/5.9/5 TS 54.6
- **'08 Celtics Ray Allen** (OVR 35, $22): '06 SuperSonics → '08 Celtics: OFF 42→40, DEF 36→28; stats 23.9/4.5/4.5 TS 59 → 17.4/3.9/2.7 TS 63
- **'09 Cavs LeBron James** (OVR 50, $30): '07 Cavaliers → '09 Cavs: OFF 48→49, DEF 40→48; stats 27.3/6.7/6 TS 58.5 → 28.4/7.6/7.2 TS 59.1
- **'20 Lakers Rajon Rondo** (OVR 27, $8): '18 Pelicans → '20 Lakers: OFF 30→31, DEF 30→38; stats 8.3/4/8.2 TS 52.2 → 7.1/3/5 TS 45
- **'24 Raptors Immanuel Quickley** (OVR 30, $12): '23 Knicks → '24 Raptors: OFF 28→36, DEF 26→27; stats 14.9/3.4/2.2 TS 59.6 → 18.6/4.8/6.8 TS 57
- **'87 Nets Orlando Woolridge** (OVR 34, $15): '85 Bulls → '87 Nets: OFF 32→37, DEF 24→31; stats 22.9/5.6/2.4 TS 58 → 20.7/4.9/3.5 TS 59
- **'87 Jazz Kelly Tripucka** (OVR 24, $8): '86 Pistons → '87 Jazz: OFF 30→28, DEF 22→29; stats 16.7/3.5/2.5 TS 55 → 10.1/3.1/3.1 TS 55.4
- **'89 Hornets Kelly Tripucka** (OVR 27, $10): '87 Jazz → '89 Hornets: OFF 28→32, DEF 29→22; stats 10.1/3.1/3.1 TS 55.4 → 22.6/3.9/3.2 TS 55.5
- **'91 Bulls Scottie Pippen** (OVR 41, $21): '89 Bulls → '91 Bulls: OFF 32→39, DEF 42→44; stats 14.4/6.1/3.5 TS 52.5 → 17.8/7.3/6.2 TS 54
- **'90 76ers Rick Mahorn** (OVR 30, $12): '89 Pistons → '90 76ers: OFF 22→29, DEF 40→39; stats 7.3/5.6/1.1 TS 53 → 10.8/7.6/1.3 TS 54.6
- **'90 76ers Charles Barkley** (OVR 49, $29): '89 76ers → '90 76ers: OFF 44→45, DEF 36→43; stats 25.8/12.5/4.1 TS 63.5 → 25.2/11.5/3.9 TS 66.1
- **'90 76ers Hersey Hawkins** (OVR 34, $15): '89 76ers → '90 76ers: OFF 30→36, DEF 26→33; stats 15.2/2.3/2.2 TS 55.5 → 18.5/3.7/3.2 TS 57
- **'97 Magic Rony Seikaly** (OVR 33, $14): '95 Warriors → '97 Magic: OFF 26→33, DEF 30→33; stats 15.9/9.5/1.5 TS 54 → 17.3/9.5/1.2 TS 56.7
- **'03 Hawks Glenn Robinson** (OVR 27, $10): '01 Bucks → '03 Hawks: OFF 41→34, DEF 30→26; stats 22/6.9/3.3 TS 54.5 → 20.8/6.6/3 TS 51.9
- **'99 Bucks Sam Cassell** (OVR 29, $13): '98 Nets → '99 Bucks: OFF 39→32, DEF 31→26; stats 19.6/3/8 TS 53.3 → 18.9/3.6/7.3 TS 53.5
- **'25 Clippers James Harden** (OVR 38, $18): '23 76ers → '25 Clippers: OFF 44→42, DEF 34→27; stats 21/6.1/10.7 TS 60.8 → 22.8/5.8/8.7 TS 58.2
- **'25 Pelicans Dejounte Murray** (OVR 29, $11): '23 Hawks → '25 Pelicans: OFF 37→30, DEF 30→34; stats 20.5/5.3/6.1 TS 54 → 17.5/4.4/7.4 TS 52.5
- **'22 Hornets Mason Plumlee** (OVR 23, $7): '20 Nuggets → '22 Hornets: OFF 29→22, DEF 32→30; stats 7.2/5.2/2.5 TS 61.3 → 9/7.7/3 TS 63
- **'25 Cavs De'Andre Hunter** (OVR 34, $15): '23 Hawks → '25 Cavs: OFF 30→36, DEF 30→37; stats 15.4/4.2/1.4 TS 56.3 → 16.5/4.1/1.9 TS 56
- **'91 Bulls Horace Grant** (OVR 34, $14): '89 Bulls → '91 Bulls: OFF 28→34, DEF 38→40; stats 12/8.6/2.1 TS 55.5 → 12/8.4/2.8 TS 54
- **'97 Raptors Walt Williams** (OVR 28, $11): '95 Kings → '97 Raptors: OFF 26→32, DEF 28→30; stats 12.5/3.5/3 TS 51.5 → 16.4/5/2.7 TS 53
- **'99 Timberwolves Terrell Brandon** (OVR 29, $11): '98 Bucks → '99 Timberwolves: OFF 36→30, DEF 33→30; stats 16.8/3.5/7.7 TS 53.5 → 16.6/3.6/8.4 TS 52
- **'00 Spurs Avery Johnson** (OVR 26, $9): '99 Spurs → '00 Spurs: OFF 36→30, DEF 38→33; stats 10.7/2.1/6.3 TS 51 → 11.2/1.9/6 TS 50.5
- **'06 Lakers Kobe Bryant** (OVR 49, $29): '04 Lakers → '06 Lakers: OFF 45→48, DEF 38→44; stats 27.2/5.5/5 TS 54.2 → 35.4/5.3/4.5 TS 55.9
- **'11 Magic Hedo Turkoglu** (OVR 26, $10): '09 Magic → '11 Magic: OFF 38→34, DEF 34→28; stats 13.9/5/4.5 TS 53.5 → 12/5/3.8 TS 51
- **'19 Lakers LeBron James** (OVR 46, $25): '18 Cavs → '19 Lakers: OFF 50→46, DEF 42→36; stats 27.5/8.6/9.1 TS 62.1 → 27.4/8.5/8.3 TS 58.8
- **'08 Jazz Deron Williams** (OVR 42, $25): '07 Jazz → '08 Jazz: OFF 38→44, DEF 29→34; stats 16.2/3.3/9.3 TS 51.8 → 18.8/3/10.5 TS 59.5
- **'10 Magic Rashard Lewis** (OVR 33, $14): '09 Magic → '10 Magic: OFF 40→38, DEF 36→30; stats 17.7/5.7/2.6 TS 58 → 14.1/4.4/1.5 TS 57.5
- **'17 Cavs Kyle Korver** (OVR 30, $9): '15 Hawks → '17 Cavs: OFF 42→36, DEF 34→28; stats 12.1/4.1/2.6 TS 69.9 → 8.2/2.8/1.6 TS 67
- **'24 Mavericks Klay Thompson** (OVR 31, $15): '22 Warriors → '24 Mavericks: OFF 39→36, DEF 38→32; stats 20.4/3.9/2.8 TS 57.8 → 17.5/3.1/2 TS 52.6
- **'21 Blazers CJ McCollum** (OVR 32, $15): '19 Blazers → '21 Blazers: OFF 40→36, DEF 30→24; stats 21.8/3.9/3.4 TS 53 → 23.1/3.9/4.7 TS 57
- **'17 Mavericks Harrison Barnes** (OVR 30, $12): '16 Warriors → '17 Mavericks: OFF 35→33, DEF 38→32; stats 11.7/5/1.8 TS 55.9 → 19.2/5/1.5 TS 54.1
- **'18 Rockets P.J. Tucker** (OVR 30, $10): '17 Raptors → '18 Rockets: OFF 24→30, DEF 42→44; stats 5/6/1.5 TS 52 → 6.1/5.6/0.9 TS 51
- **'25 Thunder Isaiah Hartenstein** (OVR 33, $8): '24 Thunder → '25 Thunder: OFF 24→30, DEF 42→38; stats 9.2/8.3/3.2 TS 65 → 11.2/10.7/3.8 TS 64
- **'89 Hawks Moses Malone** (OVR 39, $20): '87 Bullets → '89 Hawks: OFF 38→37, DEF 32→37; stats 24.1/11.3/1.6 TS 57 → 20.2/11.8/1.4 TS 58.1
- **'90 Blazers Terry Porter** (OVR 38, $18): '89 Blazers → '90 Blazers: OFF 36→41, DEF 32→36; stats 17.7/4/9.1 TS 58.5 → 16/4/8.8 TS 60.5
- **'98 Pacers Reggie Miller** (OVR 43, $20): '96 Pacers → '98 Pacers: OFF 40→45, DEF 34→36; stats 17.6/2.6/2.1 TS 60.5 → 19.5/2.9/2.6 TS 60.8
- **'00 Pacers Reggie Miller** (OVR 38, $19): '98 Pacers → '00 Pacers: OFF 45→40, DEF 36→34; stats 19.5/2.9/2.6 TS 60.8 → 18.1/3/2.4 TS 59
- **'03 76ers Allen Iverson** (OVR 39, $24): '01 76ers → '03 76ers: OFF 45→40, DEF 38→34; stats 31.1/3.8/4.6 TS 51.8 → 27.6/4/5.5 TS 50
- **'01 Nuggets Antonio McDyess** (OVR 36, $17): '99 Nuggets → '01 Nuggets: OFF 32→37, DEF 36→33; stats 21.2/10.7/1.9 TS 54.5 → 20.8/12.1/2.1 TS 53.8
- **'18 Rockets Chris Paul** (OVR 48, $26): '17 Clippers → '18 Rockets: OFF 40→43, DEF 36→41; stats 18.1/5/9.2 TS 61.4 → 18.6/5.4/7.9 TS 60.4
- **'09 Clippers Zach Randolph** (OVR 28, $11): '08 Knicks → '09 Clippers: OFF 30→35, DEF 24→25; stats 17.6/10.3/2 TS 52 → 20.9/9.4/2.3 TS 53.5
- **'16 Cavs Channing Frye** (OVR 23, $7): '14 Suns → '16 Cavs: OFF 29→29, DEF 31→26; stats 11.1/5.1/1.2 TS 55.5 → 7/3.3/1.2 TS 57
- **'22 Bulls DeMar DeRozan** (OVR 36, $18): '21 Spurs → '22 Bulls: OFF 40→38, DEF 29→24; stats 21.6/4.2/6.9 TS 58 → 27.9/5.2/4.9 TS 59
- **'23 76ers P.J. Tucker** (OVR 22, $7): '22 Heat → '23 76ers: OFF 27→22, DEF 41→36; stats 7.6/5.5/2.1 TS 59.3 → 3.5/3.9/0.8 TS 56
- **'20 Pelicans JJ Redick** (OVR 29, $11): '18 76ers → '20 Pelicans: OFF 30→33, DEF 22→27; stats 17.1/2.5/3 TS 59.5 → 15.3/2.5/2 TS 64.4
- **'24 Bucks Malik Beasley** (OVR 25, $8): '22 Timberwolves → '24 Bucks: OFF 28→29, DEF 25→30; stats 12.1/2.9/1.5 TS 54.8 → 11.3/3.7/1.4 TS 59.9

## Archetype contradicts the stat line (56)

Label vs numbers: rim protectors without blocks, snipers who can't shoot, playmakers without assists, "Elite" labels on modest cards.

- **'75 Bullets Kevin Porter** (OVR 23, $11): "Elite Playmaker" but OFF 28 / DEF 28
- **'78 Bullets Wes Unseld** (OVR 31, $16): Floor General with 4 apg
- **'86 Kings Eddie Johnson** (OVR 29, $13): "Elite Off-Ball Sniper" but OFF 32 / DEF 26
- **'86 Rockets John Lucas** (OVR 25, $9): "Elite Playmaker" but OFF 30 / DEF 26
- **'87 Mavericks James Donaldson** (OVR 25, $9): Rim Protector with 1.1 blk
- **'88 Nuggets Walter Davis** (OVR 28, $12): "Elite Off-Ball Sniper" but OFF 32 / DEF 24
- **'89 Bulls Craig Hodges** (OVR 21, $7): "Elite Off-Ball Sniper" but OFF 26 / DEF 24
- **'89 Heat Rony Seikaly** (OVR 23, $8): Rim Protector with 1.1 blk
- **'89 Kings Kenny Smith** (OVR 24, $9): "Elite Playmaker" but OFF 30 / DEF 24
- **'94 Kings Spud Webb** (OVR 23, $9): "Elite Playmaker" but OFF 26 / DEF 26
- **'94 Clippers Mark Jackson** (OVR 24, $10): "Elite Playmaker" but OFF 28 / DEF 28
- **'94 Nuggets Reggie Williams** (OVR 24, $8): Off-Ball Sniper with TS 52
- **'95 Magic Dennis Scott** (OVR 22, $9): "Elite Off-Ball Sniper" but OFF 26 / DEF 24
- **'95 Spurs Sean Elliott** (OVR 31, $12): "Elite 3&D Wing" but OFF 32 / DEF 30
- **'97 Jazz Greg Ostertag** (OVR 23, $9): Rim Runner with TS 52
- **'99 Bucks Sam Cassell** (OVR 29, $13): "Elite Playmaker" but OFF 32 / DEF 26
- **'99 Timberwolves Terrell Brandon** (OVR 29, $11): "Elite Playmaker" but OFF 30 / DEF 30
- **'02 Kings Vlade Divac** (OVR 34, $16): Floor General with 3.7 apg
- **'02 Nets Kenyon Martin** (OVR 36, $18): Rim Runner with TS 50
- **'02 Grizzlies Jason Williams** (OVR 22, $8): "Elite Playmaker" but OFF 26 / DEF 26
- **'03 Nets Kenyon Martin** (OVR 38, $20): Elite Rim Runner with TS 51
- **'03 Nets Lucious Harris** (OVR 24, $8): Off-Ball Sniper with TS 50
- **'05 Hawks Josh Smith** (OVR 29, $10): Rim Runner with TS 51.5
- **'06 Bulls Ben Gordon** (OVR 27, $12): "Elite Off-Ball Sniper" but OFF 32 / DEF 22
- **'06 Clippers Sam Cassell** (OVR 27, $12): "Elite Playmaker" but OFF 30 / DEF 26
- **'06 Knicks Quentin Richardson** (OVR 19, $7): Off-Ball Sniper with TS 50.5
- **'07 Spurs Michael Finley** (OVR 26, $12): Off-Ball Sniper with TS 50.5
- **'08 Celtics Eddie House** (OVR 25, $4): Off-Ball Sniper with TS 51
- **'08 Raptors Jose Calderon** (OVR 26, $11): "Elite Playmaker" but OFF 28 / DEF 24
- **'08 SuperSonics Kevin Durant** (OVR 26, $14): "Elite Shot Creator" but OFF 32 / DEF 24
- **'12 Bobcats Bismack Biyombo** (OVR 24, $8): Rim Runner with TS 47
- **'12 Knicks Steve Novak** (OVR 23, $7): "Elite Off-Ball Sniper" but OFF 30 / DEF 22
- **'12 Wizards Jan Vesely** (OVR 13, $1): Rim Runner with TS 52
- **'18 76ers JJ Redick** (OVR 26, $10): "Elite Off-Ball Sniper" but OFF 30 / DEF 22
- **'19 Raptors Marc Gasol** (OVR 35, $15): Floor General with 2.7 apg
- **'19 Nets Joe Harris** (OVR 25, $9): "Elite Off-Ball Sniper" but OFF 28 / DEF 24
- **'19 Nets Rondae Hollis-Jefferson** (OVR 23, $7): Lockdown Defender with DEF 34
- **'24 Mavericks Klay Thompson** (OVR 31, $15): Off-Ball Sniper with TS 52.6
- **'80 Bullets Kevin Grevey** (OVR 25, $8): Off-Ball Sniper with TS 51
- **'84 Suns Kyle Macy** (OVR 26, $9): Floor General with 4.3 apg
- **'86 Celtics Scott Wedman** (OVR 23, $8): Off-Ball Sniper with TS 49.9
- **'86 Mavericks Dale Ellis** (OVR 20, $4): Off-Ball Sniper with TS 50.2
- **'89 Heat Jon Sundvold** (OVR 21, $2): Off-Ball Sniper with TS 50.6
- **'89 Hornets Dell Curry** (OVR 22, $7): Off-Ball Sniper with TS 52.7
- **'90 Clippers Gary Grant** (OVR 26, $9): "Elite Playmaker" but OFF 32 / DEF 32
- **'97 Grizzlies Anthony Peeler** (OVR 21, $7): Off-Ball Sniper with TS 48.7
- **'99 Kings Vlade Divac** (OVR 33, $14): Floor General with 4.3 apg
- **'01 Nuggets Antonio McDyess** (OVR 36, $17): Elite Rim Runner with TS 53.8
- **'04 Bucks Brian Skinner** (OVR 26, $9): Rim Protector with 1.1 blk
- **'04 Kings Brad Miller** (OVR 35, $16): Floor General with 4.3 apg
- **'12 Raptors Jose Calderon** (OVR 28, $11): "Elite Playmaker" but OFF 33 / DEF 30
- **'13 Wizards Emeka Okafor** (OVR 28, $11): Rim Protector with 1 blk
- **'14 Bulls Kirk Hinrich** (OVR 22, $7): Floor General with 3.9 apg
- **'14 Pistons Brandon Jennings** (OVR 26, $9): "Elite Playmaker" but OFF 33 / DEF 26
- **'20 Pelicans JJ Redick** (OVR 29, $11): "Elite Off-Ball Sniper" but OFF 33 / DEF 27
- **'22 Pistons Saddiq Bey** (OVR 25, $8): Off-Ball Sniper with TS 52

## Overrides far from the formula (7)

A HARD_LOCK or OVR cap/floor moves the card 5+ OVR from its formula value. Often deliberate — worth a glance that the lock is still wanted.

- **'96 Bulls Dennis Rodman** (OVR 43, $20): OVR_OVERRIDE puts OVR at 43; the formula gives 34 (+9)
- **'25 Pacers Tyrese Haliburton** (OVR 44, $26): HARD_LOCK puts OVR at 44; the formula gives 36 (+8)
- **'85 Jazz Mark Eaton** (OVR 39, $16): HARD_LOCK puts OVR at 39; the formula gives 32 (+7)
- **'16 Cavs Kyrie Irving** (OVR 43, $22): HARD_LOCK puts OVR at 43; the formula gives 36 (+7)
- **'26 Knicks OG Anunoby** (OVR 41, $18): HARD_LOCK puts OVR at 41; the formula gives 35 (+6)
- **'04 Pacers Ron Artest** (OVR 42, $15): HARD_LOCK puts OVR at 42; the formula gives 37 (+5)
- **'05 Suns Steve Nash** (OVR 47, $27): HARD_LOCK puts OVR at 47; the formula gives 42 (+5)

## Suspicious raw numbers (3)

Values outside what a real NBA rotation season produces, or ppg and usage that disagree — likely typos in the stat line.

- **'13 Rockets Royce White** (OVR 12, $1): TS 40 — 0.5/0.8/0.5, USG 15, TS 40, WS/48 0, 0 stl 0 blk
- **'85 Nuggets T.R. Dunn** (OVR 28, $11): USG 7.8 — 5.4/4.8/1.9, USG 7.8, TS 53.1, WS/48 0.092, 1.7 stl 0.2 blk
- **'23 76ers P.J. Tucker** (OVR 22, $7): USG 6 — 3.5/3.9/0.8, USG 6, TS 56, WS/48 0.077, 0.5 stl 0.2 blk

