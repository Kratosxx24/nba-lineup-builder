// ============================================================
// GAUNTLET.JS — Gauntlet Mode UI, state & flow  (main file)
// ============================================================
// This mode was split across four files for easier editing.
// Load order in index.html (all AFTER players.js & script.js):
//
//   <script src="gauntlet-config.js"></script>   // knobs + traits
//   <script src="gauntlet-teams.js"></script>    // the opponent pool  ← edit teams here
//   <script src="gauntlet-engine.js"></script>   // DR + series math
//   <script src="gauntlet.js"></script>          // this file: UI, state, handlers
//
// The lineup BUILDER still runs on the 0–82 Win formula (script.js,
// untouched). GAUNTLET runs on its own Dominance Rating (DR, 0–99)
// and a simulated best-of-7 series. The two systems are independent.
// ============================================================

// ── Gauntlet state ───────────────────────────────────────────
let gauntletState = {
    active: false,
    difficulty: null,
    budget: 0,
    roster: { PG: null, SG: null, SF: null, PF: null, C: null },
    rounds: [],
    currentRound: 0,
    draftingPos: null,
    results: [],
    phase: 'intro',
    currentPool: [],
    rerollsUsed: 0,
    fighting: false            // false | 'pending' (tip-off sound playing) | 'cancelled' (left mid tip-off)
};

// ── Helpers ──────────────────────────────────────────────────
function gauntletRemaining() {
    return gauntletState.budget - Object.values(gauntletState.roster)
        .filter(Boolean)
        .reduce((s, p) => s + p.cost, 0);
}

function gauntletFilled() {
    return Object.values(gauntletState.roster).filter(Boolean).length;
}

// Escape data before it goes into innerHTML (names, flavor text, labels).
function gauntletEsc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function gauntletViewActive() {
    const v = document.getElementById('gauntlet-view');
    return !!(v && v.classList.contains('active'));
}

// ── Series playback (Gauntlet and Duel result screens) ───────
// Steps through the games of a finished series: reveals each game row,
// ticks the scoreboard and plays a tick, then the win/loss sound and
// onDone(). Everything it touches is looked up inside `root`, so a result
// panel left in another (hidden) mode can never receive this score.
// Timers are kept per owner ('gauntlet' | 'duel') so leaving a mode can
// cancel them. With prefers-reduced-motion, or `instant`, the final state
// shows at once with no sound.
const SeriesPlayback = (function () {
    const running = {};   // owner -> [timeout ids]

    function reducedMotion() {
        return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    function cancel(owner) {
        (running[owner] || []).forEach(clearTimeout);
        delete running[owner];
    }
    function showAllRows(root) {
        root.querySelectorAll('.game-row-reveal').forEach(row => {
            row.style.transition = 'none';
            row.style.opacity = '1';
            row.style.transform = 'none';
        });
    }
    // Sounds only while the owning view is on screen.
    function sound(viewId, name) {
        if (typeof playSound !== 'function') return;
        const v = document.getElementById(viewId);
        if (v && v.classList.contains('active')) playSound(name);
    }
    function pop(el) {
        el.classList.remove('landed');
        void el.offsetWidth;
        el.classList.add('landed');
    }

    // o: { owner, viewId, root, games, stepMs, instant, onDone }
    function play(o) {
        cancel(o.owner);
        if (!o.root || !o.root.isConnected) return;
        if (o.instant || reducedMotion()) {
            showAllRows(o.root);
            o.onDone();
            return;
        }
        const uEl = o.root.querySelector('.rs-wins[data-side="user"]');
        const oEl = o.root.querySelector('.rs-wins[data-side="opp"]');
        const ids = running[o.owner] = [];
        let u = 0, p = 0;
        o.games.forEach((g, i) => {
            ids.push(setTimeout(() => {
                const row = o.root.querySelector(`.game-row-reveal[data-game-idx="${i}"]`);
                if (row) { row.style.opacity = '1'; row.style.transform = 'translateX(0)'; }
                if (g.userWon) { u++; if (uEl) { uEl.textContent = u; pop(uEl); } }
                else           { p++; if (oEl) { oEl.textContent = p; pop(oEl); } }
                if (i === o.games.length - 1) {
                    sound(o.viewId, u > p ? 'win' : 'loss');
                    ids.push(setTimeout(() => { delete running[o.owner]; o.onDone(); }, 380));
                } else {
                    sound(o.viewId, 'draft');
                }
            }, o.stepMs * (i + 1)));
        });
    }
    return { play, cancel };
})();
window.SeriesPlayback = SeriesPlayback;

// Move focus into freshly rendered content (views are rebuilt with
// innerHTML, which otherwise drops focus to <body>).
function gauntletFocus(sel) {
    queueMicrotask(() => {
        const el = document.querySelector('#gauntlet-view ' + sel);
        if (el) el.focus({ preventScroll: true });
    });
}

// ── Round list builder ───────────────────────────────────────
// Difficulty curves the tier of each round. Tiers are REVERSED (Tier 1 = elite),
// so the plan samples from weak (Tier 4) up to elite (Tier 1); the final sort by
// drTarget keeps the last series the strongest.
function buildRoundList(difficulty) {
    const cfg = GAUNTLET_DIFFICULTIES[difficulty];
    const n = cfg.rounds;

    const byTier = t => GAUNTLET_OPPONENTS.filter(o => o.tier === t);

    // Tier plan per difficulty. Tier 1 is the elite pool, so plans run 4→1
    // (weak→elite). Every difficulty plays `rounds` series; keep the LAST n
    // steps so each run still ends where its plan does. (Taking the first n
    // cut Immortal's and GOAT Killer's Tier 1 rounds, so the hardest mode
    // never met an elite team while the easiest did.)
    let plan;
    if (difficulty === 'legend')        plan = [4, 4, 3, 1];
    else if (difficulty === 'immortal') plan = [4, 3, 3, 2, 1];
    else                                plan = [4, 4, 3, 2, 1, 1]; // goat: ends on back-to-back elites
    plan = plan.slice(-n);

    const used = new Set();
    const rounds = [];

    plan.forEach(tier => {
        let candidates = byTier(tier).filter(o => !used.has(o.id));
        if (candidates.length === 0) {
            // fall back to any unused opponent of nearest tier
            candidates = GAUNTLET_OPPONENTS.filter(o => !used.has(o.id));
        }
        const team = candidates[Math.floor(Math.random() * candidates.length)];
        used.add(team.id);
        rounds.push(team);
    });

    // Ascending difficulty by DR so the climb feels right.
    rounds.sort((a, b) => a.drTarget - b.drTarget);
    return rounds;
}

// ── Render functions ─────────────────────────────────────────
function renderGauntletView() {
    const view = document.getElementById('gauntlet-view');
    if (!view) return;

    view.innerHTML = '';
    const phase = gauntletState.phase;

    if (phase === 'intro') {
        view.appendChild(buildIntroPanel());
    } else if (phase === 'build') {
        view.appendChild(buildBracketStrip());
        view.appendChild(buildBuildPanel());
    } else if (phase === 'result') {
        view.appendChild(buildBracketStrip());
        const rPanel = buildResultPanel();
        view.appendChild(rPanel);
        // Sound fires after panel is in DOM
        // Win/loss sound fires at end of game-by-game score animation (in animateSeriesScore)
    } else if (phase === 'complete') {
        view.appendChild(buildCompletePanel());
    }
}

function buildIntroPanel() {
    const div = document.createElement('div');
    div.className = 'gauntlet-intro';

    div.innerHTML = `
        <h2>⚔️ Gauntlet Mode — Postseason Run</h2>
        <p>Build one roster and survive a bracket of legendary teams. Each round is a
        <b>best-of-7 series</b> — win 4 games to advance. Your roster's <b>Dominance Rating (DR)</b>
        is graded 0–100, then the series is simulated game-by-game. Fatigue, IQ, pace, toughness and
        clutch genes all swing individual games. Draft once, then tweak between rounds within the same cap. Choose your difficulty.</p>
        <div class="gauntlet-difficulty-row" role="group" aria-label="Difficulty">
            ${Object.entries(GAUNTLET_DIFFICULTIES).map(([key, cfg]) => `
                <div class="gauntlet-diff-btn diff-${key} ${gauntletState.difficulty === key ? 'selected' : ''}"
                     role="button" tabindex="0" data-diff="${key}"
                     aria-pressed="${gauntletState.difficulty === key ? 'true' : 'false'}"
                     onclick="selectDifficulty('${key}')">
                    <div class="diff-name">${cfg.name}</div>
                    <div class="diff-budget">$${cfg.budget} budget</div>
                    <div class="diff-rounds">${cfg.rounds} series</div>
                    <div style="font-size:0.72rem;color:var(--text-muted);margin-top:4px;line-height:1.3">${cfg.description}</div>
                </div>
            `).join('')}
        </div>
        <button class="start-gauntlet-btn" onclick="startGauntlet()"
                ${gauntletState.difficulty ? '' : 'disabled style="opacity:0.4;cursor:not-allowed"'}>
            ⚔️ BEGIN GAUNTLET
        </button>
    `;
    return div;
}

function drColor(dr) {
    if (dr >= 94) return '#a855f7';
    if (dr >= 88) return '#ef4444';
    if (dr >= 80) return '#f97316';
    if (dr >= 70) return '#FDB927';
    return '#22c55e';
}

function buildBracketStrip() {
    const div = document.createElement('div');
    div.className = 'gauntlet-bracket';

    gauntletState.rounds.forEach((opp, i) => {
        const result = gauntletState.results[i];

        let cls = 'locked';
        let statusIcon = '🔒';
        if (result) {
            cls = result.won ? 'completed' : 'failed';
            statusIcon = result.won ? '✅' : '❌';
        } else if (i === gauntletState.currentRound) {
            cls = 'current';
            statusIcon = '⚔️';
        }

        const seriesLine = result
            ? `<div class="br-record" style="color:${result.won ? 'var(--success)' : 'var(--danger)'}">Series ${result.userWins}-${result.oppWins}</div>`
            : `<div class="br-record">DR ${opp.drTarget}</div>`;

        div.innerHTML += `
            <div class="bracket-round ${cls}">
                <div class="br-num">Round ${i + 1}</div>
                <div class="br-name">${gauntletEsc(opp.name.replace(/^'[0-9]+ /, ''))}</div>
                ${seriesLine}
                <div class="br-status">${statusIcon}</div>
            </div>
        `;
    });
    return div;
}

function buildBuildPanel() {
    const opp = gauntletState.rounds[gauntletState.currentRound];
    const oppRoster = buildOpponentRoster(opp);
    const oppPlayers = Object.values(oppRoster).filter(Boolean);

    const remaining = gauntletRemaining();
    const spent = gauntletState.budget - remaining;
    const pct = Math.min((spent / gauntletState.budget) * 100, 100);
    const barClass = pct >= 100 ? 'over' : pct >= 85 ? 'warn' : '';

    // Live DR readout for the user's current build.
    const userDR = gauntletFilled() === 5 ? calcDominanceRating(gauntletState.roster) : null;

    const container = document.createElement('div');
    container.className = 'gauntlet-build';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '20px';
    container.style.width = '100%';

    container.innerHTML = `
        ${buildOpponentPanelHTML(opp, oppPlayers)}

        <div class="gauntlet-budget-bar">
            <div>
                <div class="gb-label">Cap Space</div>
                <div class="gb-amount ${remaining < 0 ? 'danger' : ''}">$${remaining}</div>
            </div>
            <div class="gb-track"><div class="gb-fill ${barClass}" style="width:${pct}%"></div></div>
            <div style="text-align:right">
                <div class="gb-label">Your Dominance Rating</div>
                <div style="font-size:1.3rem;font-weight:900;color:var(--text)">
                    ${userDR != null ? Math.round(userDR) : '—'}<span style="font-size:0.7rem;color:var(--text-muted);font-weight:600"> /100</span>
                </div>
            </div>
        </div>

        <div class="gauntlet-slots">
            ${['PG', 'SG', 'SF', 'PF', 'C'].map(pos => buildSlotHTML(pos)).join('')}
        </div>

        <div class="gauntlet-action-row" style="display:flex;gap:10px;align-items:center;">
            ${gauntletActionRowHTML()}
        </div>
        <div class="gauntlet-footer">NBA Gauntlet · Dominance Rating Engine 2026</div>
    `;
    return container;
}

// One fixed layout for the action row: the primary cell (hint or Play
// button) grows on the left, Reset and Change Budget stay pinned right.
function gauntletActionRowHTML() {
    const primary = gauntletFilled() === 5
        ? `<button class="g-action-btn gold g-play-btn" onclick="gauntletPlaySeries(this)">⚔️ PLAY SERIES — ROUND ${gauntletState.currentRound + 1}</button>`
        : `<span class="g-action-hint" style="font-size:0.8rem;color:var(--text-muted)">Fill all 5 slots to start the series</span>`;
    return `
        <div class="g-action-primary" style="flex:1 1 auto;min-width:0;display:flex;align-items:center">${primary}</div>
        <button class="g-action-btn secondary" onclick="resetGauntletRoster()">↺ Reset</button>
        <button class="g-action-btn secondary" onclick="changeGauntletBudget()">💰 Change Budget</button>`;
}

function buildSlotHTML(pos) {
    const p = gauntletState.roster[pos];
    if (p) {
        const tColor = teamColors[p.teamKey] || '#334155';
        return `
            <div class="g-slot filled" data-pos="${pos}" style="border-top:3px solid ${tColor};">
                <button class="g-drop-btn" aria-label="Drop ${gauntletEsc(p.name)} from ${pos}" onclick="gauntletDrop('${pos}');event.stopPropagation()">✕</button>
                <div class="g-pos" style="font-size:0.75rem;color:var(--accent)">${pos}</div>
                <div class="g-player-name">${gauntletEsc(p.name)}</div>
                <div class="g-player-meta" style="margin-bottom:3px">${gauntletEsc(p.eraTeam)}</div>
                <span class="card-ovr ${ovrClass(p.ovr)}" style="font-size:0.70rem;padding:1px 6px">OVR ${p.ovr}</span>
                <div style="font-size:0.65rem;color:var(--money);font-weight:700;margin-top:2px">$${p.cost}</div>
            </div>
        `;
    }
    return `
        <div class="g-slot" data-pos="${pos}" role="button" tabindex="0" aria-label="Draft a ${pos}" onclick="gauntletOpenDraft('${pos}')">
            <div class="g-pos">${pos}</div>
            <div style="font-size:0.72rem;color:var(--text-muted)">Click to Draft</div>
        </div>
    `;
}

function buildOpponentPanelHTML(opp, oppPlayers) {
    const tierColor = drColor(opp.drTarget);
    const tierNames = { 1: 'Mega Squad', 2: 'Historic', 3: 'Schematic Trap', 4: 'Gateway' };

    // Scout the opponent's traits for the report.
    const oppTraits = detectTraits(opp.players);
    const labels = traitLabels(oppTraits);
    const traitHTML = labels.length
        ? `<div class="gob-traits" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
             ${labels.map(l => `<span title="${gauntletEsc(l.desc)}" style="font-size:0.66rem;font-weight:700;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:6px;padding:2px 7px">${l.icon} ${l.name}</span>`).join('')}
           </div>`
        : '';

    return `
        <div class="gauntlet-opponent-banner">
            <div class="gob-left">
                <div class="gop-header">Round ${gauntletState.currentRound + 1} · ${tierNames[opp.tier] || ''}</div>
                <div class="gop-title">${gauntletEsc(opp.name)}</div>
                <div class="gop-flavor">${gauntletEsc(opp.flavor)}</div>
                ${traitHTML}
            </div>
            <div class="gob-players">
                ${oppPlayers.map(p => `
                    <div class="gob-player">
                        <span class="gob-player-name">${gauntletEsc(p.name)}</span>
                        <span class="gob-player-sub">${gauntletEsc(p.pos)}</span>
                        <span class="card-ovr ${ovrClass(p.ovr)}" style="font-size:0.78rem;padding:3px 8px;min-width:52px">OVR ${p.ovr}</span>
                    </div>
                `).join('')}
            </div>
            <div class="gob-target">
                <div class="gob-target-num" style="--dr-color:${tierColor}">${opp.drTarget}</div>
                <div class="gob-target-label">Dominance Rating</div>
            </div>
        </div>
    `;
}

function buildDraftPool() {
    const pos = gauntletState.draftingPos;
    const remaining = gauntletRemaining();

    // Keyed on the player's name, like the Builder and Roulette: no one can
    // appear twice in a lineup, even from two different seasons.
    const drafted = new Set(
        Object.values(gauntletState.roster).filter(Boolean).map(p => p.name)
    );

    // Only surface players the user can actually afford.
    // Filter BEFORE the random draw so unaffordable cards never appear.
    const available = db
        .filter(p => p.positions.includes(pos))
        .filter(p => !drafted.has(p.name))
        .filter(p => p.cost <= remaining);

    // Shuffle, then keep one season per name so the pool never lists a name twice.
    const seenNames = new Set();
    const shuffled = [...available].sort(() => 0.5 - Math.random())
        .filter(p => !seenNames.has(p.name) && seenNames.add(p.name));
    const pool = shuffled.slice(0, 5).sort((a, b) => a.ovr - b.ovr); // ascending OVR like script.js
    gauntletState.currentPool = pool;

    const div = document.createElement('div');
    div.className = 'gauntlet-draft-pool';
    div.id = 'gauntlet-draft-pool';

    // Edge case: spent so much nothing at this position fits the budget.
    if (pool.length === 0) {
        div.innerHTML = `
            <div class="gdp-header">
                <div class="gdp-title">Drafting: ${pos}</div>
                <button class="g-action-btn secondary g-pool-cancel" onclick="gauntletCloseDraft()">Cancel</button>
            </div>
            <div style="padding:32px;text-align:center;color:var(--text-muted)">
                <div style="font-size:1.6rem;margin-bottom:8px">💸</div>
                <div style="font-weight:700;color:var(--danger);margin-bottom:6px">No ${pos}s in budget</div>
                <div style="font-size:0.8rem">You have <strong style="color:var(--money)">$${remaining}</strong> left.
                Drop a player from your roster to free up cap space.</div>
            </div>`;
        return div;
    }

    const config = GAUNTLET_DIFFICULTIES[gauntletState.difficulty];
    const maxRerolls = config ? (config.rerolls || 0) : 0;
    const rerollsLeft = maxRerolls - gauntletState.rerollsUsed;
    const rerollDisabled = rerollsLeft <= 0;
    const rerollLabel = `🔄 Re-roll (${Math.max(0, rerollsLeft)} left)`;

    let html = `
        <div class="gdp-header">
            <div class="gdp-title">Drafting: ${pos} <span style="font-size:0.75rem;color:var(--money);font-weight:600">· $${remaining} left</span></div>
            <div style="display:flex;gap:8px">
                <button class="g-action-btn secondary g-pool-cancel" onclick="gauntletCloseDraft()">Cancel</button>
                ${maxRerolls > 0 ? `<button class="g-action-btn secondary${rerollDisabled ? ' disabled' : ''}" onclick="gauntletReroll()" ${rerollDisabled ? 'disabled' : ''}>${rerollLabel}</button>` : ''}
            </div>
        </div>
        <div class="gdp-grid">
    `;

    pool.forEach((p, idx) => {
        const tColor = teamColors[p.teamKey] || '#334155';
        const archClass = 'arch-' + p.arch.toLowerCase().replace(/[^a-z0-9]+/g, '-');

        html += `
            <div class="card g-card-enter" style="border-top-color:${tColor};animation-delay:${idx * 50}ms" data-team="${p.teamKey}">
                <div class="card-top-section">
                    <div class="card-name-row">
                        <div class="card-team">${gauntletEsc(p.eraTeam)}</div>
                        <div class="card-name">${gauntletEsc(p.name)}</div>
                    </div>
                    <span class="card-ovr ${ovrClass(p.ovr)}">OVR ${p.ovr}</span>
                </div>
                <div class="card-cost-row">
                    <span class="cost-label">$${p.cost}</span>
                    <div class="arch-badge ${archClass}">${gauntletEsc(p.arch)}</div>
                </div>
                <div class="card-stats">
                    <div class="stat-row"><span>PPG:</span><strong>${p.ppg}</strong></div>
                    <div class="stat-row"><span>RPG:</span><strong>${p.rpg}</strong></div>
                    <div class="stat-row"><span>APG:</span><strong>${p.apg}</strong></div>
                    <div class="stat-row vet-stat-row"><span>OFF:</span><strong>${p.off}</strong></div>
                    <div class="stat-row vet-stat-row"><span>DEF:</span><strong>${p.def}</strong></div>
                    <div class="stat-row vet-stat-row"><span>TS%:</span><strong>${p.ts}%</strong></div>
                </div>
                <button class="card-draft-btn action-btn" aria-label="Draft ${gauntletEsc(p.name)}, ${gauntletEsc(p.eraTeam)}" onclick="gauntletPickPlayer(${idx})">
                    DRAFT
                </button>
            </div>
        `;
    });

    html += `</div>`;
    div.innerHTML = html;

    // ── Team color wash + elite glow (mirrors script.js logic) ──────────
    // The .card::after pseudo handles the wash via data-team attr already.
    // For glow: inject .card-glow-layer into 48+ OVR cards.
    pool.forEach((p, idx) => {
        const card = div.querySelectorAll('.gdp-grid .card')[idx];
        if (!card) return;
        if (p.ovr >= 48) {
            const tColor = teamColors[p.teamKey] || '#FDB927';
            card.style.setProperty('--glow-color', tColor);
            card.classList.add(p.ovr === 50 ? 'card-pantheon' : 'card-elite');
            card.style.overflow = 'visible';
            const glowEl = document.createElement('div');
            glowEl.className = 'card-glow-layer';
            card.insertBefore(glowEl, card.firstChild);
        }
    });

    return div;
}

// ── Series result tag → display chip ─────────────────────────
function gameTagChip(tag, userWon) {
    const map = {
        iron:     { icon: '🔋', text: 'Iron Man held up', color: '#22d3ee' },
        iq:       { icon: '🧠', text: 'Decoded their sets', color: '#a78bfa' },
        blitz:    { icon: '⚡', text: 'Blitzed early', color: '#facc15' },
        survive:  { icon: '🛡️', text: 'Owned elimination', color: '#fb923c' },
        tight:    { icon: '⏱️', text: 'Came down to the wire', color: '#94a3b8' },
        clutch:   { icon: '🧊', text: 'Closed it out', color: '#22c55e' },
        noclutch: { icon: '💔', text: 'No closer — collapsed late', color: '#ef4444' },
        blowout:  { icon: '💥', text: userWon ? 'Statement blowout' : 'Got run off the floor', color: '#94a3b8' },
    };
    return map[tag.t] || null;
}

function buildResultPanel() {
    const result = gauntletState.results[gauntletState.currentRound - 1];
    const isWin = result.won;
    const isLast = gauntletState.currentRound >= gauntletState.rounds.length;
    const opp = result.opponent;

    const div = document.createElement('div');
    div.className = 'gauntlet-result';  // neutral until animation ends — no spoiler

    // ── Game-by-game strip ─────────────────────────────────────
    // Game rows start hidden; animateSeriesScore reveals each in sync with score
    const gamesHTML = result.games.map((g, i) => {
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
            </div>
        `;
    }).join('');

    // ── Lineup breakdown helpers ───────────────────────────────
    // Per-player trait icons (only the ones they personally carry).
    const TRAIT_ICON = { ironMan: '🔋', eliteIQ: '🧠', blitz: '⚡', survivalist: '🛡️', ice: '🧊' };
    function playerTraitIcons(player) {
        const k = `${player.name}|${player.eraTeam}`;
        const icons = [];
        if (TRAIT_IRON_MAN.has(k))    icons.push('🔋');
        if (TRAIT_ELITE_IQ.has(k))    icons.push('🧠');
        if (TRAIT_BLITZ.has(k))       icons.push('⚡');
        if (TRAIT_SURVIVALIST.has(k)) icons.push('🛡️');
        if (TRAIT_ICE.has(k))         icons.push('🧊');
        return icons.join(' ');
    }

    // One player row — used for both sides.
    function playerRowHTML(p, showCost, slot) {
        const tColor = (teamColors && teamColors[p.teamKey]) || '#334155';
        const icons = playerTraitIcons(p);
        return `
            <div class="duel-prow" style="display:flex;align-items:center;gap:9px;padding:7px 10px;border-radius:8px;
                        background:rgba(255,255,255,0.04);border-left:3px solid ${tColor}">
                <div style="font-size:0.62rem;font-weight:800;color:var(--text-muted);
                            min-width:22px;text-align:center;letter-spacing:.5px">${slot || p.pos}</div>
                <div style="flex:1;min-width:0">
                    <div style="font-weight:700;font-size:0.82rem;white-space:nowrap;
                                overflow:hidden;text-overflow:ellipsis">${gauntletEsc(p.name)}</div>
                    <div style="font-size:0.67rem;color:var(--text-muted)">${gauntletEsc(p.eraTeam)}</div>
                </div>
                ${icons ? `<div style="font-size:0.75rem;letter-spacing:1px">${icons}</div>` : ''}
                <div class="duel-prow-stats" style="text-align:right;flex-shrink:0">
                    <div style="font-size:0.68rem;color:var(--text-muted)">
                        ${p.ppg}pts · ${p.rpg}reb · ${p.apg}ast
                    </div>
                    <div style="font-size:0.64rem;color:var(--text-muted);margin-top:1px">
                        OFF ${p.off} · DEF ${p.def}${showCost ? ` · <span style="color:var(--money);font-weight:700">$${p.cost}</span>` : ''}
                    </div>
                </div>
                <span class="card-ovr ${ovrClass(p.ovr)}" style="font-size:0.7rem;padding:2px 7px;min-width:46px;
                      text-align:center;flex-shrink:0">OVR ${p.ovr}</span>
            </div>
        `;
    }

    // Trait chip row for a side header.
    function traitChipsHTML(traits) {
        const labels = traitLabels(traits);
        if (!labels.length) return '';
        return `<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px">
            ${labels.map(l => `<span title="${gauntletEsc(l.desc)}"
                style="font-size:0.62rem;font-weight:700;background:rgba(255,255,255,0.07);
                       border:1px solid rgba(255,255,255,0.14);border-radius:5px;padding:2px 6px">
                ${l.icon} ${l.name}</span>`).join('')}
        </div>`;
    }

    // Build user side.
    const POSITIONS = ['PG', 'SG', 'SF', 'PF', 'C'];
    const userPlayers = POSITIONS.map(pos => result.rosterSnapshot[pos]).filter(Boolean);
    const userTraitChips = traitChipsHTML(result.userTraits);
    const userRowsHTML = POSITIONS.filter(pos => result.rosterSnapshot[pos]).map(pos => playerRowHTML(result.rosterSnapshot[pos], true, pos)).join('');

    // Build opponent side.
    const oppRoster = buildOpponentRoster(opp);
    const oppPlayers = POSITIONS.map(pos => oppRoster[pos]).filter(Boolean);
    const oppTraitChips = traitChipsHTML(result.oppTraits);
    const oppRowsHTML = POSITIONS.filter(pos => oppRoster[pos]).map(pos => playerRowHTML(oppRoster[pos], false, pos)).join('');

    const lineupBreakdownHTML = `
        <div style="margin:20px auto 4px;max-width:820px;text-align:left">
            <div style="font-size:0.7rem;font-weight:800;letter-spacing:1.5px;
                        color:var(--text-muted);text-transform:uppercase;margin-bottom:10px;
                        padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.08)">
                📋 Lineup Breakdown
            </div>
            <div class="duel-lineup-grid">

                <!-- YOUR LINEUP -->
                <div>
                    <div style="margin-bottom:8px">
                        <div style="font-weight:800;font-size:0.78rem">Your Lineup</div>
                        <div style="font-size:0.68rem;color:var(--text-muted)">
                            DR <strong style="color:var(--text)">${Math.round(result.userBaseDR)}</strong>
                            &nbsp;·&nbsp; $${result.userSpent} spent
                        </div>
                        ${userTraitChips}
                    </div>
                    <div style="display:flex;flex-direction:column;gap:5px">
                        ${userRowsHTML}
                    </div>
                </div>

                <!-- OPPONENT LINEUP -->
                <div>
                    <div style="margin-bottom:8px">
                        <div style="font-weight:800;font-size:0.78rem">${gauntletEsc(opp.name)}</div>
                        <div style="font-size:0.68rem;color:var(--text-muted)">
                            DR <strong style="color:${drColor(opp.drTarget)}">${opp.drTarget}</strong>
                        </div>
                        ${oppTraitChips}
                    </div>
                    <div style="display:flex;flex-direction:column;gap:5px">
                        ${oppRowsHTML}
                    </div>
                </div>

            </div>
        </div>
    `;

    div.innerHTML = `

        <div class="result-card-score">
        <div class="result-scoreboard" style="margin:4px 0 10px">
            <div class="rs-team">
                <div class="rs-team-name">Your Team</div>
                <div class="rs-wins" data-side="user" style="color:var(--success)">0</div>
            </div>
            <div class="rs-vs">SERIES</div>
            <div class="rs-team">
                <div class="rs-team-name">${gauntletEsc(opp.name.replace(/^'[0-9]+ /, ''))}</div>
                <div class="rs-wins" data-side="opp" style="color:var(--danger)">0</div>
            </div>
        </div>
        </div>

        <div class="result-verdict">
            <span class="result-icon">⏱️</span>
            <div class="result-headline" role="status" tabindex="-1" style="color:var(--text-muted)">SERIES IN PROGRESS</div>
        </div>

        <div class="result-tail" inert
             style="opacity:0;transition:opacity 0.4s ease;width:100%">
            <div class="result-summary" style="margin-top:12px">
                ${isWin
                    ? `You took the series ${result.userWins}-${result.oppWins} against ${gauntletEsc(opp.name)} (DR ${opp.drTarget}). Your roster graded out at <b>DR ${Math.round(result.userBaseDR)}</b>.${isLast ? '' : ' On to the next round.'}`
                    : `${gauntletEsc(opp.name)} (DR ${opp.drTarget}) closed you out ${result.oppWins}-${result.userWins}. Your roster graded at <b>DR ${Math.round(result.userBaseDR)}</b>, not enough over seven games.`
                }
            </div>

            <details class="result-games">
                <summary>Game by game</summary>
                <div class="result-games-list">
                    ${gamesHTML}
                </div>
            </details>

            <details class="result-games result-lineups">
                <summary>Both lineups</summary>
                ${lineupBreakdownHTML}
            </details>

            <div class="result-btns" style="margin-top:20px">
                ${isWin && !isLast
                    ? `<button class="g-action-btn gold" onclick="nextGauntletRound()">Next Round ➜</button>`
                    : isWin && isLast
                        ? `<button class="g-action-btn gold" onclick="completeGauntlet()">See Final Results 🏆</button>`
                        : `<button class="g-action-btn danger" onclick="completeGauntlet()">See Results</button>`
                }
                <button class="g-action-btn secondary" onclick="changeGauntletBudget()">Change Budget</button>
                <button class="g-action-btn secondary" onclick="exitGauntlet()">Exit Gauntlet</button>
            </div>
        </div>
    `;
    // Final state: called when the playback ends, or at once on a revisit.
    function revealResultFinal() {
        div.classList.add(isWin ? 'result-win' : 'result-loss');
        const iconEl = div.querySelector('.result-icon');
        const headEl = div.querySelector('.result-headline');
        if (iconEl) iconEl.textContent = isWin ? '🏆' : '💀';
        if (headEl) { headEl.textContent = isWin ? 'SERIES WON' : 'SERIES LOST'; headEl.style.color = ''; }
        const uEl = div.querySelector('.rs-wins[data-side="user"]');
        const oEl = div.querySelector('.rs-wins[data-side="opp"]');
        if (uEl) uEl.textContent = result.userWins;
        if (oEl) oEl.textContent = result.oppWins;
        const tail = div.querySelector('.result-tail');
        if (tail) { tail.style.opacity = '1'; tail.inert = false; }
    }

    // The playback runs once: mark it played as it starts, so leaving and
    // coming back (even mid-series) shows the final state with no replay.
    const instant = !!result.animPlayed;
    result.animPlayed = true;
    queueMicrotask(() => SeriesPlayback.play({
        owner: 'gauntlet', viewId: 'gauntlet-view', root: div,
        games: result.games, stepMs: 480, instant, onDone: revealResultFinal
    }));

    return div;
}

function buildCompletePanel() {
    const results = gauntletState.results;
    const wins = results.filter(r => r.won).length;
    const total = gauntletState.rounds.length || results.length;
    const allWon = results.length === total && wins === total;
    const outRound = results.findIndex(r => !r.won) + 1;   // 0 when never lost

    const div = document.createElement('div');
    div.className = 'gauntlet-complete';

    div.innerHTML = `
        <span class="gc-trophy">${allWon ? '🏆' : '💀'}</span>
        <h2>${allWon ? 'GAUNTLET CLEARED' : `ELIMINATED IN ROUND ${outRound || results.length}`}</h2>

        <p style="color:var(--text-muted);max-width:440px;margin:0 auto 20px;line-height:1.6">
            ${allWon
                ? `You won all ${total} series. Every legend fell in seven games or fewer. Flawless construction.`
                : `You won ${wins} of ${total} series before going out. Rebuild and run it back.`
            }
        </p>

        <div class="round-history">
            ${results.map((r, i) => `
                <div class="rh-row">
                    <span class="rh-round">Round ${i + 1}</span>
                    <span class="rh-opponent">${gauntletEsc(r.opponent.name)} <span style="opacity:0.5">· DR ${r.opponent.drTarget}</span></span>
                    <span class="rh-result ${r.won ? 'win' : 'loss'}">${r.won ? `Won ${r.userWins}-${r.oppWins}` : `Lost ${r.userWins}-${r.oppWins}`}</span>
                </div>
            `).join('')}
        </div>

        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px">
            <button class="g-action-btn gold" onclick="restartGauntlet()">⚔️ Play Again</button>
            <button class="g-action-btn secondary" onclick="changeGauntletBudget()">Change Budget</button>
            <button class="g-action-btn secondary" onclick="exitGauntlet()">Back to Lineup Builder</button>
        </div>
    `;
    return div;
}

// ── Draft pool ───────────────────────────────────────────────
// The pool opens as a sheet laid over the board, anchored to the bottom of
// the slot row and growing upward, so the slots, the action row and the page
// height never move. The slots stay in place underneath (hidden and inert).
function showGauntletOverlay() {
    const slotsEl = document.querySelector('#gauntlet-view .gauntlet-slots');
    const build = document.querySelector('#gauntlet-view .gauntlet-build');
    if (!slotsEl || !build) return;
    removeGauntletOverlay(true);

    const pool = buildDraftPool();
    pool.id = 'gauntlet-draft-inline-pool';
    pool.classList.add('g-inline-pool-enter', 'g-pool-sheet');
    pool.setAttribute('role', 'dialog');
    pool.setAttribute('aria-label', `Draft a ${gauntletState.draftingPos}`);
    pool.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); gauntletCloseDraft(); } });

    // Room above the slots' bottom edge inside the build column.
    const bRect = build.getBoundingClientRect();
    const sRect = slotsEl.getBoundingClientRect();
    pool.style.bottom = Math.max(0, bRect.bottom - sRect.bottom) + 'px';
    pool.style.maxHeight = Math.max(sRect.height, sRect.bottom - bRect.top) + 'px';

    slotsEl.classList.add('g-slots-covered');
    slotsEl.inert = true;
    build.appendChild(pool);
    const first = pool.querySelector('.card-draft-btn') || pool.querySelector('.g-pool-cancel');
    if (first) first.focus({ preventScroll: true });
}

function removeGauntletOverlay(keepFocus) {
    const pool = document.getElementById('gauntlet-draft-inline-pool');
    if (pool) pool.remove();
    const slotsEl = document.querySelector('#gauntlet-view .gauntlet-slots');
    if (slotsEl) { slotsEl.classList.remove('g-slots-covered'); slotsEl.inert = false; }
    const backdrop = document.getElementById('gauntlet-overlay-backdrop');
    if (backdrop) backdrop.remove();
    return !!pool && !keepFocus;
}

function refreshGauntletSlots() {
    if (gauntletState.phase !== 'build' || !gauntletViewActive()) return;
    // Re-render the build panel so the live DR readout updates as slots change.
    renderGauntletView();
}

// ── Action handlers ──────────────────────────────────────────
function selectDifficulty(key) {
    gauntletState.difficulty = key;
    renderGauntletView();
    gauntletFocus(`.gauntlet-diff-btn[data-diff="${key}"]`);
}

function startGauntlet() {
    if (!gauntletState.difficulty) return;
    const config = GAUNTLET_DIFFICULTIES[gauntletState.difficulty];

    gauntletState.budget = config.budget;
    gauntletState.roster = { PG: null, SG: null, SF: null, PF: null, C: null };
    gauntletState.rounds = buildRoundList(gauntletState.difficulty);
    gauntletState.currentRound = 0;
    gauntletState.results = [];
    gauntletState.phase = 'build';
    gauntletState.active = true;
    gauntletState.rerollsUsed = 0;
    gauntletState.fighting = false;

    setModeActiveDot('gauntlet', true);
    renderGauntletView();
    gauntletFocus('.g-slot:not(.filled)');
}

function gauntletOpenDraft(pos) {
    if (gauntletState.phase !== 'build') return;
    gauntletState.draftingPos = pos;
    showGauntletOverlay();
}

function gauntletCloseDraft() {
    const pos = gauntletState.draftingPos;
    gauntletState.draftingPos = null;
    removeGauntletOverlay();
    if (pos) gauntletFocus(`.g-slot[data-pos="${pos}"]`);
}

function gauntletReroll() {
    const config = GAUNTLET_DIFFICULTIES[gauntletState.difficulty];
    const maxRerolls = config ? (config.rerolls || 0) : 0;
    if (gauntletState.rerollsUsed >= maxRerolls || !gauntletState.draftingPos) return;

    gauntletState.rerollsUsed++;
    showGauntletOverlay();
}

function gauntletPickPlayer(idx) {
    const player = gauntletState.currentPool[idx];
    const pos = gauntletState.draftingPos;
    if (!player || !pos) return;
    // Never the same player twice, whatever the season.
    if (Object.entries(gauntletState.roster).some(([k, p]) => p && k !== pos && p.name === player.name)) return;

    gauntletState.roster[pos] = player;
    gauntletState.draftingPos = null;

    removeGauntletOverlay();
    refreshGauntletSlots();
    gauntletFocus(gauntletFilled() === 5 ? '.g-play-btn' : `.g-slot[data-pos="${pos}"] .g-drop-btn`);
}

function gauntletDraftPlayer(name, eraTeam) {
    const player = db.find(p => p.name === name && p.eraTeam === eraTeam);
    const pos = gauntletState.draftingPos;
    if (!player || !pos) return;
    if (Object.entries(gauntletState.roster).some(([k, p]) => p && k !== pos && p.name === player.name)) return;

    gauntletState.roster[pos] = player;
    gauntletState.phase = 'build';
    gauntletState.draftingPos = null;

    renderGauntletView();
}

function gauntletDrop(pos) {
    if (gauntletState.phase !== 'build') return;
    gauntletState.roster[pos] = null;
    gauntletState.draftingPos = null;
    removeGauntletOverlay();
    refreshGauntletSlots();
    gauntletFocus(`.g-slot[data-pos="${pos}"]`);
}

function resetGauntletRoster() {
    if (gauntletState.phase !== 'build') return;
    gauntletState.roster = { PG: null, SG: null, SF: null, PF: null, C: null };
    gauntletState.draftingPos = null;
    removeGauntletOverlay();
    refreshGauntletSlots();
    gauntletFocus('.g-slot[data-pos="PG"]');
}

function changeGauntletBudget() {
    SeriesPlayback.cancel('gauntlet');
    gauntletState.phase = 'intro';
    gauntletState.active = false;
    gauntletState.budget = 0;
    gauntletState.roster = { PG: null, SG: null, SF: null, PF: null, C: null };
    gauntletState.rounds = [];
    gauntletState.currentRound = 0;
    gauntletState.results = [];
    gauntletState.draftingPos = null;
    gauntletState.currentPool = [];
    gauntletState.fighting = false;

    setModeActiveDot('gauntlet', false);
    renderGauntletView();
    gauntletFocus(gauntletState.difficulty ? `.gauntlet-diff-btn[data-diff="${gauntletState.difficulty}"]` : '.gauntlet-diff-btn');
}

// ── FIGHT ROUND → simulate the 7-game series ─────────────────
// The Play button goes through here: the first click disables it and marks
// the fight pending, so a double click (or a second click during the tip-off
// sound) can never play two series.
function gauntletPlaySeries(btn) {
    if (gauntletState.phase !== 'build' || gauntletFilled() < 5 || gauntletState.fighting === 'pending') return;
    gauntletState.fighting = 'pending';
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
    window.fightRound();
}

function fightRound() {
    const pending = gauntletState.fighting;
    gauntletState.fighting = false;
    if (pending === 'cancelled') return;              // the player left during the tip-off
    if (gauntletState.phase !== 'build' || gauntletFilled() < 5) return;
    if (gauntletState.currentRound >= gauntletState.rounds.length) return;
    if (gauntletState.results.some(r => !r.won)) return;   // already eliminated

    const opp = gauntletState.rounds[gauntletState.currentRound];
    const series = simulate7GameSeries(gauntletState.roster, opp);

    // Snapshot the exact roster + traits that fought — used by the result screen.
    const rosterSnapshot = { ...gauntletState.roster };
    const userSpent = Object.values(rosterSnapshot).filter(Boolean).reduce((s, p) => s + p.cost, 0);

    gauntletState.results.push({
        opponent: opp,
        won: series.seriesWon,
        userWins: series.userWins,
        oppWins: series.oppWins,
        games: series.games,
        userBaseDR: series.userBaseDR,
        oppBaseDR: series.oppBaseDR,
        rosterSnapshot,
        userSpent,
        userTraits: series.userTraits,
        oppTraits: series.oppTraits,
        animPlayed: false   // set when the playback starts so revisits skip it
    });

    gauntletState.currentRound++;
    gauntletState.phase = 'result';
    // A loss or the last win ends the run: the nav dot goes out.
    if (!series.seriesWon || gauntletState.currentRound >= gauntletState.rounds.length) {
        setModeActiveDot('gauntlet', false);
    }
    renderGauntletView();
    gauntletFocus('.result-headline');
}

function nextGauntletRound() {
    if (gauntletState.phase !== 'result') return;
    gauntletState.phase = 'build';
    gauntletState.rerollsUsed = 0;
    renderGauntletView();
    gauntletFocus(gauntletFilled() === 5 ? '.g-play-btn' : '.g-slot:not(.filled)');
}

function completeGauntlet() {
    gauntletState.phase = 'complete';
    setModeActiveDot('gauntlet', false);
    renderGauntletView();
    gauntletFocus('.gauntlet-complete .g-action-btn');
}

function restartGauntlet() {
    SeriesPlayback.cancel('gauntlet');
    gauntletState.phase = 'intro';
    gauntletState.difficulty = null;
    gauntletState.results = [];
    gauntletState.active = false;
    gauntletState.fighting = false;
    setModeActiveDot('gauntlet', false);
    renderGauntletView();
    gauntletFocus('.gauntlet-diff-btn');
}

function exitGauntlet() {
    setModeActiveDot('gauntlet', false);
    switchAppMode('builder');
}

// ── Leave hook ───────────────────────────────────────────────
// Called when the player switches away from Gauntlet (switchAppMode, and
// cvGo). Stops the series playback and any pending tip-off, closes the
// picker, and marks every result as seen, so coming back shows a finished
// series as it is: no replay, no sound.
function gauntletLeave() {
    SeriesPlayback.cancel('gauntlet');
    if (gauntletState.fighting === 'pending') gauntletState.fighting = 'cancelled';
    gauntletState.results.forEach(r => { r.animPlayed = true; });
    gauntletState.draftingPos = null;
    removeGauntletOverlay(true);
}
window.Gauntlet = Object.assign(window.Gauntlet || {}, { leave: gauntletLeave });

// ── Mode switcher ────────────────────────────────────────────
function getBuilderElements() {
    return [
        document.getElementById('main-dash'),
        document.getElementById('roster'),
        document.getElementById('synergy-container'),
        document.getElementById('achievement-box')
    ].filter(Boolean);
}

function ensureGauntletView() {
    let gauntletView = document.getElementById('gauntlet-view');
    if (!gauntletView) {
        gauntletView = document.createElement('div');
        gauntletView.id = 'gauntlet-view';
        document.body.appendChild(gauntletView);
    }
    return gauntletView;
}

function showBuilderFallback() {
    getBuilderElements().forEach(el => {
        if (el.id === 'main-dash') el.style.display = 'flex';
        else if (el.id === 'roster') el.style.display = 'grid';
        else if (el.id === 'synergy-container') el.style.display = 'flex';
        else el.style.display = '';
    });
}

function hideBuilderFallback() {
    getBuilderElements().forEach(el => { el.style.display = 'none'; });
    const dbView = document.getElementById('db-view');
    if (dbView) dbView.style.display = 'none';
    const synergyGuide = document.getElementById('synergy-guide');
    if (synergyGuide) synergyGuide.style.display = 'none';
}

function switchAppMode(mode) {
    const builderView = document.getElementById('builder-view');
    const gauntletView = ensureGauntletView();
    const duelView = (typeof ensureDuelView === 'function') ? ensureDuelView() : null;
    const compareView = (window.CompareMode && typeof CompareMode.ensureView === 'function') ? CompareMode.ensureView() : null;

    const btns = {
        builder: document.getElementById('mode-btn-builder'),
        gauntlet: document.getElementById('mode-btn-gauntlet'),
        duel: document.getElementById('mode-btn-duel'),
        compare: document.getElementById('mode-btn-compare')
    };
    Object.entries(btns).forEach(([key, btn]) => {
        if (btn) btn.classList.toggle('active', key === mode);
    });

    // Leaving a mode stops its timers (series playback, pending tip-off,
    // the Duel AI's turn) before anything is hidden.
    if (mode !== 'gauntlet') gauntletLeave();
    if (mode !== 'duel' && window.Duel && typeof Duel.leave === 'function') Duel.leave();

    // Hide everything first. Hidden mode views are emptied, so no stale
    // result panel stays in the DOM behind another mode; each view is
    // rebuilt from state when it is shown again.
    if (builderView) builderView.style.display = 'none';
    else hideBuilderFallback();
    gauntletView.classList.remove('active');
    gauntletView.style.display = 'none';
    if (duelView) { duelView.classList.remove('active'); duelView.style.display = 'none'; }
    if (compareView) { compareView.classList.remove('active'); compareView.style.display = 'none'; }
    if (mode !== 'gauntlet') gauntletView.innerHTML = '';
    if (duelView && mode !== 'duel') duelView.innerHTML = '';

    if (mode === 'builder') {
        if (builderView) builderView.style.display = 'flex';
        else showBuilderFallback();
        return;
    }

    if (mode === 'duel' && duelView) {
        duelView.style.display = 'flex';
        duelView.classList.add('active');
        if (window.Duel && typeof Duel.enter === 'function') Duel.enter();
        else renderDuelView();
        return;
    }

    if (mode === 'compare' && compareView) {
        compareView.style.display = 'flex';
        compareView.classList.add('active');
        CompareMode.render();
        return;
    }

    // Gauntlet (default)
    gauntletView.style.display = 'flex';
    gauntletView.classList.add('active');
    if (!gauntletState.active) {
        gauntletState.phase = 'intro';
    }
    renderGauntletView();
}

function backToGauntletBudget() {
    changeGauntletBudget();
    switchAppMode('gauntlet');
}

