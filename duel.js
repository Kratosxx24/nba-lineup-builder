// ============================================================
// DUEL.JS — Draft Duel Mode (head-to-head snake draft vs AI GM)
// ============================================================
// THE PITCH: A 20-card shared pool. You and a rival AI GM
// alternate picks in a snake draft (5 players each, one per
// position). When the boards are full, the rosters settle it
// in a best-of-7 powered by the existing Gauntlet engine
// (calcDominanceRating + simulate7GameSeries). 
//
// Load order in index.html — duel.js loads LAST:
//   players.js → script.js → gauntlet-config.js →
//   gauntlet-teams.js → gauntlet-engine.js → gauntlet.js → duel.js
//
// Depends on (already global): db, teamColors, ovrClass,
// calcDominanceRating, detectTraits, traitLabels,
// simulate7GameSeries, gameTagChip, drColor, TRAIT_* sets.
// ============================================================

// ── The rival GMs ────────────────────────────────────────────
// Each GM has a drafting BRAIN (how they score candidates) and a
// small flat DR edge so harder GMs also play harder, not just draft
// smarter. All edges are shown to the user — no hidden cheating.
const DUEL_GMS = {
    professor: {
        id: 'professor',
        name: 'The Professor',
        team: 'Chalkboard Five',
        icon: '🤓',
        color: '#22c55e',
        drEdge: 0,
        noise: 3.0,            // sloppy evaluator — talent-only, misses fit
        denial: 0,
        blurb: 'A talent hoarder. Drafts the biggest name on the board every time — fit be damned. Beat him with synergy.',
        quips: [
            'Talent wins. Everything else is noise.',
            'I ran the numbers. He was the best player available.',
            'You can\'t teach buckets.',
            'Stars first, questions later.'
        ],
        winLine: 'Told you. Talent wins.',
        lossLine: 'Hm. Perhaps fit... matters. Recalculating.'
    },
    architect: {
        id: 'architect',
        name: 'The Architect',
        team: 'Blueprint Ballers',
        icon: '📐',
        color: '#f97316',
        drEdge: 1,
        noise: 1.5,
        denial: 0,
        blurb: 'Builds rosters like load-bearing walls — traits, usage balance, two-way fit. He won\'t beat himself.',
        quips: [
            'Every pick has a purpose.',
            'That piece completes the structure.',
            'Spacing. Defense. Hierarchy. In that order.',
            'I don\'t draft players. I draft fits.'
        ],
        winLine: 'The blueprint held. It always does.',
        lossLine: 'A flaw in the design. There won\'t be one next time.'
    },
    shark: {
        id: 'shark',
        name: 'The Shark',
        team: 'Apex Circle',
        icon: '🦈',
        color: '#a855f7',
        drEdge: 1,             // "killer instinct" — disclosed on his card
        noise: 1.0,
        denial: 0.35,          // weights stealing YOUR best option
        blurb: 'Drafts for fit AND watches your board. He will snipe the player you need most. +1 DR killer instinct.',
        quips: [
            'I saw you eyeing that one.',
            'Nothing personal. It\'s a draft.',
            'Your board just got worse. Mine didn\'t.',
            'Plans are cute.'
        ],
        stealQuips: [
            'You wanted him. That\'s exactly why I took him.',
            'Sniped. Adjust.',
            'I drafted him AND the look on your face.'
        ],
        winLine: 'Blood in the water. Same time next week?',
        lossLine: '...Run it back. Right now.'
    }
};

const DUEL_POS_ORDER = ['PG', 'SG', 'SF', 'PF', 'C'];

// ── Sub-mode router ──────────────────────────────────────────
// 'select' = the two-way chooser, 'cpu' = the AI GM flow (duelState),
// 'pvp' = local pass-and-play between two humans (pvpState).
let duelRoot = 'select';

// ── State ────────────────────────────────────────────────────
let duelState = {
    phase: 'intro',            // intro → draft → matchup → result
    gmId: null,
    pool: [],                  // 20 shared cards: {player, takenBy: null|'user'|'ai'}
    userRoster: { PG: null, SG: null, SF: null, PF: null, C: null },
    aiRoster:   { PG: null, SG: null, SF: null, PF: null, C: null },
    pickOrder: [],             // ['user','ai','ai','user',...]
    pickIndex: 0,
    userFirst: true,
    feed: [],                  // draft log lines {side, text}
    aiThinking: false,
    result: null
};

// ── Persistent rivalry record (best-effort; fails silently) ──
function duelLoadRecords() {
    try { return JSON.parse(localStorage.getItem('duel-records') || '{}'); }
    catch (e) { return {}; }
}
function duelSaveRecord(gmId, won) {
    try {
        const r = duelLoadRecords();
        r[gmId] = r[gmId] || { w: 0, l: 0 };
        won ? r[gmId].w++ : r[gmId].l++;
        localStorage.setItem('duel-records', JSON.stringify(r));
    } catch (e) { /* private mode etc. — record just doesn't persist */ }
}

// ── Helpers ──────────────────────────────────────────────────
// Neutralize any HTML in user-typed names before they reach innerHTML.
// NUMERIC entities are used (not &lt; etc.) on purpose: a named entity like
// &lt; would become &LT; after .toUpperCase() (used on names in a couple of
// banners), and browsers still decode &LT; back to '<' — reopening the hole.
// Numeric refs have no letters, so they survive uppercasing intact.
function duelEscapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c =>
        ({ '&': '&#38;', '<': '&#60;', '>': '&#62;', '"': '&#34;', "'": '&#39;' }[c]));
}
function duelKey(p) { return `${p.name}|${p.eraTeam}`; }

function duelTraitIcons(p) {
    const k = duelKey(p);
    const icons = [];
    if (TRAIT_IRON_MAN.has(k))    icons.push('🔋');
    if (TRAIT_ELITE_IQ.has(k))    icons.push('🧠');
    if (TRAIT_BLITZ.has(k))       icons.push('⚡');
    if (TRAIT_SURVIVALIST.has(k)) icons.push('🛡️');
    if (TRAIT_ICE.has(k))         icons.push('🧊');
    return icons;
}

function duelRosterCount(roster) {
    return Object.values(roster).filter(Boolean).length;
}

// ════════════════════════════════════════════════════════════
// POOL GENERATION — 20 cards, exactly 4 per position.
// Quality curve per position: 1 from the elite quartile, 2 from
// the middle, 1 wildcard. Both teams take exactly 1 per slot, so
// 2 of every 4 get drafted — the board is always feasible.
// ════════════════════════════════════════════════════════════
function duelBuildPool() {
    const pool = [];
    // Global across buckets: a player can be ELIGIBLE at several positions (e.g.
    // PF/C), but may appear on the board only once — so they're drawn into
    // whichever bucket reaches them first. Each entry remembers the bucket it
    // was drawn for (`pos`); that bucket is the slot it fills if drafted.
    const picked = new Set();
    DUEL_POS_ORDER.forEach(pos => {
        const atPos = db.filter(p => p.positions.includes(pos)).sort((a, b) => b.ovr - a.ovr);
        const n = atPos.length;
        const elite = atPos.slice(0, Math.max(4, Math.floor(n * 0.25)));
        const mid   = atPos.slice(Math.floor(n * 0.25), Math.floor(n * 0.75));
        const all   = atPos;

        const draw = (arr) => {
            const candidates = arr.filter(p => !picked.has(duelKey(p)));
            const src = candidates.length ? candidates : all.filter(p => !picked.has(duelKey(p)));
            const p = src[Math.floor(Math.random() * src.length)];
            picked.add(duelKey(p));
            return { player: p, pos };          // tag with the bucket it fills
        };

        pool.push(draw(elite), draw(mid), draw(mid), draw(all));
    });

    // Shuffle so the board doesn't read PG→C in neat rows.
    // `pos` stays the bucket the card was drawn for (CPU Duel drafts by it);
    // `eligible` is every slot the card can actually fill, primary first.
    return pool
        .sort(() => 0.5 - Math.random())
        .map(e => ({
            player: e.player,
            pos: e.pos,
            // Read in floor order (PG→C) rather than bucket-first, so a card
            // shows "PG/SF/PF", not "PF/PG/SF".
            eligible: DUEL_POS_ORDER.filter(
                x => x === e.pos || (e.player.positions || []).includes(x)
            ),
            takenBy: null
        }));
}

// ════════════════════════════════════════════════════════════
// THE AI BRAIN — scores every legal candidate, picks the max.
// ════════════════════════════════════════════════════════════

// "How good is this player for THIS roster" — shared core eval.
function duelEvalForRoster(c, roster) {
    let score = c.ovr * 1.5;

    // Trait value (the series sim rewards these heavily)
    const k = duelKey(c);
    if (TRAIT_ICE.has(k))         score += 3.5;
    if (TRAIT_IRON_MAN.has(k))    score += 3;
    if (TRAIT_ELITE_IQ.has(k))    score += 2.5;
    if (TRAIT_SURVIVALIST.has(k)) score += 2.5;
    if (TRAIT_BLITZ.has(k))       score += 1.5;

    const current = Object.values(roster).filter(Boolean);
    const count = current.length;
    const usgSum = current.reduce((s, p) => s + p.usg, 0);
    const offSum = current.reduce((s, p) => s + p.off, 0);
    const defSum = current.reduce((s, p) => s + p.def, 0);

    // Usage harmony — mirror the DR formula's ~125 ceiling (25/player).
    const overload = Math.max(0, (usgSum + c.usg) - 25 * (count + 1));
    score -= overload * 0.6;

    // Two-way balance — if the roster leans offense, defense gains value.
    if (count >= 2) {
        if (offSum - defSum > 10 && c.def >= 42) score += 2.5;
        if (defSum - offSum > 10 && c.off >= 42) score += 2.5;
    }

    // Light synergy hints (matches the DR bonuses without re-deriving them)
    const archCount = a => current.filter(p => p.arch.includes(a)).length;
    if (archCount('Playmaker') >= 1 && (c.arch.includes('3&D Wing') || c.arch.includes('Off-Ball Sniper'))) score += 2;
    if ((c.arch.includes('Playmaker')) && (archCount('3&D Wing') + archCount('Off-Ball Sniper')) >= 1) score += 1.5;
    if (archCount('Transition Maestro') >= 1 && c.arch.includes('Rim Runner')) score += 1.5;
    if (c.arch.includes('Heliocentric Playmaker') && archCount('Heliocentric Playmaker') >= 1) score -= 4; // two suns, one ball

    // Championship DNA — shares an era-team with an existing pick.
    if (current.some(p => p.eraTeam === c.eraTeam)) score += 1.5;

    return score;
}

function duelAiPick() {
    const gm = DUEL_GMS[duelState.gmId];
    const legal = duelState.pool.filter(e => !e.takenBy && !duelState.aiRoster[e.pos]);

    let best = null, bestScore = -Infinity;
    legal.forEach(entry => {
        const c = entry.player;
        let score;

        if (gm.id === 'professor') {
            // Pure talent hoarder — OVR and nothing else.
            score = c.ovr * 2;
        } else {
            score = duelEvalForRoster(c, duelState.aiRoster);
        }

        // The Shark also weighs how much YOU want this player.
        let denialValue = 0;
        if (gm.denial > 0 && !duelState.userRoster[entry.pos]) {
            denialValue = (c.ovr + duelTraitIcons(c).length * 2.5);
            score += denialValue * gm.denial;
        }

        score += (Math.random() * 2 - 1) * gm.noise;
        if (score > bestScore) { bestScore = score; best = { entry, denialValue }; }
    });

    if (!best) return; // shouldn't happen — pool math guarantees supply

    const p = best.entry.player;
    best.entry.takenBy = 'ai';
    duelState.aiRoster[best.entry.pos] = p;

    // Quip: Shark taunts when the pick was mostly a snipe.
    let quip;
    if (gm.id === 'shark' && best.denialValue >= 50 && Math.random() < 0.7) {
        quip = gm.stealQuips[Math.floor(Math.random() * gm.stealQuips.length)];
    } else {
        quip = gm.quips[Math.floor(Math.random() * gm.quips.length)];
    }

    duelState.feed.unshift({ side: 'ai', text: `${gm.icon} ${gm.name} drafts <strong>${p.name}</strong> (${p.eraTeam}) — “${quip}”` });
}

// ════════════════════════════════════════════════════════════
// DRAFT FLOW
// ════════════════════════════════════════════════════════════
function startDuel(gmId) {
    duelState.gmId = gmId;
    duelState.pool = duelBuildPool();
    duelState.userRoster = { PG: null, SG: null, SF: null, PF: null, C: null };
    duelState.aiRoster   = { PG: null, SG: null, SF: null, PF: null, C: null };
    duelState.feed = [];
    duelState.result = null;
    duelState.pickIndex = 0;
    duelState.aiThinking = false;

    // Coin flip → snake order over 10 picks: A B B A A B B A A B
    duelState.userFirst = Math.random() < 0.5;
    const A = duelState.userFirst ? 'user' : 'ai';
    const B = duelState.userFirst ? 'ai' : 'user';
    duelState.pickOrder = [A, B, B, A, A, B, B, A, A, B];

    duelState.feed.unshift({
        side: 'neutral',
        text: `🪙 Coin flip: <strong>${duelState.userFirst ? 'You pick first' : DUEL_GMS[gmId].name + ' picks first'}</strong> — snake order.`
    });

    duelState.phase = 'draft';
    setModeActiveDot('duel', true);
    renderDuelView();
    duelAdvance();
}

// Drives the turn loop — runs AI turns (with a beat for drama),
// stops on user turns or when the boards are full.
function duelAdvance() {
    if (duelState.pickIndex >= duelState.pickOrder.length) {
        duelState.phase = 'matchup';
        renderDuelView();
        return;
    }
    const turn = duelState.pickOrder[duelState.pickIndex];
    if (turn === 'user') {
        duelState.aiThinking = false;
        renderDuelView();
        return; // wait for click
    }
    duelState.aiThinking = true;
    renderDuelView();
    setTimeout(() => {
        duelAiPick();
        duelState.pickIndex++;
        duelState.aiThinking = false;
        renderDuelView();
        setTimeout(duelAdvance, 350);
    }, 850);
}

function duelUserPick(poolIdx) {
    if (duelState.pickOrder[duelState.pickIndex] !== 'user') return;
    const entry = duelState.pool[poolIdx];
    if (!entry || entry.takenBy) return;
    const p = entry.player;
    if (duelState.userRoster[entry.pos]) return; // slot already filled

    entry.takenBy = 'user';
    duelState.userRoster[entry.pos] = p;
    duelState.feed.unshift({ side: 'user', text: `🫵 You draft <strong>${p.name}</strong> (${p.eraTeam}) — ${entry.pos}` });
    duelState.pickIndex++;
    renderDuelView();
    setTimeout(duelAdvance, 350);
}

function duelFight() {
    const gm = DUEL_GMS[duelState.gmId];
    // Pure DR (incl. the disclosed GM edge) — this is what we DISPLAY.
    const aiBaseDR = Math.min(99, calcDominanceRating(duelState.aiRoster) + gm.drEdge);
    // Shared intangible layer: a small, bounded lean (clutch/IQ/motor +
    // head-to-head). Traits are NOT here — the series engine swings those live.
    const edge = (window.LineupIntangibles)
        ? LineupIntangibles.duelEdge(duelState.userRoster, duelState.aiRoster) : 0;
    const oppTeam = {
        name: `${gm.team}`,
        // The user's net intangible shifts the SERIES MATH, not the shown number.
        drTarget: Math.max(20, Math.min(99, aiBaseDR - edge)),
        players: Object.values(duelState.aiRoster).filter(Boolean)
    };
    duelState.result = simulate7GameSeries(duelState.userRoster, oppTeam);
    duelState.result.oppBaseDR = aiBaseDR;   // restore pure DR for display
    duelSaveRecord(gm.id, duelState.result.seriesWon);
    duelState.phase = 'result';
    renderDuelView();
}

function duelRematch()    { startDuel(duelState.gmId); }
function duelNewRival()   { duelState.phase = 'intro'; renderDuelView(); }
function exitDuel()       { duelRoot = 'select'; setModeActiveDot('duel', false); switchAppMode('builder'); }

// ════════════════════════════════════════════════════════════
// RENDERING
// ════════════════════════════════════════════════════════════
function ensureDuelView() {
    let v = document.getElementById('duel-view');
    if (!v) {
        v = document.createElement('div');
        v.id = 'duel-view';
        document.body.appendChild(v);
    }
    return v;
}

function renderDuelView() {
    const view = document.getElementById('duel-view');
    if (!view) return;
    view.innerHTML = '';

    // Top-level chooser
    if (duelRoot === 'select') { view.appendChild(duelModeSelectPanel()); return; }

    // ── Pass & Play (two humans) ──
    if (duelRoot === 'pvp') {
        if (pvpState.phase === 'setup')        view.appendChild(pvpSetupPanel());
        else if (pvpState.phase === 'draft')   view.appendChild(pvpDraftPanel());
        else if (pvpState.phase === 'matchup') view.appendChild(pvpMatchupPanel());
        else if (pvpState.phase === 'result')  view.appendChild(pvpResultPanel());
        return;
    }

    // ── vs Computer (AI GMs) ──
    if (duelState.phase === 'intro')        view.appendChild(duelIntroPanel());
    else if (duelState.phase === 'draft')   view.appendChild(duelDraftPanel());
    else if (duelState.phase === 'matchup') view.appendChild(duelMatchupPanel());
    else if (duelState.phase === 'result')  {
        view.appendChild(duelResultPanel());
        if (duelState.result && typeof playSound === 'function') {
            setTimeout(() => playSound(duelState.result.seriesWon ? 'win' : 'loss'), 200);
        }
    }
}

// ════════════════════════════════════════════════════════════
// SUB-MODE CHOOSER — vs Computer / vs Player
// ════════════════════════════════════════════════════════════
function duelChooseCpu() { duelRoot = 'cpu'; duelState.phase = 'intro'; renderDuelView(); }
function duelChoosePvp() {
    duelRoot = 'pvp';
    pvpState.phase = 'setup';
    pvpState.sessionRecord = { p1: 0, p2: 0 };   // fresh tally for a new pairing
    renderDuelView();
}
function duelBackToModeSelect() {
    duelRoot = 'select';
    if (typeof setModeActiveDot === 'function') setModeActiveDot('duel', false);
    renderDuelView();
}

function duelModeSelectPanel() {
    const div = document.createElement('div');
    div.className = 'duel-intro';

    // Aggregate the CPU rivalry record across all three GMs.
    const recs = duelLoadRecords();
    let cpuW = 0, cpuL = 0;
    Object.values(recs).forEach(r => { cpuW += (r.w || 0); cpuL += (r.l || 0); });
    const cpuRecLine = (cpuW || cpuL)
        ? `Career vs CPU: <strong>${cpuW}–${cpuL}</strong>`
        : 'Three brains. One board.';

    div.innerHTML = `
        <h2>Draft Duel</h2>
        <p>Same shared-board snake draft — twenty cards, five picks each, best-of-7 to settle it.
           Two ways to play: outdraft the machine, or outdraft the person next to you.</p>
        <div class="duel-gm-row">
            <div class="duel-gm-card" style="--gm-color:#a855f7" onclick="duelChooseCpu()">
                <div class="gm-icon">🤖</div>
                <div class="gm-name">vs Computer</div>
                <div class="gm-team">Three Rival GMs</div>
                <div class="gm-blurb">Face The Professor, The Architect, or The Shark — three AI drafting brains, each with its own bias and edge. Beat them with fit and synergy.</div>
                <div class="gm-record">${cpuRecLine}</div>
                <div class="gm-cta">CHOOSE RIVAL</div>
            </div>
            <div class="duel-gm-card" style="--gm-color:var(--gold)" onclick="duelChoosePvp()">
                <div class="gm-icon">🧑‍🤝‍🧑</div>
                <div class="gm-name">vs Player</div>
                <div class="gm-team">Pass &amp; Play</div>
                <div class="gm-blurb">Two humans, one device. Trade picks off the same board, name your squads, then watch the rosters fight it out. Pure bragging rights.</div>
                <div class="gm-record">Local · 2 players</div>
                <div class="gm-cta">START LOCAL</div>
            </div>
        </div>
        <div style="font-size:0.72rem;color:var(--text-muted);margin-top:4px">
            🪙 Coin flip decides who picks first · Snake order · Traits &amp; synergies carry into the series
        </div>
    `;
    return div;
}

// ── Intro: pick your rival ───────────────────────────────────
function duelIntroPanel() {
    const records = duelLoadRecords();
    const div = document.createElement('div');
    div.className = 'duel-intro';

    const gmCards = Object.values(DUEL_GMS).map(gm => {
        const r = records[gm.id] || { w: 0, l: 0 };
        return `
            <div class="duel-gm-card" style="--gm-color:${gm.color}" onclick="startDuel('${gm.id}')">
                <div class="gm-icon">${gm.icon}</div>
                <div class="gm-name">${gm.name}</div>
                <div class="gm-team">${gm.team}</div>
                <div class="gm-blurb">${gm.blurb}</div>
                <div class="gm-record">Rivalry: <strong>${r.w}–${r.l}</strong></div>
                <div class="gm-cta">CHALLENGE</div>
            </div>
        `;
    }).join('');

    div.innerHTML = `
        <button class="duel-back-link" onclick="duelBackToModeSelect()">← Modes</button>
        <h2>Pick your rival</h2>
        <p>One shared board. Twenty cards. You and a rival GM alternate picks in a snake draft —
           five players each, one per position. Then the rosters settle it in a best-of-7.
           Every player he takes is one you can't.</p>
        <div class="duel-gm-row">${gmCards}</div>
        <div style="font-size:0.72rem;color:var(--text-muted);margin-top:4px">
            🪙 Coin flip decides who picks first · Snake order · Traits & synergies carry into the series
        </div>
    `;
    return div;
}

// ── Mini roster column (used in draft + matchup) ─────────────
function duelRosterColHTML(roster, label, color, highlightOpen) {
    const slots = DUEL_POS_ORDER.map(pos => {
        const p = roster[pos];
        if (!p) {
            return `<div class="duel-slot empty ${highlightOpen ? 'need' : ''}">
                        <span class="duel-slot-pos">${pos}</span>
                        <span class="duel-slot-empty-label">—</span>
                    </div>`;
        }
        const icons = duelTraitIcons(p).join(' ');
        return `<div class="duel-slot" style="border-left-color:${(teamColors[p.teamKey] || '#334155')}">
                    <span class="duel-slot-pos">${pos}</span>
                    <div class="duel-slot-info">
                        <div class="duel-slot-name">${p.name}</div>
                        <div class="duel-slot-era">${p.eraTeam}${icons ? ' · ' + icons : ''}</div>
                    </div>
                    <span class="card-ovr ${ovrClass(p.ovr)} duel-slot-ovr">${p.ovr}</span>
                </div>`;
    }).join('');
    return `<div class="duel-roster-col">
                <div class="duel-roster-header" style="color:${color}">${label}</div>
                ${slots}
            </div>`;
}

// ── Draft room: one squad component for both layouts ─────────
// Desktop shows each squad as a column beside the board; phones show both as a
// sticky two-row strip (five avatars each) under the turn banner, and tapping
// it expands the names. Same markup either way, so the two never drift apart.
// Slots are fixed-height whether filled or empty, so nothing moves as picks land.
let duelStripOpen = false;
function duelToggleStrip(el) {
    duelStripOpen = !duelStripOpen;
    const dock = el.closest('.duel-dock');
    if (dock) dock.classList.toggle('expanded', duelStripOpen);
    el.setAttribute('aria-expanded', String(duelStripOpen));
}
function duelSquadHTML(roster, label, color, opts) {
    const o = opts || {};
    const filled = DUEL_POS_ORDER.filter(pos => roster[pos]).length;
    const slots = DUEL_POS_ORDER.map(pos => {
        const p = roster[pos];
        if (!p) {
            return `<div class="duel-sq-slot empty ${o.active ? 'need' : ''}">
                        <span class="av av-sm av-empty" aria-hidden="true">${pos}</span>
                        <div class="duel-sq-info"><div class="duel-sq-name">Open ${pos}</div></div>
                    </div>`;
        }
        const tColor = teamColors[p.teamKey] || '#334155';
        const initials = p.name.split(' ').map(w => w[0]).slice(0, 2).join('');
        const icons = duelTraitIcons(p).join(' ');
        return `<div class="duel-sq-slot" style="--team:${tColor}" title="${duelEscapeHtml(p.name)} · ${pos}">
                    <span class="av av-sm" style="--team:${tColor}" aria-hidden="true">${initials}<i class="duel-sq-pos">${pos}</i></span>
                    <div class="duel-sq-info">
                        <div class="duel-sq-name">${p.name}</div>
                        <div class="duel-sq-era">${pos} · ${p.eraTeam}${icons ? ' · ' + icons : ''}</div>
                    </div>
                    <span class="card-ovr ${ovrClass(p.ovr)} duel-sq-ovr">${p.ovr}</span>
                </div>`;
    }).join('');
    return `<div class="duel-squad duel-squad-${o.side || 'a'} ${o.active ? 'on-clock' : ''}" style="--squad:${color}"
                 aria-label="${duelEscapeHtml(o.plain || label)}: ${filled} of 5 drafted${o.active ? ', on the clock' : ''}">
                <div class="duel-squad-head">
                    <span class="duel-squad-name">${label}</span>
                    <span class="duel-squad-count">${filled}/5</span>
                    <span class="duel-squad-clock${o.active ? '' : ' off'}" ${o.active ? '' : 'aria-hidden="true"'}>On the clock</span>
                </div>
                <div class="duel-squad-slots">${slots}</div>
            </div>`;
}
// Snake order at a glance: ten steps, done / now / next, labelled by side.
function duelOrderHTML(order, index, sides) {
    const steps = order.map((who, i) => {
        const s = sides[who];
        const state = i < index ? 'done' : i === index ? 'now' : 'next';
        return `<li class="duel-step ${state}" style="--squad:${s.color}" title="Pick ${i + 1}: ${duelEscapeHtml(s.name)}">
                    <span>${s.short}</span>
                </li>`;
    }).join('');
    return `<ol class="duel-order" aria-label="Pick order">${steps}</ol>`;
}
function duelDockHTML(headerHTML, order, index, sides, squadA, squadB) {
    return `<div class="duel-dock${duelStripOpen ? ' expanded' : ''}">
                ${headerHTML}
                ${duelOrderHTML(order, index, sides)}
                <div class="duel-strip" role="button" tabindex="0" aria-expanded="${duelStripOpen}"
                     aria-label="Both squads. Tap to ${duelStripOpen ? 'collapse' : 'expand'}."
                     onclick="duelToggleStrip(this)"
                     onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();duelToggleStrip(this);}">
                    ${squadA}${squadB}
                </div>
            </div>`;
}

// ── Draft board ──────────────────────────────────────────────
function duelDraftPanel() {
    const gm = DUEL_GMS[duelState.gmId];
    const isUserTurn = duelState.pickOrder[duelState.pickIndex] === 'user' && !duelState.aiThinking;
    const pickNum = Math.min(duelState.pickIndex + 1, 10);

    const div = document.createElement('div');
    div.className = 'duel-draft';

    // Turn banner
    const banner = duelState.aiThinking
        ? `<span style="color:${gm.color}">${gm.icon} ${gm.name} is on the clock<span class="duel-dots">...</span></span>`
        : isUserTurn
            ? `<span style="color:var(--gold)">🫵 YOUR PICK</span>`
            : `<span style="color:var(--text-muted)">Setting up...</span>`;

    // Pool cards
    const cards = duelState.pool.map((entry, idx) => {
        const p = entry.player;
        const taken = entry.takenBy;
        const slotOpen = !duelState.userRoster[entry.pos];
        const clickable = isUserTurn && !taken && slotOpen;
        const dimmed = !taken && !slotOpen;       // your slot at this pos is full
        const icons = duelTraitIcons(p).join(' ');
        const tColor = teamColors[p.teamKey] || '#334155';

        return `
            <div class="duel-card card ${taken ? 'taken taken-' + taken : ''} ${dimmed ? 'dimmed' : ''} ${clickable ? 'clickable' : ''}"
                 style="border-top-color:${tColor};${p.ovr >= 48 ? '--glow-color:' + (teamColors[p.teamKey] || '#FDB927') + ';overflow:visible;' : ''}"
                 data-team="${p.teamKey}"
                 ${clickable ? `onclick="duelUserPick(${idx})"` : ''}>
                ${taken ? `<div class="duel-claim duel-claim-${taken}">${taken === 'user' ? 'YOURS' : gm.icon + ' TAKEN'}</div>` : ''}
                <div class="duel-card-top">
                    <span class="duel-card-pos">${entry.pos}</span>
                    <span class="card-ovr ${ovrClass(p.ovr)}" style="font-size:0.68rem;padding:2px 7px">OVR ${p.ovr}</span>
                </div>
                <div class="duel-card-name">${p.name}</div>
                <div class="duel-card-era">${p.eraTeam}</div>
                <div class="duel-card-arch">${p.arch}</div>
                <div class="duel-card-stats">${p.ppg} pts · ${p.rpg} reb · ${p.apg} ast</div>
                ${icons ? `<div class="duel-card-traits">${icons}</div>` : ''}
            </div>
        `;
    }).join('');

    // Feed (latest 4)
    const feed = duelState.feed.slice(0, 4).map(f =>
        `<div class="duel-feed-line duel-feed-${f.side}">${f.text}</div>`).join('');

    // Build the panel HTML
    const onClock = duelState.pickOrder[duelState.pickIndex];
    const headerHTML = `
        <div class="duel-draft-header">
            <div class="duel-turn-banner">${banner}</div>
            <div class="duel-pick-count">Pick ${pickNum} / 10</div>
        </div>`;
    const sides = { user: { name: 'You', short: 'You', color: 'var(--gold)' }, ai: { name: gm.name, short: 'CPU', color: gm.color } };
    const panelHTML = `
        <div class="duel-board">
            ${duelDockHTML(headerHTML, duelState.pickOrder, duelState.pickIndex, sides,
                duelSquadHTML(duelState.userRoster, '🫵 Your Squad', 'var(--gold)', { side: 'a', active: onClock === 'user' && duelState.pickIndex < 10, plain: 'Your squad' }),
                duelSquadHTML(duelState.aiRoster, gm.icon + ' ' + gm.team, gm.color, { side: 'b', active: onClock === 'ai' && duelState.pickIndex < 10, plain: gm.team }))}
            <div class="duel-pool">${cards}</div>
        </div>
        <div class="duel-feed">${feed}</div>
    `;
    div.innerHTML = panelHTML;

    // Inject glow layers for 48+ OVR cards in the duel pool
    duelState.pool.forEach((entry, idx) => {
        const p = entry.player;
        if (p.ovr < 48) return;
        const card = div.querySelectorAll('.duel-pool .duel-card')[idx];
        if (!card) return;
        card.classList.add(p.ovr === 50 ? 'card-pantheon' : 'card-elite');
        const glowEl = document.createElement('div');
        glowEl.className = 'card-glow-layer';
        card.insertBefore(glowEl, card.firstChild);
    });

    return div;
}

// ── Matchup: tale of the tape ────────────────────────────────
function duelMatchupPanel() {
    const gm = DUEL_GMS[duelState.gmId];
    const userDR = calcDominanceRating(duelState.userRoster);
    const aiDR = Math.min(99, calcDominanceRating(duelState.aiRoster) + gm.drEdge);
    const userT = traitLabels(detectTraits(Object.values(duelState.userRoster)));
    const aiT = traitLabels(detectTraits(Object.values(duelState.aiRoster)));

    const chip = l => `<span class="duel-trait-chip" title="${l.desc}">${l.icon} ${l.name}</span>`;

    const div = document.createElement('div');
    div.className = 'duel-matchup';
    div.innerHTML = `
        <h2 class="duel-matchup-title">Tale of the Tape</h2>
        <div class="duel-tape">
            <div class="duel-tape-side">
                <div class="duel-tape-name" style="color:var(--gold)">Your Squad</div>
                <div class="duel-tape-dr" style="color:${drColor(userDR)}">${userDR.toFixed(1)}</div>
                <div class="duel-tape-drlabel">Dominance Rating</div>
                <div class="duel-tape-traits">${userT.length ? userT.map(chip).join('') : '<span class="duel-trait-chip none">No traits</span>'}</div>
            </div>
            <div class="duel-tape-vs">VS</div>
            <div class="duel-tape-side">
                <div class="duel-tape-name" style="color:${gm.color}">${gm.icon} ${gm.team}</div>
                <div class="duel-tape-dr" style="color:${drColor(aiDR)}">${aiDR.toFixed(1)}</div>
                <div class="duel-tape-drlabel">Dominance Rating${gm.drEdge ? ` (incl. +${gm.drEdge} killer instinct)` : ''}</div>
                <div class="duel-tape-traits">${aiT.length ? aiT.map(chip).join('') : '<span class="duel-trait-chip none">No traits</span>'}</div>
            </div>
        </div>
        <div class="duel-board" style="margin-top:14px">
            ${duelRosterColHTML(duelState.userRoster, 'Your Squad', 'var(--gold)', false)}
            <div class="duel-tape-center-note">
                <button class="duel-fight-btn" onclick="duelFight()">🏀 TIP OFF THE SERIES</button>
                <span>Best-of-7. Stamina, IQ, blitz, and clutch traits all swing games — a DR edge is a lean, not a lock.</span>
            </div>
            ${duelRosterColHTML(duelState.aiRoster, gm.team, gm.color, false)}
        </div>
    `;
    return div;
}

// ── Shared lineup-breakdown helpers (used by CPU duel + Pass & Play) ──
function duelPlayerTraitIcons(player) {
    const k = `${player.name}|${player.eraTeam}`;
    const icons = [];
    if (TRAIT_IRON_MAN.has(k))    icons.push('🔋');
    if (TRAIT_ELITE_IQ.has(k))    icons.push('🧠');
    if (TRAIT_BLITZ.has(k))       icons.push('⚡');
    if (TRAIT_SURVIVALIST.has(k)) icons.push('🛡️');
    if (TRAIT_ICE.has(k))         icons.push('🧊');
    return icons.join(' ');
}

function duelPlayerRowHTML(p, slot) {
    const tColor = (teamColors && teamColors[p.teamKey]) || '#334155';
    const icons = duelPlayerTraitIcons(p);
    return `
        <div class="duel-prow" style="display:flex;align-items:center;gap:9px;padding:7px 10px;border-radius:8px;
                    background:rgba(255,255,255,0.04);border-left:3px solid ${tColor}">
            <div style="font-size:0.62rem;font-weight:800;color:var(--text-muted);
                        min-width:22px;text-align:center;letter-spacing:.5px">${slot || p.pos}</div>
            <span class="av av-sm" style="--team:${tColor}" aria-hidden="true">${p.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
            <div style="flex:1;min-width:0">
                <div style="font-weight:700;font-size:0.82rem;white-space:nowrap;
                            overflow:hidden;text-overflow:ellipsis">${p.name}</div>
                <div style="font-size:0.67rem;color:var(--text-muted)">${p.eraTeam}</div>
            </div>
            ${icons ? `<div style="font-size:0.75rem;letter-spacing:1px">${icons}</div>` : ''}
            <div class="duel-prow-stats" style="text-align:right;flex-shrink:0">
                <div style="font-size:0.68rem;color:var(--text-muted)">
                    ${p.ppg}pts · ${p.rpg}reb · ${p.apg}ast
                </div>
                <div style="font-size:0.64rem;color:var(--text-muted);margin-top:1px">
                    OFF ${p.off} · DEF ${p.def}
                </div>
            </div>
            <span class="card-ovr ${ovrClass(p.ovr)}" style="font-size:0.7rem;padding:2px 7px;min-width:46px;
                  text-align:center;flex-shrink:0">OVR ${p.ovr}</span>
        </div>`;
}

function duelTraitChipsHTML(traits) {
    const labels = traitLabels(traits);
    if (!labels.length) return '';
    return `<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px">
        ${labels.map(l => `<span title="${l.desc}"
            style="font-size:0.62rem;font-weight:700;background:rgba(255,255,255,0.07);
                   border:1px solid rgba(255,255,255,0.14);border-radius:5px;padding:2px 6px">
            ${l.icon} ${l.name}</span>`).join('')}
    </div>`;
}

// ── Result ───────────────────────────────────────────────────
// Mirrors Gauntlet's result screen exactly: neutral-until-reveal headline,
// animated series scoreboard, game-by-game strip (revealed in sync with the
// score via the shared animateSeriesScore), then a full-width two-column
// lineup breakdown with complete player rows. No dead center column.
function duelResultPanel() {
    const gm = DUEL_GMS[duelState.gmId];
    const r = duelState.result;
    const isWin = r.seriesWon;
    const records = duelLoadRecords();
    const rec = records[gm.id] || { w: 0, l: 0 };

    const div = document.createElement('div');
    div.className = 'gauntlet-result';   // neutral until reveal — no spoiler, same as Gauntlet

    // ── Game-by-game strip (hidden rows; animateSeriesScore reveals them) ──
    const gamesHTML = r.games.map((g, i) => {
        const chips = g.tags
            .map(t => gameTagChip(t, g.userWon))
            .filter(Boolean)
            .map(c => `<span style="color:${c.color};font-size:0.62rem;font-weight:700;white-space:nowrap">${c.icon} ${c.text}</span>`)
            .join('<span style="opacity:0.3"> · </span>');
        return `
            <div class="game-row-reveal" data-game-idx="${i}"
                 style="display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:9px;
                        opacity:0;transform:translateX(-12px);
                        transition:opacity 0.28s ease,transform 0.28s ease;
                        background:${g.userWon ? 'rgba(34,197,94,0.10)' : 'rgba(239,68,68,0.10)'};
                        border:1px solid ${g.userWon ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.35)'}">
                <div style="font-weight:800;font-size:0.8rem;min-width:48px;color:var(--text-muted)">Game ${g.game}</div>
                <div style="font-weight:900;font-size:0.95rem;min-width:34px;
                            color:${g.userWon ? 'var(--success)' : 'var(--danger)'}">${g.userWon ? 'W' : 'L'}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);min-width:96px">
                    DR ${g.userDR} <span style="opacity:0.5">vs</span> ${g.oppDR}
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;flex:1">${chips}</div>
            </div>`;
    }).join('');

    // ── Lineup breakdown helpers now live at module scope (duelPlayerRowHTML
    //    et al.) so the Pass & Play result screen reuses the same row design. ──
    const POS = ['PG', 'SG', 'SF', 'PF', 'C'];
    const userRowsHTML = POS.filter(pos => duelState.userRoster[pos])
        .map(pos => duelPlayerRowHTML(duelState.userRoster[pos], pos)).join('');
    const oppRowsHTML  = POS.filter(pos => duelState.aiRoster[pos])
        .map(pos => duelPlayerRowHTML(duelState.aiRoster[pos], pos)).join('');
    const userTraitChips = duelTraitChipsHTML(r.userTraits);
    const oppTraitChips   = duelTraitChipsHTML(r.oppTraits);

    const lineupBreakdownHTML = `
        <div style="margin:20px auto 4px;max-width:820px;text-align:left">
            <div style="font-size:0.7rem;font-weight:800;letter-spacing:1.5px;
                        color:var(--text-muted);text-transform:uppercase;margin-bottom:10px;
                        padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.08)">
                📋 Lineup Breakdown
            </div>
            <div class="duel-lineup-grid">
                <div>
                    <div style="margin-bottom:8px">
                        <div style="font-weight:800;font-size:0.78rem">Your Squad</div>
                        <div style="font-size:0.68rem;color:var(--text-muted)">
                            DR <strong style="color:${drColor(r.userBaseDR)}">${r.userBaseDR.toFixed(1)}</strong>
                        </div>
                        ${userTraitChips}
                    </div>
                    <div style="display:flex;flex-direction:column;gap:5px">${userRowsHTML}</div>
                </div>
                <div>
                    <div style="margin-bottom:8px">
                        <div style="font-weight:800;font-size:0.78rem;color:${gm.color}">${gm.icon} ${gm.team}</div>
                        <div style="font-size:0.68rem;color:var(--text-muted)">
                            DR <strong style="color:${drColor(r.oppBaseDR)}">${r.oppBaseDR.toFixed(1)}</strong>
                        </div>
                        ${oppTraitChips}
                    </div>
                    <div style="display:flex;flex-direction:column;gap:5px">${oppRowsHTML}</div>
                </div>
            </div>
        </div>
    `;

    div.innerHTML = `

        <div class="result-card-score">
        <div class="result-scoreboard" style="margin:4px 0 10px">
            <div class="rs-team">
                <div class="rs-team-name">Your Squad</div>
                <div class="rs-wins" id="anim-user-wins" style="color:var(--success)">0</div>
            </div>
            <div class="rs-vs">SERIES</div>
            <div class="rs-team">
                <div class="rs-team-name">${gm.team}</div>
                <div class="rs-wins" id="anim-opp-wins" style="color:var(--danger)">0</div>
            </div>
        </div>
        </div>

        <div class="result-verdict">
            <span class="result-icon" id="duel-result-icon">⏱️</span>
            <div class="result-headline" id="duel-result-headline" style="color:var(--text-muted)">SERIES IN PROGRESS</div>
        </div>

        <div id="duel-result-tail" style="opacity:0;transition:opacity 0.4s ease;width:100%">
            ${decidingGameHTML(r.games, 'You', gm.team)}
            <div class="result-summary" style="margin-top:12px">
                ${isWin
                    ? `You took the series ${r.userWins}-${r.oppWins} against the ${gm.team} (DR ${r.oppBaseDR.toFixed(1)}). Your squad graded out at <b>DR ${r.userBaseDR.toFixed(1)}</b>.`
                    : `The ${gm.team} (DR ${r.oppBaseDR.toFixed(1)}) closed you out ${r.oppWins}-${r.userWins}. Your squad graded at <b>DR ${r.userBaseDR.toFixed(1)}</b> — not enough over seven games.`
                }
            </div>

            <div class="duel-result-quip" style="color:${gm.color};margin-top:8px">
                ${gm.icon} “${isWin ? gm.lossLine : gm.winLine}”
            </div>
            <div class="duel-result-record">Rivalry vs ${gm.name}: <strong>${rec.w}–${rec.l}</strong></div>

            <details class="result-games">
                <summary>Game by game</summary>
                <div class="result-games-list" id="gauntlet-games-strip">
                    ${gamesHTML}
                </div>
            </details>

            <details class="result-games result-lineups">
                <summary>Both lineups</summary>
                ${lineupBreakdownHTML}
            </details>

            <div class="result-btns" style="margin-top:20px">
                <button class="g-action-btn gold" onclick="duelRematch()">⚔️ Rematch (new board)</button>
                <button class="g-action-btn secondary" onclick="duelNewRival()">Change Rival</button>
                <button class="g-action-btn secondary" onclick="exitDuel()">Exit to Builder</button>
            </div>
        </div>
    `;

    function revealResultFinal() {
        div.classList.add(isWin ? 'result-win' : 'result-loss');
        const iconEl = document.getElementById('duel-result-icon');
        const headEl = document.getElementById('duel-result-headline');
        if (iconEl) iconEl.textContent = isWin ? '🏆' : '💀';
        if (headEl) { headEl.textContent = isWin ? 'SERIES WON' : 'SERIES LOST'; headEl.style.color = ''; }
        const uEl = document.getElementById('anim-user-wins');
        const oEl = document.getElementById('anim-opp-wins');
        if (uEl) uEl.textContent = r.userWins;
        if (oEl) oEl.textContent = r.oppWins;
        const tail = document.getElementById('duel-result-tail');
        if (tail) tail.style.opacity = '1';
    }

    requestAnimationFrame(() => {
        if (typeof animateSeriesScore === 'function') {
            animateSeriesScore('anim-user-wins', 'anim-opp-wins', r.games, 480, revealResultFinal);
        } else {
            div.querySelectorAll('.game-row-reveal').forEach(row => {
                row.style.opacity = '1'; row.style.transform = 'translateX(0)'; row.style.transition = 'none';
            });
            revealResultFinal();
        }
    });

    return div;
}


// ════════════════════════════════════════════════════════════════════════════
// PASS & PLAY — local two-human duel.
// Shares everything structural with the CPU duel (same 20-card pool builder,
// same roster columns, same DR + best-of-7 engine). The only differences:
// both sides are human, picks alternate on one device, no GM brain, no DR edge.
// State is kept separate from duelState so the CPU flow is untouched.
// ════════════════════════════════════════════════════════════════════════════
const PVP_COLORS = { p1: 'var(--gold)', p2: '#4f9bf5' };
const PVP_ICONS  = { p1: '🟡', p2: '🔵' };

let pvpState = {
    phase: 'setup',                 // setup → draft → matchup → result
    names: { p1: 'Player 1', p2: 'Player 2' },
    pool: [],
    pendingPick: null,              // pool idx of a multi-slot card awaiting its slot
    p1Roster: { PG: null, SG: null, SF: null, PF: null, C: null },
    p2Roster: { PG: null, SG: null, SF: null, PF: null, C: null },
    pickOrder: [],
    pickIndex: 0,
    firstPicker: 'p1',
    feed: [],
    result: null,
    sessionRecord: { p1: 0, p2: 0 } // running tally across rematches this session
};

function pvpRosterFor(side) { return side === 'p1' ? pvpState.p1Roster : pvpState.p2Roster; }

// Deal a fresh board + coin flip. Names are set by the caller (pvpStart) or
// preserved (pvpRematch), so this never touches pvpState.names.
function pvpDealBoard() {
    pvpState.pool = duelBuildPool();
    pvpState.p1Roster = { PG: null, SG: null, SF: null, PF: null, C: null };
    pvpState.p2Roster = { PG: null, SG: null, SF: null, PF: null, C: null };
    pvpState.feed = [];
    pvpState.result = null;
    pvpState.pickIndex = 0;
    pvpState.pendingPick = null;

    pvpState.firstPicker = Math.random() < 0.5 ? 'p1' : 'p2';
    const A = pvpState.firstPicker;
    const B = A === 'p1' ? 'p2' : 'p1';
    // Balanced (Thue–Morse) order rather than a plain snake. Over 1,500
    // greedy-vs-greedy drafts a snake left the coin-flip winner at 54.8%;
    // this splits it 50.5/49.5 with the rosters within 0.01 Dominance Rating.
    pvpState.pickOrder = [A, B, B, A, B, A, A, B, A, B];

    pvpState.feed.unshift({
        side: A,
        text: `🪙 Coin flip: <strong>${pvpState.names[A]} picks first</strong> — balanced order.`
    });

    pvpState.phase = 'draft';
    if (typeof setModeActiveDot === 'function') setModeActiveDot('duel', true);
    renderDuelView();
}

function pvpStart() {
    // Escape at capture so every downstream innerHTML render of these names is
    // safe (they get interpolated into ~20 template strings). See duelEscapeHtml.
    const v1 = duelEscapeHtml((document.getElementById('pvp-name-1')?.value || '').trim());
    const v2 = duelEscapeHtml((document.getElementById('pvp-name-2')?.value || '').trim());
    pvpState.names = { p1: v1 || 'Player 1', p2: v2 || 'Player 2' };
    // Guard against identical names (the scoreboard reads better distinct).
    if (pvpState.names.p1 === pvpState.names.p2) pvpState.names.p2 += ' (2)';
    pvpDealBoard();
}

function pvpRematch()  { pvpDealBoard(); }                 // keep names + tally
function pvpToSetup()  { pvpState.phase = 'setup'; renderDuelView(); }  // keep names; tally persists

// ── Multi-position eligibility ───────────────────────────────
// A card can be legal at more than one slot (Kobe PG/SG, Garnett PF/C), and the
// drafter chooses which one it fills. That flexibility can strand the board: if
// both sides still need a C and the last two C-eligible cards get spent at PF,
// the draft can't finish. So a pick only counts as legal when the untaken cards
// still cover every empty slot on BOTH rosters.
//
// Kuhn's algorithm on a tiny bipartite graph (≤10 empty slots, ≤20 cards).
function pvpBoardFeasible() {
    const slots = [];
    [pvpState.p1Roster, pvpState.p2Roster].forEach(r => {
        DUEL_POS_ORDER.forEach(pos => { if (!r[pos]) slots.push(pos); });
    });
    const cards = pvpState.pool.filter(e => !e.takenBy);
    if (slots.length > cards.length) return false;

    const cardSlot = new Array(cards.length).fill(-1);   // card idx → slot idx
    const tryAssign = (s, seen) => {
        for (let c = 0; c < cards.length; c++) {
            if (seen[c] || !cards[c].eligible.includes(slots[s])) continue;
            seen[c] = true;
            if (cardSlot[c] === -1 || tryAssign(cardSlot[c], seen)) { cardSlot[c] = s; return true; }
        }
        return false;
    };
    for (let s = 0; s < slots.length; s++) {
        if (!tryAssign(s, new Array(cards.length).fill(false))) return false;
    }
    return true;
}

// Which slots `side` could put this card in right now — open on their roster,
// and leaving a board the rest of the draft can still fill.
function pvpLegalSlots(entry, side) {
    if (!entry || entry.takenBy) return [];
    const roster = pvpRosterFor(side);
    return entry.eligible.filter(pos => {
        if (roster[pos]) return false;
        entry.takenBy = side; roster[pos] = entry.player;      // provisional
        const ok = pvpBoardFeasible();
        entry.takenBy = null; roster[pos] = null;              // undo
        return ok;
    });
}

function pvpCancelPending() {
    pvpState.pendingPick = null;
    renderDuelView();
}

function pvpUserPick(poolIdx, slot) {
    if (pvpState.phase !== 'draft') return;
    const side = pvpState.pickOrder[pvpState.pickIndex];
    const entry = pvpState.pool[poolIdx];
    if (!entry || entry.takenBy) return;

    const legal = pvpLegalSlots(entry, side);
    if (!legal.length) return;
    if (!slot) {
        // Two or more slots fit — hand the choice to the drafter before committing.
        if (legal.length > 1) { pvpState.pendingPick = poolIdx; renderDuelView(); return; }
        slot = legal[0];
    }
    if (!legal.includes(slot)) return;

    const p = entry.player;
    entry.takenBy = side;
    pvpRosterFor(side)[slot] = p;
    pvpState.pendingPick = null;
    pvpState.feed.unshift({
        side,
        text: `${PVP_ICONS[side]} <strong>${pvpState.names[side]}</strong> drafts <strong>${p.name}</strong> (${p.eraTeam}) — ${slot}`
    });
    if (typeof playSound === 'function') playSound('draft');

    pvpState.pickIndex++;
    if (pvpState.pickIndex >= pvpState.pickOrder.length) pvpState.phase = 'matchup';
    renderDuelView();
}

function pvpFight() {
    if (typeof playSound === 'function') playSound('tip_off');
    setTimeout(() => {
        const p2BaseDR = calcDominanceRating(pvpState.p2Roster);   // pure, for display
        // Same shared intangible layer as the AI duel. "user" = Player 1.
        const edge = (window.LineupIntangibles)
            ? LineupIntangibles.duelEdge(pvpState.p1Roster, pvpState.p2Roster) : 0;
        const oppTeam = {
            name: pvpState.names.p2,
            drTarget: Math.max(20, Math.min(99, p2BaseDR - edge)),
            players: Object.values(pvpState.p2Roster).filter(Boolean)
        };
        // "user" = Player 1, "opp" = Player 2. seriesWon === true means P1 wins.
        pvpState.result = simulate7GameSeries(pvpState.p1Roster, oppTeam);
        pvpState.result.oppBaseDR = p2BaseDR;   // restore pure DR for display
        if (pvpState.result.seriesWon) pvpState.sessionRecord.p1++;
        else                          pvpState.sessionRecord.p2++;
        pvpState.phase = 'result';
        renderDuelView();
    }, 420);
}

// ── Setup: name the squads ───────────────────────────────────
function pvpSetupPanel() {
    const div = document.createElement('div');
    div.className = 'duel-intro';
    const rec = pvpState.sessionRecord;
    const recLine = (rec.p1 || rec.p2)
        ? `<div class="gm-record" style="margin-top:10px">Session series — 
             <strong style="color:${PVP_COLORS.p1}">${pvpState.names.p1} ${rec.p1}</strong>
             <span style="opacity:0.5"> · </span>
             <strong style="color:${PVP_COLORS.p2}">${rec.p2} ${pvpState.names.p2}</strong></div>`
        : '';

    const v1 = pvpState.names.p1 === 'Player 1' ? '' : pvpState.names.p1;
    const v2 = pvpState.names.p2 === 'Player 2' ? '' : pvpState.names.p2;

    div.innerHTML = `
        <button class="duel-back-link" onclick="duelBackToModeSelect()">← Modes</button>
        <h2>Pass &amp; Play</h2>
        <p>Two humans, one shared board of twenty cards. Take turns drafting on the same device —
           balanced order, five players each, one per slot — cards listing two
           positions can fill either. Then your rosters run a best-of-7.
           No CPU, no edges: just you two.</p>
        <div class="pvp-setup-names">
            <div class="pvp-name-field">
                <label style="color:${PVP_COLORS.p1}">${PVP_ICONS.p1} Player 1</label>
                <input id="pvp-name-1" class="pvp-name-input" maxlength="18"
                       placeholder="Player 1" value="${v1}">
            </div>
            <div class="pvp-vs-mini">VS</div>
            <div class="pvp-name-field">
                <label style="color:${PVP_COLORS.p2}">${PVP_ICONS.p2} Player 2</label>
                <input id="pvp-name-2" class="pvp-name-input" maxlength="18"
                       placeholder="Player 2" value="${v2}">
            </div>
        </div>
        ${recLine}
        <button class="duel-fight-btn" style="margin-top:18px" onclick="pvpStart()">🏀 START DRAFT</button>
        <div style="font-size:0.72rem;color:var(--text-muted);margin-top:10px">
            🪙 Coin flip decides who picks first · Open board · Traits &amp; synergies carry into the series
        </div>
    `;
    return div;
}

// ── Draft board ──────────────────────────────────────────────
function pvpDraftPanel() {
    const side = pvpState.pickOrder[pvpState.pickIndex];   // 'p1' | 'p2'
    const sideColor = PVP_COLORS[side];
    const sideName  = pvpState.names[side];
    const pickNum = Math.min(pvpState.pickIndex + 1, 10);
    const pendingName = pvpState.pendingPick !== null
        ? pvpState.pool[pvpState.pendingPick]?.player.name : null;

    const div = document.createElement('div');
    div.className = 'duel-draft';

    const banner = `<span style="color:${sideColor}">${PVP_ICONS[side]} ${sideName.toUpperCase()} — YOUR PICK</span>`;

    const cards = pvpState.pool.map((entry, idx) => {
        const p = entry.player;
        const taken = entry.takenBy;                       // null | 'p1' | 'p2'
        const legal = pvpLegalSlots(entry, side);          // slots this card can fill now
        const clickable = !taken && legal.length > 0;
        const dimmed = !taken && !clickable;               // no open slot it fits, or it would strand the board
        const choosing = pvpState.pendingPick === idx;     // waiting on a slot choice
        const icons = duelTraitIcons(p).join(' ');
        const tColor = teamColors[p.teamKey] || '#334155';

        // Multi-position cards read "PG/SG"; the slots still available to the
        // drafter are the ones highlighted.
        const posHTML = entry.eligible.map(pos =>
            `<span class="duel-pos-tag ${legal.includes(pos) ? 'open' : ''}">${pos}</span>`
        ).join('<span class="duel-pos-sep">/</span>');

        const chooser = choosing
            ? `<div class="duel-slot-choice" onclick="event.stopPropagation()">
                   ${legal.map(sl => `<button class="duel-slot-choice-btn" onclick="pvpUserPick(${idx},'${sl}')">${sl}</button>`).join('')}
                   <button class="duel-slot-choice-btn cancel" onclick="pvpCancelPending()">✕</button>
               </div>`
            : '';

        return `
            <div class="duel-card card ${taken ? 'taken taken-' + taken : ''} ${dimmed ? 'dimmed' : ''} ${clickable ? 'clickable' : ''} ${choosing ? 'choosing' : ''}"
                 style="border-top-color:${tColor};${p.ovr >= 48 ? '--glow-color:' + (teamColors[p.teamKey] || '#FDB927') + ';overflow:visible;' : ''}"
                 data-team="${p.teamKey}"
                 ${clickable && !choosing ? `onclick="pvpUserPick(${idx})"` : ''}>
                ${taken ? `<div class="duel-claim duel-claim-${taken}">${PVP_ICONS[taken]} ${taken === 'p1' ? 'P1' : 'P2'}</div>` : ''}
                <div class="duel-card-top">
                    <span class="duel-card-pos">${posHTML}</span>
                    <span class="card-ovr ${ovrClass(p.ovr)}" style="font-size:0.68rem;padding:2px 7px">OVR ${p.ovr}</span>
                </div>
                <div class="duel-card-name">${p.name}</div>
                <div class="duel-card-era">${p.eraTeam}</div>
                <div class="duel-card-arch">${p.arch}</div>
                <div class="duel-card-stats">${p.ppg} pts · ${p.rpg} reb · ${p.apg} ast</div>
                ${icons ? `<div class="duel-card-traits">${icons}</div>` : ''}
                ${chooser}
            </div>
        `;
    }).join('');

    const feed = pvpState.feed.slice(0, 4).map(f =>
        `<div class="duel-feed-line duel-feed-${f.side}">${f.text}</div>`).join('');

    div.innerHTML = `
        <div class="duel-home-row">
            <button class="duel-home-btn" onclick="duelBackToModeSelect()">← Duel Home</button>
        </div>
        <div class="duel-pass-hint">${pendingName
            ? `Pick a slot for <strong style="color:${sideColor}">${pendingName}</strong>`
            : `Hand the device to <strong style="color:${sideColor}">${sideName}</strong> — they're on the clock`}</div>
        <div class="duel-board">
            ${duelDockHTML(`
                <div class="duel-draft-header" style="border-left:4px solid ${sideColor}">
                    <div class="duel-turn-banner">${banner}</div>
                    <div class="duel-pick-count">Pick ${pickNum} / 10</div>
                </div>`, pvpState.pickOrder, pvpState.pickIndex,
                { p1: { name: pvpState.names.p1, short: 'P1', color: PVP_COLORS.p1 }, p2: { name: pvpState.names.p2, short: 'P2', color: PVP_COLORS.p2 } },
                duelSquadHTML(pvpState.p1Roster, PVP_ICONS.p1 + ' ' + pvpState.names.p1, PVP_COLORS.p1, { side: 'a', active: side === 'p1', plain: pvpState.names.p1 }),
                duelSquadHTML(pvpState.p2Roster, PVP_ICONS.p2 + ' ' + pvpState.names.p2, PVP_COLORS.p2, { side: 'b', active: side === 'p2', plain: pvpState.names.p2 }))}
            <div class="duel-pool" style="--pool-accent:${sideColor}">${cards}</div>
        </div>
        <div class="duel-feed">${feed}</div>
    `;

    // Glow layers for 48+ OVR cards (same as CPU pool).
    pvpState.pool.forEach((entry, idx) => {
        const p = entry.player;
        if (p.ovr < 48) return;
        const card = div.querySelectorAll('.duel-pool .duel-card')[idx];
        if (!card) return;
        card.classList.add(p.ovr === 50 ? 'card-pantheon' : 'card-elite');
        const glowEl = document.createElement('div');
        glowEl.className = 'card-glow-layer';
        card.insertBefore(glowEl, card.firstChild);
    });

    return div;
}

// ── Matchup: tale of the tape (both human, no edge) ──────────
function pvpMatchupPanel() {
    const p1DR = calcDominanceRating(pvpState.p1Roster);
    const p2DR = calcDominanceRating(pvpState.p2Roster);
    const p1T = traitLabels(detectTraits(Object.values(pvpState.p1Roster)));
    const p2T = traitLabels(detectTraits(Object.values(pvpState.p2Roster)));
    const chip = l => `<span class="duel-trait-chip" title="${l.desc}">${l.icon} ${l.name}</span>`;

    const div = document.createElement('div');
    div.className = 'duel-matchup';
    div.innerHTML = `
        <div class="duel-home-row">
            <button class="duel-home-btn" onclick="duelBackToModeSelect()">← Duel Home</button>
        </div>
        <h2 class="duel-matchup-title">Tale of the Tape</h2>
        <div class="duel-tape">
            <div class="duel-tape-side">
                <div class="duel-tape-name" style="color:${PVP_COLORS.p1}">${PVP_ICONS.p1} ${pvpState.names.p1}</div>
                <div class="duel-tape-dr" style="color:${drColor(p1DR)}">${p1DR.toFixed(1)}</div>
                <div class="duel-tape-drlabel">Dominance Rating</div>
                <div class="duel-tape-traits">${p1T.length ? p1T.map(chip).join('') : '<span class="duel-trait-chip none">No traits</span>'}</div>
            </div>
            <div class="duel-tape-vs">VS</div>
            <div class="duel-tape-side">
                <div class="duel-tape-name" style="color:${PVP_COLORS.p2}">${PVP_ICONS.p2} ${pvpState.names.p2}</div>
                <div class="duel-tape-dr" style="color:${drColor(p2DR)}">${p2DR.toFixed(1)}</div>
                <div class="duel-tape-drlabel">Dominance Rating</div>
                <div class="duel-tape-traits">${p2T.length ? p2T.map(chip).join('') : '<span class="duel-trait-chip none">No traits</span>'}</div>
            </div>
        </div>
        <div class="duel-board" style="margin-top:14px">
            ${duelRosterColHTML(pvpState.p1Roster, pvpState.names.p1, PVP_COLORS.p1, false)}
            <div class="duel-tape-center-note">
                <button class="duel-fight-btn" onclick="pvpFight()">🏀 TIP OFF THE SERIES</button>
                <span>Best-of-7. Stamina, IQ, blitz, and clutch traits all swing games — a DR edge is a lean, not a lock.</span>
            </div>
            ${duelRosterColHTML(pvpState.p2Roster, pvpState.names.p2, PVP_COLORS.p2, false)}
        </div>
    `;
    return div;
}

// ── Result: neutral two-human framing ────────────────────────
function pvpResultPanel() {
    const r = pvpState.result;
    const p1Won = r.seriesWon;                 // "user" === Player 1
    const winSide = p1Won ? 'p1' : 'p2';
    const winName = pvpState.names[winSide];
    const winColor = PVP_COLORS[winSide];
    const rec = pvpState.sessionRecord;

    const div = document.createElement('div');
    div.className = 'gauntlet-result';         // neutral until reveal (no spoiler)

    // Game-by-game strip — coloured by which player won each game.
    const gamesHTML = r.games.map((g, i) => {
        const wColor = g.userWon ? PVP_COLORS.p1 : PVP_COLORS.p2;
        const wIcon  = g.userWon ? PVP_ICONS.p1 : PVP_ICONS.p2;
        const wLabel = g.userWon ? 'P1' : 'P2';
        const chips = g.tags
            .map(t => gameTagChip(t, g.userWon))
            .filter(Boolean)
            .map(c => `<span style="color:${c.color};font-size:0.62rem;font-weight:700;white-space:nowrap">${c.icon} ${c.text}</span>`)
            .join('<span style="opacity:0.3"> · </span>');
        return `
            <div class="game-row-reveal" data-game-idx="${i}"
                 style="display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:9px;
                        opacity:0;transform:translateX(-12px);
                        transition:opacity 0.28s ease,transform 0.28s ease;
                        background:linear-gradient(90deg, ${wColor}22, transparent 70%);
                        border:1px solid ${wColor}44">
                <div style="font-weight:800;font-size:0.8rem;min-width:48px;color:var(--text-muted)">Game ${g.game}</div>
                <div style="font-weight:900;font-size:0.9rem;min-width:34px;color:${wColor}">${wIcon} ${wLabel}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);min-width:96px">
                    DR ${g.userDR} <span style="opacity:0.5">vs</span> ${g.oppDR}
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;flex:1">${chips}</div>
            </div>`;
    }).join('');

    const p1Rows = DUEL_POS_ORDER.filter(pos => pvpState.p1Roster[pos])
        .map(pos => duelPlayerRowHTML(pvpState.p1Roster[pos], pos)).join('');
    const p2Rows = DUEL_POS_ORDER.filter(pos => pvpState.p2Roster[pos])
        .map(pos => duelPlayerRowHTML(pvpState.p2Roster[pos], pos)).join('');

    const lineupBreakdownHTML = `
        <div style="margin:20px auto 4px;max-width:820px;text-align:left">
            <div style="font-size:0.7rem;font-weight:800;letter-spacing:1.5px;
                        color:var(--text-muted);text-transform:uppercase;margin-bottom:10px;
                        padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.08)">
                📋 Lineup Breakdown
            </div>
            <div class="duel-lineup-grid">
                <div>
                    <div style="margin-bottom:8px">
                        <div style="font-weight:800;font-size:0.78rem;color:${PVP_COLORS.p1}">${PVP_ICONS.p1} ${pvpState.names.p1}</div>
                        <div style="font-size:0.68rem;color:var(--text-muted)">
                            DR <strong style="color:${drColor(r.userBaseDR)}">${r.userBaseDR.toFixed(1)}</strong>
                        </div>
                        ${duelTraitChipsHTML(r.userTraits)}
                    </div>
                    <div style="display:flex;flex-direction:column;gap:5px">${p1Rows}</div>
                </div>
                <div>
                    <div style="margin-bottom:8px">
                        <div style="font-weight:800;font-size:0.78rem;color:${PVP_COLORS.p2}">${PVP_ICONS.p2} ${pvpState.names.p2}</div>
                        <div style="font-size:0.68rem;color:var(--text-muted)">
                            DR <strong style="color:${drColor(r.oppBaseDR)}">${r.oppBaseDR.toFixed(1)}</strong>
                        </div>
                        ${duelTraitChipsHTML(r.oppTraits)}
                    </div>
                    <div style="display:flex;flex-direction:column;gap:5px">${p2Rows}</div>
                </div>
            </div>
        </div>
    `;

    div.innerHTML = `

        <div class="result-card-score">
        <div class="result-scoreboard" style="margin:4px 0 10px">
            <div class="rs-team">
                <div class="rs-team-name" style="color:${PVP_COLORS.p1}">${PVP_ICONS.p1} ${pvpState.names.p1}</div>
                <div class="rs-wins" id="anim-user-wins" style="color:${PVP_COLORS.p1}">0</div>
            </div>
            <div class="rs-vs">SERIES</div>
            <div class="rs-team">
                <div class="rs-team-name" style="color:${PVP_COLORS.p2}">${PVP_ICONS.p2} ${pvpState.names.p2}</div>
                <div class="rs-wins" id="anim-opp-wins" style="color:${PVP_COLORS.p2}">0</div>
            </div>
        </div>
        </div>

        <div class="result-verdict">
            <span class="result-icon" id="duel-result-icon">⏱️</span>
            <div class="result-headline" id="duel-result-headline" style="color:var(--text-muted)">SERIES IN PROGRESS</div>
        </div>

        <div id="duel-result-tail" style="opacity:0;transition:opacity 0.4s ease;width:100%">
            ${decidingGameHTML(r.games, pvpState.names.p1, pvpState.names.p2)}
            <div class="result-summary" style="margin-top:12px">
                <strong style="color:${winColor}">${winName}</strong> takes the series
                <strong>${Math.max(r.userWins, r.oppWins)}-${Math.min(r.userWins, r.oppWins)}</strong>.
                ${p1Won
                    ? `${pvpState.names.p1}'s squad graded at <b>DR ${r.userBaseDR.toFixed(1)}</b> over ${pvpState.names.p2}'s <b>DR ${r.oppBaseDR.toFixed(1)}</b>.`
                    : `${pvpState.names.p2}'s squad graded at <b>DR ${r.oppBaseDR.toFixed(1)}</b> over ${pvpState.names.p1}'s <b>DR ${r.userBaseDR.toFixed(1)}</b>.`}
            </div>

            <div class="duel-result-record" style="margin-top:8px">Session series:
                <strong style="color:${PVP_COLORS.p1}">${pvpState.names.p1} ${rec.p1}</strong>
                <span style="opacity:0.5"> · </span>
                <strong style="color:${PVP_COLORS.p2}">${rec.p2} ${pvpState.names.p2}</strong>
            </div>

            <details class="result-games">
                <summary>Game by game</summary>
                <div class="result-games-list" id="gauntlet-games-strip">
                    ${gamesHTML}
                </div>
            </details>

            <details class="result-games result-lineups">
                <summary>Both lineups</summary>
                ${lineupBreakdownHTML}
            </details>

            <div class="result-btns" style="margin-top:20px">
                <button class="g-action-btn gold" onclick="pvpRematch()">⚔️ Rematch (new board)</button>
                <button class="g-action-btn secondary" onclick="pvpToSetup()">Change Players</button>
                <button class="g-action-btn secondary" onclick="duelBackToModeSelect()">🏠 Duel Home</button>
                <button class="g-action-btn secondary" onclick="exitDuel()">Exit to Builder</button>
            </div>
        </div>
    `;

    function revealResultFinal() {
        const iconEl = document.getElementById('duel-result-icon');
        const headEl = document.getElementById('duel-result-headline');
        if (iconEl) iconEl.textContent = '🏆';
        if (headEl) {
            headEl.textContent = `${winName.toUpperCase()} WINS`;
            headEl.style.color = winColor;
        }
        // Tint the panel toward the winner's colour.
        div.style.borderColor = `${winColor}73`;
        div.style.background = `linear-gradient(170deg, ${winColor}14, var(--surface) 45%)`;
        const uEl = document.getElementById('anim-user-wins');
        const oEl = document.getElementById('anim-opp-wins');
        if (uEl) uEl.textContent = r.userWins;
        if (oEl) oEl.textContent = r.oppWins;
        const tail = document.getElementById('duel-result-tail');
        if (tail) tail.style.opacity = '1';
    }

    requestAnimationFrame(() => {
        if (typeof animateSeriesScore === 'function') {
            animateSeriesScore('anim-user-wins', 'anim-opp-wins', r.games, 480, revealResultFinal);
        } else {
            div.querySelectorAll('.game-row-reveal').forEach(row => {
                row.style.opacity = '1'; row.style.transform = 'translateX(0)'; row.style.transition = 'none';
            });
            revealResultFinal();
        }
    });

    return div;
}
