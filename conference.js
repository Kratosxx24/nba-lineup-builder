// ============================================================================
// CONFERENCE.JS — "Dynasty Roulette" builder edition (82-0 run)
// (Internally still named "conference" so the script.js / index.html hooks
//  don't have to change — only the mechanic and the visible copy did.)
//
// Loads AFTER script.js. A budget-free variation of the Builder with a
// roguelike twist: there is no single cap. Instead EACH of the five spots is
// its own spin —
//
//   1. Spin → rolls a random TEAM + DECADE (e.g. "Raptors · 2010s"), shown as a
//      big header. The player pool is NOT shown yet.
//   2. Click into an open spot → reveals ONLY that position's players from that
//      franchise-era (spots the spin can't fill are dimmed). Year-specific —
//      Kawhi '19, DeRozan '17, … pick whichever you want.
//   3. Pick one → that spot LOCKS — no drops.
//   4. Spin again (a fresh team + decade) for the next spot.
//   5. Repeat until all five are locked, then read off the Builder's usual
//      projected 82-game record + Dominance Rating. Can you go 82-0?
//
// Like Gauntlet and Duel, this mode renders its own pool; it reuses the
// Builder only for the shared brain — roster state, renderRoster,
// updateDashboard, and the win / DR / synergy math (all untouched). Hooks
// into script.js are limited to:
//   • window.CONFERENCE_MODE       — flag
//   • window.__confOpenPos(pos)    — openDraft routes empty-slot clicks here
//   • window.exitConferenceMode()  — called by setMode when a budget tier is picked
//   • window.setConferenceMode()   — the menu item handler
// ============================================================================

(function () {
    'use strict';

    const POS = ['PG', 'SG', 'SF', 'PF', 'C'];

    // Some franchises appear under two teamKeys in the data. Canonicalize so a
    // single franchise-decade groups together (and resolves a team color).
    // 'Sonics' → 'Thunder' merges the relocated Seattle/OKC franchise: rolling
    // the franchise in any decade now surfaces BOTH Sonics and Thunder players,
    // since they're one franchise that changed names. (Bullets already carry the
    // 'Wizards' teamKey in the data, so that franchise is merged automatically.)
    const TEAM_ALIAS = { 'Mavs': 'Mavericks', 'Sixers': '76ers', 'Sonics': 'Thunder' };
    function canonTeam(k) { return TEAM_ALIAS[k] || k; }

    // A relocated/renamed franchise should READ as its era-correct name even
    // though it groups under one canonical key. Map: canonical key → [{before
    // year, name}] so a 1990s roll of the OKC franchise shows "SuperSonics" and
    // a 2010s roll shows "Thunder". Color/branding on the combo follows suit.
    const ERA_NAME = {
        'Thunder': [{ before: 2009, label: 'SuperSonics', colorKey: 'Sonics' }],
        'Wizards': [{ before: 1998, label: 'Bullets',     colorKey: 'Wizards' }],
    };
    function eraIdentity(canonKey, decade) {
        const rules = ERA_NAME[canonKey];
        if (rules && decade != null) {
            for (var i = 0; i < rules.length; i++) {
                if (decade < rules[i].before) return rules[i];
            }
        }
        return { label: canonKey, colorKey: canonKey };
    }

    function yearOf(eraTeam) {
        const m = String(eraTeam || '').match(/'(\d{2})/);
        if (!m) return null;
        const n = parseInt(m[1], 10);
        return n >= 50 ? 1900 + n : 2000 + n;
    }
    function decadeOf(year) { return year == null ? null : Math.floor(year / 10) * 10; }
    function decadeLabel(d) { return d + 's'; }
    function teamLabel(k, decade) { return eraIdentity(k, decade).label; }   // era-aware: "SuperSonics" pre-2009, etc.
    function colorFor(teamKey, decade) {
        // With a decade (combo-level): use the era-correct color (Sonics green for
        // a '90s OKC-franchise roll, Thunder blue for a 2010s one).
        // Without a decade (per-player cards): keep the player's OWN teamKey color
        // so a Sonics card stays green even inside a merged Thunder combo.
        if (decade !== undefined) {
            const k = canonTeam(teamKey);
            const colorKey = eraIdentity(k, decade).colorKey;
            return (typeof teamColors !== 'undefined' && (teamColors[colorKey] || teamColors[k] || teamColors[teamKey])) || '#334155';
        }
        return (typeof teamColors !== 'undefined' && (teamColors[teamKey] || teamColors[canonTeam(teamKey)])) || '#334155';
    }
    // Chips carry white text, so a near-white team color (the Nets' #FFFFFF, the
    // Spurs' silver #C4CED4) would wash out and read as a blank disc. Swap any
    // too-light color for a readable graphite grey — on the chips only; pool-card
    // accents keep the true team color.
    function isLightColor(hex) {
        const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
        if (!m) return false;
        const n = parseInt(m[1], 16);
        const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 200;   // ≈ near-white / silver
    }
    function chipColorFor(teamKey) {
        const c = colorFor(teamKey);
        return isLightColor(c) ? '#4b5563' : c;
    }

    // ── Theme-aware readable team color (for the big spinner team name) ────────
    // The team name in the roll banner is painted in its team color. On LIGHT
    // mode (the default) a bright color — Lakers gold, Spurs silver, the Nets'
    // white — would wash out against the near-white banner, so we darken it just
    // enough to stay legible while preserving the hue. On DARK mode we lighten
    // the very dark navies/greens the same way. Pure luminance-contrast math, so
    // every team clears a readable threshold against whichever background is live.
    function _hexToRgb(h) {
        const m = /^#?([0-9a-f]{6})$/i.exec(String(h).trim());
        if (!m) return null;
        const n = parseInt(m[1], 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function _rgbToHex(r, g, b) {
        const c = v => ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2);
        return '#' + c(r) + c(g) + c(b);
    }
    function _relLum(r, g, b) {
        const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    }
    function _contrast(L1, L2) { const a = Math.max(L1, L2), b = Math.min(L1, L2); return (a + 0.05) / (b + 0.05); }
    function readableTeamColor(hex) {
        const rgb = _hexToRgb(hex);
        if (!rgb) return hex;
        const isDark = (typeof document !== 'undefined') &&
            document.documentElement.getAttribute('data-theme') === 'dark';
        // Banner background: ~#FFFFFF on light, ~#14141c (surface) on dark.
        const bgL = isDark ? _relLum(0x14, 0x14, 0x1c) : _relLum(255, 255, 255);
        const target = isDark ? [255, 255, 255] : [0, 0, 0];   // lighten on dark, darken on light
        const MIN = 3.2;
        if (_contrast(_relLum(rgb[0], rgb[1], rgb[2]), bgL) >= MIN) return _rgbToHex(rgb[0], rgb[1], rgb[2]);
        // Binary-search the smallest mix toward target that clears the threshold.
        let lo = 0, hi = 1, best = target.slice();
        for (let i = 0; i < 20; i++) {
            const t = (lo + hi) / 2;
            const c = [rgb[0] + (target[0] - rgb[0]) * t, rgb[1] + (target[1] - rgb[1]) * t, rgb[2] + (target[2] - rgb[2]) * t];
            if (_contrast(_relLum(c[0], c[1], c[2]), bgL) >= MIN) { hi = t; best = c; } else { lo = t; }
        }
        return _rgbToHex(best[0], best[1], best[2]);
    }

    // ── Team-decade index, built from db at runtime ───────────────────────────
    let combos = [];   // [{teamKey(canonical), decade, players:[...]}]
    function build() {
        if (typeof db === 'undefined' || !Array.isArray(db) || db.length === 0) return false;
        const pool = {};
        db.forEach(function (p) {
            const y = yearOf(p.eraTeam), d = decadeOf(y), tk = canonTeam(p.teamKey);
            if (d == null || !tk) return;
            p._cy = y; p._team = tk; p._decade = d;        // cache on the player
            const k = tk + '|' + d;
            if (!pool[k]) pool[k] = { teamKey: tk, decade: d, players: [] };
            pool[k].players.push(p);
        });
        combos = Object.keys(pool).map(function (k) { return pool[k]; });
        return combos.length > 0;
    }

    // ── State ──
    let spin = null;        // {teamKey, decade} of the pending spin
    let spinCombo = null;   // the rolled team-decade combo
    let avail = [];         // open positions this spin can actually fill
    let viewPos = null;     // optional position filter on the shown pool (null = all)
    let pool = [];          // players currently shown (what __confPick indexes into)
    let awaiting = false;   // a spin has been rolled, not yet resolved into a pick
    // ── Veteran Mode (the "82-0 on hard" board) ──
    // Chosen BEFORE a run starts. When on: the draft cards show ONLY name + year
    // (no OVR, archetype, stats or flavor) AND the board order is shuffled instead
    // of OVR-sorted, so you can't just take the top card — you have to know your
    // hoops. Persists across New Run within a Dynasty session.
    let veteranMode = false;

    // Deterministic shuffle so a given spin+position always lays its board out the
    // same way (re-opening a spot, hopping chips, or a re-render never reshuffles
    // and makes the cards jump). Seeded off the spin's team+decade+slot.
    function _vetHash(s) {
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }
    function _vetShuffle(arr, seedStr) {
        const a = arr.slice();
        let seed = _vetHash(seedStr);
        const rnd = function () {
            seed = (seed + 0x6D2B79F5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(rnd() * (i + 1));
            const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
        }
        return a;
    }
    // Mirror Veteran Mode onto a body class so the DRAFTED roster slots (rendered by
    // script.js's renderRoster, which doesn't know about veteranMode) stay blind too —
    // OVR / archetype / usage are hidden via CSS for the whole run, not just on the
    // pool cards. Only active while actually in Dynasty Roulette.
    function syncVetClass() {
        const on = !!(window.CONFERENCE_MODE && veteranMode);
        document.body.classList.toggle('veteran-blind', on);
        // The payoff: once all five slots are locked, drop the blindfold on the roster
        // so every OVR (and archetype/usage) pops in. openPositions() tracks the live
        // roster, so New Run / Restart clears it back to hidden automatically.
        document.body.classList.toggle('veteran-revealed', on && openPositions().length === 0);
    }
    // Two global re-rolls for the WHOLE run (not per pick): one team switch
    // (keep the decade, new team) and one decade re-roll (keep the team).
    let usedTeamReroll = false;
    let usedDecadeReroll = false;

    function openPositions() { return POS.filter(function (p) { return !roster[p]; }); }
    function usedNames() {
        return new Set(Object.keys(roster)
            .map(function (k) { return roster[k]; })
            .filter(Boolean)
            .map(function (p) { return p.name; }));
    }
    function eligibleAny(combo, open, used) {
        // does this team-decade have ANY unused player at ANY open position?
        return combo.players.some(function (p) {
            var posArr = p.positions && p.positions.length ? p.positions : [p.pos];
            return !used.has(p.name) && posArr.some(function (pos) { return open.indexOf(pos) !== -1; });
        });
    }
    // Unused players from a combo that fill an open spot (optionally one position).
    // A player with multiple positions (e.g. PG/SF) is cloned into one entry per
    // eligible position so they appear in every slot they can fill.
    function eligiblePlayers(combo, open, used, onlyPos) {
        var out = [];
        combo.players.forEach(function (p) {
            if (used.has(p.name)) return;
            var posArr = p.positions && p.positions.length ? p.positions : [p.pos];
            posArr.forEach(function (pos) {
                if (open.indexOf(pos) === -1) return;
                if (onlyPos && pos !== onlyPos) return;
                // Clone the player with this specific slot position so the card
                // drafts into the correct slot and displays the right pos badge.
                out.push(Object.assign({}, p, { pos: pos }));
            });
        });
        out.sort(function (a, b) { return b.ovr - a.ovr; });
        return out;
    }

    // Trim the display pool: at most 5 cards, and no more than 3 versions of the
    // same player (different seasons OK — 4+ of one name is a no-fly). Highest
    // OVR wins the slots since the source list is already OVR-sorted.
    function capPool(list) {
        const perName = {}; const out = [];
        for (var i = 0; i < list.length && out.length < 5; i++) {
            const nm = list[i].name;
            const n = perName[nm] || 0;
            if (n >= 3) continue;
            perName[nm] = n + 1;
            out.push(list[i]);
        }
        return out;
    }

    function findCombo(teamKey, decade) {
        for (var i = 0; i < combos.length; i++) {
            if (combos[i].teamKey === teamKey && combos[i].decade === decade) return combos[i];
        }
        return null;
    }
    function teamSwitchOptions() {          // same decade, different team, still viable
        if (!spin) return [];
        const open = openPositions(), used = usedNames();
        return combos.filter(function (c) {
            return c.decade === spin.decade && c.teamKey !== spin.teamKey && eligibleAny(c, open, used);
        });
    }
    function decadeRerollOptions() {        // same team, different decade, still viable
        if (!spin) return [];
        const open = openPositions(), used = usedNames();
        return combos.filter(function (c) {
            return c.teamKey === spin.teamKey && c.decade !== spin.decade && eligibleAny(c, open, used);
        });
    }

    // Apply a specific team-decade combo as the current spin: recompute which
    // open spots it can fill, drop any open pool, and re-render. The pool is NOT
    // shown yet — the player clicks a highlighted slot to reveal that position.
    function applySpin(combo) {
        const open = openPositions(), used = usedNames();
        spin = { teamKey: combo.teamKey, decade: combo.decade };
        spinCombo = combo;
        displayCombo = { teamKey: combo.teamKey, decade: combo.decade };   // stays up top after the pick
        avail = open.filter(function (pos) {
            return combo.players.some(function (p) {
                if (used.has(p.name)) return false;
                var posArr = p.positions && p.positions.length ? p.positions : [p.pos];
                return posArr.indexOf(pos) !== -1;
            });
        });
        viewPos = null; pool = [];
        restoreRoster();   // clear any open pool overlay; show highlighted slots
        renderBanner();   // big header + slot highlights
    }

    // ── The spin: slot-machine roll through team+decade combos, then land ─────
    let spinning = false;
    // The team+decade shown big in the banner while idle (before a spin and
    // after a pick). Starts as a placeholder, then tracks the last roll.
    let displayCombo = { teamKey: 'Lakers', decade: 1960 };

    // Render the banner mid-roll: big team+decade flashing, no buttons.
    function renderSpinning(teamKey, decade) {
        const b = ensureBanner();
        if (!b) return;
        b.innerHTML =
            '<span class="cb-kicker">🎲 Dynasty Roulette · 82&#8209;0 run</span>' +
            '<div class="cb-roll cb-roll-spinning">' +
                '<span class="cb-roll-conf" style="color:' + readableTeamColor(colorFor(teamKey, decade)) + ';">' + teamLabel(teamKey, decade) + '</span>' +
                '<span class="cb-roll-year">' + decadeLabel(decade) + '</span>' +
            '</div>' +
            '<div class="cb-roll-sub">Rolling a team &amp; decade\u2026</div>';
        b.style.display = 'block';
    }

    // A deliberately oversized flash pool — every team crossed with a wide decade
    // range (1950s–2020s) — used ONLY for the visual scan, never for the landing.
    // The reel always lands on a real, viable combo; this just makes the roll LOOK
    // like it's scanning a ton of teams + decades even when the roster constraints
    // leave only one or two that can actually be filled.
    let flashAll = null;
    function flashPoolAll() {
        if (flashAll) return flashAll;
        const teams = {};
        combos.forEach(function (c) { teams[c.teamKey] = 1; });
        const teamList = Object.keys(teams);
        if (!teamList.length) return combos.slice();
        const decades = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
        const out = [];
        teamList.forEach(function (t) {
            decades.forEach(function (d) { out.push({ teamKey: t, decade: d }); });
        });
        flashAll = out;
        return out;
    }

    // Reusable slot-machine reel. axis: 'both' | 'team' | 'decade' — which part
    // flashes (the other axis is held to `chosen`). Slower, longer roll with a
    // ticker on every step, decelerating into the landing.
    function spinReel(chosen, flashPool, axis, onLand) {
        if (!flashPool || !flashPool.length) { onLand(); return; }
        spinning = true;
        if (typeof playSound === 'function') playSound('reroll');
        let step = 0;
        const totalSteps = 30;
        function flash() {
            if (step >= totalSteps) {
                spinning = false;
                onLand();
                if (typeof playSound === 'function') playSound('draft');
                return;
            }
            const r  = flashPool[Math.floor(Math.random() * flashPool.length)];
            const tk = (axis === 'decade') ? chosen.teamKey : r.teamKey;
            const dc = (axis === 'team')   ? chosen.decade  : r.decade;
            renderSpinning(tk, dc);
            if (typeof playSound === 'function') playSound('tick');
            step++;
            // Ease-out: fast early flicker (~30ms) growing to ~120ms so it slows
            // into the landing — same step count as original, tighter total time.
            const delay = 43 + Math.pow(step / totalSteps, 2.4) * 129; // tuned to ~2500ms total
            setTimeout(flash, delay);
        }
        flash();
    }

    // ── Decade weighting: how OFTEN each decade comes up on the reel ──────────
    // The landing used to be a uniform pick over every fillable team-decade, so a
    // decade's odds were just "how many franchises have a combo there" — which made
    // the deep-vintage eras show up far more than anyone actually wants to draft
    // from. These weights are RELATIVE likelihood multipliers per decade (1.0 =
    // neutral); the reel still only lands on combos that can actually fill an open
    // spot, this just biases WHICH of them. Tune freely — raise a number to see that
    // decade more, drop it to see it less. 0 would retire a decade from the spin
    // entirely (it stays draftable everywhere else in the app).
    const DECADE_WEIGHT = {
        1950: 0.10, 1960: 0.15, 1970: 0.35, 1980: 1.00,
        1990: 1.35, 2000: 1.35, 2010: 1.30, 2020: 1.20
    };
    function decadeWeight(d) {
        const w = DECADE_WEIGHT[d];
        return (typeof w === 'number' && w >= 0) ? w : 1.0;   // unlisted decade = neutral
    }
    // Weighted random pick over a combo list. Falls back to a uniform pick if every
    // candidate happens to sit in a zero-weight decade, so a spin can never dead-end.
    function pickWeighted(list) {
        if (!list.length) return null;
        let total = 0;
        for (var i = 0; i < list.length; i++) total += decadeWeight(list[i].decade);
        if (total <= 0) return list[Math.floor(Math.random() * list.length)];
        let r = Math.random() * total;
        for (var j = 0; j < list.length; j++) {
            r -= decadeWeight(list[j].decade);
            if (r <= 0) return list[j];
        }
        return list[list.length - 1];
    }

    function doSpin() {
        if (spinning) return;                          // mid-roll — ignore
        if (awaiting) { renderBanner(); return; }      // already rolled — pick first
        const open = openPositions();
        if (!open.length) { renderBanner(); return; }
        const used = usedNames();
        const fillable = combos.filter(function (c) { return eligibleAny(c, open, used); });
        if (!fillable.length) { renderBanner(); return; }

        const chosen = pickWeighted(fillable);
        spinReel(chosen, flashPoolAll(), 'both', function () {
            awaiting = true;
            applySpin(chosen);                          // land on it + reveal slots
        });
    }

    // ── Global re-rolls (ONE each per run, shared across all five picks) ───────
    function rerollTeam() {             // keep the decade, spin only the team
        if (spinning || usedTeamReroll || !awaiting) return;
        const opts = teamSwitchOptions();
        if (!opts.length) return;
        usedTeamReroll = true;
        const chosen = opts[Math.floor(Math.random() * opts.length)];
        spinReel(chosen, flashPoolAll(), 'team', function () { applySpin(chosen); });
    }
    function rerollDecade() {           // keep the team, spin only the decade
        if (spinning || usedDecadeReroll || !awaiting) return;
        const opts = decadeRerollOptions();
        if (!opts.length) return;
        usedDecadeReroll = true;
        const chosen = pickWeighted(opts);   // same era bias as the main spin
        spinReel(chosen, flashPoolAll(), 'decade', function () { applySpin(chosen); });
    }
    // Renders one re-roll button reflecting its used / available state.
    function rerollButton(kind) {
        const isTeam = kind === 'team';
        const label = isTeam ? 'Switch Team' : 'Re-roll Decade';
        if (isTeam ? usedTeamReroll : usedDecadeReroll)
            return '<button class="cb-reroll" disabled>\u2713 ' + label + ' used</button>';
        const viable = isTeam ? (teamSwitchOptions().length > 0) : (decadeRerollOptions().length > 0);
        const fn = isTeam ? 'window.__confRerollConf()' : 'window.__confRerollYear()';
        if (!viable) return '<button class="cb-reroll" disabled title="No alternative for this roll">\uD83D\uDD04 ' + label + '</button>';
        return '<button class="cb-reroll" onclick="' + fn + '">\uD83D\uDD04 ' + label + '</button>';
    }

    // ── Click an open slot → reveal ONLY that position's players ──────────────
    function openPos(pos) {
        if (!awaiting || avail.indexOf(pos) === -1) return;   // not rolled, or this spin can't fill that spot
        viewPos = pos;
        showPanel();
    }

    // ── Small team-colored chip for a drafted player — keeps the lineup
    //    visible (for fit) while the pool overlay covers the slots ─────────────
    function chipInitials(name) {
        const parts = String(name).replace(/[^A-Za-z .'\-]/g, '').split(/\s+/).filter(Boolean);
        if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        return String(name).slice(0, 2).toUpperCase();
    }
    function chipRowHTML() {
        return POS.map(function (pos) {
            const p = roster[pos];
            if (p) {
                return '<div class="conf-chip filled" title="' + p.name + ' \u2014 ' + p.eraTeam + '" style="background:' + chipColorFor(p.teamKey) + ';">' +
                    '<span class="conf-chip-init">' + chipInitials(p.name) + '</span>' +
                    '<span class="conf-chip-pos">' + pos + '</span>' +
                    '</div>';
            }
            const isAvail = awaiting && avail.indexOf(pos) !== -1;
            const isCur = pos === viewPos;
            const cls = 'conf-chip empty' + (isCur ? ' current' : '') + (isAvail ? ' avail' : ' dim');
            const click = (isAvail && !isCur) ? ' onclick="window.__confSwitchPos(\'' + pos + '\')"' : '';
            return '<div class="' + cls + '"' + click + ' title="' + pos + (isAvail ? ' \u2014 available this spin' : ' \u2014 not this spin') + '">' +
                '<span class="conf-chip-init">' + pos + '</span></div>';
        }).join('');
    }

    // ── Draft pool rendered IN PLACE over the roster slots (Gauntlet-style), so
    //    it never grows the page. The current lineup shows as chips above it;
    //    closing brings the full-name roster cards back. ───────────────────────
    function draftTitleInner() {
        return 'Drafting <b>' + viewPos + '</b>' +
            '<span class="conf-draft-sub" style="color:' + readableTeamColor(colorFor(spin.teamKey, spin.decade)) + ';"> \u00b7 ' + teamLabel(spin.teamKey, spin.decade) + ' ' + decadeLabel(spin.decade) + '</span>';
    }
    function headHTML() {
        return '<div class="conf-draft-head">' +
            '<span class="conf-draft-title">' + draftTitleInner() + '</span>' +
            '<div class="conf-chip-row">' + chipRowHTML() + '</div>' +
            '<button class="conf-draft-close" title="Back to spots" onclick="window.__confCloseDraft()">\u2715</button>' +
            '</div>';
    }
    function bodyHTML() {
        // 1–4 options: that many columns, each width-capped and centered (no
        // stretching). Exactly 5: go full 5-wide, shrinking to hold one row.
        const n = pool.length;
        const gridStyle = (n >= 5)
            ? 'grid-template-columns:repeat(5,minmax(0,1fr));'
            : 'grid-template-columns:repeat(' + Math.max(1, n) + ',minmax(0,232px));justify-content:center;';
        return pool.length
            ? '<div class="conf-pool-grid draft-grid" style="' + gridStyle + '">' + pool.map(cardHTML).join('') + '</div>'
            : '<div class="cb-empty">No remaining ' + viewPos + ' players from this roll. Close and spin again, or use a re-roll.</div>';
    }
    function animateCards(scope) {
        scope.querySelectorAll('.card').forEach(function (c) { c.classList.add('card-enter'); });
    }

    function showPanel() {
        if (!spin || !viewPos) return;
        const rosterEl = document.getElementById('roster');
        if (!rosterEl) return;
        const open = openPositions(), used = usedNames();
        // Same five players either way (capPool still takes the top of the OVR-sorted
        // list); Veteran Mode only scrambles the DISPLAY order so rank isn't given away.
        pool = capPool(eligiblePlayers(spinCombo, open, used, viewPos));
        if (veteranMode && spin) {
            pool = _vetShuffle(pool, spin.teamKey + '|' + spin.decade + '|' + viewPos);
        }

        // Smooth in-place update when the overlay is already mounted: patch only
        // the title, chip row, and pool grid so hopping between chips doesn't
        // re-slide the whole panel. Safe now because (a) clearDraftOverlay() tears
        // the overlay node out whenever it drops conf-drafting, so an overlay can
        // never outlive the class, and (b) we re-assert the class here regardless,
        // so #roster can never fall back to its collapsed grid layout.
        const overlay = rosterEl.querySelector('.conf-draft-overlay');
        if (overlay) {
            rosterEl.classList.add('conf-drafting');
            const titleEl = overlay.querySelector('.conf-draft-title');
            if (titleEl) titleEl.innerHTML = draftTitleInner();
            const chipRow = overlay.querySelector('.conf-chip-row');
            if (chipRow) chipRow.innerHTML = chipRowHTML();
            const oldBody = overlay.querySelector('.conf-pool-grid, .cb-empty');
            const holder = document.createElement('div');
            holder.innerHTML = bodyHTML();
            const newBody = holder.firstChild;
            if (newBody) {
                if (oldBody) overlay.replaceChild(newBody, oldBody);
                else overlay.appendChild(newBody);
            }
            animateCards(overlay);
            return;
        }

        rosterEl.classList.add('conf-drafting');
        rosterEl.innerHTML = '<div class="conf-draft-overlay">' + headHTML() + bodyHTML() + '</div>';
        animateCards(rosterEl);
    }

    // ── Close the overlay, bring the full roster cards back (no stat re-roll) ──
    function clearDraftOverlay() {
        const rosterEl = document.getElementById('roster');
        if (!rosterEl) return;
        rosterEl.style.minHeight = '';
        rosterEl.classList.remove('conf-drafting');
        // Pull the overlay node out together with the class so the two can never
        // get out of sync. (Every caller repaints #roster synchronously right
        // after — renderRoster / updateDashboard / mode switch — so no visible
        // gap.) This is what makes the smooth in-place patch in showPanel safe:
        // an overlay can no longer outlive conf-drafting and collapse the layout.
        const ov = rosterEl.querySelector('.conf-draft-overlay');
        if (ov) ov.remove();
    }
    function restoreRoster() {
        clearDraftOverlay();
        if (typeof renderRoster === 'function') renderRoster();
        else if (typeof updateDashboard === 'function') updateDashboard();
        markSlots();
    }
    function switchPos(pos) {
        if (!awaiting || avail.indexOf(pos) === -1) return;
        viewPos = pos;
        showPanel();
    }

    // ── Pool card (own render, mirrors the Builder's look) ─────────────────────
    function cardHTML(p, i) {
        const tColor = colorFor(p.teamKey);
        // Veteran Mode: a fuller "scouting card" — a team-colored medallion, the name,
        // the era, and the RAW box score (PPG/RPG/APG + USG/TS). Deliberately NO OVR,
        // OFF, DEF or archetype: you read the production and know the player yourself.
        // Those ratings are revealed on the roster once all five are locked.
        if (veteranMode) {
            const initials = (typeof chipInitials === 'function') ? chipInitials(p.name) : String(p.name).slice(0, 2).toUpperCase();
            const num = (v) => (v == null || v === '' ? '—' : v);
            // The medallion prints WHITE initials on the team color, so it needs the
            // same near-white guard the chips use — otherwise the Nets (#FFFFFF) and
            // the Spurs (silver) render as a blank disc with invisible letters. The
            // card's border-top keeps the TRUE team color; only the disc is swapped.
            const medColor = (typeof chipColorFor === 'function') ? chipColorFor(p.teamKey) : tColor;
            return '' +
                '<div class="card veteran-card vet-blind" style="border-top-color:' + tColor + ';" data-team="' + p.teamKey + '">' +
                    '<div class="vet-medallion" style="background:' + medColor + ';">' + initials + '</div>' +
                    '<div class="vet-name">' + p.name + '</div>' +
                    '<div class="vet-era">' + p.eraTeam + '</div>' +
                    '<div class="vet-boxscore">' +
                        '<div class="vet-bs"><span class="vet-bs-n">' + num(p.ppg) + '</span><span class="vet-bs-l">PPG</span></div>' +
                        '<div class="vet-bs"><span class="vet-bs-n">' + num(p.rpg) + '</span><span class="vet-bs-l">RPG</span></div>' +
                        '<div class="vet-bs"><span class="vet-bs-n">' + num(p.apg) + '</span><span class="vet-bs-l">APG</span></div>' +
                    '</div>' +
                    '<div class="vet-substats"><span>USG ' + num(p.usg) + '%</span><span>TS ' + num(p.ts) + '%</span></div>' +
                    '<button class="card-draft-btn action-btn" onclick="window.__confPick(' + i + ')">Draft into ' + p.pos + '</button>' +
                '</div>';
        }
        const archClass = 'arch-' + p.arch.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const ovrCls = (typeof ovrClass === 'function') ? ovrClass(p.ovr) : '';
        const casual = (typeof isCasualMode !== 'undefined' && isCasualMode);
        const flavor = (casual && typeof vetCardFlavor === 'function') ? vetCardFlavor(p) : '';
        return '' +
            '<div class="card' + (casual ? ' veteran-card' : '') + '" style="border-top-color:' + tColor + ';" data-team="' + p.teamKey + '">' +
                '<div class="card-top-section">' +
                    '<div class="card-name-row">' +
                        '<div class="card-team">' + p.eraTeam + '</div>' +
                        '<div class="card-name">' + p.name + '</div>' +
                    '</div>' +
                    (casual ? '' : '<span class="card-ovr ' + ovrCls + '">OVR ' + p.ovr + '</span>') +
                '</div>' +
                '<div class="card-cost-row">' +
                    '<span class="conf-pos-badge">' + (function() {
                        // Build full eligibility tag, slot position first.
                        // e.g. LeBron drafted into PF slot → "PF / SF / PG"
                        var allPos = (p.positions && p.positions.length) ? p.positions.slice() : [p.pos];
                        // Put the slot position (p.pos) first, then the rest
                        var rest = allPos.filter(function(x) { return x !== p.pos; });
                        return [p.pos].concat(rest).join(' / ');
                    })() + '</span>' +
                    (casual ? '' : '<div class="arch-badge ' + archClass + '">' + p.arch + '</div>') +
                '</div>' +
                (casual
                    ? '<div class="vet-flavor">' + flavor + '</div>'
                    : '<div class="card-stats">' +
                        '<div class="stat-row"><span>PPG:</span><strong>' + p.ppg + '</strong></div>' +
                        '<div class="stat-row"><span>RPG:</span><strong>' + p.rpg + '</strong></div>' +
                        '<div class="stat-row"><span>APG:</span><strong>' + p.apg + '</strong></div>' +
                        '<div class="stat-row vet-stat-row"><span>USG:</span><strong>' + p.usg + '%</strong></div>' +
                        '<div class="stat-row vet-stat-row"><span>TS%:</span><strong>' + p.ts + '%</strong></div>' +
                        '<div class="stat-row vet-stat-row"><span>WS/48:</span><strong>' + p.ws.toFixed(3) + '</strong></div>' +
                        '<div class="stat-row vet-stat-row"><span>OFF:</span><strong>' + p.off + '</strong></div>' +
                        '<div class="stat-row vet-stat-row"><span>DEF:</span><strong>' + p.def + '</strong></div>' +
                      '</div>') +
                '<button class="card-draft-btn action-btn" onclick="window.__confPick(' + i + ')">Draft into ' + p.pos + '</button>' +
            '</div>';
    }

    // Replace #record-display with a fresh clone so script.js's _rollVal WeakMap
    // loses the old reference — guaranteeing the next rollStat call starts from 0.
    // Called before the final updateDashboard and on every run restart so the win
    // ticker always counts up from "0-82" rather than from the previous total.
    function resetRecordEl() {
        const el = document.getElementById('record-display');
        if (!el || !el.parentNode) return;
        const fresh = el.cloneNode(false);   // attributes only, no children
        fresh.textContent = '0-82';
        el.parentNode.replaceChild(fresh, el);
    }

    // ── Resolve a pick ─────────────────────────────────────────────────────────
    function pickPlayer(i) {
        const p = pool[i];
        if (!p) return;
        roster[p.pos] = p;
        awaiting = false; spin = null; spinCombo = null; avail = []; pool = []; viewPos = null;
        clearDraftOverlay();
        // On the 5th pick, reset the record element so the win counter always
        // rolls up from 0 (not from the last run's total).
        if (openPositions().length === 0) resetRecordEl();
        if (typeof updateDashboard === 'function') updateDashboard();   // recompute + re-render roster (full names)
        if (typeof playSound === 'function') playSound('draft');
        renderBanner();
        if (openPositions().length === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ── Slot state: highlight spots this spin can fill, dim the rest ───────────
    function markSlots() {
        document.querySelectorAll('#roster .slot').forEach(function (s) {
            s.classList.remove('conf-avail', 'conf-dim');
            if (!window.CONFERENCE_MODE || s.classList.contains('filled')) return;
            const pos = s.getAttribute('data-pos');
            if (awaiting && avail.indexOf(pos) !== -1) s.classList.add('conf-avail');
            else s.classList.add('conf-dim');   // idle (spin first) or unavailable this spin
        });
    }

    // ── Banner ─────────────────────────────────────────────────────────────────
    function ensureBanner() {
        let b = document.getElementById('conf-banner');
        if (b) return b;
        // Anchor on the roster: the dashboard now lives in the Team panel below it.
        const anchor = document.getElementById('roster') || document.getElementById('main-dash');
        if (!anchor || !anchor.parentNode) return null;
        b = document.createElement('div');
        b.id = 'conf-banner';
        b.className = 'conf-banner';
        anchor.parentNode.insertBefore(b, anchor);
        return b;
    }
    function renderBanner() {
        const b = ensureBanner();
        if (!b) { markSlots(); return; }
        syncVetClass();
        const locked = 5 - openPositions().length;
        const kicker = '<span class="cb-kicker">🎲 Dynasty Roulette · 82&#8209;0 run' +
            (veteranMode ? ' · <span class="cb-vet-flag">🎖 VETERAN</span>' : '') + '</span>';
        // Veteran-mode toggle, offered only before the run starts (nothing locked yet).
        // The button sits inline in the actions row NEXT TO Spin; the descriptor sits
        // on its own centered line below.
        const vetBtn = (locked === 0)
            ? '<button class="cb-vet-toggle' + (veteranMode ? ' on' : '') + '" onclick="window.__confToggleVet()" ' +
                'title="Hide OVRs, archetypes and stats and shuffle the board — draft on pure ball knowledge">' +
                '<span class="cb-vet-dot"></span>🎖 Veteran Mode: <b>' + (veteranMode ? 'ON' : 'OFF') + '</b>' +
              '</button>'
            : '';
        const vetDesc = (locked === 0)
            ? '<div class="cb-vet-desc">' + (veteranMode
                ? 'Names &amp; year only, board shuffled. No OVRs, no stats — pure hoops IQ.'
                : 'Turn on for a blind board: name &amp; year only, shuffled order.') + '</div>'
            : '';
        const restart = '<button class="cb-respin" onclick="window.__confRestart()">↻ ' + (locked === 5 ? 'New run' : 'Restart') + '</button>';
        let html;
        if (locked === 5) {
            const rec0 = document.getElementById('record-display');
            const seed = rec0 ? rec0.textContent : '\u2014';
            html = kicker +
                '<div class="cb-record-wrap">' +
                    '<div class="cb-record-val" id="cb-record-val">' + seed + '</div>' +
                    '<div class="cb-record-lbl">Projected Record</div>' +
                '</div>' +
                '<div class="cb-actions">' + restart + '</div>';
        } else if (awaiting) {
            html = kicker +
                '<div class="cb-roll">' +
                    '<span class="cb-roll-conf" style="color:' + readableTeamColor(colorFor(spin.teamKey, spin.decade)) + ';">' + teamLabel(spin.teamKey, spin.decade) + '</span>' +
                    '<span class="cb-roll-year">' + decadeLabel(spin.decade) + '</span>' +
                '</div>' +
                '<div class="cb-actions cb-actions-roll">' +
                    rerollButton('team') + rerollButton('decade') + restart +
                    '<span class="cb-avail">open: ' + (avail.length ? avail.join(' · ') : '\u2014') + '</span>' +
                    '<span class="cb-prog">' + locked + '/5 locked</span>' +
                '</div>';
        } else {
            const dc = displayCombo;
            const teamLine = dc
                ? '<div class="cb-roll cb-roll-idle">' +
                    '<span class="cb-roll-conf" style="color:' + readableTeamColor(colorFor(dc.teamKey, dc.decade)) + ';">' + teamLabel(dc.teamKey, dc.decade) + '</span>' +
                    '<span class="cb-roll-year">' + decadeLabel(dc.decade) + '</span>' +
                  '</div>'
                : '';
            const sub = locked
                ? '<div class="cb-roll-sub">Hit spin for your next team + decade. <span class="cb-prog">' + locked + '/5 locked</span></div>'
                : '<div class="cb-roll-sub">Each spin lands a team + decade — then you draft from that franchise era. Hit spin to roll.</div>';
            html = kicker + teamLine + sub +
                '<div class="cb-actions">' +
                    '<button class="cb-spin" onclick="window.__confSpin()">🎲 Spin' + (locked ? ' for next spot' : '') + '</button>' +
                    vetBtn +
                    (locked ? restart : '') +
                '</div>' +
                vetDesc;
        }
        b.innerHTML = html;
        b.style.display = 'block';
        markSlots();
        if (locked === 5) mirrorRecord();
    }

    // The Builder's projected record (#record-display) rolls up over ~1.5s after
    // the final pick. Mirror it into the banner's record slot frame-by-frame so
    // the top card counts in lockstep and lands on the exact final value — even
    // though the dashboard's own record box is hidden in Dynasty mode.
    let recordMirrorRAF = null;
    function mirrorRecord() {
        if (recordMirrorRAF) { cancelAnimationFrame(recordMirrorRAF); recordMirrorRAF = null; }
        const start = performance.now();
        function tick(now) {
            const src = document.getElementById('record-display');
            const dst = document.getElementById('cb-record-val');
            if (!src || !dst) { recordMirrorRAF = null; return; }
            dst.textContent = src.textContent;
            if (src.style.color) dst.style.color = src.style.color;
            recordMirrorRAF = (now - start < 1800) ? requestAnimationFrame(tick) : null;
        }
        recordMirrorRAF = requestAnimationFrame(tick);
    }

    // ── Compact app-mode switch (top-right, Dynasty only) ─────────────────────
    // The big mode bar is hidden in Dynasty to reclaim vertical space; this pins
    // a small switcher in the corner so the other apps stay one tap away.
    function ensureModeSwitch() {
        let m = document.getElementById('conf-mode-switch');
        if (m) return m;
        m = document.createElement('div');
        m.id = 'conf-mode-switch';
        m.innerHTML =
            '<button onclick="window.__confGoMode(\'builder\')">Lineup Builder</button>' +
            '<button onclick="window.__confGoMode(\'gauntlet\')">Gauntlet</button>' +
            '<button onclick="window.__confGoMode(\'duel\')">Draft Duel</button>';
        document.body.appendChild(m);
        return m;
    }
    // Leaving Dynasty for another app: drop the conference state cleanly first.
    window.__confGoMode = function (mode) {
        if (mode === 'builder') {
            // Return to the normal Lineup Builder. Triggering a budget item runs
            // setMode (which exits Dynasty, resets, and re-syncs the menu label).
            const item = document.querySelector('#builder-menu-panel .builder-menu-item[data-bm-short*="Normal"]')
                       || document.querySelector('#builder-menu-panel .builder-menu-item');
            if (item) { item.click(); return; }
        }
        if (window.exitConferenceMode) window.exitConferenceMode();
        if (typeof switchAppMode === 'function') switchAppMode(mode);
    };

    // ── Enter / exit / restart ───────────────────────────────────────────────
    function restart() {
        awaiting = false; spin = null; spinCombo = null; avail = []; pool = []; viewPos = null;
        usedTeamReroll = false; usedDecadeReroll = false;   // re-rolls refresh only on a new run
        displayCombo = { teamKey: 'Lakers', decade: 1960 };  // placeholder team on the bar until first spin
        clearDraftOverlay();
        resetRecordEl();   // drop the old _rollVal entry so next completion starts from 0
        if (typeof resetTeam === 'function') resetTeam();   // clears roster + closes draft + redraws dash
        renderBanner();
    }
    window.setConferenceMode = function (btn) {
        if (!combos.length && !build()) {
            alert('Dynasty Roulette is unavailable: no players found in the database.');
            return;
        }
        document.querySelectorAll('#builder-menu-panel .builder-menu-item').forEach(function (el) { el.classList.remove('active'); });
        if (btn) btn.classList.add('active');
        const label = document.getElementById('builder-menu-label');
        if (label) label.innerHTML = 'Dynasty&nbsp;Roulette';
        window.CONFERENCE_MODE = true;
        document.body.classList.add('conference-mode');
        ensureModeSwitch();
        restart();
    };
    window.exitConferenceMode = function () {
        if (!window.CONFERENCE_MODE) return;
        window.CONFERENCE_MODE = false;
        document.body.classList.remove('conference-mode');
        document.body.classList.remove('veteran-blind');   // stop hiding OVRs outside Dynasty
        awaiting = false; spin = null; spinCombo = null; avail = []; pool = []; viewPos = null;
        clearDraftOverlay();
        markSlots();   // strips the conf-avail / conf-dim classes
        const b = document.getElementById('conf-banner');
        if (b) b.style.display = 'none';
    };

    window.__confSpin = doSpin;
    window.__confOpenPos = openPos;
    window.__confPick = pickPlayer;
    window.__confSwitchPos = switchPos;
    window.__confCloseDraft = restoreRoster;
    window.__confRestart = restart;
    // Flip Veteran Mode — allowed only before the run starts (nothing locked yet),
    // so the board can't change rules mid-draft. Repaints the banner to reflect it.
    window.__confToggleVet = function () {
        if (5 - openPositions().length !== 0) return;   // run already underway
        veteranMode = !veteranMode;
        syncVetClass();
        renderBanner();
    };
    window.__confRerollConf = rerollTeam;       // hook name kept; now "Switch Team"
    window.__confRerollYear = rerollDecade;     // hook name kept; now "Re-roll Decade"

    // ── Keep the builder's shared Database / Synergy-guide panels Dynasty-safe ──
    // Those toggles (in script.js) are used by every mode. On CLOSE they rebuild
    // the roster via updateDashboard and pin an inline `display:grid` on #roster —
    // neither of which knows about Dynasty's rolled slot states (conf-avail /
    // conf-dim) or its block-layout draft overlay. Left alone, closing a panel
    // wiped the availability markers and the stale inline grid squished the next
    // draft overlay into a single cell. We wrap the toggles so that, in Dynasty
    // mode and only when a panel was just closed (roster shown again), we drop the
    // inline display, clear the drafting flag, and re-mark the slots.
    function confResyncSlots() {
        const rosterEl = document.getElementById('roster');
        if (rosterEl) {
            rosterEl.style.display = '';                  // let CSS own the layout again (kills the inline grid)
            rosterEl.classList.remove('conf-drafting');   // back on the slot view, not the overlay
        }
        markSlots();                                      // restore conf-avail / conf-dim for the current spin
    }
    function wrapPanelToggle(name) {
        const orig = window[name];
        if (typeof orig !== 'function') return;
        window[name] = function () {
            const ret = orig.apply(this, arguments);
            // Resync only when the panel was CLOSED (the toggle shows the roster:
            // its display is no longer 'none'); skip on open so we don't unhide it.
            if (window.CONFERENCE_MODE) {
                const rosterEl = document.getElementById('roster');
                if (rosterEl && rosterEl.style.display !== 'none') confResyncSlots();
            }
            return ret;
        };
    }
    wrapPanelToggle('toggleDatabase');
    wrapPanelToggle('toggleSynergyGuide');

    // When the user flips light/dark mid-run, the spinner team-name color is
    // computed for the old background. Watch data-theme on <html> and re-render
    // the banner so the color recomputes for the live theme. Self-contained —
    // no edit to the theme toggle in index.html required.
    if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
        const _themeObs = new MutationObserver(function () {
            if (window.CONFERENCE_MODE && !spinning) renderBanner();
        });
        _themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', build);
    } else {
        build();
    }
})();
