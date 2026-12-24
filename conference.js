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
    // 'Royals' → 'Kings' is the same kind of merge (Cincinnati became Kansas City).
    const TEAM_ALIAS = { 'Mavs': 'Mavericks', 'Sixers': '76ers', 'Sonics': 'Thunder', 'Royals': 'Kings' };
    function canonTeam(k) { return TEAM_ALIAS[k] || k; }

    // A relocated/renamed franchise READS as the names its players in that decade
    // actually wore, even though it groups under one canonical key: the 1970s
    // Clippers roll as "Braves / Clippers", the 1990s Wizards as "Bullets /
    // Wizards". Built from the data in build(), oldest name first.
    const NAME_VARIANT = { 'Mavs': 'Mavericks', 'Sixers': '76ers', 'Cavs': 'Cavaliers', 'Sonics': 'SuperSonics', 'Trail Blazers': 'Blazers' };
    const NAME_COLOR = { 'SuperSonics': 'Sonics', 'Royals': 'Royals' };   // old names with their own kit
    const eraNames = {};   // 'Clippers|1970' -> ['Braves', 'Clippers']
    function eraIdentity(canonKey, decade) {
        const names = eraNames[canonKey + '|' + decade] || [canonKey];
        return { label: names.join(' / '), colorKey: NAME_COLOR[names[0]] || canonKey };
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
    function longName(label) { return label.indexOf('/') === -1 ? '' : ' cb-roll-long'; }   // two-name rolls shrink on phones
    function tintRoll(el, combo) {
        const key = eraIdentity(combo.teamKey, combo.decade).colorKey;
        const [wash, trim] = Broadcast.palette(key);
        el.style.setProperty('--wash', wash);
        el.style.setProperty('--trim', trim);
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
        combos.forEach(function (c) {
            const names = [];
            c.players.slice().sort(function (a, b) { return a._cy - b._cy; }).forEach(function (p) {
                const raw = teamPart(p.eraTeam), name = NAME_VARIANT[raw] || raw;
                if (names.indexOf(name) === -1) names.push(name);
            });
            eraNames[c.teamKey + '|' + c.decade] = names;
        });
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
    // Team-decades already landed on this run, so none comes up twice.
    let rolled = [];
    function comboKey(c) { return c.teamKey + '|' + c.decade; }
    // Drops combos already seen, unless that would leave nothing to land on.
    function freshOnly(list) {
        const fresh = list.filter(function (c) { return rolled.indexOf(comboKey(c)) === -1; });
        return fresh.length ? fresh : list;
    }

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

    // Trim the display pool: at most 5 cards. Every different player gets a card
    // (their best season) before anyone gets a second one; leftover cards go to
    // extra seasons, up to 3 per player. The source list is OVR-sorted and the
    // result keeps that order.
    function capPool(list) {
        const perName = {}; const keep = new Set();
        list.forEach(function (p) {
            if (keep.size >= 5 || perName[p.name]) return;
            perName[p.name] = 1;
            keep.add(p);
        });
        list.forEach(function (p) {
            if (keep.size >= 5 || keep.has(p) || perName[p.name] >= 3) return;
            perName[p.name]++;
            keep.add(p);
        });
        return list.filter(function (p) { return keep.has(p); });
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

    function fillableSpots(combo, open, used) {
        return open.filter(function (pos) { return eligibleAny(combo, [pos], used); });
    }

    // Apply a specific team-decade combo as the current spin: recompute which
    // open spots it can fill, drop any open pool, and re-render. The pool is NOT
    // shown yet — the player clicks a highlighted slot to reveal that position.
    function applySpin(combo) {
        const open = openPositions(), used = usedNames();
        spin = { teamKey: combo.teamKey, decade: combo.decade };
        spinCombo = combo;
        if (rolled.indexOf(comboKey(combo)) === -1) rolled.push(comboKey(combo));
        displayCombo = { teamKey: combo.teamKey, decade: combo.decade };   // stays up top after the pick
        avail = fillableSpots(combo, open, used);
        viewPos = null; pool = [];
        restoreRoster();   // clear any open pool overlay; show highlighted slots
        renderBanner();
        document.getElementById('announcement').textContent = teamLabel(spin.teamKey,spin.decade) + ' ' + decadeLabel(spin.decade) + '. Choose ' + avail.join(', ');
        document.querySelector('#roster .conf-avail')?.focus({preventScroll:true});
    }

    // ── The spin: slot-machine roll through team+decade combos, then land ─────
    let spinning = false;
    let reelTimer;
    // The team+decade shown big in the banner while idle (before a spin and
    // after a pick). Starts as a placeholder, then tracks the last roll.
    let displayCombo = { teamKey: 'Lakers', decade: 1960 };

    // Render the banner mid-roll: big team+decade flashing, no buttons.
    function renderSpinning(teamKey, decade) {
        const b = ensureBanner();
        if (!b) return;
        b.innerHTML =
            '<span class="cb-kicker">Dynasty Roulette · Rolling</span>' +
            '<h1 class="cb-roll cb-roll-spinning' + longName(teamLabel(teamKey, decade)) + '">' +
                '<span class="cb-roll-conf">' + teamLabel(teamKey, decade) + '</span> ' +
                '<span class="cb-roll-year">' + decadeLabel(decade) + '</span>' +
            '</h1>' +
            '<div class="cb-roll-sub">Rolling a team &amp; decade\u2026</div>' +
            '<div class="cb-actions"><button class="cb-spin" disabled>Spinning\u2026</button></div>';
        // Flash each team's colors as the reel passes it, not just on the landing.
        tintRoll(b, { teamKey: teamKey, decade: decade });
        b.classList.add('has-roll', 'is-rolling');
        b.style.display = '';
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
    let pendingLand = null;   // the landing of a reel in flight (run at once if Roulette is left mid-spin)
    function spinReel(chosen, flashPool, axis, onLand) {
        if (!flashPool || !flashPool.length) { onLand(); return; }
        spinning = true;
        pendingLand = onLand;
        saveRun(chosen);   // the result is already decided: a refresh mid-spin keeps it
        markSlots();
        if (typeof playSound === 'function') playSound('reroll');
        let step = 0;
        const totalSteps = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 30;
        function flash() {
            if (step >= totalSteps) {
                spinning = false;
                pendingLand = null;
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
            reelTimer = setTimeout(flash, delay);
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

        const chosen = pickWeighted(freshOnly(fillable));
        spinReel(chosen, flashPoolAll(), 'both', function () {
            awaiting = true;
            applySpin(chosen);                          // land on it + reveal slots
        });
    }

    // ── Global re-rolls (ONE each per run, shared across all five picks) ───────
    function rerollTeam() {             // keep the decade, spin only the team
        if (spinning || usedTeamReroll || !awaiting) return;
        const opts = freshOnly(teamSwitchOptions());
        if (!opts.length) return;
        usedTeamReroll = true;
        const chosen = opts[Math.floor(Math.random() * opts.length)];
        spinReel(chosen, flashPoolAll(), 'team', function () { applySpin(chosen); });
    }
    function rerollDecade() {           // keep the team, spin only the decade
        if (spinning || usedDecadeReroll || !awaiting) return;
        const opts = freshOnly(decadeRerollOptions());
        if (!opts.length) return;
        usedDecadeReroll = true;
        const chosen = pickWeighted(opts);   // same era bias as the main spin
        spinReel(chosen, flashPoolAll(), 'decade', function () { applySpin(chosen); });
    }
    // Renders one re-roll button reflecting its used / available state.
    function rerollButton(kind) {
        const isTeam = kind === 'team';
        const label = isTeam ? 'Change team' : 'Change decade';
        if (isTeam ? usedTeamReroll : usedDecadeReroll)
            return '<button class="cb-reroll" disabled>\u2713 ' + label + ' used</button>';
        const viable = isTeam ? (teamSwitchOptions().length > 0) : (decadeRerollOptions().length > 0);
        const fn = isTeam ? 'window.__confRerollConf()' : 'window.__confRerollYear()';
        if (!viable) return '<button class="cb-reroll" disabled title="No alternative for this roll">↻ ' + label + '</button>';
        return '<button class="cb-reroll" onclick="' + fn + '">↻ ' + label + '</button>';
    }

    // ── Click an open slot → reveal ONLY that position's players ──────────────
    function openPos(pos) {
        if (spinning || !awaiting || avail.indexOf(pos) === -1) return;   // not rolled, or this spin can't fill that spot
        viewPos = pos;
        showPanel();
    }

    function headHTML() {
        // On laptops the picks cover the roster, so the bar lists who is locked.
        const locked = POS.filter(pos => roster[pos]).map(pos => `<span><b>${pos}</b> ${roster[pos].name}</span>`).join('');
        const positions = avail.map(pos =>
            `<button type="button" aria-pressed="${pos === viewPos}" aria-label="${POS_NAMES[pos]}"
                onclick="window.__confSwitchPos('${pos}')">${pos}</button>`).join('');
        return `<header class="roll-head">
            <div><strong id="roll-team">${teamLabel(spin.teamKey, spin.decade)} · ${decadeLabel(spin.decade)}</strong>
            <div id="roll-position" aria-live="polite">Draft a ${POS_NAMES[viewPos]}</div></div>
            <div class="roll-switch" role="group" aria-label="Available positions">${positions}</div>
            ${locked ? `<div class="roll-locked" aria-label="Already locked">${locked}</div>` : ''}
            <button type="button" class="roll-close" aria-label="Back to roster" onclick="window.__confCloseDraft()">×</button>
        </header>`;
    }
    function bodyHTML() {
        // 1–4 options: that many columns, each width-capped and centered (no
        // stretching). Exactly 5: go full 5-wide, shrinking to hold one row.
        const n = pool.length;
        const gridStyle = (n >= 5)
            ? 'grid-template-columns:repeat(5,minmax(0,1fr));'
            : 'grid-template-columns:repeat(' + Math.max(1, n) + ',minmax(0,265px));justify-content:center;';
        return pool.length
            ? '<div class="conf-pool-grid draft-grid" style="--picks:' + n + ';' + gridStyle + '">' + pool.map(cardHTML).join('') + '</div>'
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

        // Keep the original board mounted. A modal dialog also makes the reel
        // inert while choosing, so a stray click cannot spend a reroll.
        let overlay = rosterEl.querySelector('dialog.roll-overlay');
        if (!overlay) {
            overlay = document.createElement('dialog');
            overlay.className = 'roll-overlay';
            overlay.setAttribute('aria-labelledby', 'roll-team roll-position');
            overlay.addEventListener('cancel', event => {
                event.preventDefault();
                window.__confCloseDraft();
            });
            overlay.addEventListener('click', event => {
                if (event.target === overlay) window.__confCloseDraft();
            });
            rosterEl.append(overlay);
        }
        tintRoll(overlay, spin);
        overlay.innerHTML = headHTML() + bodyHTML();
        if (!overlay.open) {
            // Bring the five slots into view so the picks can be dealt on top of them.
            rosterEl.querySelector('.slot[data-pos]')?.scrollIntoView({block:'nearest',behavior:'instant'});
            overlay.showModal();
        }
        placeOnBoard(overlay);
        overlay.scrollTop = 0;
        animateCards(overlay);
        overlay.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    }

    // Deal the picks straight onto the roster: pin the picker to the box the five
    // slots occupy, same columns and gap. The team bar comes first, then the cards,
    // reaching down over the action buttons (hidden while picking), so nothing
    // covers the banner or scoreboard. Only when the slots sit in one row with room
    // for that; otherwise it stays a centered picker (bar on top there too).
    function placeOnBoard(overlay) {
        overlay.classList.remove('on-board');
        if (matchMedia('(max-width:860px)').matches) return;
        const slots = Array.from(document.querySelectorAll('#roster .slot[data-pos]'))
            .filter(function (s) { return !overlay.contains(s); });
        if (slots.length !== 5) return;
        const r = slots.map(function (s) { return s.getBoundingClientRect(); });
        const oneRow = r.every(function (b) { return Math.abs(b.top - r[0].top) < 2; });
        if (!oneRow || r[0].top < 0 || r[4].bottom > innerHeight - 84) return;
        overlay.style.setProperty('--board-x', r[0].left + 'px');
        overlay.style.setProperty('--board-y', r[0].top + 'px');
        overlay.style.setProperty('--board-w', (r[4].right - r[0].left) + 'px');
        overlay.style.setProperty('--board-gap', Math.max(0, r[1].left - r[0].right) + 'px');
        overlay.classList.add('on-board');
        overlay.style.setProperty('--board-h', boardCardHeight(overlay.querySelector('.roll-head'), r[0]) + 'px');
    }
    addEventListener('resize', function () {
        const overlay = document.querySelector('#roster dialog.roll-overlay[open]');
        if (overlay) placeOnBoard(overlay);
    });

    function clearDraftOverlay() {
        const overlay = document.querySelector('#roster dialog.roll-overlay');
        if (!overlay) return;
        overlay.close();
        overlay.remove();
    }
    function restoreRoster() {
        clearDraftOverlay();
        if (typeof renderRoster === 'function') renderRoster();
        else if (typeof updateDashboard === 'function') updateDashboard();
        markSlots();
    }
    function switchPos(pos) {
        if (spinning || !awaiting || avail.indexOf(pos) === -1) return;
        viewPos = pos;
        showPanel();
    }


    function cardHTML(p, i) {
        const positions = [p.pos, ...(p.positions || []).filter(x => x !== p.pos)];
        const blind = veteranMode || isCasualMode;
        return `<div class="card line-card" style="${Broadcast.kit(p)}">
            ${Broadcast.identity(p, veteranMode ? p.pos : positions.join(' / '), blind)}
            ${veteranMode ? '' : isCasualMode ? `<div class="vet-flavor">${vetCardFlavor(p)}</div>` : ''}
            ${veteranMode ? '' : Broadcast.stats(p, {usage: !isCasualMode, more: !isCasualMode})}
            <button class="card-draft-btn action-btn" onclick="window.__confPick(${i})">Draft into ${p.pos}</button>
        </div>`;
    }

    // Reset the counter without detaching the scoreboard's observer.
    function resetRecordEl() {
        const el = document.getElementById('record-display');
        cancelAnimationFrame(_rollFrame.get(el));
        _rollVal.delete(el);
        el.textContent = '0-82';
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
        document.querySelector('#roster [data-pos="' + p.pos + '"]')?.classList.add('just-filled');
        document.getElementById('announcement').textContent = p.name + ' locked at ' + p.pos;
        (document.querySelector('#conf-banner .cb-spin') || document.getElementById('report-card-btn')).focus({preventScroll:true});
        document.querySelector('#conf-banner')?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }

    // ── Slot state: highlight spots this spin can fill, dim the rest ───────────
    function markSlots() {
        document.querySelectorAll('#roster .slot').forEach(function (s) {
            s.classList.remove('conf-avail', 'conf-dim');
            if (!window.CONFERENCE_MODE || s.classList.contains('filled')) return;
            const valid = !spinning && awaiting && avail.includes(s.dataset.pos);
            if (valid) tintRoll(s, spin);
            else {
                s.style.removeProperty('--wash');
                s.style.removeProperty('--trim');
            }
            s.tabIndex = valid ? 0 : -1;
            s.setAttribute('aria-disabled', String(!valid));
            const sub = s.querySelector('.slot-sub');
            if (sub) sub.textContent = valid ? 'Choose position' : awaiting && !spinning ? 'Unavailable' : 'Open';

            if (valid) s.classList.add('conf-avail');
            else s.classList.add('conf-dim');   // idle (spin first) or unavailable this spin
        });
    }

    // ── Banner ─────────────────────────────────────────────────────────────────
    function ensureBanner() {
        let b = document.getElementById('conf-banner');
        if (b) return b;
        // The banner heads the mode, above the scoreboard and the roster.
        const anchor = document.getElementById('score-strip') || document.getElementById('roster');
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
        const dc = awaiting ? spin : displayCombo;
        b.dataset.era = String(dc.decade);
        b.dataset.team = dc.teamKey;
        const franchise = teamLabel(dc.teamKey,dc.decade);
        tintRoll(b, dc);
        b.classList.toggle('has-roll', awaiting || locked > 0);
        b.classList.remove('is-rolling');
        const restart = '<button class="cb-respin" onclick="window.__confAskRestart(this)">' + (locked === 5 ? 'New run' : 'Restart run') + '</button>';
        const status = `<span class="cb-kicker">Dynasty Roulette · ${locked}/5${veteranMode?' · Veteran':''}</span>`;
        const roll = `<h1 class="cb-roll${longName(franchise)}"><span class="cb-roll-conf">${franchise}</span> <span class="cb-roll-year">${decadeLabel(dc.decade)}</span></h1>`;
        let html;
        // Every state renders the same rows (kicker, h1, sub-line, actions) in the
        // same fixed-height box, so the board below never moves.
        if (locked === 5) {
            html = status + '<h1 class="cb-roll">Five locked</h1><div class="cb-roll-sub">Last roll · ' + franchise + ' ' + decadeLabel(dc.decade) +
                '</div><div class="cb-actions">' + restart + '</div>';
        } else if (awaiting) {
            html = status + roll + '<div class="cb-roll-sub">Choose a position · ' + avail.join(' / ') + '</div>' +
                '<div class="cb-actions cb-actions-roll">' + rerollButton('team') + rerollButton('decade') + restart + '</div>';
        } else {
            const veteran = `<button class="cb-vet-toggle" aria-pressed="${veteranMode}" onclick="window.__confToggleVet()">Veteran mode · ${veteranMode?'On':'Off'}</button>`;
            const hint = locked ? 'Last roll · ' + franchise + ' ' + decadeLabel(dc.decade)
                : veteranMode ? 'Shuffled picks. Names and seasons only.' : 'Spin a team and decade. Lock one player per spin.';
            html = status + '<h1 class="cb-roll">' + (locked ? 'Next pick' : 'Spin a dynasty') + '</h1>' +
                '<div class="cb-roll-sub">' + hint + '</div><div class="cb-actions">' +
                '<button class="cb-spin" onclick="window.__confSpin()">Spin</button>' + (locked ? restart : veteran) + '</div>';
        }
        b.innerHTML = html;
        b.style.display = '';
        markSlots();
        saveRun();   // every state change repaints the banner, so this is the one save point
    }

    // ── Saved run: survives a refresh ──────────────────────────────────────────
    // The run is kept in localStorage; a per-tab flag records that Roulette was the
    // open mode, so a refresh returns to it while a new visit still opens the
    // Builder. Only names are stored. Everything is looked up in the player data
    // again on load, so an old or edited save can't put anything else on the page.
    const RUN_KEY = 'nba-roulette-run', OPEN_KEY = 'nba-roulette-open';
    function saveRun(landing) {
        if (!window.CONFERENCE_MODE) return;
        const picks = {};
        POS.forEach(function (pos) { if (roster[pos]) picks[pos] = [roster[pos].name, roster[pos].eraTeam]; });
        const pending = landing || (awaiting ? spin : null);
        try {
            sessionStorage.setItem(OPEN_KEY, '1');
            localStorage.setItem(RUN_KEY, JSON.stringify({ v: 1, picks: picks,
                spin: pending && comboKey(pending), last: comboKey(displayCombo), rolled: rolled,
                team: usedTeamReroll, decade: usedDecadeReroll, veteran: veteranMode, shell: landing ? null : bannerShell() }));
        } catch (e) {}   // private mode or full storage: play on, just unsaved
    }
    // What the banner says right now, so index.html can paint it on a refresh
    // before this file has loaded. Left out mid-spin: that would give away the roll.
    function bannerShell() {
        const b = document.getElementById('conf-banner');
        const text = function (sel) { const el = b && b.querySelector(sel); return el ? el.textContent : ''; };
        const rolled = b && b.classList.contains('has-roll');
        return { kicker: text('.cb-kicker'), title: text('.cb-roll'), sub: text('.cb-roll-sub'), choosing: awaiting,
            wash: rolled ? b.style.getPropertyValue('--wash') : '', trim: rolled ? b.style.getPropertyValue('--trim') : '' };
    }
    function loadRun() {
        let s = null;
        try { s = JSON.parse(localStorage.getItem(RUN_KEY)); } catch (e) {}
        if (!s || s.v !== 1) return;
        const byKey = function (k) { return combos.find(function (c) { return comboKey(c) === k; }) || null; };
        const five = {}, used = new Set();
        POS.forEach(function (pos) {
            const id = s.picks && s.picks[pos];
            const p = Array.isArray(id) && db.find(function (x) { return x.name === id[0] && x.eraTeam === id[1]; });
            const can = p && (p.positions && p.positions.length ? p.positions : [p.pos]).indexOf(pos) !== -1;
            if (!can || used.has(p.name)) return;
            used.add(p.name);
            five[pos] = Object.assign({}, p, { pos: pos });
        });
        const open = POS.filter(function (pos) { return !five[pos]; });
        let combo = byKey(s.spin);
        const spots = combo ? fillableSpots(combo, open, used) : [];
        if (!spots.length) combo = null;
        const last = combo || byKey(s.last);
        veteranMode = s.veteran === true;
        runSaved = { roster: five, awaiting: !!combo, spin: combo && { teamKey: combo.teamKey, decade: combo.decade },
            spinCombo: combo, avail: spots,
            displayCombo: last ? { teamKey: last.teamKey, decade: last.decade } : displayCombo,
            usedTeamReroll: s.team === true, usedDecadeReroll: s.decade === true,
            rolled: (Array.isArray(s.rolled) ? s.rolled : []).filter(byKey) };
        if (combo && runSaved.rolled.indexOf(comboKey(combo)) === -1) runSaved.rolled.push(comboKey(combo));
    }

    // Navigation for builds that use the separate mode switch.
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
    // Leaving Dynasty for another app. exitConferenceMode parks the run and puts
    // the Builder's own five and cap back, so every exit path behaves the same.
    window.__confGoMode = function (mode) {
        if (window.exitConferenceMode) window.exitConferenceMode();
        if (typeof switchAppMode === 'function') switchAppMode(mode);
    };

    // ── Each mode keeps its own roster ─────────────────────────────────────────
    // Builder and Roulette share script.js's `roster` object (renderRoster and the
    // dashboard read it), so entering Roulette parks the Builder's five and cap,
    // and leaving parks the Roulette run. Each is restored exactly on return.
    let builderSaved = null;   // { roster, budget, item } while Roulette runs
    let runSaved = null;       // a Roulette run that was left, resumed on return
    function copyRoster() { const o = {}; POS.forEach(function (k) { o[k] = roster[k]; }); return o; }
    function putRoster(o) { POS.forEach(function (k) { roster[k] = (o && o[k]) || null; }); }
    function syncBudgetMenu(item) {
        document.querySelectorAll('#builder-menu-panel .builder-menu-item').forEach(function (el) { el.classList.toggle('active', el === item); });
        if (typeof syncMenuChecks === 'function') syncMenuChecks();
    }

    // ── Enter / exit / restart ───────────────────────────────────────────────
    // Restart run asks first: one press arms the button for a few seconds, a second
    // press restarts. The short delay keeps a double-click from doing both. A
    // finished run (New run) or one with nothing to lose starts over at once.
    const RESTART_ARMED_MS = 4000, RESTART_GUARD_MS = 400;
    function askRestart(btn) {
        if (openPositions().length === 0) { restart(); focusSpin(); return; }
        const armed = +btn.dataset.armedAt || 0;
        if (armed) {
            if (Date.now() - armed >= RESTART_GUARD_MS) { restart(); focusSpin(); }
            return;
        }
        btn.dataset.armedAt = String(Date.now());
        btn.classList.add('is-armed');
        btn.textContent = 'Tap again to restart';
        document.getElementById('announcement').textContent = 'This clears your picks. Press again to restart.';
        setTimeout(function () {
            if (!btn.isConnected) return;
            delete btn.dataset.armedAt;
            btn.classList.remove('is-armed');
            btn.textContent = 'Restart run';
        }, RESTART_ARMED_MS);
    }
    function focusSpin() { document.querySelector('#conf-banner .cb-spin')?.focus({preventScroll:true}); }
    function restart() {
        rolled = [];
        awaiting = false; spin = null; spinCombo = null; avail = []; pool = []; viewPos = null;
        usedTeamReroll = false; usedDecadeReroll = false;   // re-rolls refresh only on a new run
        displayCombo = { teamKey: 'Lakers', decade: 1960 };  // placeholder team on the bar until first spin
        clearDraftOverlay();
        resetRecordEl();   // drop the old _rollVal entry so next completion starts from 0
        if (typeof resetTeam === 'function') resetTeam();   // clears roster + closes draft + redraws dash
        renderBanner();
    }
    window.setConferenceMode = function (btn) {
        // Close shared reference panels before swapping the roster for the reel.
        if (typeof leaveBuilderPanels === 'function') leaveBuilderPanels();
        if (!combos.length && !build()) {
            alert('Dynasty Roulette is unavailable: no players found in the database.');
            return;
        }
        const entering = !window.CONFERENCE_MODE;
        if (entering) {
            builderSaved = { roster: copyRoster(), budget: BUDGET_MAX,
                item: document.querySelector('#builder-menu-panel .builder-menu-item.active') };
        }
        syncBudgetMenu(btn || document.querySelector('#builder-menu-panel .builder-menu-item[onclick^="setConferenceMode"]'));
        const label = document.getElementById('builder-menu-label');
        if (label) label.innerHTML = 'Dynasty&nbsp;Roulette';
        window.CONFERENCE_MODE = true;
        document.body.classList.add('conference-mode');
        ensureModeSwitch();
        if (entering && runSaved) {
            // Resume the run that was left: same picks, roll and re-rolls.
            const r = runSaved; runSaved = null;
            putRoster(r.roster);
            awaiting = r.awaiting; spin = r.spin; spinCombo = r.spinCombo; avail = r.avail;
            displayCombo = r.displayCombo; usedTeamReroll = r.usedTeamReroll; usedDecadeReroll = r.usedDecadeReroll; rolled = r.rolled;
            viewPos = null; pool = [];
            if (typeof closeDraft === 'function') closeDraft();
            clearDraftOverlay();
            resetRecordEl();
            syncVetClass();
            if (typeof updateDashboardInstant === 'function') updateDashboardInstant();
            else if (typeof updateDashboard === 'function') updateDashboard();
            renderBanner();
        } else {
            restart();
        }
    };
    window.exitConferenceMode = function () {
        if (!window.CONFERENCE_MODE) return;
        clearTimeout(reelTimer);
        // Left mid-spin: land the reel now (silently) so the roll isn't lost or re-rollable.
        if (spinning && pendingLand) { const land = pendingLand; pendingLand = null; spinning = false; land(); }
        spinning = false; pendingLand = null;
        runSaved = { roster: copyRoster(), awaiting: awaiting, spin: spin, spinCombo: spinCombo, avail: avail.slice(),
            displayCombo: displayCombo, usedTeamReroll: usedTeamReroll, usedDecadeReroll: usedDecadeReroll, rolled: rolled.slice() };
        window.CONFERENCE_MODE = false;
        try { sessionStorage.removeItem(OPEN_KEY); } catch (e) {}
        document.body.classList.remove('conference-mode', 'veteran-blind', 'veteran-revealed');   // stop hiding OVRs outside Dynasty
        awaiting = false; spin = null; spinCombo = null; avail = []; pool = []; viewPos = null;
        clearDraftOverlay();
        const b = document.getElementById('conf-banner');
        if (b) b.style.display = 'none';
        // Put the Builder's own five and cap back.
        const saved = builderSaved; builderSaved = null;
        putRoster(saved && saved.roster);
        if (saved) BUDGET_MAX = saved.budget;
        const item = (saved && saved.item) || document.querySelector('#builder-menu-panel .builder-menu-item[onclick^="setMode(' + BUDGET_MAX + ',"]');
        syncBudgetMenu(item);
        const label = document.getElementById('builder-menu-label');
        if (label && item && item.dataset.bmShort) label.innerHTML = item.dataset.bmShort;
        resetRecordEl();
        if (typeof updateDashboardInstant === 'function') updateDashboardInstant();
        else if (typeof updateDashboard === 'function') updateDashboard();
        markSlots();   // strips the conf-avail / conf-dim classes
    };

    window.__confSpin = doSpin;
    window.__confOpenPos = openPos;
    window.__confPick = pickPlayer;
    window.__confSwitchPos = switchPos;
    window.__confCloseDraft = function () {
        clearDraftOverlay();
        document.querySelector('#roster [data-pos="' + viewPos + '"]')?.focus({preventScroll:true});
        viewPos = null;
        pool = [];
    };
    window.__confRestart = restart;
    window.__confAskRestart = askRestart;
    // Flip Veteran Mode — allowed only before the run starts (nothing locked yet),
    // so the board can't change rules mid-draft. Repaints the banner to reflect it.
    window.__confToggleVet = function () {
        if (spinning || awaiting || 5 - openPositions().length !== 0) return;   // run already underway
        veteranMode = !veteranMode;
        syncVetClass();
        if (typeof refreshScoreSubs === 'function') refreshScoreSubs();
        renderBanner();
        document.querySelector('#conf-banner .cb-vet-toggle')?.focus({preventScroll:true});
    };
    window.__confRerollConf = rerollTeam;       // hook name kept; now "Switch Team"
    window.__confRerollYear = rerollDecade;     // hook name kept; now "Re-roll Decade"

    // ── Keep the builder's shared Database / Synergy-guide panels Dynasty-safe ──
    // Closing a reference panel redraws the roster and sets an inline display.
    // Restore responsive layout and this roll's availability markers.
    function confResyncSlots() {
        document.getElementById('roster')?.style.removeProperty('display');
        markSlots();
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
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
    function boot() {
        // index.html sets data-boot when a refresh should return to Roulette, and
        // paints its frame. Hand over here: resume the run, or fall back to the Builder.
        const root = document.documentElement;
        const resume = root.getAttribute('data-boot') === 'roulette';
        if (build()) loadRun();
        root.removeAttribute('data-boot');
        if (!resume) return;
        if (runSaved) { cvGo('roulette'); return; }
        document.body.classList.remove('conference-mode');
        const b = document.getElementById('conf-banner');
        if (b) { b.style.display = 'none'; b.innerHTML = ''; }
        updateDashboard();
        cvSyncNav();
    }
})();
