// ============================================================================
// DIVISION.JS — "Division Roulette" builder edition (82-0 style)
// Loads AFTER script.js. A budget-free variation of the Builder: instead of a
// salary cap, the constraint is a randomly-rolled NBA DIVISION + a specific
// YEAR. You draft one player per slot from every star who played that division
// that season, then get the Builder's usual 82-game projected record + DR.
//
// It reuses the Builder wholesale — db, roster, resetTeam, updateDashboard, and
// the entire win / DR / synergy math. The ONLY hooks into script.js are:
//   • window.DIVISION_MODE          — flag read by rollDraftPool
//   • window.inRolledDivisionPool() — predicate for the rolled pool
//   • window.exitDivisionMode()     — called by setMode when a budget tier is picked
//   • window.setDivisionMode()      — the menu item handler
// Everything else lives in this file, so the four cap editions are untouched.
// ============================================================================

(function () {
    'use strict';

    // ── Era-aware division map ──────────────────────────────────────────────
    // The NBA realigned in 2004-05 (4 divisions → 6); before 1971 there were
    // only two. We resolve per TEAM-SEASON using the year baked into eraTeam, so
    // relocations land correctly: '96 SuperSonics → Pacific (Seattle), '08
    // Hornets → Southwest (New Orleans) while '93 Hornets → Central (Charlotte),
    // '03 Spurs → Midwest but '14 Spurs → Southwest, '64 Royals → the old East.
    function divisionOf(teamKey, y) {
        if (y == null) return null;
        if (y <= 1970) {
            const east = ['Royals', 'Celtics', 'Knicks', '76ers', 'Sixers'];
            return east.indexOf(teamKey) !== -1 ? 'East Division' : 'West Division';
        }
        const six = y >= 2005; // 2004-05 season onward = six divisions
        switch (teamKey) {
            // ── East ──
            case 'Celtics': case 'Knicks': case '76ers': case 'Sixers': case 'Nets':
                return 'Atlantic';
            case 'Raptors':
                return six ? 'Atlantic' : 'Central';
            case 'Bulls': case 'Pistons': case 'Pacers': case 'Cavaliers': case 'Bucks':
                return 'Central';
            case 'Hawks':
                return six ? 'Southeast' : 'Central';
            case 'Heat': case 'Magic': case 'Wizards':
                return six ? 'Southeast' : 'Atlantic';
            case 'Hornets':
                if (y <= 2004) return 'Central';     // Charlotte ('93,'94) + early New Orleans ('03)
                if (y <= 2013) return 'Southwest';   // New Orleans Hornets ('08)
                return 'Southeast';                  // Charlotte reborn ('19)
            case 'Pelicans':
                return 'Southwest';
            // ── West ──
            case 'Lakers': case 'Warriors': case 'Suns': case 'Kings': case 'Clippers':
                return 'Pacific';
            case 'Blazers': case 'Sonics':
                return six ? 'Northwest' : 'Pacific';
            case 'Thunder':
                return 'Northwest';
            case 'Nuggets': case 'Timberwolves': case 'Jazz':
                return six ? 'Northwest' : 'Midwest';
            case 'Spurs': case 'Rockets': case 'Mavericks': case 'Mavs': case 'Grizzlies':
                return six ? 'Southwest' : 'Midwest';
            default:
                return null;
        }
    }

    function yearOf(eraTeam) {
        const m = String(eraTeam || '').match(/'(\d{2})/);
        if (!m) return null;
        const n = parseInt(m[1], 10);
        return n >= 50 ? 1900 + n : 2000 + n;
    }

    // ── Viable-combo index (built from db at runtime, so it self-updates) ─────
    const POS = ['PG', 'SG', 'SF', 'PF', 'C'];
    let combos = [];       // [{div, year, key, byPos, count}]
    let comboMap = {};     // "div|year" -> combo
    let byDivision = {};   // div  -> [year, ...] (viable)

    function buildCombos() {
        if (typeof db === 'undefined' || !Array.isArray(db) || db.length === 0) return false;
        const pool = {};
        db.forEach(function (p) {
            const y = yearOf(p.eraTeam);
            const d = divisionOf(p.teamKey, y);
            if (!d || y == null) return;
            p._divYear = y;       // cache on the player object for the predicate
            p._division = d;
            const k = d + '|' + y;
            if (!pool[k]) pool[k] = { div: d, year: y, key: k, byPos: { PG: [], SG: [], SF: [], PF: [], C: [] } };
            if (pool[k].byPos[p.pos]) pool[k].byPos[p.pos].push(p);
        });
        // A combo is "viable" only if it can field all five positions.
        combos = Object.keys(pool).map(function (k) { return pool[k]; })
            .filter(function (c) { return POS.every(function (pos) { return c.byPos[pos].length > 0; }); });
        comboMap = {}; byDivision = {};
        combos.forEach(function (c) {
            c.count = POS.reduce(function (s, pos) { return s + c.byPos[pos].length; }, 0);
            comboMap[c.key] = c;
            (byDivision[c.div] = byDivision[c.div] || []).push(c.year);
        });
        return combos.length > 0;
    }

    // ── State ──
    let current = null;                                   // active combo
    let reroll = { year: false, division: false };        // each global reroll: one use

    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

    function setCurrent(combo) {
        current = combo;
        // The rolled constraint changed, so clear the roster (old picks may not
        // be eligible anymore). resetTeam also closes any open draft + redraws.
        if (typeof resetTeam === 'function') resetTeam();
        renderBanner();
    }

    function spin() {
        reroll = { year: false, division: false };
        setCurrent(pick(combos));
    }

    function rerollYear() {
        if (reroll.year || !current) return;
        const alts = (byDivision[current.div] || []).filter(function (y) { return y !== current.year; });
        if (!alts.length) return;                          // only one viable season for this division
        reroll.year = true;
        if (typeof playSound === 'function') playSound('reroll');
        setCurrent(comboMap[current.div + '|' + pick(alts)]);
    }

    function rerollDivision() {
        if (reroll.division || !current) return;
        const otherDivs = Object.keys(byDivision).filter(function (d) { return d !== current.div; });
        if (!otherDivs.length) return;
        const newDiv = pick(otherDivs);
        // Keep the year if the new division has it viable; else take a fresh one.
        const years = byDivision[newDiv];
        const year = years.indexOf(current.year) !== -1 ? current.year : pick(years);
        reroll.division = true;
        if (typeof playSound === 'function') playSound('reroll');
        setCurrent(comboMap[newDiv + '|' + year]);
    }

    // Predicate consumed by the patched rollDraftPool in script.js.
    window.inRolledDivisionPool = function (p) {
        return !!current && p._division === current.div && p._divYear === current.year;
    };

    // ── Banner UI ────────────────────────────────────────────────────────────
    function ensureBanner() {
        let b = document.getElementById('division-banner');
        if (b) return b;
        const dash = document.getElementById('main-dash');
        if (!dash || !dash.parentNode) return null;
        b = document.createElement('div');
        b.id = 'division-banner';
        b.className = 'division-banner';
        dash.parentNode.insertBefore(b, dash);     // sits directly above the dashboard
        return b;
    }

    function renderBanner() {
        const b = ensureBanner();
        if (!b || !current) return;
        const yy = "'" + String(current.year).slice(-2);
        const yearAlts = (byDivision[current.div] || []).filter(function (y) { return y !== current.year; }).length;
        const yDisabled = reroll.year || yearAlts === 0;
        const yNote = reroll.year ? ' · used' : (yearAlts === 0 ? ' · only one' : '');
        const dNote = reroll.division ? ' · used' : '';
        b.innerHTML =
            '<div class="db-head">' +
                '<span class="db-kicker">Division Roulette · chase 82&#8209;0</span>' +
                '<div class="db-combo">' +
                    '<span class="db-division">' + current.div + '</span>' +
                    '<span class="db-year">' + yy + '<span class="db-yearfull"> &middot; ' + current.year + '</span></span>' +
                '</div>' +
                '<span class="db-hint">Draft one player per slot from this division&#39;s stars that season — ' +
                    current.count + ' eligible across the five spots.</span>' +
            '</div>' +
            '<div class="db-actions">' +
                '<button class="db-reroll" ' + (yDisabled ? 'disabled ' : '') + 'onclick="window.__divRerollYear()">&#128260; Re&#8209;roll Year' + yNote + '</button>' +
                '<button class="db-reroll" ' + (reroll.division ? 'disabled ' : '') + 'onclick="window.__divRerollDivision()">&#128260; Re&#8209;roll Division' + dNote + '</button>' +
                '<button class="db-respin" onclick="window.__divRespin()">&#8635; New spin</button>' +
            '</div>';
        b.style.display = 'block';
    }

    // ── Mode entry / exit ─────────────────────────────────────────────────────
    window.setDivisionMode = function (btn) {
        if (!combos.length && !buildCombos()) {
            alert('Division Roulette is unavailable: no eligible division-seasons found in the database.');
            return;
        }
        // Mirror setMode's active-state handling for the menu.
        const items = document.querySelectorAll('#builder-menu-panel .builder-menu-item');
        items.forEach(function (el) { el.classList.remove('active'); });
        if (btn) btn.classList.add('active');
        const label = document.getElementById('builder-menu-label');
        if (label) label.innerHTML = 'Division&nbsp;Roulette';

        window.DIVISION_MODE = true;
        document.body.classList.add('division-mode');
        spin();   // picks a viable combo, clears the roster, renders the banner
    };

    window.exitDivisionMode = function () {
        if (!window.DIVISION_MODE) return;
        window.DIVISION_MODE = false;
        document.body.classList.remove('division-mode');
        const b = document.getElementById('division-banner');
        if (b) b.style.display = 'none';
        const label = document.getElementById('builder-menu-label');
        // setMode re-labels for its budget tier right after this, so no need to here.
    };

    // Expose reroll/respin handlers for the banner buttons.
    window.__divRerollYear = rerollYear;
    window.__divRerollDivision = rerollDivision;
    window.__divRespin = spin;

    // Build the combo index once db is ready.
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildCombos);
    } else {
        buildCombos();
    }
})();
