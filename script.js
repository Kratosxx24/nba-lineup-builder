// Player data lives in players.js — loaded BEFORE this script in index.html.
// PLAYER_CSV is declared there and is available here as a global.

// Persistent Sorting State — an ordered stack of {key, dir} sort keys.
// Earlier entries are higher priority (outer grouping); later entries sort within.
// Empty stack falls back to default OVR-descending.
let dbSortKeys = [];

// Free-text filter for the player database view (matches name/team/pos/archetype).
let dbSearch = '';
// View All Players renders a page at a time (it was all 1,309 rows at once).
const DB_PAGE = 60;
let dbLimit = DB_PAGE;

// HARD_LOCKS, TEAM_PLAYERS, and REAL_LIFE_RECORDS are defined in balance.js,
// which is loaded before this script. Edit tuning values there, not here.



const db = PLAYER_CSV.trim().split('\n').map(line => line.trim()).filter(Boolean).map(line => {
    const c = line.split(',');
    const eraTeam = c[0], name = c[1], posField = c[2], cost = +c[3], 
          ppg = +c[4], rpg = +c[5], apg = +c[6], usg = +c[7], 
          ts = +c[8], ws = +c[9], off = +c[10], def = +c[11], arch = c[12], teamKey = c[13];
    // Steals and blocks per game (players.js columns 15 and 16). Display only:
    // no rating, cost or DR formula reads them. Pre-1974 values are estimates.
    const stl = c[14] === undefined || c[14] === '' ? null : +c[14],
          blk = c[15] === undefined || c[15] === '' ? null : +c[15];

    // A player's listed position may be a "/"-separated eligibility list, e.g.
    // "PF/C" or "PG/SF". The FIRST entry is the primary (used for display, dedup,
    // synergy, DR fit); `positions` is the full set used for slot eligibility.
    const positions = String(posField).split('/').map(function (s) { return s.trim(); }).filter(Boolean);
    const pos = positions[0];

    // 1. Establish True Offensive Impact based on Usage & True Shooting
    let tsMod = Math.pow(ts / 56.5, 0.35); 
    let usgMod = Math.pow(usg / 22, 0.3);
    let trueOff = off * usgMod * tsMod;

    // 2. Establish True Defensive Impact (High offensive burden slightly taxes defense)
    let defMod = Math.pow(22 / Math.max(usg, 12), 0.15);
    let trueDef = def * defMod;

    // 3. WS/48 Advanced Impact Adjustment
    let adjustedWs = ws * (Math.min(25, Math.max(15, usg)) / 20); 
    let wsShift = (adjustedWs - 0.140) * 40; 

    // 4. Weighting: 55% Offense / 45% Defense
    let rawOvr = (trueOff * 0.55) + (trueDef * 0.45) + wsShift - 1.0;

    // 5. Hard Mortal Ceiling Enforcement (Locks non-GOATs to 49 max)
    let finalOvr = Math.max(10, Math.min(49, Math.round(rawOvr)));

    // Named-player/season caps & floors — data lives in balance.js's
    // OVR_OVERRIDES so every special case is readable (and audit-able via
    // player-audit.js) in one place instead of an inline if-cascade here.
    OVR_OVERRIDES.forEach(function (o) {
        if (o.name !== name) return;
        if (o.eraTeam && o.eraTeam !== eraTeam) return;
        if (o.cap != null) finalOvr = Math.min(o.cap, finalOvr);
        if (o.floor != null) finalOvr = Math.max(o.floor, finalOvr);
    });

    // Cheap-tier smidge: $1–2 deep-bench / bust cards get a tiny floor lift so
    // they read as "bad" rather than "broken". OVR-only; OFF/DEF (the DR engine's
    // direct inputs) are untouched, and pantheon/hard locks below still override.
    if (cost <= 2) finalOvr = Math.min(49, finalOvr + 2);

    // 6. The "Mount Rushmore" Override (The only anomaly seasons allowed to touch 50)
    // — data lives in balance.js's PANTHEON_TIER.
    const isPantheonTier = PANTHEON_TIER.some(function (o) {
        return o.name === name && o.eraTeam === eraTeam;
    });

    if (isPantheonTier) {
        finalOvr = 50;
    }

    // 7. HARD LOCK — absolute final word. Overrides everything above.
    const lockKey = name + "|" + eraTeam;
    if (HARD_LOCKS.hasOwnProperty(lockKey)) {
        finalOvr = HARD_LOCKS[lockKey];
    }

    return {
        eraTeam, name, pos, positions, cost, ppg, rpg, apg, usg, ts, ws, off, def, arch, teamKey, stl, blk, ovr: finalOvr
    };
});

        // Keep the database header count in sync with the data.
        (function(){ const el = document.getElementById('db-count'); if (el) el.textContent = db.length; })();
        
        const teamColors = {
            "Lakers": "#FDB927", "Warriors": "#1D428A", "Bulls": "#CE1141", "Heat": "#98002E",
            "Spurs": "#C4CED4", "Celtics": "#007A33", "Suns": "#E56020", "Thunder": "#007AC1",
            "Rockets": "#CE1141", "Jazz": "#002B5C", "Nets": "#FFFFFF", "Mavericks": "#00538C",
            "Bucks": "#00471B", "76ers": "#006BB6", "Magic": "#0077C0", "Knicks": "#F58426",
            "Timberwolves": "#0C2340", "Raptors": "#CE1141", "Kings": "#5A2D81", "Pacers": "#FDBB30",
            "Wizards": "#E31837", "Grizzlies": "#5D76A9", "Blazers": "#E03A3E", "Sonics": "#00653A",
            "Cavaliers": "#860038", "Nuggets": "#FEC524", "Hornets": "#00788C", "Pistons": "#1D42BA",
            "Clippers": "#C8102E", "Hawks": "#E03A3E", "Pelicans": "#0C2340", "Royals": "#6F263D"
        };

        // realLifeRecords → REAL_LIFE_RECORDS (defined in balance.js)
        const realLifeRecords = REAL_LIFE_RECORDS;

        let roster = { PG: null, SG: null, SF: null, PF: null, C: null };
        window.roster = roster;   // stable reference; Lineup Compare reads/writes slots through this
        // Latest projected win total (0–82), stored so the Report Card — built in a
        // separate function — can scale its closing tone to the actual record.
        let _lastWins = null;
        let BUDGET_MAX = 100;
        let activePos = null;
        let currentPool = [];
        let isCasualMode = false;
        let rerollsUsed = {};  // tracks rerolls per position in veteran mode
        // The pool dealt for each position, reused when the picker is reopened or
        // the view is toggled, so only the Re-roll button deals a new five. Keyed
        // by the cap and the rest of the roster: any roster change deals afresh.
        let dealtPools = {};

        function toggleViewMode() {
            isCasualMode = !isCasualMode;
            const btn = document.getElementById('view-toggle-btn');
            const dash = document.getElementById('main-dash');
            
            // Fixed label; the state is carried by aria-pressed (and the styling).
            dash.classList.toggle('casual-mode', isCasualMode);
            document.body.classList.toggle('casual-mode', isCasualMode);
            if (btn) btn.setAttribute('aria-pressed', String(isCasualMode));
            renderRoster();
            refreshScoreSubs();
            // If a draft panel is open, re-render cards immediately so the
            // mode change takes effect without requiring a re-roll.
            if (activePos) rollDraftPool();
        }

        function setMode(budget, btnElement) {
            if (window.exitConferenceMode) window.exitConferenceMode();
            BUDGET_MAX = budget;
            document.querySelectorAll('.mode-btn:not([style])').forEach(btn => btn.classList.remove('active'));
            btnElement.classList.add('active');
            if (typeof syncMenuChecks === 'function') syncMenuChecks();
            resetTeam();
        }
        
        function resetTeam() {
            rerollsUsed = {};
            dealtPools = {};
            // Clear slots IN PLACE — never reassign `roster` to a new object, or
            // window.roster (the reference Lineup Compare reads) goes stale on the
            // first mode switch and every Save captures an orphaned, empty roster.
            ['PG','SG','SF','PF','C'].forEach(pos => { roster[pos] = null; });
            window.roster = roster;   // belt-and-suspenders: keep the global in sync
            closeDraft();
            updateDashboard();
        }


        function switchSgTab(tab, btn) {
            document.getElementById('sg-panel-synergies').style.display  = tab === 'synergies'  ? 'grid' : 'none';
            document.getElementById('sg-panel-archetypes').style.display = tab === 'archetypes' ? 'block' : 'none';
            document.querySelectorAll('.sg-tab').forEach(t => { t.classList.toggle('active', t === btn); t.setAttribute('aria-selected', String(t === btn)); });
        }

        function toggleSynergyGuide() {
            const guide = document.getElementById('synergy-guide');
            const dbView = document.getElementById('db-view');
            const dash = document.getElementById('main-dash');
            const rosterGrid = document.getElementById('roster');
            const isOpen = guide.style.display !== 'none';
            if (isOpen) {
                guide.style.display = 'none';
                dash.style.display = 'flex';
                // Clear the inline display instead of pinning 'grid', so the
                // stylesheet's responsive roster layout (rows / five cards) applies.
                rosterGrid.style.display = '';
                document.getElementById('synergy-container').style.display = 'flex';
                updateDashboard();
            } else {
                dbView.style.display = 'none';
                guide.style.display = 'block';
                dash.style.display = 'none';
                rosterGrid.style.display = 'none';
                document.getElementById('synergy-container').style.display = 'none';
                document.getElementById('achievement-box').style.display = 'none';
            }
        }

        // ── DB viewer: team-name display normalization + year/team parsing ──
        // Display-only: the raw eraTeam strings are join keys used by other modes
        // (traits, opponent rosters), so we normalize names for the table only.
        const TEAM_DISPLAY_FIX = {
            'Trail Blazers': 'Blazers', 'Sixers': '76ers', 'Cavaliers': 'Cavs',
            'SuperSonics': 'Sonics', 'Timberwolves': 'Wolves', 'Atlanta Hawks': 'Hawks',
            'Mavs': 'Mavericks'
        };
        function teamPart(eraTeam) { return String(eraTeam || '').replace(/^'?\d{2}\s*/, '').trim(); }
        function displayTeam(eraTeam) { const t = teamPart(eraTeam); return TEAM_DISPLAY_FIX[t] || t; }

        // Hidden search aliases: city / location / former-name terms per team nickname.
        // Not shown in the table — used only to widen database search (e.g. "Orlando"
        // → Magic, "Boston" → Celtics, "Golden State" → Warriors). Keyed by the value
        // displayTeam() returns.
        const TEAM_SEARCH_ALIASES = {
            '76ers':     ['philadelphia', 'philly', 'sixers'],
            'Blazers':   ['portland', 'trail blazers'],
            'Bobcats':   ['charlotte'],
            'Braves':    ['buffalo'],
            'Bucks':     ['milwaukee'],
            'Bullets':   ['washington', 'baltimore', 'capital'],
            'Bulls':     ['chicago'],
            'Cavs':      ['cleveland', 'cavaliers'],
            'Celtics':   ['boston'],
            'Clippers':  ['los angeles', 'la', 'san diego', 'buffalo'],
            'Grizzlies': ['memphis', 'vancouver'],
            'Hawks':     ['atlanta', 'st louis', 'st. louis', 'milwaukee'],
            'Heat':      ['miami'],
            'Hornets':   ['charlotte', 'new orleans'],
            'Jazz':      ['utah', 'salt lake city', 'new orleans'],
            'Kings':     ['sacramento', 'kansas city', 'cincinnati'],
            'Knicks':    ['new york', 'ny', 'nyc', 'knickerbockers'],
            'Lakers':    ['los angeles', 'la', 'minneapolis'],
            'Magic':     ['orlando'],
            'Mavericks': ['dallas', 'mavs'],
            'Nets':      ['brooklyn', 'new jersey', 'new york'],
            'Nuggets':   ['denver'],
            'Pacers':    ['indiana', 'indianapolis'],
            'Pelicans':  ['new orleans', 'nola'],
            'Pistons':   ['detroit'],
            'Raptors':   ['toronto'],
            'Rockets':   ['houston'],
            'Royals':    ['cincinnati', 'rochester'],
            'Sonics':    ['seattle', 'supersonics'],
            'Spurs':     ['san antonio'],
            'Suns':      ['phoenix'],
            'Thunder':   ['oklahoma city', 'okc', 'oklahoma'],
            'Warriors':  ['golden state', 'san francisco', 'philadelphia'],
            'Wizards':   ['washington', 'dc'],
            'Wolves':    ['minnesota', 'minneapolis', 'timberwolves']
        };
        function teamSearchAliases(eraTeam) { return TEAM_SEARCH_ALIASES[displayTeam(eraTeam)] || []; }
        function yearLabel(eraTeam) { const m = String(eraTeam || '').match(/'?(\d{2})/); return m ? "'" + m[1] : ''; }
        function yearNum(eraTeam) {
            const m = String(eraTeam || '').match(/'?(\d{2})/);
            if (!m) return 0; const n = parseInt(m[1], 10);
            return n >= 50 ? 1900 + n : 2000 + n;
        }
        // Ascending comparison for a single key. Direction is applied by the caller.
        function dbCmp(a, b, key) {
            switch (key) {
                case 'name': return a.name.localeCompare(b.name);
                case 'team': return displayTeam(a.eraTeam).localeCompare(displayTeam(b.eraTeam));
                case 'year': return yearNum(a.eraTeam) - yearNum(b.eraTeam);
                case 'pos':  return String(a.pos).localeCompare(String(b.pos));
                case 'arch': return String(a.arch).localeCompare(String(b.arch));
                default:     return (a[key] - b[key]); // cost, ovr, ppg, rpg, apg, usg, ts, ws, off, def
            }
        }
        // Default direction when a key is first added: text → ascending, numbers → descending.
        function defaultDir(key) { return (key === 'name' || key === 'team') ? 'asc' : 'desc'; }

        // Click cycle per key: add (default dir) → flip dir → remove. New keys append
        // as the lowest priority, so clicking Team then OVR groups by team, then sorts
        // OVR within each team.
        function sortDatabase(key) {
            dbLimit = DB_PAGE;
            const i = dbSortKeys.findIndex(s => s.key === key);
            if (i === -1) {
                dbSortKeys.push({ key: key, dir: defaultDir(key) });
            } else {
                const s = dbSortKeys[i];
                if (s.dir === defaultDir(key)) {
                    s.dir = (s.dir === 'asc') ? 'desc' : 'asc';   // flip
                } else {
                    dbSortKeys.splice(i, 1);                       // remove
                }
            }
            renderDatabase();
        }
        window.sortDatabase = sortDatabase;

        function toggleDatabase() {
            const dbView = document.getElementById('db-view');
            const dash = document.getElementById('main-dash');
            const rosterGrid = document.getElementById('roster');
            
            if (dbView.style.display !== 'block') {
                dbView.style.display = 'block';
                dash.style.display = 'none';
                rosterGrid.style.display = 'none';
                document.getElementById('synergy-container').style.display = 'none';
                document.getElementById('achievement-box').style.display = 'none';
                renderDatabase();
                bindDatabaseHeaderClickListeners(); 
            } else {
                dbView.style.display = 'none';
                dash.style.display = 'flex';
                // Clear inline display (don't pin 'grid') — see toggleSynergyGuide:
                // a hardcoded grid squishes the Dynasty Roulette draft overlay.
                rosterGrid.style.display = '';
                document.getElementById('synergy-container').style.display = 'flex';
                updateDashboard();
            }
        }

        function renderDatabase() {
            const tbody = document.getElementById('db-tbody');
            if (!tbody) return;
            tbody.innerHTML = '';
            
            const q = dbSearch.trim().toLowerCase();
            const filteredDb = q ? db.filter(p => {
                const hay = [
                    p.name,
                    displayTeam(p.eraTeam), yearLabel(p.eraTeam), p.eraTeam,
                    ...teamSearchAliases(p.eraTeam),
                    (p.positions || []).join(' '),
                    p.arch
                ].join(' ').toLowerCase();
                return hay.includes(q);
            }) : db;

            const activeKeys = dbSortKeys.length ? dbSortKeys : [{ key: 'ovr', dir: 'desc' }];
            const sortedDb = [...filteredDb].sort((a, b) => {
                for (const s of activeKeys) {
                    const c = dbCmp(a, b, s.key);
                    if (c !== 0) return s.dir === 'asc' ? c : -c;
                }
                return b.ovr - a.ovr; // stable-ish final tiebreak
            });
            
            const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
            const rows = sortedDb.slice(0, dbLimit).map((p, idx) => {
                const teamColor = teamColors[p.teamKey] || '#334155';
                const pkey = `${p.name}||${p.eraTeam}`;
                return `<tr class="db-row" data-pkey="${esc(pkey)}">
                        <td style="font-weight:bold; color:var(--text-muted)"><button type="button" class="db-expand" aria-expanded="false" aria-label="Show full stat line for ${esc(p.name)}">#${idx + 1}</button></td>
                        <td style="color:var(--text-muted);">${yearLabel(p.eraTeam)}</td>
                        <td style="border-left: 3px solid ${teamColor}; padding-left: 10px; font-weight:600;">${displayTeam(p.eraTeam)}</td>
                        <td class="db-name" style="font-weight:bold;">${esc(p.name)}<span class="db-sub">${yearLabel(p.eraTeam)} ${esc(displayTeam(p.eraTeam))} · ${p.positions.join('/')}</span></td>
                        <td>${p.positions.join('/')}</td>
                        <td class="money-value">$${p.cost}</td>
                        <td><span class="card-ovr ${ovrClass(p.ovr)}" style="font-size:0.78rem; padding:2px 7px;">${p.ovr}</span></td>
                        <td class="db-num">${p.ppg.toFixed(1)}</td>
                        <td class="db-num">${p.rpg.toFixed(1)}</td>
                        <td class="db-num">${p.apg.toFixed(1)}</td>
                        <td>${p.usg}%</td>
                        <td>${p.ts}%</td>
                        <td>${p.ws.toFixed(3)}</td>
                        <td>${p.off}</td>
                        <td>${p.def}</td>
                        <td><span class="arch-badge arch-${ p.arch.toLowerCase().replace(/[^a-z0-9]+/g, '-') }">${esc(p.arch)}</span></td>
                    </tr>`;
            });
            const left = sortedDb.length - rows.length;
            const more = left > 0
                ? `<tr class="db-more-row"><td colspan="16"><button type="button" class="action-btn btn-secondary db-more" onclick="showMoreDatabase()">Show ${Math.min(DB_PAGE, left)} more <span>(${left} left)</span></button></td></tr>`
                : '';
            tbody.innerHTML = rows.length
                ? rows.join('') + more
                : `<tr><td colspan="16" style="text-align:center; padding:24px; color:var(--text-muted);">No players match "${esc(dbSearch.trim())}".</td></tr>`;
            const countEl = document.getElementById('db-count');
            if (countEl) countEl.textContent = sortedDb.length;
            updateSortIndicators();
            bindDatabaseRowExpand();
        }

        // Click a database row (or its rank button, which carries aria-expanded) to toggle a
        // detail panel with the player's full stat line below it. Re-render collapses
        // any open panel, which is fine.
        function buildPlayerDetailHtml(p) {
            const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
            const stat = (label, val) => `<div style="display:flex; flex-direction:column; gap:2px; min-width:64px;">
                <span style="font-size:0.62rem; letter-spacing:0.5px; text-transform:uppercase; color:var(--text-muted);">${label}</span>
                <span style="font-size:0.98rem; font-weight:700;">${esc(val)}</span></div>`;
            // The NBA began tracking steals and blocks in 1973-74; earlier values are estimates.
            const est = yearNum(p.eraTeam) < 1974 ? ' (est.)' : '';
            const one = v => Number.isFinite(v) ? v.toFixed(1) + est : '\u2014';
            return `<div style="padding:14px 18px; background:rgba(0,0,0,0.04); border-radius:8px; margin:2px 6px 8px;">
                <div style="font-weight:700; margin-bottom:10px; font-family:var(--display-font); letter-spacing:0.3px;">
                    ${esc(p.name)} <span style="color:var(--text-muted); font-weight:500;">— ${esc(yearLabel(p.eraTeam))} ${esc(displayTeam(p.eraTeam))} · ${esc(p.positions.join('/'))}</span>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:16px 22px;">
                    ${stat('PPG', p.ppg)}
                    ${stat('RPG', p.rpg)}
                    ${stat('APG', p.apg)}
                    ${stat('SPG', one(p.stl))}
                    ${stat('BPG', one(p.blk))}
                    ${stat('USG%', p.usg + '%')}
                    ${stat('TS%', p.ts + '%')}
                    ${stat('WS/48', p.ws.toFixed(3))}
                    ${stat('OFF', p.off)}
                    ${stat('DEF', p.def)}
                    ${stat('OVR', p.ovr)}
                    ${stat('Cost', '$' + p.cost)}
                    ${stat('Archetype', p.arch)}
                </div>
            </div>`;
        }

        function bindDatabaseRowExpand() {
            const tbody = document.getElementById('db-tbody');
            if (!tbody || tbody.dataset.expandBound) return;
            tbody.dataset.expandBound = '1';
            tbody.addEventListener('click', (e) => {
                const row = e.target.closest('tr.db-row');
                if (!row || !tbody.contains(row)) return;
                const next = row.nextElementSibling;
                const btn = row.querySelector('.db-expand');
                if (next && next.classList.contains('db-detail-row')) {
                    next.remove();                                  // toggle closed
                    btn?.setAttribute('aria-expanded', 'false');
                    return;
                }
                // Collapse any other open panel first (one at a time).
                tbody.querySelectorAll('tr.db-detail-row').forEach(r => r.remove());
                tbody.querySelectorAll('.db-expand[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
                const pkey = row.dataset.pkey;
                const p = db.find(x => `${x.name}||${x.eraTeam}` === pkey);
                if (!p) return;
                const detail = document.createElement('tr');
                detail.className = 'db-detail-row';
                detail.innerHTML = `<td colspan="16" style="padding:0;">${buildPlayerDetailHtml(p)}</td>`;
                row.after(detail);
                btn?.setAttribute('aria-expanded', 'true');
            });
        }

        function showMoreDatabase() {
            dbLimit += DB_PAGE;
            renderDatabase();
        }
        window.showMoreDatabase = showMoreDatabase;

        // Called on input from the database search box.
        function setDatabaseSearch(value) {
            dbSearch = value || '';
            dbLimit = DB_PAGE;
            const clearBtn = document.getElementById('db-search-clear');
            if (clearBtn) clearBtn.style.display = dbSearch ? 'block' : 'none';
            renderDatabase();
        }
        window.setDatabaseSearch = setDatabaseSearch;

        // Reset the database search box (✕ button) and return focus for retyping.
        function clearDatabaseSearch() {
            const input = document.getElementById('db-search');
            if (input) input.value = '';
            setDatabaseSearch('');
            if (input) input.focus();
        }
        window.clearDatabaseSearch = clearDatabaseSearch;

        // Map a header's label to its sort key.
        function keyForHeader(text) {
            text = text.toUpperCase().trim();
            if (text.includes('RANK')) return null;
            if (text.includes('YEAR') || text.includes('SEASON')) return 'year';
            if (text.includes('TEAM') || text.includes('ERA')) return 'team';
            if (text.includes('PLAYER') || text.includes('NAME')) return 'name';
            if (text === 'POS' || text.includes('POSITION')) return 'pos';
            if (text.includes('COST') || text.includes('PRICE') || text.includes('CAP') || text.includes('$')) return 'cost';
            if (text.includes('OVR') || text.includes('OVERALL')) return 'ovr';
            if (text === 'PTS' || text === 'PPG') return 'ppg';
            if (text === 'REB' || text === 'RPG') return 'rpg';
            if (text === 'AST' || text === 'APG') return 'apg';
            if (text.includes('USG') || text.includes('USAGE')) return 'usg';
            if (text.includes('TS') || text.includes('SHOOTING')) return 'ts';
            if (text.includes('WS') || text.includes('WIN')) return 'ws';
            if (text === 'OFF' || text.includes('OFFENSE')) return 'off';
            if (text === 'DEF' || text.includes('DEFENSE')) return 'def';
            if (text.includes('ARCH')) return 'arch';
            return null;
        }

        // Show ▲/▼ on active sort columns, with a small priority number when stacked.
        function updateSortIndicators() {
            const dbView = document.getElementById('db-view');
            if (!dbView) return;
            const active = dbSortKeys.length ? dbSortKeys : [{ key: 'ovr', dir: 'desc' }];
            dbView.querySelectorAll('th').forEach(el => {
                const key = el.dataset.sortKey;
                if (!key) return;
                if (el.dataset.base === undefined) el.dataset.base = el.textContent.trim();
                const base = el.dataset.base;
                const idx = active.findIndex(s => s.key === key);
                if (idx === -1) { el.innerHTML = base; return; }
                const arrow = active[idx].dir === 'asc' ? '▲' : '▼';
                const prio = active.length > 1 ? `<sup style="font-size:0.62em;">${idx + 1}</sup>` : '';
                el.innerHTML = base + ` <span style="color:var(--gold); font-size:0.8em;">${arrow}${prio}</span>`;
            });
        }

        function bindDatabaseHeaderClickListeners() {
            const dbView = document.getElementById('db-view');
            if (!dbView) return;
            dbView.querySelectorAll('th').forEach(el => {
                if (el.dataset.bound) return;                 // bind once
                const key = keyForHeader(el.textContent);
                if (!key) return;
                el.dataset.sortKey = key;
                el.dataset.base = el.textContent.trim();
                el.dataset.bound = '1';
                el.style.cursor = 'pointer';
                el.style.userSelect = 'none';
                el.title = 'Click to sort. Click again to flip, third click to remove. Stacks with other columns (first click = primary).';
                el.onclick = () => sortDatabase(key);
                el.onmouseover = () => el.style.textDecoration = 'underline';
                el.onmouseout = () => el.style.textDecoration = 'none';
            });
            updateSortIndicators();
        }

        // ── Exposed for lineup-compare.js (loaded after this file) ──
        if (typeof renderRoster === 'function') window.renderRoster = renderRoster;
        if (typeof updateDashboard === 'function') window.updateDashboard = updateDashboard;

        document.addEventListener('DOMContentLoaded', bindDatabaseHeaderClickListeners);
        setTimeout(bindDatabaseHeaderClickListeners, 500);


        // OVR tier class — maps rating to CSS color class
        // OVR runs 10–50. (These cutoffs were 95/88/80/70, left over from a 0–100
        // scale, so every card got 'ovr-d'.) Bands: 48–50 elite (the glow tier),
        // 44–47 star, 38–43 starter, 30–37 rotation, under 30 bench.
        function ovrClass(ovr) {
            if (ovr >= 48) return 'ovr-s';
            if (ovr >= 44) return 'ovr-a';
            if (ovr >= 38) return 'ovr-b';
            if (ovr >= 30) return 'ovr-c';
            return 'ovr-d';
        }

        function getArchCount(archName) { 
            return Object.values(roster).filter(p => p && p.arch.includes(archName)).length; 
        }

        function getArchPlayers(archName) {
            return Object.values(roster).filter(p => p && p.arch.includes(archName));
        }

        function dedupePlayers(arr) {
            const seen = new Set();
            return arr.filter(p => {
                if (!p) return false;
                const key = `${p.name}|${p.eraTeam}|${p.pos}`;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        }

        function renderSynergies(synergies) {
            const synContainer = document.getElementById('synergy-container');
            synContainer.innerHTML = '';
            synergies.forEach(syn => {
                const text = typeof syn === 'string' ? syn : syn.text;
                const players = (typeof syn === 'object' && syn.players) ? syn.players : [];
                const cls = (typeof syn === 'object' && syn.type === 'dna') ? 'synergy-box dna' : 'synergy-box';

                let tooltip;
                if (players.length) {
                    const items = players.map(p =>
                        `<li><span class="tt-name">${p.name}</span><span class="tt-arch">${p.arch}</span><span class="tt-team">${p.eraTeam}</span></li>`
                    ).join('');
                    tooltip = `<div class="synergy-tooltip"><div class="tt-title">Applied players (${players.length})</div><ul>${items}</ul></div>`;
                } else {
                    tooltip = `<div class="synergy-tooltip"><div class="tt-title">No qualifying players found</div></div>`;
                }

                synContainer.innerHTML += `<div class="${cls} active-synergy" style="display:flex;" onclick="this.classList.toggle('tt-open')">
                    <span class="syn-text">${text}</span>
                    <span class="syn-hint">&#9432; players</span>
                    ${tooltip}
                </div>`;
            });

            // Re-trigger pulse + slide-in on each box every time synergies update
            synContainer.querySelectorAll('.synergy-box').forEach((box, i) => {
                box.classList.remove('active-synergy', 'synergy-enter');
                void box.offsetWidth; // force reflow
                box.classList.add('active-synergy', 'synergy-enter');
            });
        }

        function bumpStatEl(el) {
            el.classList.remove('stat-bump');
            void el.offsetWidth;
            el.classList.add('stat-bump');
            setTimeout(() => el.classList.remove('stat-bump'), 450);
        }

        // Count-up animation for the dashboard stats (record, chem, usage, off,
        // def) — same cubic ease-out as the DR meter, but a touch slower (1500ms
        // vs DR's 1100ms) so the numbers roll up after it. Each element tracks
        // its own last displayed value for smooth re-animation as the roster changes.
        const _rollFrame = new WeakMap();
        const _rollVal   = new WeakMap();
        // Set while a mode switch restores a roster: numbers land at once, no roll.
        let _instantStats = false;
        function updateDashboardInstant() {
            _instantStats = true;
            try { updateDashboard(); } finally { _instantStats = false; }
        }
        function rollStat(el, target, opts) {
            if (!el) return;
            opts = opts || {};
            if (_instantStats) {
                if (_rollFrame.has(el)) cancelAnimationFrame(_rollFrame.get(el));
                el.textContent = (opts.format || function (v) { return Math.round(v) + (opts.suffix || ''); })(target);
                _rollVal.set(el, target);
                return;
            }
            const dur    = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : opts.dur || 1500;
            const suffix = opts.suffix || '';
            const fmt    = opts.format || function (v) { return Math.round(v) + suffix; };
            const from   = _rollVal.has(el) ? _rollVal.get(el) : 0;
            const to     = target;
            if (_rollFrame.has(el)) cancelAnimationFrame(_rollFrame.get(el));
            if (from === to) { el.textContent = fmt(to); _rollVal.set(el, to); return; }
            const start = performance.now();
            function tick(now) {
                const t    = Math.min((now - start) / dur, 1);
                const ease = 1 - Math.pow(1 - t, 3);
                const val  = from + (to - from) * ease;
                el.textContent = fmt(val);
                if (t < 1) {
                    _rollFrame.set(el, requestAnimationFrame(tick));
                } else {
                    el.textContent = fmt(to);
                    _rollVal.set(el, to);
                    bumpStatEl(el);
                }
            }
            _rollFrame.set(el, requestAnimationFrame(tick));
        }


        // ============================================================
        // GRADE TABLE — maps win total → letter grade + tier label
        // ============================================================
        const GRADE_TABLE = [
            { min: 73, letter: 'A+', label: 'All-Time',   color: '#a855f7' },
            { min: 67, letter: 'A',  label: 'Dynasty',    color: '#22c55e' },
            { min: 60, letter: 'A-', label: 'Contender',  color: '#22c55e' },
            { min: 55, letter: 'B+', label: 'Playoff Bye',color: '#FDB927' },
            { min: 50, letter: 'B',  label: 'Playoff Seed',color: '#FDB927' },
            { min: 45, letter: 'B-', label: 'Play-In',    color: '#FDB927' },
            { min: 38, letter: 'C+', label: 'Fringe',     color: '#f97316' },
            { min: 30, letter: 'C',  label: 'Lottery',    color: '#ef4444' },
            { min:  0, letter: 'D',  label: 'Rebuild',    color: '#ef4444' },
        ];

        function getGrade(wins) {
            return GRADE_TABLE.find(g => wins >= g.min) || GRADE_TABLE[GRADE_TABLE.length - 1];
        }

        function updateGrade(wins, filled) {
            const letterEl = document.getElementById('grade-letter');
            const labelEl  = document.getElementById('grade-label');
            if (!letterEl || !labelEl) return;
            if (filled < 5) {
                letterEl.textContent = '—';
                letterEl.style.color = 'var(--gold)';
                labelEl.textContent  = 'Grade';
                labelEl.style.color  = 'var(--text-muted)';
                return;
            }
            const g = getGrade(wins);
            const prev = letterEl.textContent;
            letterEl.textContent = g.letter;
            letterEl.style.color = g.color;
            labelEl.textContent  = g.label;
            labelEl.style.color  = g.color;
            if (prev !== g.letter) {
                letterEl.classList.remove('flip');
                void letterEl.offsetWidth;
                letterEl.classList.add('flip');
                letterEl.addEventListener('animationend', () => letterEl.classList.remove('flip'), { once: true });
            }
        }

        function updateCapBar(spent, max) {
            const fill    = document.getElementById('cap-bar-fill');
            const spentEl = document.getElementById('cap-bar-spent');
            const maxEl   = document.getElementById('cap-bar-max');
            if (!fill) return;
            const pct = Math.min((spent / max) * 100, 100);
            fill.style.width = pct + '%';
            fill.className = 'cap-bar-fill' + (pct >= 100 ? ' over' : pct >= 80 ? ' warn' : '');
            if (spentEl) spentEl.textContent = '$' + spent;
            if (maxEl)   maxEl.textContent   = '$' + max;
        }

        function updatePips(wins, filled) {
            const strip = document.getElementById('pip-strip');
            if (!strip) return;
            if (filled < 5) { strip.innerHTML = ''; return; }
            const losses = 82 - wins;
            // Show up to 10 pips: 5 wins + 5 losses (scaled)
            const W = Math.min(wins,   5);
            const L = Math.min(losses, 5);
            let html = '';
            for (let i = 0; i < W; i++) html += `<div class="pip win animate" style="animation-delay:${i*35}ms"></div>`;
            for (let i = 0; i < L; i++) html += `<div class="pip loss animate" style="animation-delay:${(W+i)*35}ms"></div>`;
            strip.innerHTML = html;
        }

        // ════════════════════════════════════════════════════════════════════
        // WIN-LOSS PROJECTION — an 82-GAME SEASON SIM, not a talent snapshot.
        //
        // The `expectedWins` math below and gauntlet-engine.js's calcDominanceRating
        // (DR) both start from the same raw roster totals (off/def/usg/ovr) but are
        // INTENTIONALLY separate, hand-tuned formulas — not one shared core. DR asks
        // "how good are these 5 on paper, right now"; this asks "what would a real
        // 82-game season with this roster actually look like." A structural flaw
        // (can't defend, can't create enough offense, usage badly concentrated)
        // doesn't just cost a possession here and there — over 82 games it compounds,
        // so THIS formula is deliberately harsher about it than DR is. Concretely:
        //   • totalDef < 160 ("can't defend"):  Win-Loss −15  vs  DR −6
        //   • usage over the soft cap:          Win-Loss coefficient 0.016  vs DR 0.004
        //   • usage under the 90 floor:         Win-Loss ×0.5  vs  DR ×0.2
        // So a roster CAN post a high DR ("elite five on paper") while projecting a
        // pedestrian record here — that's the intended read, not a bug. Real test
        // case: Curry/Booker/KD/Love/Sabonis → DR 83.1 but only 55-27 here, because
        // totalDef=157 and totalUsg=142 barely dent DR but hit this formula hard.
        //
        // If you're tuning either formula, PRESERVE this asymmetry rather than
        // matching its constants to calcDominanceRating's — collapsing the gap
        // would erase the reason DR and the projected record are worth showing as
        // two different numbers instead of one.
        // ════════════════════════════════════════════════════════════════════
        // ── projectRecord: the projected 82-game record for a roster ─────────
        // Pure (no DOM): updateDashboard renders what this returns, and
        // tools/balance-sim.js runs it in Node to measure how often lineups reach
        // 73+ or 82-0. Change the win math HERE, then re-run the sim.
        function projectRecord(r) {
            const players = ['PG', 'SG', 'SF', 'PF', 'C'].map(k => r[k]).filter(Boolean);
            let totalUsg = 0, totalOff = 0, totalDef = 0, totalOvr = 0;
            players.forEach(p => { totalUsg += p.usg; totalOff += p.off; totalDef += p.def; totalOvr += p.ovr; });
            const synergies = [];
            let teamCounts = {};
            players.forEach(p => {
                teamCounts[p.eraTeam] = (teamCounts[p.eraTeam] || 0) + 1;
            });

            let teammateBonus = 0;
            let exactFiveManTeam = null;

            for (const [team, count] of Object.entries(teamCounts)) {
                const isChamp = CHAMPIONSHIP_TEAMS.has(team);
                if (count > 1 && count < 5) {
                    if (isChamp) {
                        let bonus = count === 2 ? 1 : (count === 3 ? 2 : 4);
                        teammateBonus += bonus;
                        synergies.push({
                            type: 'dna',
                            text: `&#128141; <b>Championship DNA (+${bonus} Wins):</b> Reunited ${count} players from the ${team}.`,
                            players: players.filter(p => p.eraTeam === team)
                        });
                    }
                } else if (count === 5) {
                    exactFiveManTeam = team;
                }
            }

            if (players.length < 5) return { wins: null, raw: null, synergies, teammateBonus, exactFiveManTeam };
            if (exactFiveManTeam && realLifeRecords[exactFiveManTeam]) {
                // Parse the real record ("73-9") so the Report Card tone matches it.
                const m = String(realLifeRecords[exactFiveManTeam]).match(/(\d+)\s*-\s*(\d+)/);
                return { wins: m ? parseInt(m[1], 10) : null, raw: null, synergies: [], teammateBonus, exactFiveManTeam, historic: true };
            }

            // Base linear scaling — denominator at 60
            let expectedWins = 20 + ((totalOvr - 145) / 60) * 40;

            // Elite player bonus: tiered by OVR, stacks per card
            players.forEach(p => {
                if (p.ovr === 50) expectedWins += 2.5;
                else if (p.ovr === 49) expectedWins += 1.8;
                else if (p.ovr === 48) expectedWins += 1.4;
                else if (p.ovr === 47) expectedWins += 1.0;
                else if (p.ovr === 46) expectedWins += 0.5;
            });

            expectedWins += teammateBonus;

            let heliocentricCount = players.filter(p => p.arch.includes("Heliocentric Playmaker")).length;
            if (heliocentricCount >= 2) {
                expectedWins -= 2;
                synergies.push({
                    type: 'play',
                    clash: true,
                    text: "<span style='color:var(--danger)'>⚠️ <b>Diminishing Returns (-2 Wins):</b> Multiple heliocentric playmakers clashing for touches.</span>",
                    players: players.filter(p => p.arch.includes("Heliocentric Playmaker"))
                });
            }

            // Curry is excluded — his off-ball gravity/unselfishness isn't
            // iso ball-stopping. A glue "team player" on the roster raises
            // the clash threshold (they soak up a usage slot cleanly).
            const hasGlue = players.some(p => TEAM_PLAYERS.has(p.name + "|" + p.eraTeam));
            let highUsgPerimeter = players.filter(p => ['PG', 'SG', 'SF'].includes(p.pos) && p.usg >= 29 && p.name !== "Stephen Curry");
            if (highUsgPerimeter.length >= (hasGlue ? 4 : 3)) {
                expectedWins -= 1;
                synergies.push({
                    type: 'play',
                    clash: true,
                    text: "<span style='color:var(--danger)'>⚠️ <b>Too Many Cooks (-1 Win):</b> Excessive ball-dominant perimeter players causing offensive stagnation.</span>",
                    players: highUsgPerimeter
                });
            }

            // Usage harmony (smooth curve): ramps from 126, calibrated so
            // a Big-3-plus build feels it without being gutted —
            // ~−3 wins at 140, −6 at 145, −9 at 150, ~−24 at 165, cap −40.
            const USAGE_SOFT_CAP = 126;
            if (totalUsg > USAGE_SOFT_CAP) {
                const over = totalUsg - USAGE_SOFT_CAP;
                expectedWins -= Math.min(40, 0.016 * over * over);
            }
            if (totalUsg < 90) expectedWins -= (90 - totalUsg) * 0.5;
            if (totalDef < 160) expectedWins -= 15;

            // Named synergies (Heliocentric Spacing, Showtime Transition, Midrange
            // Grit, Twin Towers, Pace & Space, Splash Zone) — function-tag-based
            // (scouting-knowledge.js's functionSynergyDetails), not archetype-string
            // matching. Same point values as before, real triggers off what players
            // actually DO (playerFunctionProfile), not their archetype LABEL — a
            // roster's archetypes can fail to spell any of the six patterns while
            // still having the real underlying synergy (this is what happened to the
            // '17 Hamptons Five under the old string-matching version).
            const _winPoints = { heliocentricSpacing: 3, showtimeTransition: 3, midrangeGrit: 2, twinTowers: 2, paceAndSpace: 4, splashZone: 4 };
            if (typeof window !== 'undefined' && typeof window.functionSynergyDetails === 'function') {
                window.functionSynergyDetails(r).forEach(s => {
                    const pts = _winPoints[s.key] || 0;
                    expectedWins += pts;
                    synergies.push({
                        type: 'play',
                        text: `${s.icon} <b>${s.name} (+${pts} Wins):</b> ${s.text}`,
                        players: dedupePlayers(s.players.filter(Boolean))
                    });
                });
            }

            if (totalDef >= 220) expectedWins += 2;
            if (totalOff >= 220) expectedWins += 2;

            // Function coverage (8-tag system: rimProtect/perimeterD/rebound/
            // shotCreate/spacing/playmake/finish) — the harsher, season-long
            // counterpart to calcDominanceRating's functionCoverageDrDelta
            // (gauntlet-engine.js). A real hole (no shot creation, no rim
            // protection) gets exploited every night over 82 games, so this
            // is ~2x that formula's penalty per hole. See scouting-knowledge.js's
            // functionCoverageWinDelta for the exact ratio.
            if (typeof window !== 'undefined' && typeof window.functionCoverageWinDelta === 'function') {
                expectedWins += window.functionCoverageWinDelta(r);
            }

            const raw = expectedWins;   // before the soft cap

            // Soft cap: wins compress above 72 so a perfect 82-0 takes a raw ~94
            // (true apex five, everything clicking), not just five stars. Tuned with
            // tools/balance-sim.js: a good Dynasty Roulette run goes 82-0 ~2.5% of
            // the time (was ~7% with 75 / 1.8), and in the $115 tier only the
            // handful of best fives reach it. Nothing under 72 wins moves.
            const SOFT_CAP_START = 72, SOFT_CAP_DIVISOR = 2.3;
            if (expectedWins > SOFT_CAP_START) {
                expectedWins = SOFT_CAP_START + (expectedWins - SOFT_CAP_START) / SOFT_CAP_DIVISOR;
            }

            return { wins: Math.max(0, Math.min(82, Math.round(expectedWins))), raw, synergies, teammateBonus, exactFiveManTeam };
        }

        function updateDashboard() {
            let currentCost = 0, totalUsg = 0, totalOff = 0, totalDef = 0, totalOvr = 0, filled = 0;

            Object.values(roster).forEach(p => {
                if (p) {
                    currentCost += p.cost;
                    totalUsg += p.usg;
                    totalOff += p.off;
                    totalDef += p.def;
                    totalOvr += p.ovr;
                    filled++;
                }
            });

            const remaining = BUDGET_MAX - currentCost;
            const budgetEl = document.getElementById('budget-display');
            budgetEl.innerText = remaining < 0 ? `\u2212$${-remaining}` : `$${remaining}`;
            budgetEl.style.color = remaining < 0 ? 'var(--danger)' : 'var(--money)';
            bumpStatEl(budgetEl);
            updateCapBar(currentCost, BUDGET_MAX);
            
            let maxUsageAllowed = BUDGET_MAX === 135 ? 145 : 134;
            const usgEl = document.getElementById('usage-display');
            usgEl.className = `stat-value ${totalUsg > maxUsageAllowed ? 'chemistry-bad' : (totalUsg >= 95 ? 'chemistry-good' : '')}`;
            rollStat(usgEl, totalUsg, { suffix: '%' });

            const offEl = document.getElementById('off-display');
            const defEl = document.getElementById('def-display');
            rollStat(offEl, totalOff);
            rollStat(defEl, totalDef);

            const proj = projectRecord(roster);
            const synergies = proj.synergies;
            const teammateBonus = proj.teammateBonus;
            const exactFiveManTeam = proj.exactFiveManTeam;

            const achBox = document.getElementById('achievement-box');
            achBox.style.display = 'none';

            let chem = 50; 

            const recordNode = document.getElementById('record-display');
            if (filled !== 5 || proj.historic) {
                cancelAnimationFrame(_rollFrame.get(recordNode));
                _rollVal.delete(recordNode);
            }
            if (filled === 5) {
                if (proj.historic) {
                    chem = 100;
                    document.getElementById('record-display').innerText = realLifeRecords[exactFiveManTeam];
                    document.getElementById('record-display').style.color = 'var(--gold)';
                    _lastWins = proj.wins;
                    if (proj.wins != null) { updateGrade(proj.wins, 5); updatePips(proj.wins, 5); }
                    
                    achBox.innerHTML = `🏆 <b>ACHIEVEMENT UNLOCKED: HISTORIC RECREATION!</b><br>You drafted the entire starting lineup of the ${exactFiveManTeam}. Their exact regular season record has been restored.`;
                    achBox.style.display = 'flex';
                    document.getElementById('synergy-container').innerHTML = '';
                    
                } else {
                    // ── Fit-based team chemistry (0-100) ───────────────────────
                    // Backbone is POSITIONAL FIT (does each starter's game match
                    // their slot?), using the same profiles the DR engine trusts.
                    // Then: championship pedigree (shared real teams), archetype
                    // synergies (good combos up, clashes down), and a lighter
                    // usage-harmony drag. No longer a usage residual.
                    const SLOT_FIT_CHEM = {
                        PG: { off: 0.45, def: 0.10, usg: 0.45 },
                        SG: { off: 0.55, def: 0.20, usg: 0.25 },
                        SF: { off: 0.35, def: 0.40, usg: 0.25 },
                        PF: { off: 0.25, def: 0.55, usg: 0.20 },
                        C:  { off: 0.20, def: 0.65, usg: 0.15 },
                    };
                    let fitTotal = 0;
                    ['PG','SG','SF','PF','C'].forEach(pos => {
                        const p = roster[pos]; if (!p) return;
                        const w = SLOT_FIT_CHEM[pos];
                        const sum = (p.off + p.def + p.usg) || 1;
                        const align = w.off * (p.off / sum) + w.def * (p.def / sum) + w.usg * (p.usg / sum);
                        const baseline = (w.off + w.def + w.usg) / 3;   // flat player -> 0
                        fitTotal += Math.max(-0.5, Math.min(0.5, (align - baseline) * 6));
                    });

                    // Synergy contribution: read off the detected synergies.
                    // 'dna' = championship (handled via teammateBonus); syn.clash === true
                    // marks a negative combo. We key off that explicit flag rather than
                    // sniffing the display string for '--danger' — the old string match
                    // silently broke if the inline style ever changed.
                    let chemSynergy = 0;
                    synergies.forEach(syn => {
                        if (syn.type === 'dna') return;
                        if (syn.clash) chemSynergy -= 12;   // touch/spacing clash
                        else chemSynergy += 9;              // positive combo
                    });

                    const usageClashChem = totalUsg > 126 ? Math.min(25, 0.45 * (totalUsg - 126)) : 0;

                    chem = 55
                        + fitTotal * 12                         // positional fit: +/-~30, the core
                        + chemSynergy                           // archetype synergies
                        + Math.min(25, teammateBonus * 6)       // championship pedigree (shared teams)
                        - usageClashChem;                       // usage-harmony drag (lighter than wins)
                    chem = Math.max(0, Math.min(100, Math.round(chem)));
                    
                    let finalWins = proj.wins;
                    _lastWins = finalWins;   // expose to the Report Card for tone scaling
                    const recEl = document.getElementById('record-display');
                    recEl.style.color = finalWins >= 73 ? 'var(--success)' : 'var(--gold)';
                    rollStat(recEl, finalWins, { format: function (v) { const w = Math.round(v); return w + '-' + (82 - w); } });
                    updateGrade(finalWins, filled);
                    updatePips(finalWins, filled);

                    renderSynergies(synergies);
                }
            } else {
                document.getElementById('record-display').innerText = 'TBD';
                document.getElementById('record-display').style.color = 'var(--gold)';
                updateGrade(0, filled);
                updatePips(0, filled);
                renderSynergies(synergies);
            }
            
            if (filled > 0 && !exactFiveManTeam) {
                chem = Math.max(0, Math.min(100, Math.round(chem)));
            } else if (filled === 0) chem = 50;
            
            const chemEl = document.getElementById('chem-display');
            chemEl.style.color = chem >= 80 ? 'var(--success)' : (chem <= 50 ? 'var(--danger)' : 'var(--gold)');
            rollStat(chemEl, chem, { suffix: '%' });

            updateDRMeter(roster, filled);
            updateScoreSubs({ spent: currentCost, filled, totalOff, totalDef, totalUsg, wins: proj.wins });
            // Show/hide Report Card button based on roster fill
            // Always shown (so nothing shifts when the fifth player lands); it
            // just stays disabled until the roster is full, like Save Lineup.
            const rcBtn = document.getElementById('report-card-btn');
            if (rcBtn) { rcBtn.style.display = 'inline-flex'; rcBtn.disabled = filled !== 5; }
            // Save Lineup is ALWAYS visible (just dims when the roster isn't full).
            // Gating its display on `filled === 5` here meant any earlier throw in
            // updateDashboard could leave it stuck hidden after a Clear Roster — the
            // "save button stops working" bug. saveCurrentLineup() validates the
            // roster itself and toasts if it's not full, so always-on is safe.
            const lcSaveBtn = document.getElementById('lc-save-btn');
            if (lcSaveBtn) {
                lcSaveBtn.style.display = 'inline-flex';
                lcSaveBtn.style.opacity = filled === 5 ? '1' : '0.5';
            }
            // The naming field only makes sense for a full five (Clear Roster, Drop).
            if (filled !== 5 && window.LineupCompare && typeof LineupCompare.cancelSave === 'function') LineupCompare.cancelSave();
            renderRoster();
            Broadcast.team(roster, proj, chem);
        }

        // ── Scoreboard sub-lines: the live numbers while drafting ──
        // The big values mirror the dashboard (index.html); these small lines
        // carry what is already known from 1 to 4 picks, so the bar is never
        // three dashes. Fixed one-line text, so the bar never changes size.
        // Casual View and Roulette Veteran mode hide player ratings, so the
        // Off/Def/Usage sums (which give each pick's ratings away) are withheld.
        let _lastSubs = null;
        function updateScoreSubs(t) {
            _lastSubs = t;
            const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
            const vetBlind = !!window.CONFERENCE_MODE && document.body.classList.contains('veteran-blind') && t.filled < 5;
            set('ss-cap-sub', `$${t.spent} spent of $${BUDGET_MAX}`);
            set('ss-record-sub', t.filled < 5 ? `${t.filled} / 5 drafted` : getGrade(t.wins).label);
            set('ss-dr-sub', vetBlind ? 'Revealed at five' : isCasualMode ? 'On-paper strength'
                : `Off ${Math.round(t.totalOff)} \u00b7 Def ${Math.round(t.totalDef)}`);
            set('ss-chem-sub', vetBlind ? 'Revealed at five' : isCasualMode ? 'Team fit'
                : `Usage ${Math.round(t.totalUsg)}%`);
        }
        function refreshScoreSubs() { if (_lastSubs) updateScoreSubs(_lastSubs); }

        // ── DR Meter ──────────────────────────────────────────────────
        // Reads the current roster, calls calcDominanceRating (from
        // gauntlet-engine.js — already loaded), and animates the bar.
        // Safe to call at any fill state; hides gracefully when < 5.
        let _drAnimFrame = null;
        let _drCurrent = 0;   // tracks the displayed value for smooth re-animation

        function updateDRMeter(roster, filled) {
            const el    = document.getElementById('dr-display');
            const fill  = document.getElementById('dr-meter-fill');
            if (!el || !fill) return;

            // Not ready yet — show placeholder
            if (filled < 5 || typeof calcDominanceRating !== 'function') {
                el.textContent = '—';
                el.className = 'stat-value';
                fill.style.width = '0%';
                fill.className = 'dr-meter-fill';
                cancelAnimationFrame(_drAnimFrame);
                _drCurrent = 0;
                return;
            }
            // Round once to one decimal; use this everywhere so the bar
            // width, tier color, and displayed number always agree.
            const dr = Math.round(calcDominanceRating(roster) * 10) / 10;

            // Tier class for color coding
            let numClass = 'dr-tier-default';
            let fillClass = 'dr-meter-fill dr-fill-low';
            if (dr >= 90)      { numClass = 'dr-tier-elite'; fillClass = 'dr-meter-fill dr-fill-elite'; }
            else if (dr >= 80) { numClass = 'dr-tier-great'; fillClass = 'dr-meter-fill dr-fill-great'; }
            else if (dr >= 70) { numClass = 'dr-tier-good';  fillClass = 'dr-meter-fill dr-fill-good';  }

            el.className = `stat-value ${numClass}`;
            fill.className = fillClass;

            // The track represents 50–100, so normalise into 0–100%
            const pct = Math.max(0, Math.min(100, ((dr - 50) / 50) * 100));
            fill.style.width = `${pct}%`;

            // Animate the counter from current displayed value to new DR
            if (_drAnimFrame) cancelAnimationFrame(_drAnimFrame);
            if (_instantStats) { el.textContent = dr.toFixed(1); _drCurrent = dr; return; }
            const from = _drCurrent;
            const to   = dr;
            const dur  = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1100;
            const start = performance.now();

            function tick(now) {
                const t    = Math.min((now - start) / dur, 1);
                const ease = 1 - Math.pow(1 - t, 3);
                const val  = from + (to - from) * ease;
                el.textContent = val.toFixed(1);
                if (t < 1) {
                    _drAnimFrame = requestAnimationFrame(tick);
                } else {
                    el.textContent = to.toFixed(1);
                    _drCurrent = to;
                    // Pop animation on landing (reuse existing bump)
                    bumpStatEl(el);
                }
            }
            _drAnimFrame = requestAnimationFrame(tick);
        }


        // ════════════════════════════════════════════════════════════════════
        // computeRosterGrades(roster, dr) — the SINGLE grade ladder.
        // Returns { categories:[{label,score,icon,desc}], weightedScore,
        //           scoreToGrade, slotFitDeltas }. Pure: depends only on the five
        //           player objects + the DR passed in. Used by the Report Card AND
        //           the Lineup Compare panel so the two can never disagree.
        // ════════════════════════════════════════════════════════════════════
        function computeRosterGrades(roster, dr) {
            const players = Object.values(roster).filter(Boolean);
            const totalOff = players.reduce((s, p) => s + p.off, 0);
            const totalDef = players.reduce((s, p) => s + p.def, 0);
            const totalUsg = players.reduce((s, p) => s + p.usg, 0);
            if (typeof dr !== 'number') {
                dr = (typeof calcDominanceRating === 'function') ? calcDominanceRating(roster) : 50;
            }

            // ── OFF / DEF score: anchored to a clean letter-grade ladder ──
            // 150→C-, 160→C+, 170→B-, 180→B, 190→B+, 200→A-, 210→A, 220→A+
            function totalToScore(total) {
                const anchors = [
                    { t: 150, s: 28 },  // C−
                    { t: 160, s: 48 },  // C+
                    { t: 170, s: 58 },  // B−
                    { t: 180, s: 66 },  // B
                    { t: 190, s: 74 },  // B+
                    { t: 200, s: 80 },  // A−
                    { t: 210, s: 88 },  // A
                    { t: 220, s: 95 },  // A+
                ];
                if (total <= anchors[0].t) return Math.max(0, anchors[0].s - (anchors[0].t - total) * 0.6);
                if (total >= anchors[anchors.length-1].t) return Math.min(100, anchors[anchors.length-1].s + (total - 220) * 0.3);
                for (let i = 0; i < anchors.length - 1; i++) {
                    const a = anchors[i], b = anchors[i+1];
                    if (total >= a.t && total <= b.t) {
                        const frac = (total - a.t) / (b.t - a.t);
                        return Math.round(a.s + frac * (b.s - a.s));
                    }
                }
                return 50;
            }
            const offScore = Math.max(0, Math.min(100, Math.round(totalToScore(totalOff))));
            const defScore = Math.max(0, Math.min(100, Math.round(totalToScore(totalDef))));

            // ── Star Power: 1=B, 2=B+, 3=A−, 4+=A+ (elite = OVR 46+) ──
            const eliteCount = players.filter(p => p.ovr >= 46).length;
            const starScore = eliteCount === 0 ? 40
                            : eliteCount === 1 ? 66   // B
                            : eliteCount === 2 ? 74   // B+
                            : eliteCount === 3 ? 80   // A−
                            : 95;                     // A+ (4 or 5)

            // ── Usage Balance ──
            let usgScore;
            if (totalUsg >= 100 && totalUsg <= 126) {
                usgScore = 100 - Math.abs(totalUsg - 113) * 0.8;
            } else if (totalUsg > 126) {
                usgScore = Math.max(20, 100 - (totalUsg - 100) * 1.4);
            } else {
                usgScore = Math.max(20, 100 - (100 - totalUsg) * 2);
            }
            usgScore = Math.max(0, Math.min(100, Math.round(usgScore)));

            // ── Positional Fit ──
            const SLOT_FIT_RC = {
                PG: { off: 0.45, def: 0.10, usg: 0.45 },
                SG: { off: 0.55, def: 0.20, usg: 0.25 },
                SF: { off: 0.35, def: 0.40, usg: 0.25 },
                PF: { off: 0.25, def: 0.55, usg: 0.20 },
                C:  { off: 0.20, def: 0.65, usg: 0.15 },
            };
            const slotFitDeltas = {};
            let fitRaw = 0;
            ['PG','SG','SF','PF','C'].forEach(pos => {
                const p = roster[pos]; if (!p) return;
                const w = SLOT_FIT_RC[pos];
                const sum = (p.off + p.def + p.usg) || 1;
                const align = w.off*(p.off/sum) + w.def*(p.def/sum) + w.usg*(p.usg/sum);
                const baseline = (w.off + w.def + w.usg) / 3;
                const delta = (align - baseline) * 6;
                slotFitDeltas[pos] = { player: p, delta };
                fitRaw += Math.max(-0.5, Math.min(0.5, delta));
            });
            const fitScore = Math.max(0, Math.min(100, Math.round(68 + fitRaw * 18)));

            // ── Spacing / Shooting ──
            // Floor spacing is primarily an ARCHETYPE property (who actually
            // stretches the defense), nudged by TS% for shooting touch. TS alone
            // is misleading — a rim-runner can post elite TS on dunks while giving
            // zero spacing — so archetype leads (85%) and TS is a minor modifier.
            const SPACING_BY_ARCH = {
                'Elite Off-Ball Sniper': 100, 'Off-Ball Sniper': 90, 'Stretch Big': 85,
                'Elite 3&D Wing': 74, '3&D Wing': 70,
                'Secondary Playmaker': 60, 'Floor General': 55,
                'Elite Shot Creator': 58, 'Shot Creator': 46,
                'Heliocentric Playmaker': 55, 'Generational Playmaker': 45,
                'Elite Playmaker': 50, 'Playmaker': 42,
                'Role Player': 42, 'Glue Guy': 42,
                'Two-Way Anchor': 34, 'Defensive Unicorn': 30,
                'Elite Transition Maestro': 34, 'Transition Maestro': 32,
                'Elite Lockdown Defender': 32, 'Lockdown Defender': 30,
                'Elite Post Scorer': 24, 'Post Scorer': 22,
                'Elite Rim Runner': 18, 'Rim Runner': 16,
                'Elite Enforcer': 17, 'Enforcer': 15,
            };
            function archSpacing(arch) {
                arch = arch || '';
                if (SPACING_BY_ARCH[arch] != null) return SPACING_BY_ARCH[arch];
                if (/Sniper/.test(arch)) return 90;
                if (/3&D|Stretch/.test(arch)) return 72;
                if (/Post Scorer|Enforcer|Rim Runner/.test(arch)) return 20;
                if (/Playmaker|Floor General|Shot Creator/.test(arch)) return 50;
                return 45;
            }
            const spacingPer = players.map(p => {
                const tsScore = Math.max(0, Math.min(100, (p.ts - 47) * 5.5));
                return 0.85 * archSpacing(p.arch) + 0.15 * tsScore;
            });
            const spacingScore = Math.max(0, Math.min(100, Math.round(
                spacingPer.reduce((s, v) => s + v, 0) / (spacingPer.length || 1)
            )));
            const spacerCount = players.filter(p => archSpacing(p.arch) >= 60).length;

            // ── Overall: DR leads, but bad CONSTRUCTION is docked ──
            // DR is the spine (raw team strength). The category grades refine it.
            // Crucially, a ball-dominant stack that the app flags for usage
            // stagnation ("Too Many Cooks") must NOT be able to post a top overall
            // just because it piles up offense + star power. So beyond Usage
            // Balance's own small weight, a low usgScore applies a construction
            // penalty that saps the whole grade — the worse the usage imbalance,
            // the bigger the dock. This is what stops a redundant three-creator
            // stack from outranking a better-spaced, more complete roster.
            const drScore = Math.max(0, Math.min(100, Math.round((dr - 50) / 0.49)));
            const constructionPenalty = Math.max(0, 60 - usgScore) * 0.15;
            // A roster that can't space the floor gets docked — the worse the
            // spacing, the bigger the hit. Keeps a shooting-starved lineup from
            // grading out purely on defense + star power.
            const spacingPenalty = Math.max(0, 55 - spacingScore) * 0.2;
            const weightedScore = Math.max(0, Math.min(100, Math.round(
                drScore   * 0.50 +
                offScore  * 0.15 +
                defScore  * 0.15 +
                starScore * 0.10 +
                usgScore  * 0.05 +
                fitScore  * 0.05
                - constructionPenalty
                - spacingPenalty
            )));

            function scoreToGrade(s) {
                if (s >= 93) return { letter: 'A+', color: '#a855f7' };
                if (s >= 85) return { letter: 'A',  color: '#22c55e' };
                if (s >= 77) return { letter: 'A−', color: '#22c55e' };
                if (s >= 70) return { letter: 'B+', color: '#FDB927' };
                if (s >= 62) return { letter: 'B',  color: '#FDB927' };
                if (s >= 55) return { letter: 'B−', color: '#FDB927' };
                if (s >= 45) return { letter: 'C+', color: '#f97316' };
                if (s >= 35) return { letter: 'C',  color: '#f97316' };
                if (s >= 25) return { letter: 'C−', color: '#ef4444' };
                return { letter: 'D', color: '#ef4444' };
            }

            const categories = [
                { label: 'Offense',        score: offScore,  icon: '🏀', desc: `${totalOff} total OFF` },
                { label: 'Defense',        score: defScore,  icon: '🛡️', desc: `${totalDef} total DEF` },
                { label: 'Star Power',     score: starScore, icon: '⭐', desc: `${eliteCount} elite-tier player${eliteCount !== 1 ? 's' : ''}` },
                { label: 'Usage Balance',  score: usgScore,  icon: '⚖️', desc: `${totalUsg}% combined USG` },
                { label: 'Positional Fit', score: fitScore,  icon: '🎯', desc: 'Role-to-slot alignment' },
                { label: 'Spacing',        score: spacingScore, icon: '🏹', desc: `${spacerCount} floor spacer${spacerCount !== 1 ? 's' : ''}` },
            ];

            return { categories, weightedScore, scoreToGrade, slotFitDeltas };
        }
        window.computeRosterGrades = computeRosterGrades;

        function showReportCard() {
            const players = Object.values(roster).filter(Boolean);
            if (players.length < 5) return;

            const totalOvr = players.reduce((s, p) => s + p.ovr, 0);
            const totalOff = players.reduce((s, p) => s + p.off, 0);
            const totalDef = players.reduce((s, p) => s + p.def, 0);
            const totalUsg = players.reduce((s, p) => s + p.usg, 0);
            const dr = typeof calcDominanceRating === 'function' ? calcDominanceRating(roster) : 0;

            // Category grades + overall come from the shared grade ladder
            // (computeRosterGrades) so the Report Card and Lineup Compare never
            // drift apart. It recomputes its own OFF/DEF/USG totals from the roster.
            const _g = computeRosterGrades(roster, dr);
            const categories   = _g.categories;
            const weightedScore = _g.weightedScore;
            const scoreToGrade  = _g.scoreToGrade;

            const traits = typeof detectTraits === 'function' ? traitLabels(detectTraits(players)) : [];

            // ══════════════════════════════════════════════════════════════
            // SCOUTING REPORT — generated by scouting-voice.js (cadence/voice),
            // which reads scouting-knowledge.js (basketball IQ). script.js just
            // calls it and renders. To tune the WRITING, edit scouting-voice.js;
            // to tune the BASKETBALL LOGIC, edit scouting-knowledge.js.
            // ══════════════════════════════════════════════════════════════
            let report = '';
            let recommendations = [];
            if (typeof buildScoutingReport === 'function') {
                try {
                    const out = buildScoutingReport(roster, { dr, totalOff, totalDef, totalUsg, wins: _lastWins });
                    report = out.report || '';
                    recommendations = out.recommendations || [];
                } catch (e) { report = ''; recommendations = []; }
            }
            // Fallback if the voice layer didn't load.
            if (!report) {
                report = `This roster grades out at a ${dr.toFixed(1)} Dominance Rating.`;
            }

            // ── Pull active synergies ──
            const synCards = [];
            document.querySelectorAll('#synergy-container .synergy-box').forEach(box => {
                const txt = box.querySelector('.syn-text');
                if (txt) synCards.push(txt.innerHTML);
            });

            // ── Render ──
            const overallGrade = scoreToGrade(weightedScore);
            document.getElementById('rc-title').innerHTML =
                `Report Card <span class="rc-overall-grade" style="color:${overallGrade.color}">${overallGrade.letter}</span>`;

            const gradesEl = document.getElementById('rc-grades-grid');
            gradesEl.innerHTML = categories.map(cat => {
                const g = scoreToGrade(cat.score);
                return `<div class="rc-grade-card">
                    <div class="rc-grade-top">
                        <span class="rc-cat-icon">${cat.icon}</span>
                        <span class="rc-cat-label">${cat.label}</span>
                        <span class="rc-grade-letter" style="color:${g.color}">${g.letter}</span>
                    </div>
                    <div class="rc-bar-track"><div class="rc-bar-fill" style="width:${cat.score}%; background:${g.color};"></div></div>
                    <div class="rc-cat-desc">${cat.desc}</div>
                </div>`;
            }).join('');

            document.getElementById('rc-traits-row').innerHTML = traits.length
                ? traits.map(t => `<span class="rc-trait-chip">${t.icon} ${t.name}</span>`).join('')
                : `<span class="rc-no-traits">No series traits detected.</span>`;

            document.getElementById('rc-scouting').textContent = report;

            // Recommendations — structured, actionable fixes from the IQ engine
            const recsList = document.getElementById('rc-recs-list');
            const recsSection = document.getElementById('rc-recs-section');
            if (recsList) {
                if (recommendations.length) {
                    recsList.innerHTML = recommendations.map(r => `
                        <div class="rc-rec-row rc-rec-${r.kind}">
                            <span class="rc-rec-tag">${r.label}</span>
                            <span class="rc-rec-text">${r.fix}</span>
                        </div>`).join('');
                    if (recsSection) recsSection.style.display = '';
                } else {
                    recsList.innerHTML = `<div class="rc-rec-clean">No major construction changes needed — this roster is well-built as-is.</div>`;
                    if (recsSection) recsSection.style.display = '';
                }
            }

            document.getElementById('rc-synergies-list').innerHTML = synCards.length
                ? synCards.map(s => `<div class="rc-syn-row">${s}</div>`).join('')
                : `<div class="rc-no-syn">No active synergies — consider archetype combinations for bonus wins.</div>`;

            document.getElementById('report-card-overlay').style.display = 'flex';
            document.querySelector('.rc-modal').scrollTop = 0;
            document.querySelector('.rc-close-btn').focus();
            if (typeof playSound === 'function') playSound('draft');
        }

        function closeReportCard() {
            document.getElementById('report-card-overlay').style.display = 'none';
            document.getElementById('report-card-btn').focus();
        }
        

        // ── Roster ────────────────────────────────────────────────────
        const POS_NAMES = { PG: 'point guard', SG: 'shooting guard', SF: 'small forward', PF: 'power forward', C: 'center' };
        function renderRoster() {
            // Refreshing into Roulette: keep its first paint until conference.js restores the run.
            if (document.documentElement.hasAttribute('data-boot')) return;
            const count = Object.values(roster).filter(Boolean).length;
            document.getElementById('pick-error').hidden = true;
            document.getElementById('draft-count').textContent = count + ' / 5';
            const container = document.getElementById('roster');
            container.innerHTML = '';
            // Roulette Veteran mode is "names and seasons only" until the fifth pick.
            const vetBlind = !!window.CONFERENCE_MODE && document.body.classList.contains('veteran-blind') && count < 5;
            ['PG', 'SG', 'SF', 'PF', 'C'].forEach(pos => {
                const p = roster[pos];
                if (p) {
                    container.innerHTML += `
                        <div class="slot filled line-card" style="${Broadcast.kit(p)}" data-team="${p.teamKey}" data-pos="${pos}">
                            ${Broadcast.identity(p,pos,isCasualMode || vetBlind)}
                            ${vetBlind ? '' : Broadcast.stats(p,{usage:!isCasualMode})}
                            ${window.CONFERENCE_MODE ? '' : `<div class="line-footer">
                                <strong>$${p.cost}</strong>
                                <button type="button" onclick="dropPlayer('${pos}'); event.stopPropagation();" aria-label="Drop ${p.name}">Drop</button>
                            </div>`}
                        </div>
                    `;
                } else {
                    container.innerHTML += `
                        <div class="slot" onclick="openDraft('${pos}')" data-pos="${pos}" role="button" tabindex="0" aria-label="Draft a ${POS_NAMES[pos]}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openDraft('${pos}');}">
                            <div class="pos-badge">${pos}</div>
                            ${Broadcast.positionMap(pos)}
                            <span class="av av-empty" aria-hidden="true">+</span>
                            <div class="slot-main">
                                <div class="slot-name">${POS_NAMES[pos]}</div>
                                <div class="slot-sub">Draft player</div>
                            </div>
                        </div>
                    `;
                }
            });
        }

        function openDraft(pos) {
            // Conference Roulette drives drafting through its own spin flow.
            // Conference Roulette: clicking a spot reveals that position's pool
            // from the current spin (handled in conference.js; the Spin button rolls).
            if (window.CONFERENCE_MODE) { if (window.__confOpenPos) window.__confOpenPos(pos); return; }
            document.getElementById('pick-error').hidden = true;
            activePos = pos;
            document.getElementById('draft-section').style.display = 'block';
            document.getElementById('drafting-pos').innerText = pos;
            if (!rerollsUsed[pos]) rerollsUsed[pos] = 0;
            rollDraftPool();
            updateRerollBtn();
            if (activePos) {
                placeDraftOnBoard();
                document.querySelector('#draft-section .draft-header button').focus({preventScroll:true});
                if (!document.getElementById('draft-section').classList.contains('on-board'))
                    document.getElementById('draft-section').scrollIntoView({block:'nearest'});
            }
        }

        // Laptops: deal the picker straight onto the roster (as Roulette does in
        // conference.js placeOnBoard): same box, columns and gap as the five
        // slots, so the heading, scoreboard and roster never move. The bar goes above the cards. Phones keep
        // the bottom sheet (CSS, max-width 860px).
        function placeDraftOnBoard() {
            const ds = document.getElementById('draft-section');
            ds.classList.remove('on-board');
            if (ds.style.display !== 'block' || matchMedia('(max-width:860px)').matches) return;
            const view = document.getElementById('builder-view').getBoundingClientRect();
            const slots = Array.from(document.querySelectorAll('#roster .slot[data-pos]'));
            if (slots.length !== 5) return;
            const r = slots.map(s => s.getBoundingClientRect());
            ds.style.setProperty('--board-x', (r[0].left - view.left) + 'px');
            ds.style.setProperty('--board-y', (r[0].top - view.top) + 'px');
            ds.style.setProperty('--board-w', (r[4].right - r[0].left) + 'px');
            ds.style.setProperty('--board-gap', Math.max(0, r[1].left - r[0].right) + 'px');
            ds.classList.add('on-board');
            ds.style.setProperty('--board-h', boardCardHeight(ds.querySelector('.draft-header'), r[0]) + 'px');
        }
        // Card height for a picker on the board: as tall as a slot, or a little less
        // when the bar above the cards would push them past the end of the page.
        function boardCardHeight(bar, slot) {
            const end = document.getElementById('team-panel').getBoundingClientRect().bottom;
            return Math.round(Math.min(slot.height, end - (slot.top + bar.offsetHeight + 10)));
        }
        addEventListener('resize', placeDraftOnBoard);

        function showSkeletons(count = 6) {
            const draftGrid = document.getElementById('draft-grid');
            draftGrid.innerHTML = Array(count).fill(`
                <div class="skeleton-card">
                    <div class="skel-line short"></div>
                    <div class="skel-line tall medium"></div>
                    <div class="skel-line long"></div>
                    <div class="skel-line short"></div>
                    <div class="skel-btn"></div>
                </div>`).join('');
        }

        function updateRerollBtn() {
            const btn = document.getElementById('reroll-btn');
            if (!btn) return;
            if (!isCasualMode) {
                const used = rerollsUsed[activePos] || 0;
                if (used >= 1) {
                    btn.disabled = true;
                    btn.textContent = 'No Re-rolls Left';
                } else {
                    btn.disabled = false;
                    btn.textContent = 'Re-roll (1 left)';
                }
            } else {
                btn.disabled = false;
                btn.textContent = 'Re-roll';
            }
        }

        // Returns flavor content for a veteran-mode card.
        // No hard stats — just archetype family, era context, and any gauntlet traits.
        function vetCardFlavor(p) {
            // Archetype family → plain-language scouting tier
            const arch = p.arch;
            let tier = '';
            if (/Generational/.test(arch))        tier = 'All-Time Talent';
            else if (/Heliocentric/.test(arch))   tier = 'Franchise Centerpiece';
            else if (/Elite Playmaker/.test(arch)) tier = 'Elite Point Guard';
            else if (/Floor General/.test(arch))  tier = 'System Commander';
            else if (/Secondary Playmaker/.test(arch)) tier = 'Backup Initiator';
            else if (/Elite Shot Creator/.test(arch)) tier = 'Elite Isolation Scorer';
            else if (/Shot Creator/.test(arch))   tier = 'Isolation Scorer';
            else if (/Elite Transition/.test(arch)) tier = 'Transition Maestro';
            else if (/Transition/.test(arch))     tier = 'Transition Engine';
            else if (/Elite Lockdown/.test(arch)) tier = 'Elite Lockdown Defender';
            else if (/Lockdown/.test(arch))       tier = 'Lockdown Defender';
            else if (/Elite 3&D/.test(arch))      tier = 'Elite 3-and-D Wing';
            else if (/3&D/.test(arch))            tier = '3-and-D Wing';
            else if (/Two-Way Anchor/.test(arch)) tier = 'Two-Way Anchor';
            else if (/Elite Off-Ball/.test(arch)) tier = 'Elite Off-Ball Shooter';
            else if (/Off-Ball Sniper/.test(arch)) tier = 'Off-Ball Shooter';
            else if (/Elite Post/.test(arch))     tier = 'Elite Post Scorer';
            else if (/Post Scorer/.test(arch))    tier = 'Post Scorer';
            else if (/Stretch Big/.test(arch))    tier = 'Stretch Big';
            else if (/Elite Enforcer/.test(arch)) tier = 'Elite Enforcer';
            else if (/Enforcer/.test(arch))       tier = 'Enforcer';
            else if (/Elite Rim/.test(arch))      tier = 'Elite Rim Runner';
            else if (/Rim Runner/.test(arch))     tier = 'Rim Runner';
            else if (/Role Player/.test(arch))    tier = 'Role Player';
            else if (/Glue Guy/.test(arch))       tier = 'Glue Guy';
            else                                   tier = arch;

            // Gauntlet traits — only if those sets are loaded
            const traits = [];
            try {
                const k = `${p.name}|${p.eraTeam}`;
                if (typeof TRAIT_IRON_MAN !== 'undefined' && TRAIT_IRON_MAN.has(k))
                    traits.push({ icon: '🔋', label: 'Iron Man' });
                if (typeof TRAIT_ICE !== 'undefined' && TRAIT_ICE.has(k))
                    traits.push({ icon: '🧊', label: 'Ice in Veins' });
                if (typeof TRAIT_BLITZ !== 'undefined' && TRAIT_BLITZ.has(k))
                    traits.push({ icon: '⚡', label: 'Blitz' });
                if (typeof TRAIT_SURVIVALIST !== 'undefined' && TRAIT_SURVIVALIST.has(k))
                    traits.push({ icon: '🛡️', label: 'Survivalist' });
                if (typeof TRAIT_ELITE_IQ !== 'undefined' && TRAIT_ELITE_IQ.has(k))
                    traits.push({ icon: '🧠', label: 'Elite IQ' });
            } catch(e) {}

            const traitHTML = traits.length
                ? `<div class="vet-traits">${traits.map(t =>
                    `<span class="vet-trait-chip">${t.icon} ${t.label}</span>`
                  ).join('')}</div>`
                : `<div class="vet-no-traits">No Gauntlet traits</div>`;

            return `
                <div class="vet-tier-label">${tier}</div>
                <div class="vet-flavor-divider"></div>
                <div class="vet-traits-section">
                    <div class="vet-traits-heading">GAUNTLET TRAITS</div>
                    ${traitHTML}
                </div>`;
        }

        function rollDraftPool(isManual = false) {
            if (isManual) {
                if (!isCasualMode && (rerollsUsed[activePos] || 0) >= 1) return;
                if (activePos) rerollsUsed[activePos] = (rerollsUsed[activePos] || 0) + 1;
                updateRerollBtn();
            }
            showSkeletons(5);
            const posPlayers = db.filter(p => p.positions.includes(activePos));
            
            let currentCost = 0;
            let filledSlots = 0;
            Object.keys(roster).forEach(k => {
                if (roster[k] && k !== activePos) {
                    currentCost += roster[k].cost;
                    filledSlots++;
                }
            });
            const remaining = BUDGET_MAX - currentCost;

            // Exclude players already on the roster (same name, any era)
            const draftedNames = new Set(
                Object.values(roster).filter(Boolean).map(p => p.name)
            );
            let availablePool = posPlayers.filter(p =>
                p.cost <= remaining && !draftedNames.has(p.name)
            );

            if (availablePool.length === 0) {
                const message = document.getElementById('pick-error');
                message.textContent = 'No available ' + POS_NAMES[activePos] + ' fits the $' + remaining + ' left. Drop a player to free up cap space.';
                message.hidden = false;
                // Sit on the top edge of the roster (#builder-view is the positioned parent).
                message.style.top = (document.getElementById('roster').offsetTop) + 'px';
                clearTimeout(message._hideTimer);
                message._hideTimer = setTimeout(function () { message.hidden = true; }, 6000);
                closeDraft();
                return;
            }

            // Shuffle, then dedupe by player name so only one era of each player
            // can appear in the same draft menu (e.g. no '07 Dirk + '11 Dirk together)
            const poolKey = BUDGET_MAX + '|' + ['PG','SG','SF','PF','C'].map(k => k === activePos || !roster[k] ? '' : roster[k].name + roster[k].cost).join(',');
            const cached = dealtPools[activePos];
            if (!isManual && cached && cached.key === poolKey) {
                currentPool = cached.pool;
            } else {
                availablePool.sort(() => 0.5 - Math.random());
                const seenNames = new Set();
                const deduped = availablePool.filter(p => {
                    if (seenNames.has(p.name)) return false;
                    seenNames.add(p.name);
                    return true;
                });
                currentPool = deduped.slice(0, 5).sort((a, b) => a.ovr - b.ovr);
                dealtPools[activePos] = { key: poolKey, pool: currentPool };
            }

            const grid = document.getElementById('draft-grid');
            let html = '';

            currentPool.forEach((p, idx) => {
                const canAfford = p.cost <= remaining;
                html += `
                    <div class="card line-card" style="${Broadcast.kit(p)}" data-team="${p.teamKey}">
                        ${Broadcast.identity(p,activePos,isCasualMode)}
                        ${isCasualMode ? `<div class="vet-flavor">${vetCardFlavor(p)}</div>` : ''}
                        ${Broadcast.stats(p,{usage:!isCasualMode, more:!isCasualMode})}
                        <small class="remaining">$${remaining-p.cost} left · ${p.positions.join(' / ')}</small>
                        <button class="card-draft-btn action-btn" ${canAfford ? '' : 'disabled'} onclick="draftPlayer(${idx})">
                            ${canAfford ? 'Draft' : 'Over cap'} · $${p.cost}
                        </button>
                    </div>
                `;
            });
            grid.innerHTML = html;

            grid.querySelectorAll('.card').forEach((card, i) => {
                card.classList.add('card-enter');
            });

            updateRerollBtn();
        }

        function draftPlayer(poolIndex) {
            roster[activePos] = currentPool[poolIndex];
            const filledPos = activePos;
            closeDraft();
            updateDashboard();
            window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
            (document.querySelector('#roster .slot:not(.filled)') || document.getElementById('report-card-btn')).focus({preventScroll:true});
            // Bounce the newly filled slot
            requestAnimationFrame(() => {
                const slots = document.querySelectorAll('#roster .slot.filled');
                slots.forEach(slot => {
                    const badge = slot.querySelector('.pos-badge');
                    if (badge && badge.textContent.trim() === filledPos) {
                        slot.classList.add('just-filled');
                        setTimeout(() => slot.classList.remove('just-filled'), 400);
                    }
                });
            });
        }

        function dropPlayer(pos) {
            // Find the filled slot for this position and play the shrink-out before clearing
            const slots = document.querySelectorAll('#roster .slot.filled');
            let targetSlot = null;
            slots.forEach(slot => {
                const badge = slot.querySelector('.pos-badge');
                if (badge && badge.textContent.trim() === pos) targetSlot = slot;
            });
            if (targetSlot) {
                targetSlot.classList.add('clearing');
                setTimeout(() => {
                    roster[pos] = null;
                    updateDashboard();
                }, 220);
            } else {
                roster[pos] = null;
                updateDashboard();
            }
        }

        // Leaving the Builder (or swapping its roster for Roulette's): close every
        // sub-panel so nothing is left open behind another mode or on return.
        function leaveBuilderPanels() {
            const ds = document.getElementById('draft-section');
            if (ds && ds.style.display === 'block') { activePos = null; closeDraft(); }
            const pe = document.getElementById('pick-error'); if (pe) pe.hidden = true;
            if (document.getElementById('db-view')?.style.display === 'block') toggleDatabase();
            if (document.getElementById('synergy-guide')?.style.display === 'block') toggleSynergyGuide();
            if (typeof closeBuilderMenu === 'function') closeBuilderMenu();
            if (window.LineupCompare && typeof LineupCompare.cancelSave === 'function') LineupCompare.cancelSave();
            const rc = document.getElementById('report-card-overlay');
            if (rc && rc.style.display !== 'none') closeReportCard();
        }

        function closeDraft() {
            const ds = document.getElementById('draft-section');
            ds.style.display = 'none';
            ds.classList.remove('on-board');
            if (activePos) document.querySelector('#roster [data-pos="'+activePos+'"]')?.focus({preventScroll:true});
            activePos = null;
        }

        updateDashboard();