# PLAYERS.JS MONSTER PARSE — data-quality audit report

Round 4. Scope: `players.js` (947 rows),
`players-meta.js` (60 keys), `players-voice.js` (188 keys) + its overrides.
Engine (`scouting-knowledge.js`) treated as correct; engine-side consequences are
named as follow-ups, not fixed.

> **STATUS: the §1A / §1B stat-line corrections, the §2 duplicates, the four
> season-label retags, the Terrence Ross archetype typo and the dead Gobert
> override key HAVE BEEN APPLIED.** See §11 for the full applied changelog and
> for what is still open. Everything outside §11’s “applied” list is still a
> proposal only — in particular §6 (the 50 meta-gap candidates), §7, §8 and §10
> have **not** been actioned.

**Verification standard used throughout.** Every row marked **verified** was checked
against a season-by-season averages table fetched from `landofbasketball.com`
(basketball-reference.com returns 403 to this tool). Rows marked
**flagged-unconfirmed** are pattern/knowledge-based only. Rows marked
**unable-to-check** are stated as such. `usg%`, `ts%` and `ws/48` were **not**
individually source-verified for any player — only `ppg/rpg/apg` were. That
distinction is not blurred anywhere below.

---

## 0. Structural / schema checks (all mechanical, all clean unless noted)

| Check | Result |
|---|---|
| Row count | 947 |
| Column count per row | 14 on every row — 0 malformed |
| Non-numeric in a numeric column | 0 |
| `usg%` unit consistency | min 8 / median 21 / max 41 — whole-percent throughout, **no unit mismatch** |
| `ts%` unit consistency | min 40.0 / median 55.0 / max 73.2 — whole-percent throughout, **no unit mismatch** |
| `ws/48` unit consistency | min 0.000 / median 0.130 / max 0.322 — decimal throughout, **no unit mismatch** |
| `archetype` values vs `ARCHETYPE_FUNCTIONS` | all 27 distinct values valid — **0 orphans** |
| `teamKey` values vs `teamColors` in `script.js` | all 32 keys valid — **0 orphans** |
| `PLAYERS_META` keys vs DB | 60/60 resolve |
| `PLAYERS_VOICE` keys vs DB | 188/188 resolve |
| `PLAYER_FUNCTION_OVERRIDES` keys vs DB | **12/13 resolve — 1 dead key (see §7)** |

The suspected systematic unit mismatch in item 1 of the brief **does not exist**. All
three percentage/rate columns are internally consistent across all 947 rows.

---

## 1. Stat-line findings

Columns: DB value = `ppg/rpg/apg` as stored. Real value = source-verified where marked.
Grouped by confidence.

### 1A — CERTAIN (source-verified, DB value is wrong)

| Player | Season/Team row | DB `ppg/rpg/apg` | Real (verified) | Nature of error | Recommended fix |
|---|---|---|---|---|---|
| Eric Snow | `'01 76ers` (L310) | 7.0/3.6/3.4 | **9.8/3.3/7.4** | apg less than half of real; he was the starting PG | `9.8,3.3,7.4` — also revisit `usg 14`/`off 26` |
| Bill Bradley | `'74 Knicks` (L74) | 8.1/3.0/3.2 | **14.0/3.1/3.0** | ppg matches no Bradley season | `14.0,3.1,3.0` |
| Marcus Camby | `'99 Knicks` (L282) | 7.0/9.0/2.0 | **7.2/5.5/0.3** | rpg +3.5, apg 6× too high | `7.2,5.5,0.3` |
| Rajon Rondo | `'08 Celtics` (L482) | 11.9/5.1/8.2 | **10.6/4.2/5.1** | row carries his **2008-09** line | `10.6,4.2,5.1` |
| Joe Dumars | `'89 Pistons` (L114) | 17.8/3.2/2.4 | **17.2/2.5/5.7** | apg 2.4 vs real 5.7; ppg is the '90 value | `17.2,2.5,5.7` |
| Joe Dumars | `'90 Pistons` (L121) | 17.4/2.9/4.0 | **17.8/2.8/4.9** | both off | `17.8,2.8,4.9` |
| Dennis Rodman | `'90 Pistons` (L119) | 8.0/11.5/1.3 | **8.8/9.7/0.9** | rpg 11.5 matches no season (90-91 = 12.5) | `8.8,9.7,0.9` |
| Dominique Wilkins | `'88 Hawks` (L104) | 30.7/8.0/2.4 | **30.7/6.4/2.9** | rpg +1.6 | `30.7,6.4,2.9` |
| Chris Paul | `'11 Hornets` (L551) | 19.8/3.6/9.8 | **15.9/4.1/9.8** | ppg is the 2011-12 Clippers value | `15.9,4.1,9.8` |
| Zach Randolph | `'12 Grizzlies` (L580) | 18.7/11.2/1.8 | **11.6/8.0/1.7** (28 g, injured) | matches no season | `11.6,8.0,1.7`, or retag row to `'13 Grizzlies` = 15.4/11.2/1.4 |
| Jimmy Butler | `'22 Heat` (L840) | 22.9/5.9/5.3 | **21.4/5.9/5.5** | byte-identical to the `'23 Heat` row — copy-paste | `21.4,5.9,5.5` |
| Jimmy Butler | `'16 Bulls` (L666) | 23.9/6.5/4.8 | **20.9/5.3/4.8** | carries his 2016-17 line | `20.9,5.3,4.8` |
| DeAndre Jordan | `'15 Clippers` (L653) | 11.8/13.6/0.5 | **11.5/15.0/0.7** | rpg is the 2013-14 value; he **led the league** at 15.0 | `11.5,15.0,0.7` |
| Elton Brand | `'05 Clippers` (L400) | 22.2/10.1/3.0 | **20.0/9.5/2.6** | | `20.0,9.5,2.6` |
| Deron Williams | `'07 Jazz` (L452) | 18.8/3.2/9.3 | **16.2/3.3/9.3** | ppg is the '08 value | `16.2,3.3,9.3` |
| Kenyon Martin | `'02 Nets` (L344) | 14.4/7.8/1.8 | **14.9/5.3/2.6** | rpg +2.5 | `14.9,5.3,2.6` |
| Kenyon Martin | `'08 Nuggets` (L492) | 9.5/6.5/1.5 | **12.4/6.5/1.3** | | `12.4,6.5,1.3` |
| Gary Payton | `'93 SuperSonics` (L165) | 13.5/3.2/6.3 | **13.5/3.4/4.9** | apg +1.4 | `13.5,3.4,4.9` |
| Gary Payton | `'94 SuperSonics` (L195) | 16.5/3.5/7.0 | **16.5/3.3/6.0** | apg +1.0 | `16.5,3.3,6.0` |
| Kevin Johnson | `'93 Suns` (L172) | 16.1/3.2/9.6 | **16.1/2.1/7.8** | rpg and apg both inflated | `16.1,2.1,7.8` |
| Anthony Mason | `'94 Knicks` (L179) | 14.4/9.4/4.7 | **7.2/5.8/2.1** | carries his 1995-96 line | retag to `'96 Knicks` = `14.6,9.3,4.4`, or fix to '94 values |
| Sidney Moncrief | `'86 Bucks` (L79) | 15.2/4.5/4.2 | **20.2/4.6/4.9** | ppg −5.0 | `20.2,4.6,4.9` |
| Darrell Griffith | `'84 Jazz` (L66) | 18.0/3.4/2.2 | **20.0/4.1/3.5** | matches no season | `20.0,4.1,3.5` |
| Latrell Sprewell | `'99 Knicks` (L281) | 18.6/4.3/3.8 | **16.4/4.2/2.5** | carries his 1999-00 line | `16.4,4.2,2.5` |
| Mark Price | `'92 Cavaliers` (L145) | 17.3/2.5/8.5 | **17.3/2.4/7.4** | apg +1.1 | `17.3,2.4,7.4` |
| Tracy McGrady | `'99 Raptors` (L289) | 15.4/6.3/3.5 | 1998-99 = **9.3/5.7/2.3**; 15.4/6.3/3.3 is **1999-00** | year label off by one | retag to `'00 Raptors`, apg → 3.3 |
| Tracy McGrady | `'00 Magic` (L303) | 15.4/6.4/3.1 | **he was not on Orlando in 1999-00**; 2000-01 Magic = 26.8/7.5/4.6 | wrong team **and** duplicated stat line | delete, or rebuild as `'01 Magic` = `26.8,7.5,4.6` |
| Shaquille O'Neal | `'92 Magic` (L147) | 23.4/13.9/1.9 | that is his **1992-93** rookie line | year label off by one (every other row in the file is end-year) | retag to `'93 Magic` |
| Jason Kidd | `'01 Nets` (L325) | 14.7/7.3/9.9 | that is his **2001-02** line; he was a Sun in 2000-01 | year label off by one — **and it collides with `'01 Nets` Stephon Marbury (a real 2000-01 Net)**, i.e. the file has the two sides of the Kidd–Marbury trade on the same team-season | retag to `'02 Nets` |
| Richard Jefferson | `'02 Nets` (L345) | 15.9/6.4/2.1 | 2001-02 = **9.4/3.7/1.8** | carries 2002-03 line | `9.4,3.7,1.8` |
| Richard Jefferson | `'03 Nets` (L370) | 14.3/6.0/2.4 | **15.5/6.4/2.5** | | `15.5,6.4,2.5` |
| Rashard Lewis | `'07 Magic` (L456) | 17.6/5.9/2.0 | **he was a Sonic in 2006-07** (22.4/6.6/2.4); Orlando debut was 2007-08 (18.2/5.4/2.4) | wrong team for the year | retag to `'08 Magic` = `18.2,5.4,2.4` |
| Rashard Lewis | `'09 Magic` (L521) | 14.6/5.4/1.7 | **17.7/5.7/2.6** | | `17.7,5.7,2.6` |
| Rashard Lewis | `'10 Magic` (L539) | 15.0/5.6/1.8 | **14.1/4.4/1.5** | | `14.1,4.4,1.5` |
| Luka Doncic | `'26 Lakers` (L944) | 28.0/8.5/8.2 | **33.5/7.7/8.3** | 5.5 ppg low — looks like a pre-season placeholder never updated | `33.5,7.7,8.3` |
| Karl-Anthony Towns | `'26 Knicks` (L939) | 24.0/12.5/3.2 | **20.1/11.9/3.0** | essentially the '25 line carried forward | `20.1,11.9,3.0` |

### 1B — WORTH A LOOK (source-verified, gap is real but ≤ ~1.5 in one field)

| Player | Row | DB | Real (verified) | Note |
|---|---|---|---|---|
| Terrell Brandon | `'97 Cavaliers` | 19.5/3.3/7.1 | 19.5/3.9/6.3 | apg +0.8, rpg −0.6 |
| Tony Parker | `'08 Spurs` | 18.8/3.0/5.0 | 18.8/3.2/6.0 | apg −1.0 |
| Tony Parker | `'05 Spurs` | 16.6/2.9/5.5 | 16.6/3.7/6.1 | |
| Tony Parker | `'03 Spurs` | 15.5/2.6/4.6 | 15.5/2.6/5.3 | |
| James Harden | `'12 Thunder` | 16.8/3.8/2.8 | 16.8/4.1/3.7 | apg −0.9 (6MOY season) |
| James Harden | `'21 Nets` | 24.6/8.9/10.9 | 24.6/7.9/10.8 combined (Nets-only 8.5) | |
| Marcus Camby | `'06 Nuggets` | 10.5/11.3/2.0 | 12.8/11.9/2.1 | |
| Shawn Kemp | `'98 Cavaliers` | 18.7/9.2/3.0 | 18.0/9.3/2.5 | Kemp never averaged 3.0 apg |
| Bill Wennington | `'98 Bulls` | 4.8/2.4/0.5 | 3.5/1.7/0.4 | |
| Michael Redd | `'04 Bucks` | 21.7/4.1/2.7 | 21.7/5.0/2.3 | |
| Norman Powell | `'19 Raptors` | 9.8/3.1/1.5 | 8.6/2.3/1.5 | |
| Zydrunas Ilgauskas | `'10 Cavaliers` | 9.7/5.8/0.9 | 7.4/5.4/0.8 | |
| Karl-Anthony Towns | `'23 Timberwolves` | 22.3/8.1/4.8 | 20.8/8.1/4.8 | |
| Joe Johnson | `'10 Hawks` | 22.1/4.6/5.7 | 21.3/4.6/4.9 | |
| Isaiah Rider | `'95 Timberwolves` | 20.4/4.5/2.8 | 20.4/3.3/3.3 | |
| Victor Wembanyama | `'26 Spurs` | 26.4/10.7/3.9 | 25.0/11.5/3.1 | |
| Jalen Brunson | `'26 Knicks` | 27.5/3.0/7.5 | 26.0/3.3/6.8 | |
| Mikal Bridges | `'26 Knicks` | 16.5/3.4/3.8 | 14.4/3.8/3.7 | |
| Josh Hart | `'26 Knicks` | 13.5/8.8/5.5 | 12.0/7.4/4.8 | |
| OG Anunoby | `'26 Knicks` | 18.0/4.9/2.5 | 16.7/5.2/2.2 | |
| Mo Cheeks | `'83 Sixers` | 12.5/3.1/6.5 | 12.5/2.6/6.9 | |
| Hakeem Olajuwon | `'86 Rockets` | 23.5/11.5/2.5 | 23.5/11.5/2.0 | |
| Alonzo Mourning | `'93 Hornets` | 21.0/10.3/1.6 | 21.0/10.3/1.0 | |
| Shawn Kemp | `'92 SuperSonics` | 15.0/10.2/1.7 | 15.5/10.4/1.3 | |
| James Harden | `'11 Thunder` | 12.5/3.5/2.4 | 12.2/3.1/2.1 | |
| Terrell Brandon | `'96 Cavaliers` | 19.5/3.5/6.5 | 19.3/3.3/6.5 | |
| Zach Randolph | `'11 Grizzlies` | 20.8/12.2/1.9 | 20.1/12.2/2.2 | |

### 1C — FLAGGED, NOT INDEPENDENTLY CONFIRMED (efficiency columns; pattern-based only)

| Player | Row | Field | DB value | Why flagged | Confidence |
|---|---|---|---|---|---|
| Kobe Bryant | `'00 Lakers` | `ts%` | **46.8** | a 22.5-ppg starting SG at 46.8 TS would be one of the least efficient high-volume seasons on record; his 1999-00 TS was around .519. This is the single most out-of-place `ts%` in the file — it also makes his `'00` card read as a negative-value scorer | high suspicion, **unverified** |
| Ben Wallace | `'04 Pistons` | `ts%` | 43.6 | low even for Wallace (real ≈ .476) | medium, unverified |
| Antoine Walker | `'06 Heat` | `ts%` | 44.5 | plausible for late-career Walker but at the extreme edge | low, unverified |
| Royce White | `'13 Rockets` | all | 0.5/0.8/0.5, ts 40.0, ws48 0.000 | White played **0 NBA games** in 2012-13 | high suspicion, unverified — consider deleting the row |
| Robert Swift | `'09 Thunder` | all | 1.0/1.5/0.1 | he was injured/marginal; row exists mainly as a "bust" card | low |
| All `'26` rows (19 rows) | — | all | — | verified sample (Fox, Flagg, Knueppel, Edgecombe) is exact; verified sample (Luka, KAT, Brunson, Bridges, Hart, Anunoby, Wemby) is stale-or-projected. **The '26 batch is a mixture of final and pre-season numbers.** Recommend re-pulling all 19 `'26` rows from a single final-2025-26 source | — |

### 1D — SPOT-CHECKED AND CLEAN (base-rate evidence)

Exact or within-rounding on `ppg/rpg/apg`, verified: Scottie Pippen `'91/'92/'93/'96`
(all four exact), Wes Unseld `'78`, Willis Reed `'70`, Gheorghe Muresan `'96`,
Mahmoud Abdul-Rauf `'94`, Jason Richardson `'02/'06/'07`, Buddy Hield `'19`,
Jalen Johnson `'25`, Anthony Edwards `'25`, Rudy Gobert `'25`, Cooper Flagg `'26`,
De'Aaron Fox `'26`, Kon Knueppel `'26`, VJ Edgecombe `'26`, Mikal Bridges `'25`,
Josh Hart `'25`, KAT `'25`, Kenyon Martin `'03`, Elton Brand `'06`,
Marcus Camby `'07`, Richard Jefferson `'06/'16`, Michael Redd `'06`,
Gary Payton `'96`, Alonzo Mourning `'99`, Hakeem `'94`, Mark Price `'93`.

**Estimated base rate.** Of ~75 player-seasons put under a verified source check,
36 came back materially wrong (§1A) and ~27 came back slightly off (§1B). But that
sample was *deliberately biased toward suspects*. The unbiased random sample
(§1D's non-suspect entries, n≈14) came back **clean or within 0.3 in every field**.
A fair reading: the file is broadly accurate, with errors concentrated in
(a) multi-season players where a neighbouring season's line got pasted in, and
(b) the newest `'26` cohort.

---

## 2. Duplicate / near-duplicate detection

Exact `eraTeam+name` duplicates: **0**. Exact identical stat lines under the same
name: **0**. Near-identical pairs (weighted distance < 1.2):

| Player | Row A | Row B | Read |
|---|---|---|---|
| **Jimmy Butler** | `'22 Heat,27,22.9,5.9,5.3,25,63.0,0.260,40,40` | `'23 Heat,29,22.9,5.9,5.3,25,64.7,0.277,39,38` | **REAL DUPLICATE.** `ppg/rpg/apg` byte-identical. '23 is correct; '22 should be 21.4/5.9/5.5. Confirmed error. |
| Tracy McGrady | `'99 Raptors,14,15.4,6.3,3.5,20,54.0,0.120` | `'00 Magic,18,15.4,6.4,3.1,22,54.5,0.130` | **REAL DUPLICATE.** Both are versions of the same 1999-00 Toronto season; the `'00 Magic` row is additionally on the wrong team. |
| Karl-Anthony Towns | `'25 Knicks,22,24.4,12.8,3.1,26,62.0,0.160,39,32` | `'26 Knicks,22,24.0,12.5,3.2,26,61.5,0.160,40,32` | **LIKELY STALE COPY.** Real '26 is 20.1/11.9/3.0 — the '26 row is the '25 row nudged by hand. |
| Terrell Brandon | `'96 Cavaliers,16,19.5,3.5,6.5,23,56.0,0.155` | `'97 Cavaliers,17,19.5,3.3,7.1,23,56.5,0.160` | Genuinely near-identical seasons (19.3 vs 19.5 real). Not a duplicate — but the '97 apg is wrong (6.3). |
| Tony Parker | `'07 Spurs,20,18.6,3.1,5.5,24,54.0,0.115` | `'08 Spurs,19,18.8,3.0,5.0,24,55.0,0.120` | Real seasons genuinely near-identical. '07 verified exact; '08 apg should be 6.0. |
| Klay Thompson | `'16 Warriors,24,22.1,3.8,2.1,26,59.7` | `'17 Warriors,23,22.3,3.7,2.1,26,59.8` | Real seasons genuinely near-identical. **No action.** |
| Bismack Biyombo | `'11 Bobcats,8,4.8,6.8,0.4,11,50.0,0.085,20,42` | `'13 Bobcats,1,4.8,7.3,0.3,11,50.0,0.080,12,30` | Stat lines nearly identical but **`off` differs by 8 and `def` by 12** — see §5. Also, Biyombo's rookie year was 2011-**12**; there was no Biyombo on the 2010-11 Bobcats, so the `'11` label is off by one. |

---

## 3. Multi-season archetype coherence

206 players have 2+ rows. Only **11** carry 3+ distinct archetypes. Full progressions:

| Player | Progression | Read |
|---|---|---|
| **Scottie Pippen** | '91 3&D Wing → '92 Elite Lockdown → '93 Elite Lockdown → '96 Floor General | **Defensible.** '91 3&D is the weakest link (he was already an All-Defense wing at 6.2 apg), but the '96 Floor General tag correctly captures the post-Jordan-return point-forward role. |
| **Shawn Kemp** | '92 Rim Runner → '96 Elite Rim Runner → '98 Elite Post Scorer | **Defensible** — the Cleveland version really was a post-up first big. |
| **Tracy McGrady** | '99 Shot Creator → '00 Transition Maestro → '03/'04 Elite Shot Creator | **Not defensible as data** — but the problem is the rows themselves (§1A), not the labels. Both early rows describe the same season. |
| **Vince Carter** | '00/'01 Elite Transition Maestro → '06 Elite Shot Creator → '10 Shot Creator | **Defensible** — matches the real athletic decline arc. |
| **Kenyon Martin** | '02 Rim Runner → '03 Elite Rim Runner → '08 Enforcer | **Defensible.** |
| **Richard Jefferson** | '02/'03 Secondary Playmaker → '06 Transition Maestro → '16 3&D Wing | **Defensible** (the '16 Cavs role really was corner-3-and-defend). |
| **Manu Ginóbili** | '05 Secondary Playmaker → '07 Shot Creator → '08 Elite Shot Creator → '09 Shot Creator | **Defensible**, mirrors his usage curve. |
| **Deron Williams** | '07 Heliocentric → '08 Elite Playmaker → '17 Secondary Playmaker | **Questionable at '07.** Heliocentric implies max usage; '07 D-Will was 16.2 ppg on a Sloan motion team. `'08` (18.8/10.5) is the more heliocentric of the two. Consider swapping the two tags. |
| **Tyson Chandler** | '11 Elite Rim Runner → '12 Two-Way Anchor → '16 Rim Runner | **Defensible** — '12 is his DPOY year. But see §6: Two-Way Anchor gives a 7-foot center a perimeterD of **10**. |
| **James Harden** | '11 Off-Ball Sniper → '12 Shot Creator → '18/'21 Heliocentric | **Defensible.** |
| **Jimmy Butler** *(2 archetypes)* | '16 Elite 3&D → '21/'22/'23 Secondary Playmaker | Not in the 3+ list but noted: fine. |

**Nothing here is an unexplained swing.** The only archetype recommendation from this
section is Deron Williams '07 ↔ '08.

---

## 4. Positional coherence, round 2 (independent re-run)

A mechanical sweep (guard with rpg ≥ 8, big with apg ≥ 6, big with rpg ≤ 3.5,
guard-archetype-on-a-C etc.) returned 65 candidates. I inspected all 65. **63 are
defensible** — Jokić/Draymond/Sabonis/Westbrook/Luka/Giannis/LeBron/Simmons all trip
these thresholds legitimately, and small-sample bench bigs (Darko, Royce White,
Cardinal) trip the low-rpg one for obvious reasons. So I **agree with round 3's
verdict**, arrived at independently.

Two genuine findings:

| Row | Issue | Confidence | Recommendation |
|---|---|---|---|
| `'14 Raptors,Terrence Ross,SG,11,11.6,3.2,1.6,...,Playmaker` | Archetype **`Playmaker`** — a 1.6-apg spot-up wing labelled a playmaker. This is also the **only** use of `Playmaker` in all 947 rows, which makes it look like a typo rather than a judgment | **certain** | → `Off-Ball Sniper` (or `3&D Wing`) |
| `'96 Bulls,Bill Wennington,C,...,2.5 rpg,Post Scorer` and `'98 Bulls` same | A 12-minute backup C at 2.5 rpg tagged Post Scorer. Wennington was a **jump-shooting** center — the tag pushes his profile toward `finish`/`rebound` and away from `spacing` | worth-a-look | → `Stretch Big` |

---

## 5. `off` / `def` calibration

**Stated up front, as the brief requires: there is no independent cross-check for
`def` available in this schema.** No BLK, no STL, no DRtg, no DBPM, no minutes. Every
`def` claim below is either a same-player internal-consistency check or my own
basketball read — never a statistical validation. `off` *can* be cross-checked, via
`ppg/usg/ts/ws48`.

### 5A — Group means

| Group | n | mean `off` | mean `def` | mean ts | mean ws48 | mean ppg |
|---|---|---|---|---|---|---|
| guards | 410 | 36.7 | 32.8 | 55.2 | .133 | 16.6 |
| wings | 222 | 36.9 | 35.5 | 55.9 | .143 | 17.8 |
| bigs | 315 | 33.3 | **37.6** | 56.0 | .150 | 14.7 |
| 1960–79 | 32 | 37.5 | 36.3 | 53.9 | .165 | 21.3 |
| 1980–89 | 61 | 36.0 | 35.7 | 55.3 | .144 | 17.6 |
| 1990–99 | 176 | 35.9 | 35.2 | 55.2 | .144 | 16.0 |
| 2000–09 | 236 | 35.6 | 34.6 | 53.8 | .134 | 15.7 |
| 2010–19 | 249 | 35.3 | 34.4 | 55.6 | .137 | 15.1 |
| 2020–26 | 193 | 35.5 | 35.9 | **58.7** | .146 | 17.3 |
| cost 1–8 | 115 | 26.3 | 30.8 | 53.1 | .090 | 7.1 |
| cost 9–14 | 309 | 32.0 | 34.5 | 54.7 | .113 | 12.2 |
| cost 15–20 | 282 | 37.5 | 35.5 | 56.0 | .142 | 17.5 |
| cost 21–25 | 137 | 41.1 | 35.1 | 56.5 | .174 | 22.6 |
| cost 26–30 | 104 | 44.8 | 39.9 | 58.8 | .234 | 26.3 |

### 5B — `off` residual analysis

OLS of `off` on `[ppg, usg, ts, ws48]` across all 947 rows:
`off ≈ 17.75 + 0.474·ppg + 0.264·usg + 0.003·ts + 0.314·(ws48×100)`, residual sd 3.46.

Mean residual by group (positive = `off` rated *higher* than the stat line justifies):

| Group | mean residual | Flag |
|---|---|---|
| guards | **+0.90** | — |
| wings | +0.27 | — |
| **bigs** | **−1.37** | **Yes — bigs are systematically under-rated on `off` by ~2.3 points relative to guards, holding ppg/usg/ts/ws48 constant.** This is a real, consistent bias. |
| 1960–79 | −1.79 | small n (32); wings −2.73 |
| 2020–26 | −0.95 | driven by the modern-big TS boom the model reads as unearned |
| cost 1–8 | **−1.70** | **Yes — low-cost bench players are under-rated on `off` relative to their own efficiency.** Concentrated entirely in low-usage bigs. |
| cost 15–20 | +0.95 | mild over-rate in the mid tier |
| 2000–09 guards | +1.58 | mildest of the guard cluster; nothing alarming |

Note the ts coefficient is ≈ 0 — meaning **`off` is currently almost blind to true
shooting**; it tracks volume (`ppg`, `usg`) and `ws48`. That is the mechanism behind
the bigs bias: efficient low-volume bigs get no `off` credit for efficiency.

**Largest individual `off` outliers** (residual, ranked):

Over-rated: Steve Nash `'05` +9.3, Kyle Korver `'15` +9.1, Nash `'03` +8.9,
Damon Stoudamire `'03` +8.6, Norris Cole `'13` +8.2, James Worthy `'88` +8.0,
Al Horford `'24` +7.8, Boris Diaw `'14` +7.7, Rondo `'12` +7.6, Ray Allen `'08` +7.5.
*Most of these are defensible*: Nash/Korver/Stockton/Rondo are exactly the players
whose value isn't in their own scoring line. Two are not: **Norris Cole `'13`
(off 34 on 5.6 ppg / 48.0 ts)** and **Lindsey Hunter `'04` (off 32 on 3.5 ppg /
45.0 ts, +7.4)** are bad offensive players carrying near-average `off`. **Tyronn Lue
`'01` (off 34 on 5.9 ppg / 52 ts, +7.4)** is the same case.

Under-rated: Daniel Gafford `'24` −14.1, Bismack Biyombo `'13` −13.6,
Luke Kornet `'24` −13.4, Manute Bol `'86` −13.3, Hasheem Thabeet `'10` −12.4,
Royce White `'13` −12.1, Robert Swift `'09` −12.1, Jan Vesely `'12` −11.6,
Leon Powe `'08` −11.6, DeAndre Jordan `'15` −11.3.
*Most are the bigs bias plus deliberate "bust card" design.* Two are worth revisiting:
**Daniel Gafford `'24` off 20 at 73.2 TS / .240 ws48** and **DeAndre Jordan `'15`
off 22 at 71.8 TS / .200 ws48** — these are genuinely productive offensive players
(league-leading FG%, elite lob finishers) sitting at bench-scrub `off`.

### 5C — Same-player cross-season `off`/`def` inconsistencies

Rows with near-identical stat lines but large rating gaps:

| Player | Row A | Row B | Δoff | Δdef | Read |
|---|---|---|---|---|---|
| **Bismack Biyombo** | `'11` 4.8/6.8/0.4 off20 def42 | `'13` 4.8/7.3/0.3 off12 def30 | **−8** | **−12** | **Unjustifiable.** Same stat line, same player, one year apart, and the `'13` card is rated 12 points worse defensively. Biyombo's defense did not collapse in 2012-13. Pick one. |
| **Jalen Brunson** | `'25` 26.0/2.9/7.3 off37 def24 | `'26` 27.5/3.0/7.5 off44 def26 | **+7** | +2 | **Unjustifiable.** A +7 `off` jump on a +1.5 ppg change. Note the '25 `off 37` is also low for a 26-ppg 32-usage lead guard — compare Devin Booker `'25` (25.6 ppg, off 38) and Donovan Mitchell `'25` (24.0 ppg, off 43). |
| Tyson Chandler | `'11` off32 def46 | `'16` off24 def42 | −8 | −4 | Defensible — real decline, but −8 `off` on the same 13-usage/68-TS profile is steep. |
| Rudy Gay | `'12` off43 def34 | `'15` off37 def30 | −6 | −4 | Defensible. |
| Danny Green | `'14` off36 def42 | `'20` off30 def40 | −6 | −2 | Defensible. |
| P.J. Tucker | `'17` off24 def42 | `'18` off30 def44 | +6 | +2 | Mild; '18 Tucker was a lower-usage player than '17 Tucker. Slightly backwards. |

---

## 6. `players-meta.js` coverage gap — top 50 ranked candidates

Method: for every row with **no** meta entry and `cost ≥ 12`, I ran the real engine and
compared the derived 8-function profile against my own read. Ranked by
(magnitude of the error) × (how often the card gets picked, proxied by cost).
**This is a proposal list only — nothing was written.**

Two systematic mechanisms drive nearly the whole list:

* **M1 — `Two-Way Anchor` on a center.** Baseline is `perimeterD: 8, rimProtect: 5`.
  That shape is right for a wing stopper and exactly inverted for a center. Every
  Two-Way-Anchor center in the file reads as a **9–10 perimeter defender** and a
  ~6 rim protector.
* **M2 — offense-first big archetypes suppress rim protection.** `Elite Post Scorer`
  (`rimProtect: 5`), `Stretch Big` (3), `Rim Runner` (4), `Post Scorer` (4) cap real
  shot-blockers at mid values unless `def` is extreme.

| # | Player / season | Archetype | Derived value that misses | Meta field(s) to add | Suggested |
|---:|---|---|---|---|---|
| 1 | Robert Parish `'86 Celtics` | Two-Way Anchor | perimeterD **9.8**, spacing **7.0** | perimeterDef, shotBlocking | perimeterDef 4, shotBlocking 7 |
| 2 | Joe Dumars `'89 / '90 Pistons` | Two-Way Anchor | rimProtect **6.6 / 6.1** for a 6'3" SG | shotBlocking | shotBlocking 2 |
| 3 | Joakim Noah `'14 Bulls` (DPOY) | Two-Way Anchor | perimeterD **10**, rimProtect 7 | perimeterDef, shotBlocking | perimeterDef 6, shotBlocking 8 |
| 4 | Joel Embiid `'22 / '24 76ers` | Elite Post Scorer | rimProtect **5.6** | shotBlocking | 8 |
| 5 | Marc Gasol `'12 / '14 Grizzlies` (DPOY '13) | Elite Post Scorer | rimProtect **6.1**, perimeterD 2.5 | shotBlocking, iq | shotBlocking 8, iq 9 |
| 6 | Dave Cowens `'74 Celtics` | Two-Way Anchor | perimeterD **9.4** | perimeterDef, shotBlocking | 4 / 7 |
| 7 | Willis Reed `'70 Knicks` | Two-Way Anchor | perimeterD **9.0** | perimeterDef, shotBlocking | 4 / 7 |
| 8 | Tyson Chandler `'12 Knicks` (DPOY) | Two-Way Anchor | perimeterD **10**, spacing 4.8 | perimeterDef, shooting | 4 / 1 |
| 9 | Larry Nance `'88 / '89 Cavaliers` | Two-Way Anchor | perimeterD **10**, spacing **8.0** | perimeterDef, shooting | 5 / 4 |
| 10 | Al Horford `'13 Hawks` / `'19 Celtics` | Two-Way Anchor | perimeterD **9.0 / 9.4** | perimeterDef | 6 |
| 11 | Myles Turner `'25 Pacers` | Stretch Big | rimProtect **5.0** (career blocks leader) | shotBlocking | 8 |
| 12 | Brook Lopez `'21 Bucks` | Stretch Big | rimProtect **7.0** | shotBlocking | 9 |
| 13 | Serge Ibaka `'19 Raptors` | Stretch Big | rimProtect **5.0** — vs **10** on his `'11/'12/'13` Elite Enforcer rows | shotBlocking | 7 |
| 14 | Clint Capela `'18 Rockets` | Rim Runner | rimProtect **5.0** | shotBlocking | 7 |
| 15 | DeAndre Jordan `'15 Clippers` | Rim Runner | *already patched by a voice override → 9.* Listed to note the fix lives in the wrong file | (migrate to meta) | shotBlocking 8 |
| 16 | Chet Holmgren `'25 Thunder` | Stretch Big | rimProtect 7.0 | shotBlocking | 9 |
| 17 | Jarrett Allen `'25 Cavaliers` | Rim Runner | rimProtect **5.0** | shotBlocking | 7 |
| 18 | Andre Drummond `'19 Pistons` | Rim Runner | rimProtect **5.0**, rebound 10 (right) | shotBlocking | 6 |
| 19 | Deandre Ayton `'21 Suns` | Rim Runner | rimProtect **5.0** | shotBlocking | 6 |
| 20 | Mitchell Robinson `'26 Knicks` | Elite Rim Runner | rimProtect 7.0 | shotBlocking | 9 |
| 21 | Jermaine O'Neal `'02/'04/'05 Pacers` | Elite Post Scorer | rimProtect **5.9–6.0** on a 2.3-blk All-Defense big | shotBlocking | 8 |
| 22 | Yao Ming `'05 / '06 Rockets` | Elite Post Scorer | rimProtect **5.4–5.6** | shotBlocking | 7 |
| 23 | Elton Brand `'05 / '06 Clippers` | Elite Post Scorer | rimProtect **5.4–5.6** | shotBlocking | 7 |
| 24 | Karl-Anthony Towns (all 5 rows) | Stretch Big | rimProtect **2.5–2.8** — too harsh even for KAT | shotBlocking, shooting | 5 / 9 |
| 25 | Nikola Jokić `'21/'22/'23` | Generational Playmaker | rimProtect **2.0** | shotBlocking, iq, rebounding | 5 / 10 / 9 |
| 26 | Domantas Sabonis `'24 Kings` | Floor General | rimProtect **2.0**, perimeterD 5.3 | shotBlocking, rebounding | 3 / 10 |
| 27 | Alperen Şengün `'25 Rockets` | Floor General | rimProtect 2.0, spacing 5.2 | shotBlocking, postScoring, shooting | 4 / 8 / 4 |
| 28 | Rasheed Wallace `'00 Blazers` / `'04 Pistons` | Stretch Big | rimProtect 5–7, perimeterD 3.7 | shotBlocking, perimeterDef | 7 / 6 |
| 29 | Bill Laimbeer `'89 / '90 Pistons` | Stretch Big | rimProtect 5.0, perimeterD 3.4 | shotBlocking, iq, motor | 4 / 9 / 8 |
| 30 | Amar'e Stoudemire `'05 / '10 Suns` | Elite Rim Runner | rimProtect **4.3–4.9** (fine) but spacing 2.2 for '10 Amar'e who shot mid-range at volume | shooting | 5 |
| 31 | Kenyon Martin `'02 / '03 Nets` | Rim Runner / Elite Rim Runner | rimProtect 5.0 / 7.0, perimeterD 3.7 | perimeterDef, athleticism | 6 / 9 |
| 32 | Ben Wallace `'08 Cavaliers` | Enforcer | rimProtect 9 (right) but `off 22 / def 46` gives a flat card | perimeterDef, motor | 6 / 9 |
| 33 | Horace Grant `'91 Bulls` / `'95 Magic` | Enforcer | perimeterD 3.4 for a genuinely mobile help defender | perimeterDef, iq | 6 / 8 |
| 34 | Andrew Bogut `'16 Warriors` | Enforcer | perimeterD 3.8, playmake ~1 — Bogut was an elite passing big | passVision, iq | 8 / 9 |
| 35 | Aaron Gordon `'23 Nuggets` | Elite Lockdown Defender | spacing **3.0** at 61.7 TS; rimProtect 5 | shooting, athleticism | 5 / 9 |
| 36 | Draymond-adjacent: Bam Adebayo `'20 Heat` | Two-Way Anchor | perimeterD 7 / rimProtect 7 — *already patched by voice overrides*, listed for migration | (migrate) | — |
| 37 | Ivica Zubac `'25 Clippers` | Elite Enforcer | rimProtect 10 is **too high** for Zubac | shotBlocking | 6 |
| 38 | Evan Mobley `'25 Cavaliers` (DPOY) | Elite Enforcer | rimProtect 10 (right) but spacing 1.0 and perimeterD 4.5 badly under-read his switchability | perimeterDef, shooting | 8 / 5 |
| 39 | Steven Adams `'22 Grizzlies` | Rim Runner | rimProtect 4.3; offensive-rebounding value invisible | rebounding, motor, shotBlocking | 9 / 9 / 5 |
| 40 | Daniel Gafford `'24 Mavericks` | Rim Runner | rimProtect 3.9 at def 34 — and `off 20` at 73.2 TS (§5B) | shotBlocking, finishing | 7 / 9 |
| 41 | Jalen Duren `'25 Pistons` | Rim Runner | rimProtect 4.3, rebound 8 | rebounding, shotBlocking | 9 / 5 |
| 42 | Isaiah Hartenstein `'24 / '25` | Enforcer | playmake ~1; he is a genuine offensive hub | passVision, iq | 8 / 8 |
| 43 | Marcus Camby `'99 Knicks` | Enforcer | rimProtect 8.6 (fine) but the underlying stat line is wrong (§1A) | fix stats first | — |
| 44 | Charles Oakley `'93 / '94 Knicks` | Enforcer | rimProtect 8.2–8.6 — Oakley was **not** a shot-blocker; his value was strength/positioning | shotBlocking, rebounding, motor | 4 / 8 / 9 |
| 45 | Wilt Chamberlain `'67 76ers` | Elite Post Scorer | playmake 8 (right for '67) but perimeterD 2.7 and spacing 3.5 — no meta entry at all for the most extreme athlete in the file | athleticism, rebounding, shotBlocking | 10 / 10 / 9 |
| 46 | Hakeem Olajuwon `'86 Rockets` | Elite Post Scorer | rimProtect 9 only because of the generational floor; perimeterD 2.7 under-reads his switch defense | perimeterDef, athleticism | 6 / 9 |
| 47 | Patrick Ewing `'94/'95/'97 Knicks` | Elite Post Scorer | rimProtect 9 (floored) but no meta at all for a 3-block-per-game center | shotBlocking, postScoring | 8 / 8 |
| 48 | Karl Malone `'91/'93/'97 Jazz` | Elite Post Scorer | rimProtect 5.6, perimeterD 2.3 — Malone was an All-Defense forward | perimeterDef, motor, athleticism | 6 / 9 / 8 |
| 49 | Moses Malone `'83 Sixers` | Elite Post Scorer | rimProtect 5.9; offensive-rebounding dominance invisible | rebounding, motor | 10 / 10 |
| 50 | Arvydas Sabonis `'98 Blazers` | Post Scorer | playmake 3 for one of the great passing centers ever | passVision, iq, shooting | 9 / 9 / 6 |

Honourable mentions that just missed: Bruce Bowen `'05` (perimeterDef 9),
Michael Cooper `'87` (already 10 — fine), Shane Battier `'02 Grizzlies` (iq 9),
Doug Christie `'03`, Metta World Peace `'10`, Tony Allen `'12/'13`,
Dikembe Mutombo `'01` (already handled by voice override), Roy Hibbert `'14`.

---

## 7. Existing `players-meta.js` entries — findings

60 keys. Only entries with an actual finding are listed.

### 7A — Certain

| Entry | Field | Current | Read | Fix |
|---|---|---|---|---|
| *(none — no numeric field in `PLAYERS_META` is flatly wrong)* | | | | |

### 7B — Worth a look

| Entry | Field | Current | Read | Fix |
|---|---|---|---|---|
| **`"Draymond Green"` (wildcard)** | `usageZone` | `'post'` | Draymond's usage lives at the **elbow / top of the key** as a short-roll hub, not on the block. `'post'` is the least accurate of the four available zones for him. | `'wing'` is the closest available; ideally the zone vocabulary grows an `'elbow'`/`'hub'` value |
| **`"Draymond Green"`** | coverage | wildcard + `'16 Warriors` only | He has **5** rows in the DB (`'16 '17 '19 '22` Warriors + others). `'19 Warriors` (7.4/6.9/6.9 on 46.5 TS) and `'22` are materially different players from `'16` (14.0/9.5/7.4 on 58.7 TS) — this is exactly the flat-entry-across-different-seasons bug the brief describes | add `|'19 Warriors` with `shooting: 2, shotCreation: 2, motor: 8` |
| **`"Klay Thompson"`** | `elasticity` | `1.0` (wildcard) | Correct for '15–'19 Klay. The `|'24 Mavericks` override drops perimeterDef/athleticism/shooting but **leaves elasticity at 1.0** — arguably still right, but it's the one field the override author skipped, so worth a conscious confirm | confirm, or set `0.95` |
| **`"Michael Jordan"`** | `perimeterDef` | wildcard 9; `|'96 Bulls` 9; `|'91 Bulls` 9 | **Both season overrides restate the wildcard value.** `'96` sets `perimeterDef: 9` and `'91` sets `perimeterDef: 9` — identical to the base. This is stale copy-paste; the override does nothing for that field | drop `perimeterDef` from both season keys, or differentiate ('91 = 9, '96 = 8 as he aged) |
| **`"Kevin Durant"`** | `|'14 Thunder` | `shotCreation: 10, clutch: 9` | `shotCreation: 10` and `clutch: 9` are **identical to the wildcard**. Only `athleticism: 9` (vs base 8) actually does anything | trim to `{ athleticism: 9 }` |
| **`"Stephen Curry"`** | `|'16 Warriors` | `shooting: 10` | Identical to wildcard `shooting: 10`. Only `shotCreation: 10` (vs 9) and `clutch: 10` (vs 9) bite | trim |
| **`"Kobe Bryant"`** | `|'06 Lakers` | `shotCreation: 10` | Identical to wildcard. Only `perimeterDef: 7` (a **downgrade** from wildcard 8) and `motor: 9` bite | trim; and confirm the '06 perimeterDef **downgrade** is intentional — it is defensible (he coasted defensively in the 35-ppg year) but it reads like a typo next to `|'01 Lakers`'s `perimeterDef: 9` |
| **`"Kawhi Leonard"`** | `|'17 Spurs` | `perimeterDef: 10, shotCreation: 9` | Both identical to the wildcard. Only `clutch: 8` bites — and it is a **downgrade** from wildcard 10, in his best season. That looks backwards | either drop the key or justify the clutch downgrade |
| **`"Klay Thompson"`** | `|'16 Warriors` | `shooting: 9` | Identical to wildcard | trim |
| **`"Michael Jordan"`** | `|'96 Bulls` | `iq: 10` | wildcard `iq: 9`; fine. But `athleticism: 9` is a downgrade from 10 while `|'91 Bulls` sets `athleticism: 10` = wildcard. Net effect: '91 key is a no-op | see above |
| **`"Kristaps Porziņģis"`** | `|'24 Celtics` | `{ shotBlocking: 8 }` only | Correct and deliberate (documented in-file). But it's the **only** field — his `shooting` (a genuine 8–9) still derives from the Stretch Big baseline, which lands spacing at 8 by luck rather than intent | add `shooting: 8, perimeterDef: 4, rebounding: 6` |
| **`"Dennis Rodman"`** | `|'96 Bulls` `perimeterDef: 8` | 8 | Defensible, but note the engine blends meta 0.6 / derived 0.4, so his Elite Enforcer baseline (perimeterD 4) pulls him to 7. That's below Rodman's real perimeter/wing-stopping value | consider 9 |
| **`"Andre Iguodala"`** | coverage | one wildcard for `'12 76ers`, `'15`, `'17 Warriors` | The in-file comment explicitly justifies this ("consistent game across his three cards") — **and I agree**; the '12 version was a higher-usage player (12.4 ppg / 18 usg vs 7.6 / 11), so `shotCreation: 3` under-reads '12 Iggy | optional `|'12 76ers`: `shotCreation: 5, ballHandling: 7` |
| **`"Shaquille O'Neal"`** | `flags.noOffball` | `true` | Correct for Shaq. Noted only because the same flag is applied incorrectly elsewhere (§8) | no change |
| **`"Magic Johnson"`** | `shotBlocking: 2` | 2 | Fine. But `perimeterDef: 5` for a 6'9" PG who was a **liability** on the perimeter and a strength in the post is the one field a purist would move | optional 4 |

### 7C — `elasticity` / `usageZone` / `transitionGear` internal consistency

Checked all 60. Consistent throughout with two exceptions, both already listed:
Draymond's `'post'` zone, and `Kareem`/`Shaq`/`Dwight Howard`/`Zaza Pachulia`/`Pau Gasol`
all correctly carrying `'post'`. `transitionGear` tracks archetype pace properly
(Magic 1.0, Derrick Rose 0.9, LeBron 0.9, Zaza 0.3, Luc Longley 0.3). **No finding.**

### 7D — `flags` audit

| Entry | Flag | Read |
|---|---|---|
| `"Luka Doncic"` | `noOffball: true` | Correct |
| `"Derrick Rose|'11 Bulls"` | `noOffball: true` | Correct |
| `"Dwight Howard|'20 Lakers"` | `noOffball: true` | **Questionable.** The 2020 Lakers Dwight was a 7.5-ppg lob-and-putback role player — the *definition* of an off-ball big. This flag looks copied from the "dominant center" template rather than verified for that season. **Recommend removing.** |
| `"Shaquille O'Neal"` | `generationalRimProtector: true` | Correct |
| `"Anthony Davis|'20 Lakers"` | `generationalRimProtector: true` | Correct |
| `"Robert Horry|'01 Lakers"` | `noOverlook: true` | Correct (documented) |
| `"Kevin McHale|'86 Celtics"` | `noOverlook: true` | Correct |
| `"Scottie Pippen"`, `"Larry Bird"`, `"Magic Johnson"`, `"LeBron James"` | `reboundCrasher: true` | Correct for all four |

---

## 8. `players-voice.js` — overrides + prose

### 8A — The three function overrides

| Player/season | Function | Override | Real-world read | Reason for override evident in context? | Recommendation |
|---|---|---|---|---|---|
| `Gail Goodrich` **(wildcard)** | `spacing` | **6** | Goodrich was a genuine shooter for his era. The comment says "the SG archetype under-reads his floor-stretching." Derived without it: Elite Shot Creator spacing 6 × (0.5 + offF·0.5) ≈ 6.0 at his `off 44` — **the override changes essentially nothing** | Yes (comment), but the stated problem does not reproduce | Harmless. Remove as dead weight, or leave. |
| `DeAndre Jordan\|'15 Clippers` | `rimProtect` | **9** | Correct — he was an All-Defensive First Team anchor. Derived without it: Rim Runner 4 × defF(44) ≈ **4.9** | Yes, and the underlying baseline problem is real | **Keep, but this belongs in `players-meta.js` as `shotBlocking: 8`** — the same M2 mechanism hits ~10 other centers (§6) and fixing one by hand masks it |
| `Dikembe Mutombo` **(wildcard)** | `rimProtect` **10**, `rebound` **9** | Correct. But note his row is `Elite Enforcer` with `def 50`, which **already derives rimProtect 10** and rebound 9 | The override is a **no-op** | Remove, or keep as documentation |

**The important structural point:** all three overrides are either no-ops or mask a
baseline problem. Only DeAndre Jordan's does real work, and it does it for exactly one
player out of the ~11 the same baseline problem hits.

### 8B — Cross-file conflicts (meta vs voice vs `PLAYER_FUNCTION_OVERRIDES`)

Application order in `playerFunctionProfile()` (`scouting-knowledge.js:514–539`):
**meta blend (0.4 derived / 0.6 meta) → `PLAYER_FUNCTION_OVERRIDES` (absolute) →
voice `overrides` (absolute) → generational-rim-protector floor.**

| Player/season | Function | meta | `PLAYER_FUNCTION_OVERRIDES` | voice | Winner | Read |
|---|---|---|---|---|---|---|
| **Rudy Gobert `'25 Timberwolves`** | rimProtect / rebound / perimeterD | — | key is **`Rudy Gobert\|'25 Wolves`** | `generationalRimProtector` flag | **Nothing — the override key never matches.** The DB row is `'25 Timberwolves`; `'25 Wolves` resolves to nothing | **CERTAIN BUG.** `rimProtect: 10` still happens (Elite Enforcer + floor), but the intended `perimeterD: 3` is lost — he currently reads **5.3** — and `rebound: 9` is lost (he reads 10). **Fix: rename the key to `Rudy Gobert\|'25 Timberwolves`.** |
| Draymond Green `'16 / '17 Warriors` | rimProtect, perimeterD | shotBlocking 6, perimeterDef 9 | rimProtect 6, perimeterD 9 | — | overrides | **No value conflict** — the override restates the meta blend's target. But it is redundant, and it silently means `'19` and `'22` Draymond (no override) get *different* treatment. |
| Stephen Curry `'16 / '17 Warriors` | spacing | shooting 10 (not a function) | spacing 10 / 10 | — | overrides | No conflict. But `'15` and `'22` Curry get **derived** spacing (~6.6 for `'22`), which is far too low for Curry. **Inconsistent coverage, not a conflict.** |
| Bam Adebayo `'20 / '23 Heat` | — | rimProtect 7/8, perimeterD 7, rebound 8 | — | overrides | Values are right; belongs in meta |
| Joel Embiid `'22 / '24 76ers` | — | spacing 6 | — | overrides | Correct, but note his **rimProtect 5.6** is left untouched — the more consequential error |
| DeMarcus Cousins `'16 Kings / '17 Pelicans` | — | spacing 6 | — | overrides | Fine |
| Victor Wembanyama `'26 Spurs` | — | rimProtect 10, perimeterD 7, spacing 5 | — | overrides | Fine and matches Defensive Unicorn baseline anyway |
| Nikola Jokić `'23 Nuggets` | — | playmake 10, shotCreate 9, ballDominance 8, rebound 9 | — | overrides | Correct — but `'21` and `'22` Jokić get **no** override, and derive `rimProtect 2.0` with no correction |

**No case exists where meta and voice set the same function to different values.** The
real cross-file problem is *coverage asymmetry*: a fix is applied to one season of a
player and not the others.

### 8C — Prose / flag correctness pass

I read the flag and `usageZone` payload on all 188 voice entries and skimmed the
blurbs. **No factually wrong claim about a player's era, team, or achievements was
found in the prose.** Flag findings:

| Entry | Flag | Finding | Confidence |
|---|---|---|---|
| **`"Rudy Gobert"`** | `noOffball: true` | **Backwards.** The flag means "never park him off-ball — his value IS the rock." Gobert's entire offensive game is off-ball (screen, roll, lob, offensive board). He is the single most off-ball-dependent player in the file | **certain** |
| **`"Karl-Anthony Towns"`** | `noOffball: true`, `usageZone: 'post'` | **Backwards.** KAT is one of the best off-ball floor-spacing bigs ever — his own meta-derived `spacing` is **8.0**, which the `noOffball` flag then contradicts | **certain** |
| `"Amar'e Stoudemire"` | `noOffball: true` | Questionable. Amar'e's value with Nash was as the **roll man** — pure off-ball | worth-a-look |
| `"Domantas Sabonis\|'24 Kings"` | `noOffball: true` | Defensible (he is a hub) but he is also a DHO/short-roll player. Borderline | worth-a-look |
| `"Elton Brand"`, `"Vlade Divac\|'02 Kings"`, `"Arvydas Sabonis\|'98 Blazers"`, `"LaMarcus Aldridge\|'14"` | `noOffball: true` | All defensible — genuine post hubs | no change |
| `"Michael Jordan"`, `"Hakeem"`, `"Duncan"`, `"Wilt"`, `"Moses"`, `"Kareem"`, `"Shaq"`, `"Jokić"`, `"David Robinson"` | `noOffball: true` | Defensible | no change |
| `"Kevin Garnett"` (wildcard) | `generationalRimProtector: true` | Defensible for `'04` and `'08`; a stretch for `'12 / '13 Celtics` KG at 34–36. The wildcard applies it to all five rows | worth-a-look — consider moving to `\|'04 Timberwolves` + `\|'08 Celtics` |

---

## 9. Era sanity spot-check (item 9 — low priority, no machinery proposed)

I ran the real engine over all 32 pre-1990 rows and read the full 8-function output.
**Nothing era-driven is broken.** Old rows do not produce systematically inflated or
deflated ratings; the `off` residual for 1960–79 is −1.79 on n=32, which is inside
noise. `ts%` values for the 1960s–70s rows (49–57) are era-appropriate and are *not*
being compared against modern rows anywhere in the engine.

Two outputs in that era **are** alarming, but for archetype reasons, not era reasons —
they reproduce identically for modern players with the same tag:

* **Robert Parish `'86` reads perimeterD 9.8 and spacing 7.0.** A 7'0" center who
  never shot outside 18 feet is currently modelled as an elite perimeter defender who
  spaces the floor. Same mechanism gives `'12` Tyson Chandler perimeterD **10**.
* **Joe Dumars `'89` reads rimProtect 6.6.** A 6'3" shooting guard as an above-average
  rim protector. Same mechanism, `Two-Way Anchor`.

Both are M1 from §6 and are fixable **entirely through meta entries** — no baseline
change and no era layer required. **I am not proposing a normalization layer.**

---

## 10. Engine-side follow-ups this pass revealed (named, not fixed — out of scope)

1. **`Two-Way Anchor` has one shape for two different player types.** `perimeterD: 8 /
   rimProtect: 5` is correct for a wing stopper and inverted for a center. It is
   currently applied to Parish, Reed, Cowens, Noah, Chandler, Horford, KG, Bam,
   Dumars, DeBusschere, Larry Nance. Either split it into two archetypes, or make its
   perimeterD/rimProtect split position-aware.
2. **`off` is nearly blind to `ts%`.** The fitted coefficient on `ts` is **0.003**.
   That is the mechanism behind the systematic **−1.37** `off` residual on bigs and
   **−1.70** on cost-1–8 players. Efficient low-volume players get no credit.
3. **Override coverage is per-season, so a player fixed in one year is unfixed in
   every other** (Curry spacing, Jokić rimProtect, Draymond, Ibaka's 10→5 rimProtect
   swing between his Thunder and Raptors cards). Consider allowing a wildcard key in
   `PLAYER_FUNCTION_OVERRIDES` the way meta and voice already do.

---

---

## 11. APPLIED CHANGELOG (round 4)

### 11A — `players.js`, applied

* **36 verified stat-line corrections** from §1A and **27** from §1B — every row in
  those two tables now carries the source-verified `ppg/rpg/apg`. `usg/ts/ws48/off/def/cost`
  were left untouched on all of them **except** the five rows in 11B.
* **Seven season-label retags**, each moved back into the file's chronological order:

  | Was | Now | Why |
  |---|---|---|
  | `'92 Magic,Shaquille O'Neal` | `'93 Magic` | 23.4/13.9/1.9 is his 1992-93 rookie line |
  | `'01 Nets,Jason Kidd` | `'02 Nets` | 14.7/7.3/9.9 is 2001-02; also dissolved the Kidd/Marbury same-team-season collision |
  | `'99 Raptors,Tracy McGrady` | `'00 Raptors` | 15.4/6.3/3.3 is 1999-00 (apg also corrected 3.5 → 3.3) |
  | `'07 Magic,Rashard Lewis` | `'08 Magic` | he was a Sonic in 2006-07; row rebuilt with his real first Orlando line 18.2/5.4/2.4 |
  | `'00 Magic,Tracy McGrady` | `'01 Magic` | was a duplicate of the Toronto season on the wrong team — see 11B |
  | `'12 Grizzlies,Zach Randolph` | `'13 Grizzlies` | 18.7/11.2 matched no season — see 11B |
  | `'11 Bobcats,Bismack Biyombo` | `'12 Bobcats` | his rookie year was 2011-12; there was no Biyombo on the 2010-11 Bobcats |

* **Archetype typo:** `'14 Raptors,Terrence Ross` `Playmaker` → `Off-Ball Sniper`.
  `Playmaker` is now used zero times in the file.

### 11B — rows that needed a full rebuild (derived columns are ESTIMATES)

`ppg/rpg/apg` on these five are source-verified. `usg%`, `ts%` and `ws/48` were
**estimated**, calibrated against the player's own neighbouring cards in the file;
`cost`, `off` and `def` were set by comparison with same-tier cards. These are the
only rows in this round where a number was authored rather than corrected.

| Row | Now reads | Reasoning |
|---|---|---|
| `'01 Magic,Tracy McGrady` | `SG/SF,25,26.8,7.5,4.6,31,54.5,0.203,44,36,Elite Shot Creator` | slots between his `'04` card (28.0, cost 27, off 46) and nothing below; usg 31 / ws48 .203 estimated from the real season, TS held at the `'00` card's 54.5 (he was not yet efficient) |
| `'94 Knicks,Anthony Mason` | `SF,10,7.2,5.8,2.1,14,55.5,0.115,28,38,Glue Guy` | repriced from cost 17 → 10; `Post Scorer` was untenable at 7.2 ppg. **He stays on the `'94 Knicks`** so that Finals roster set (Ewing/Oakley/Starks/Harper/Mason) stays intact |
| `'13 Grizzlies,Zach Randolph` | `PF,17,15.4,11.2,1.4,24,52.0,0.126,40,34` | interpolated between his `'11` (cost 18, off 44) and `'14` (cost 16, off 40) cards |
| `'12 Bobcats,Bismack Biyombo` | `C,8,5.2,5.8,0.4,13,47.0,0.075,18,42` | TS dropped to 47 (poor FT year); `def 42` kept — he was a real rookie shot-blocker |
| `'13 Bobcats,Bismack Biyombo` | `def 30 → 40`, `apg 0.3 → 0.4` | resolves the §5C inconsistency: same player, one year apart, near-identical stat line, was rated 12 points worse defensively for no reason |

### 11C — other files, applied

* `scouting-knowledge.js:192` — `"Rudy Gobert|'25 Wolves"` → `"Rudy Gobert|'25 Timberwolves"`.
  The key had never matched a DB row. Gobert `'25` now actually reads
  `perimeterD 3, rebound 9` instead of the derived 5.3 / 10.

### 11D — post-change integrity verification

947 rows · 14 columns each · 0 NaN · 0 duplicate `eraTeam+name` · 0 remaining
identical stat pairs under one name · 0 `Playmaker` rows · 0 dead override keys ·
chronological order unbroken · engine boots and returns 947 valid 8-function profiles.

---

## 12. DELIBERATE DESIGN CHOICES — DO NOT FLAG THESE IN FUTURE AUDITS

### 12A — The bust / meme tier

`'13 Rockets,Royce White` is **intentional and stays.** Royce White played zero NBA
games in 2012-13; the row exists as a meme pick, not as a data error. §1C previously
listed it as a suspected error — that reading is withdrawn.

He is one of a coherent, clearly deliberate **cost-1 bust tier**. Any future pass that
flags "this player's stat line is implausibly bad" should check this list first:

| Row | Line | Row | Line |
|---|---|---|---|
| `'04 Pistons` Darko Milicic | 1.4/1.2/0.2 | `'02 Wizards` Kwame Brown | 4.5/3.5/0.4 |
| `'13 Rockets` **Royce White** | 0.5/0.8/0.5 | `'10 Grizzlies` Hasheem Thabeet | 2.1/2.8/0.1 |
| `'09 Thunder` Robert Swift | 1.0/1.5/0.1 | `'14 Cavaliers` Anthony Bennett | 4.2/3.0/0.3 |
| `'11 Timberwolves` Jonny Flynn | 5.3/1.6/3.6 | `'12 Wizards` Jan Vesely | 2.7/3.0/0.6 |
| `'07 Bobcats` Adam Morrison | 11.8/2.9/2.1 | `'06 Trail Blazers` Sebastian Telfair | 6.8/1.4/3.0 |
| `'00 Clippers` Michael Olowokandi | 9.8/8.2/0.7 | `'12 Suns` Wesley Johnson | 6.5/3.0/0.9 |
| `'94 76ers` Shawn Bradley | 7.7/6.2/0.5 | `'10 Trail Blazers` Greg Oden | 6.2/5.1/0.5 |

Cost-2 second tier (same intent, less extreme): D'Angelo Russell `'16 Lakers`,
Andrea Bargnani `'08 Raptors`, Trey Burke `'14 Jazz`, Markelle Fultz `'19 Magic`,
Anthony Randolph `'09 Warriors`, Joe Smith `'97 Timberwolves`.

**Consequence for §5B:** these rows are the reason the cost-1–8 band shows a −1.70
`off` residual. That part of the bias is *by design* and should not be "corrected."
The genuine part of the §5B finding is the **−1.37 residual on bigs**, which is
independent of this tier.

### 12B — Other things that look wrong but are not

* Historical team labels intentionally differ from `teamKey` (`Bullets`→`Wizards`,
  `SuperSonics`→`Sonics`, `Bobcats`→`Hornets`, `Braves`→`Clippers`, `Sixers`→`76ers`,
  `Cavs`→`Cavaliers`, `Mavs`→`Mavericks`, `Trail Blazers`→`Blazers`). All 32 `teamKey`
  values resolve against `script.js`. **Not a bug.**
* Jokić, Draymond, Sabonis, Westbrook, Luka, Giannis, LeBron and Ben Simmons all trip
  naive positional-coherence heuristics (big with 8+ apg, guard with 10+ rpg).
  Legitimate in every case — a positional sweep will surface them every time.

---

## 13. What I did NOT check (still true after the §11 fixes)

* **`usg%`, `ts%`, `ws/48` were not source-verified for any row.** Only
  `ppg/rpg/apg`. The efficiency columns were checked for *unit consistency* and for
  *outliers*, not for correctness. Kobe `'00` (§1C) is the one I would verify first.
* **`cost` was not audited at all.** It is a game-balance number, not a historical one,
  and the brief didn't scope it.
* **The 947-row `ppg/rpg/apg` sweep was not exhaustive.** ~75 player-seasons were put
  under an external source check. The other ~870 were read against my own knowledge
  only; rows that looked right were not fetched. There are almost certainly more
  §1B-class errors I did not catch — the ones in §1A are the ones that *looked* wrong
  and then *were* wrong.
* **`basketball-reference.com` was unreachable** (HTTP 403 to this tool). All verified
  numbers come from `landofbasketball.com`. For a handful of players its
  season-splitting differs from BBRef's (traded players are shown as combined or as
  two rows); where that mattered I said so inline (Harden `'21`, Cousins `'17`).
* **`balance.js` (`OVR_OVERRIDES`, `PANTHEON_TIER`, `HARD_LOCKS`) was not audited.**
  Out of scope for this pass.
* **`scouting-voice.js`, `player-matchups.js`, `lineup-intangibles.js`** were not
  reviewed.
