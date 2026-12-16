// ════════════════════════════════════════════════════════════════════════════
// COMPARE.JS — Compare Mode: a full-screen app mode that puts 2–6 saved lineups
// side by side on one ranked board.
//
// Load order: AFTER script.js, gauntlet-engine.js, lineup-intangibles.js,
// player-matchups.js, scouting-knowledge.js, scouting-voice.js, AND
// lineup-compare.js (this reuses LineupCompare's grading/scout pipeline
// instead of re-deriving anything — see the architecture note at the top of
// lineup-compare.js). Add the <script> tag right after lineup-compare.js.
//
// This module graduates the old Compare Lineups modal into a real mode next
// to Builder / Gauntlet / Duel in the top bar. It does NOT invent a new
// rating formula: DR comes from calcDominanceRating, category scores from
// LineupCompare.categoriesOf (the same ladder the modal used), prose from
// LineupCompare.scoutOf. This file only picks, arranges, ranks, and renders.
// ════════════════════════════════════════════════════════════════════════════

(function () {
    const SLOTS = ['PG', 'SG', 'SF', 'PF', 'C'];
    const MIN_N = 2, MAX_N = 6;

    // Selection is session-only (not persisted) — Compare Mode is for
    // exploring right now, not another thing to manage across visits.
    let selected = [];      // array of saved-lineup ids, in pick order
    let search = '';

    // ── view scaffold (mirrors ensureDuelView in duel.js) ───────────────────
    function ensureCompareView() {
        let v = document.getElementById('compare-view');
        if (!v) {
            v = document.createElement('div');
            v.id = 'compare-view';
            document.body.appendChild(v);
        }
        return v;
    }

    function esc(s) {
        return (window.LineupCompare && LineupCompare.esc) ? LineupCompare.esc(s)
            : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    }

    // ── data access ──────────────────────────────────────────────────────────
    function allSaves() {
        return (window.LineupCompare && LineupCompare.list) ? LineupCompare.list() : [];
    }
    function selectedSaves() {
        const saves = allSaves();
        // Keep pick order, drop any id that vanished (deleted elsewhere).
        return selected.map(id => saves.find(s => s.id === id)).filter(Boolean);
    }

    // ── selection ────────────────────────────────────────────────────────────
    function togglePick(id) {
        const i = selected.indexOf(id);
        if (i >= 0) {
            selected.splice(i, 1);
        } else {
            if (selected.length >= MAX_N) {
                toast(`Compare up to ${MAX_N} lineups at once — deselect one first.`);
                return;
            }
            selected.push(id);
        }
        renderCompareView();
        // Keep keyboard focus on the row that was toggled.
        const row = [...document.querySelectorAll('#cmp-picker-list .cmp-pick-row')].find(b => b.dataset.id === id);
        if (row) row.focus({ preventScroll: true });
    }
    function setSearch(v) { search = v; renderPicker(); }

    let toastTimer = null;
    function toast(msg) {
        let el = document.getElementById('cmp-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'cmp-toast';
            el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);' +
                'background:var(--surface);color:var(--text);border:1px solid var(--gold);' +
                'padding:10px 18px;border-radius:10px;font-size:0.85rem;z-index:99999;' +
                'box-shadow:0 6px 24px rgba(0,0,0,0.35);opacity:0;transition:opacity .2s;';
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.style.opacity = '1';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { el.style.opacity = '0'; }, 1800);
    }

    // ── team-function heatmap ────────────────────────────────────────────────
    // teamFunctionProfile() returns RAW per-function sums across five players,
    // and those sums are NOT on a shared scale (rimProtect is a bigs-only stat
    // that runs far lower than the others on every conventional lineup — see
    // the Compare Mode brief). We normalize to a z-score against the same
    // reference medians/spreads scouting-voice.js uses for its own prose
    // (measured over a 4,000-lineup sample), so a heatmap cell means the same
    // thing in every column regardless of which function it's in.
    const FN_KEYS  = ['rimProtect','perimeterD','rebound','shotCreate','spacing','playmake','finish'];
    const FN_LABEL = { rimProtect:'Rim Protection', perimeterD:'Perimeter D', rebound:'Rebounding',
        shotCreate:'Shot Creation', spacing:'Spacing', playmake:'Playmaking', finish:'Finishing' };
    const FN_MID    = { rimProtect: 14.4, perimeterD: 22.8, rebound: 28.9, shotCreate: 25.6, spacing: 25.7, playmake: 23.0, finish: 28.1 };
    const FN_SPREAD = { rimProtect:  5.3, perimeterD:  6.5, rebound:  5.1, shotCreate:  8.0, spacing:  5.0, playmake:  6.0, finish:  5.2 };

    function functionZ(roster) {
        if (typeof teamFunctionProfile !== 'function') return null;
        const { totals } = teamFunctionProfile(roster);
        const z = {};
        FN_KEYS.forEach(k => { z[k] = (totals[k] - FN_MID[k]) / FN_SPREAD[k]; });
        return z;
    }
    // z in roughly [-2.5, +2.5] → 0-100 heat, clamped, for a readable cell fill.
    function heatPct(z) { return Math.max(0, Math.min(100, Math.round(50 + z * 20))); }

    // ── superlatives ─────────────────────────────────────────────────────────
    // Cheap, high fun-per-line callouts across the selected board. Every stat
    // here is read straight off data already computed for the board (roster
    // cost, category scores, average usage) — nothing new is derived.
    function buildSuperlatives(rows) {
        if (rows.length < 2) return [];
        const out = [];
        const pick = (label, key, getter, fmt) => {
            let best = null;
            rows.forEach(r => { if (!best || getter(r) > getter(best)) best = r; });
            if (best) out.push(`<b>${esc(label)}:</b> ${esc(best.saved.name)} (${fmt(getter(best))})`);
        };
        pick('Most Expensive', null, r => r.cost, v => '$' + v);
        pick('Best Offense', null, r => r.catByLabel.Offense || 0, v => v);
        pick('Best Defense', null, r => r.catByLabel.Defense || 0, v => v);
        pick('Best Spacing', null, r => r.catByLabel.Spacing || 0, v => v);
        pick('Most Ball-Dominant', null, r => r.avgUsg, v => v.toFixed(1) + '% avg USG');
        // Worst spacing is the interesting flip side of "best spacing" — the
        // lineup most likely to play in a phone booth.
        let worstSpace = null;
        rows.forEach(r => { if (!worstSpace || (r.catByLabel.Spacing||0) < (worstSpace.catByLabel.Spacing||0)) worstSpace = r; });
        if (worstSpace) out.push(`<b>Worst Spacing:</b> ${esc(worstSpace.saved.name)} (${worstSpace.catByLabel.Spacing||0})`);
        return out;
    }

    // ── build one board row ──────────────────────────────────────────────────
    // nudge = matchup buff from player-matchups.js, only meaningful pairwise
    // (see MatchupEngine below); 0 for N>2 since "stopper vs star" only makes
    // sense between exactly two rosters on the floor at once.
    function buildRow(saved, nudge) {
        const LC = window.LineupCompare;
        const grade = LC.gradeOf(saved);
        const cats = LC.categoriesOf(saved);
        const overall = LC.overallOf(saved, cats, nudge || 0);
        const catByLabel = {};
        cats.forEach(c => { catByLabel[c.label] = c.score; });
        const cost = SLOTS.reduce((s, slot) => s + ((saved.roster[slot] || {}).cost || 0), 0);
        const usgs = SLOTS.map(slot => (saved.roster[slot] || {}).usg).filter(v => typeof v === 'number');
        const avgUsg = usgs.length ? usgs.reduce((a,b)=>a+b,0) / usgs.length : 0;
        return { saved, grade, cats, catByLabel, overall, cost, avgUsg, fnZ: functionZ(saved.roster) };
    }

    // ── render: picker ───────────────────────────────────────────────────────
    function renderPicker() {
        const host = document.getElementById('cmp-picker-list');
        if (!host) return;
        const saves = allSaves();
        const q = search.trim().toLowerCase();
        const filtered = q ? saves.filter(s => s.name.toLowerCase().includes(q)) : saves;
        if (!filtered.length) {
            host.innerHTML = `<div class="cmp-empty">No saved lineups match that search.</div>`;
            return;
        }
        host.innerHTML = filtered.map(s => {
            const on = selected.includes(s.id);
            const names = SLOTS.map(slot => s.roster[slot] ? s.roster[slot].name.split(' ').slice(-1)[0] : '—').join(' · ');
            return `<button type="button" class="cmp-pick-row${on ? ' on' : ''}" data-id="${esc(s.id)}" aria-pressed="${on ? 'true' : 'false'}">
                <span class="cmp-pick-check" aria-hidden="true">${on ? '✓' : ''}</span>
                <span class="cmp-pick-main">
                    <span class="cmp-pick-name">${s.starred ? '★ ' : ''}${esc(s.name)}</span>
                    <span class="cmp-pick-sub">${esc(names)}</span>
                </span>
                <span class="cmp-pick-dr">${(Number(s.dr) || 0).toFixed(1)}</span>
            </button>`;
        }).join('');
    }

    // ── render: board ────────────────────────────────────────────────────────
    const BOARD_CATS = ['Offense', 'Defense', 'Spacing', 'Playoff Mettle', 'Clutch & IQ', 'Positional Fit'];

    function renderBoard() {
        const host = document.getElementById('cmp-board');
        if (!host) return;
        const picks = selectedSaves();
        if (picks.length < MIN_N) {
            host.innerHTML = `<div class="cmp-empty cmp-empty-board">Pick at least two lineups above to build the board.
                ${picks.length === 1 ? ' One more to go.' : ''}</div>`;
            return;
        }

        // Pairwise matchup buff only makes sense between exactly two rosters —
        // a "stopper contains a star" relationship needs a specific opponent.
        // See MATCHUP_IDEOLOGY in player-matchups.js.
        const isPair = picks.length === 2;
        const ME = window.MatchupEngine;
        let buffs = picks.map(() => 0);
        if (isPair && ME) {
            buffs = [ME.matchupBuff(picks[0].roster, picks[1].roster), ME.matchupBuff(picks[1].roster, picks[0].roster)];
        }

        const rows = picks.map((s, i) => buildRow(s, buffs[i]));
        rows.sort((a, b) => b.overall - a.overall);
        const bestOverall = rows[0].overall;

        // ── ranked strip ──
        const strip = rows.map((r, rank) => `
            <div class="cmp-rank-card${r.overall === bestOverall ? ' cmp-rank-best' : ''}">
                <div class="cmp-rank-num">#${rank + 1}</div>
                <div class="cmp-rank-name">${esc(r.saved.name)}${r.overall === bestOverall ? ' 👑' : ''}</div>
                <div class="cmp-rank-overall"><small>Overall</small> ${r.overall}</div>
                <div class="cmp-rank-dr">DR ${r.grade.dr.toFixed(1)} · $${r.cost}</div>
            </div>`).join('');

        // ── category matrix (small multiples: one row per category, one bar per lineup) ──
        const matrixRows = BOARD_CATS.map(label => {
            const vals = rows.map(r => r.catByLabel[label] || 0);
            const max = Math.max(...vals, 1);
            const min = Math.min(...vals);
            const bars = rows.map((r, i) => {
                const v = vals[i];
                const isBest = v === max && max !== min;
                const isWorst = v === min && max !== min;
                return `<div class="cmp-mx-cell" title="${esc(r.saved.name)}: ${v}">
                    <div class="cmp-mx-bar${isBest ? ' cmp-mx-best' : isWorst ? ' cmp-mx-worst' : ''}" style="height:${Math.max(4, v)}%"></div>
                    <div class="cmp-mx-val">${v}</div>
                </div>`;
            }).join('');
            return `<div class="cmp-mx-row">
                <div class="cmp-mx-label">${esc(label)}</div>
                <div class="cmp-mx-cells" style="--n:${rows.length}">${bars}</div>
            </div>`;
        }).join('');

        // ── function heatmap (deferred gracefully if scouting-knowledge isn't loaded) ──
        let heatmap = '';
        if (rows.every(r => r.fnZ)) {
            const heatRows = FN_KEYS.map(k => {
                const cells = rows.map(r => {
                    const z = r.fnZ[k];
                    const pct = heatPct(z);
                    const tone = z >= 0.75 ? 'hot' : z <= -0.75 ? 'cold' : '';
                    return `<div class="cmp-heat-cell ${tone}" style="--pct:${pct}%" title="${esc(r.saved.name)}: ${FN_LABEL[k]} ${z >= 0 ? '+' : ''}${z.toFixed(1)}σ">
                        <span>${z >= 0 ? '+' : ''}${z.toFixed(1)}</span>
                    </div>`;
                }).join('');
                return `<div class="cmp-heat-row"><div class="cmp-heat-label">${esc(FN_LABEL[k])}</div><div class="cmp-heat-cells" style="--n:${rows.length}">${cells}</div></div>`;
            }).join('');
            heatmap = `<div class="cmp-section">
                <div class="rc-section-label">TEAM FUNCTION READ <span class="cmp-hint">(σ from 4,000 lineups · 0 average · positive above · negative below)</span></div>
                <div class="cmp-heat">
                    <div class="cmp-heat-row cmp-heat-head"><div class="cmp-heat-label"></div>
                        <div class="cmp-heat-cells" style="--n:${rows.length}">${rows.map(r => `<div class="cmp-heat-hname">${esc(r.saved.name)}</div>`).join('')}</div>
                    </div>
                    ${heatRows}
                </div>
            </div>`;
        }

        // ── roster grids ──
        const grids = rows.map(r => `
            <div class="cmp-roster-card">
                <div class="cmp-roster-head">${esc(r.saved.name)}</div>
                <div class="cmp-roster-grid">
                    ${SLOTS.map(slot => {
                        const p = r.saved.roster[slot];
                        if (!p) return '';
                        return `<div class="cmp-roster-slot" data-pos="${slot}">
                            <span class="cmp-roster-pos">${slot}</span>
                            <span class="cmp-roster-pname">${esc(p.name)}</span>
                            <span class="cmp-roster-era">${esc(p.eraTeam || '')}</span>
                            <span class="cmp-roster-ovr">${Number(p.ovr) || 0}</span>
                            <span class="cmp-roster-cost">$${Number(p.cost) || 0}</span>
                            ${Broadcast.stats(p, { usage: !document.body.classList.contains('casual-mode') })}
                        </div>`;
                    }).join('')}
                </div>
            </div>`).join('');

        // ── superlatives ──
        const supers = buildSuperlatives(rows);
        const superBlock = supers.length
            ? `<div class="cmp-section"><div class="rc-section-label">SUPERLATIVES</div>
                <div class="cmp-supers">${supers.map(s => `<div class="cmp-super">${s}</div>`).join('')}</div></div>`
            : '';

        // ── pairwise matchup edges (only meaningful with exactly two) ──
        let edges = '';
        if (isPair && window.LineupCompare.matchupEdges) {
            const html = window.LineupCompare.matchupEdges(picks[0], picks[1]);
            if (html) edges = `<div class="cmp-section">${html}</div>`;
        }

        // ── scout reads, one per lineup, collapsed by default (six full reports
        // open at once is a wall of text, not a legible comparison) ──
        const scouts = rows.map((r, i) => {
            const scout = window.LineupCompare.scoutOf(r.saved);
            const rep = scout && scout.report ? esc(scout.report) : 'No scouting read available.';
            return `<details class="cmp-scout"${i === 0 ? ' open' : ''}>
                <summary>${esc(r.saved.name)} — Scout's Read</summary>
                <p>${rep}</p>
            </details>`;
        }).join('');

        host.innerHTML = `
            ${isPair ? Broadcast.showdown(rows) : `<div class="cmp-strip">${strip}</div>`}
            <div class="cmp-section">
                <div class="rc-section-label">CATEGORY BOARD</div>
                <div class="cmp-matrix">
                    <div class="cmp-mx-legend" style="--n:${rows.length}">${rows.map(r => `<div class="cmp-mx-lname">${esc(r.saved.name)}</div>`).join('')}</div>
                    ${matrixRows}
                </div>
            </div>
            ${heatmap}
            <div class="cmp-section">
                <div class="rc-section-label">THE ROSTERS</div>
                <div class="cmp-roster-row">${grids}</div>
            </div>
            ${superBlock}
            ${edges}
            <div class="cmp-section cmp-scouts">${scouts}</div>
        `;
        if (typeof playSound === 'function') playSound('hover');
    }

    // ── full view render ─────────────────────────────────────────────────────
    function renderCompareView() {
        const view = ensureCompareView();
        if (!allSaves().length) {
            // Nothing to compare yet: one card that says where saves come from.
            view.innerHTML = `
            <div class="cmp-wrap">
                <div class="cmp-picker cmp-empty-state">
                    <p class="cmp-picker-sub">No saved lineups yet. Build a five in the Builder and press
                        <b>Save lineup</b> under the dashboard, then come back to rank two to ${MAX_N} side by side.</p>
                    <button type="button" class="g-action-btn gold cmp-go-builder">Go to Builder</button>
                </div>
            </div>`;
            view.querySelector('.cmp-go-builder').addEventListener('click', () => {
                if (typeof window.cvGo === 'function') window.cvGo('builder');
                else if (typeof switchAppMode === 'function') switchAppMode('builder');
            });
            return;
        }
        view.innerHTML = `
            <div class="cmp-wrap">
                <div class="cmp-picker">
                    <div class="cmp-picker-head">
                        <h2>Compare Mode</h2>
                        <div class="cmp-picker-count">${selected.length} / ${MAX_N} selected</div>
                    </div>
                    <p class="cmp-picker-sub">Pick 2–${MAX_N} saved lineups to rank side by side. Exactly two also unlocks head-to-head matchup edges.</p>
                    <input type="text" id="cmp-search" class="cmp-search" aria-label="Search saved lineups" placeholder="Search saved lineups…"
                           value="${esc(search)}" oninput="CompareMode.search(this.value)">
                    <div class="cmp-picker-list" id="cmp-picker-list"></div>
                </div>
                <div id="cmp-board" class="cmp-board"></div>
            </div>`;
        // One delegated listener: ids come from storage, so they never go
        // into an inline handler.
        document.getElementById('cmp-picker-list').addEventListener('click', e => {
            const row = e.target.closest('.cmp-pick-row');
            if (row && row.dataset.id) togglePick(row.dataset.id);
        });
        renderPicker();
        renderBoard();
    }

    // public surface
    window.CompareMode = {
        ensureView: ensureCompareView,
        render: renderCompareView,
        toggle: togglePick,
        search: setSearch,
    };
})();
