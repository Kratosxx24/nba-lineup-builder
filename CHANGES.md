# 2026-11 overhaul — engine fixes

Each fix below changes scores on purpose. Everything else in the engine is
checked score-identical with a seeded snapshot of 410 lineups (400 random,
10 curated), every Gauntlet opponent, 15 Gauntlet round lists, 225 series
and three CPU duels, run before and after each commit.

## 1. Gauntlet opponents rated after the knowledge layer loads

**Files:** `gauntlet-engine.js`, `index.html`
**Was:** `recalibrateGauntletOpponents()` ran at the end of `gauntlet-engine.js`,
before `scouting-knowledge.js` loaded. `calcDominanceRating` adds that file's
synergy and coverage terms only if they exist, so every opponent was rated
without them while your lineup was rated with them: a built-in edge for you.
**Now:** `index.html` calls it once, right after `scouting-knowledge.js` and
`scouting-voice.js`.
**Effect:** your lineup's DR, record and grade don't change. 34 of 45 opponents
gain 1–4 DR. Two swap tiers.

| Opponent | Before | After |
|---|---|---|
| '11 Mavericks | 76 (Tier 3) | 80 (Tier 2) |
| Ejection | 80 (Tier 2) | 80 (Tier 3) |
| DPOY | 89 | 93 |
| Global | 90 | 94 |
| Avengers | 96 | 99 |
| Modern Standard | 96 | 100 |
| '96 Bulls | 89 | 90 |
| '13 Heat | 83 | 87 |

## 2. Immortal and GOAT Killer now end on a Tier 1 team

**File:** `gauntlet.js` (`buildRoundList`)
**Was:** every difficulty plays 4 series, and each tier plan was cut to its
*first* 4 steps. Legend's plan is 4 long, so it kept its Tier 1 finale. Immortal
(`4,3,3,2,1`) and GOAT Killer (`4,4,3,2,1,1`) lost their Tier 1 rounds, so the
hardest difficulty never met an elite team and the easiest one did.
**Now:** keep the *last* 4 steps. Legend is unchanged (`4,4,3,1`), Immortal
plays `3,3,2,1`, GOAT Killer plays `3,2,1,1` (back-to-back elites, as its
comment always said).
**Effect:** only which opponents get drawn. Seeded example runs:

| Run | Before (final opponent) | After (final opponent) |
|---|---|---|
| Immortal, seed 100 | '24 Celtics, DR 86, Tier 2 | Modern Standard, DR 100, Tier 1 |
| Immortal, seed 101 | '13 Heat, DR 87, Tier 2 | Global, DR 94, Tier 1 |
| GOAT Killer, seed 100 | '24 Celtics, DR 86, Tier 2 | Avengers 99 → Modern Standard 100 |
| GOAT Killer, seed 102 | '21 Bucks, DR 83, Tier 2 | Iron Curtain 94 → Euroclinic 95 |

Opening rounds also get tougher: a GOAT Killer run now starts around DR 70–80
instead of 20–60.

## 3. One champion list, with the missing title teams added

**Files:** `balance.js` (`CHAMPIONSHIP_TEAMS`), `gauntlet-engine.js`
**Was:** the merge plan suspected `CHAMPIONSHIP_TEAMS` was empty. It isn't (48
entries), but there were two lists that disagreed. The builder's Championship
DNA read `CHAMPIONSHIP_TEAMS`; the Dominance Rating kept its own 39-team
`CHAMPION_ERAS` that started at '86, so DR never credited the '73 Knicks,
'75 Warriors or '83 Sixers. Both lists also missed real champions that are in
the data, most notably the **'25 Thunder (8 players)**, plus '71 Bucks, '72 Lakers,
'74/'76/'81 Celtics, '77 Blazers, '78 Bullets, '79 Sonics/SuperSonics and the
'83 76ers label. `CHAMPIONSHIP_TEAMS` also listed the '71 Celtics, who didn't
win (the Bucks did).
**Now:** one list in `balance.js`, read by both. Added the missing champions and
'18 Warriors; removed '71 Celtics.
**Effect:** only lineups with 2+ players from those teams move.

| Lineup | Before | After |
|---|---|---|
| SGA, Dort, J. Williams, Holmgren ('25 Thunder) + Duncan '03 | DR 86.72, 73-9, no DNA | DR 88.02, 76-6, Championship DNA +4 |
| Cheeks, Iavaroni, Malone ('83 Sixers) + West, Baylor | DR 81.57 | DR 82.77 (record unchanged: the builder already counted them) |
| Frazier, Monroe ('73 Knicks) + Baylor, DeBusschere, Reed | DR 74.88 | DR 75.48 |
| Twardzik, Gross ('77 Blazers) + 3 others (random draw) | DR 43.21, 16-66 | DR 43.81, 17-65, Championship DNA +1 |
| Five '26 Knicks | DR 71.21 | DR 76.21 (full title team, +5) |
| Gauntlet opponent '25 Thunder | DR 75 | DR 80 |

The '26 Knicks entry was already in `CHAMPIONSHIP_TEAMS` and is kept as is;
it now also counts toward DR. Worth confirming it is right.

## 4. Off-ball grades and the zone table are actually read (December 2026)

**Files:** `scouting-knowledge.js`
**Was:** `_elasticity` and `_usageZone` read `players-voice.js`, then went straight
to the formula, skipping the scout grades in `players-meta.js` ('86 Bird 0.70 read
as 0.25). `_zoneCollision` sorted its key, so four of the ten pairs in the table
(onball/offball, wing/post, wing/offball, post/offball) never matched and used 0.3.
**Now:** voice file, then scout grade, then formula. Zone pairs match in either order.
**Effect:** 266 cards change grade or zone. DR, projected wins and records are
identical on 3,000 seeded lineups. The usage-friction part of the PvP and Practice
edge moves by 0.19 DR in a typical matchup and 0.95 at the 95th percentile, still
inside its caps. The report's two-engines note changes for about 5% of lineups.

---

# Three changes — paste-ready

Hard-refresh (Ctrl+Shift+R) after each paste to test.

---

## 1. Report-card fix — LeBron no longer told to take a secondary role

**File:** `scouting-knowledge.js`
**What was wrong:** the dual-engine `fix()` chose who slides off-ball by ranking the
two stars on raw **elasticity**. Elasticity doesn't know who's an on-ball maestro — it
only *clamps* a flagged player to ≤0.35. An aging, ball-needy wing with no voice entry
(Vince Carter) derives an elasticity *below* clamped-LeBron, so LeBron came out as the
"more elastic" one and got recast as the secondary. The `_offBallFitness` function
already encodes maestro knowledge (LeBron −6 for being a maestro, −100 for `noOffball`),
so ranking by **fitness** instead sinks LeBron to the floor and he can never be the flex.

**Find this (inside the `dual-engine` principle's `fix(ctx, d)`):**

```js
            // Identify the more elastic of the two — the one who LOSES LESS off the
            // ball. We frame the tweak around HIM, and we phrase it to match how he
            // actually plays: a genuine catch-and-shoot threat gets "spot up"; an
            // attacking creator gets "secondary creator / attack closeouts," never
            // "stand in the corner" (the Giannis-spot-up bug).
            const ranked = [a, b].slice().sort((x, y) => _elasticity(y) - _elasticity(x));
            const flex = ranked[0];      // more elastic
            const lead = ranked[1];      // less elastic — keep him on-ball
```

**Replace with:**

```js
            // Identify which of the two should slide off-ball — the one who LOSES
            // LESS without the rock. We rank by _offBallFitness (NOT raw elasticity):
            // fitness carries the on-ball-maestro / noOffball knowledge, so a player
            // whose entire value is having the ball (LeBron, Magic, Doncic) is sunk
            // to the floor and can NEVER be the one we recast. Elasticity alone misses
            // this — an aging, ball-needy wing (e.g. late-career Vince) can derive a
            // lower elasticity than a clamped maestro and wrongly make the maestro
            // look like the flexible one. Fitness fixes that outright.
            // We frame the tweak around the flex player and phrase it to match how he
            // actually plays: a genuine catch-and-shoot threat gets "spot up"; an
            // attacking creator gets "secondary creator / attack closeouts," never
            // "stand in the corner" (the Giannis-spot-up bug).
            const ranked = [a, b].slice().sort((x, y) => _offBallFitness(y) - _offBallFitness(x));
            const flex = ranked[0];      // better off-ball fit — slide HIM
            const lead = ranked[1];      // value lives on-ball — keep him initiating
```

Nothing else in the block changes — `flex`/`lead` keep their meaning (flex = the one we
move off-ball), so the three return strings below still read correctly.

---

## 2. Search bar in the player database

Three small pieces. All additive.

### 2a. `index.html` — add the search input above the table

**Find:**

```html
        <div style="display: flex; justify-content: space-between; margin-bottom: 15px; align-items: center;">
            <h2 style="margin:0; font-family:var(--display-font); letter-spacing:0.5px;">Full Player Database (<span id="db-count">0</span> Entries)</h2>
            <button class="action-btn btn-secondary" onclick="toggleDatabase()">Close Database</button>
        </div>
```

**Replace with:**

```html
        <div style="display: flex; justify-content: space-between; margin-bottom: 15px; align-items: center; gap: 12px; flex-wrap: wrap;">
            <h2 style="margin:0; font-family:var(--display-font); letter-spacing:0.5px;">Full Player Database (<span id="db-count">0</span> Entries)</h2>
            <div style="display:flex; align-items:center; gap:10px; flex:1; justify-content:flex-end; min-width:240px;">
                <input id="db-search" type="text" placeholder="Search player, team, year, position, archetype…"
                       oninput="setDbSearch(this.value)" autocomplete="off"
                       style="flex:1; max-width:420px; padding:9px 12px; border-radius:8px;
                              border:1px solid var(--hairline); background:var(--surface);
                              color:var(--text); font-size:0.9rem; outline:none;"
                       onfocus="this.style.borderColor='var(--gold)'"
                       onblur="this.style.borderColor='var(--hairline)'">
                <button class="action-btn btn-secondary" onclick="toggleDatabase()">Close Database</button>
            </div>
        </div>
```

### 2b. `script.js` — add the search state next to `dbSortKeys`

**Find:**

```js
let dbSortKeys = [];
```

**Replace with:**

```js
let dbSortKeys = [];
let dbSearchTerm = '';
```

### 2c. `script.js` — make the renderer filter, and add the setter

**Find** the top of `renderDatabase()`:

```js
        function renderDatabase() {
            const tbody = document.getElementById('db-tbody');
            if (!tbody) return;
            tbody.innerHTML = '';
            
            const activeKeys = dbSortKeys.length ? dbSortKeys : [{ key: 'ovr', dir: 'desc' }];
            const sortedDb = [...db].sort((a, b) => {
```

**Replace with:**

```js
        // Build the searchable text for one player once. Covers name, raw eraTeam,
        // cleaned display team, year label ('16 and 16 both match), position(s),
        // archetype, and the numeric cost/OVR so "$5" or "ovr 48" style searches work.
        function dbSearchText(p) {
            return [
                p.name,
                p.eraTeam,
                displayTeam(p.eraTeam),
                yearLabel(p.eraTeam),                 // "'16"
                String(yearNum(p.eraTeam)),           // "2016"
                p.positions.join(' '),
                p.arch,
                '$' + p.cost, String(p.cost),
                'ovr' + p.ovr, String(p.ovr),
            ].join(' ').toLowerCase();
        }

        // Search supports multiple space-separated terms (AND): "lakers 16 guard"
        // narrows to all three. Each term must appear somewhere in the row's text.
        function dbMatches(p, terms) {
            if (!terms.length) return true;
            const hay = dbSearchText(p);
            return terms.every(t => hay.includes(t));
        }

        function setDbSearch(v) {
            dbSearchTerm = String(v || '');
            renderDatabase();
        }
        window.setDbSearch = setDbSearch;

        function renderDatabase() {
            const tbody = document.getElementById('db-tbody');
            if (!tbody) return;
            tbody.innerHTML = '';

            const terms = dbSearchTerm.trim().toLowerCase().split(/\s+/).filter(Boolean);
            const filtered = db.filter(p => dbMatches(p, terms));

            // Keep the count in sync with what's actually shown.
            const countEl = document.getElementById('db-count');
            if (countEl) countEl.textContent = filtered.length;

            const activeKeys = dbSortKeys.length ? dbSortKeys : [{ key: 'ovr', dir: 'desc' }];
            const sortedDb = [...filtered].sort((a, b) => {
```

That's the only change to the function body — the rest of `renderDatabase()` (the
`.map`, the `tbody.innerHTML = rows.join('')`, `updateSortIndicators()`) stays exactly
as-is, now operating on `sortedDb` which is already filtered.

> Note: it now reads `[...filtered]` instead of `[...db]`. Everything below that line is
> untouched.

Optional nicety: if you want the search box to clear when the database is closed, add
this one line inside `toggleDatabase()` in the `else` branch (the close path), right
after `dbView.style.display = 'none';`:

```js
                dbSearchTerm = ''; const _s = document.getElementById('db-search'); if (_s) _s.value = '';
```

---

## 3. Lineup comparison (saved rosters, side-by-side, with a report-card verdict)

This is the bigger one and it touches new surface area, so I've written it as a
**self-contained module** plus a couple of wiring lines, rather than threading it through
existing functions. See `lineup-compare.md` for the full drop-in — it's long enough that
it deserves its own file and its own hard-refresh test pass.
