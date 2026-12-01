// ════════════════════════════════════════════════════════════════════════════
// LINEUP-COMPARE.JS — Save lineups, then put two of them side by side and let the
// scout say which one is better and why.
//
// Load order: AFTER script.js (needs calcDominanceRating, computeRosterGrades,
// buildScoutingReport, teamColors). Add the <script> tag right after duel.js, or
// anywhere after script.js. No DOM is touched until the user opens the panel.
//
// Storage: localStorage key 'nba-saved-lineups' → array of:
//   { id, name, ts, roster: { PG:{...}, SG:{...}, ... } }
// We store the FULL player objects so a saved lineup is self-contained and we can
// re-grade it later even if the live `db` changes. Capped at 30 saves.
//
// Architecture note: this file derives NOTHING about basketball on its own. DR
// comes from calcDominanceRating (the one brain); the category grades come from
// computeRosterGrades (extracted out of showReportCard so there's a single grade
// ladder); the prose comes from buildScoutingReport. This module only saves,
// lists, diffs, and renders.
// ════════════════════════════════════════════════════════════════════════════

(function () {
    const LS_KEY = 'nba-saved-lineups';
    const MAX_SAVES = 30;
    const SLOTS = ['PG','SG','SF','PF','C'];

    // ── storage ──────────────────────────────────────────────────────────────
    function loadSaves() {
        try {
            const raw = localStorage.getItem(LS_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(arr)) return [];
            // Drop any malformed/legacy entries so one bad row can't poison the list
            // (a corrupt entry was making loads silently fail and blocking the UI).
            const clean = arr.filter(s => s && s.id && s.roster &&
                SLOTS.every(slot => s.roster[slot] && s.roster[slot].name));
            // Starred lineups float to the top; order is otherwise preserved
            // (newest-first, since saves are unshifted on save).
            return clean.sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0));
        } catch (e) { return []; }
    }
    // Returns true on success, false (with a visible reason) on failure. The old
    // version swallowed errors, so a failed write looked like "nothing happened" —
    // that's what made saving feel broken past a couple of lineups.
    function writeSaves(arr) {
        try {
            localStorage.setItem(LS_KEY, JSON.stringify(arr.slice(0, MAX_SAVES)));
            return true;
        } catch (e) {
            toast('Could not save — browser storage is full or blocked.');
            return false;
        }
    }
    // Monotonic id: timestamp + counter so two saves in the same millisecond (or
    // after a clock skew) can never collide and overwrite each other.
    let _idSeq = 0;
    function nextId() { return 'L' + Date.now().toString(36) + '_' + (_idSeq++); }

    // Inject the small bit of styling the star control needs (keeps this feature
    // self-contained; no styles.css edit required).
    (function injectStarCSS() {
        if (document.getElementById('lc-star-css')) return;
        const st = document.createElement('style');
        st.id = 'lc-star-css';
        st.textContent =
            '.lc-star{font-size:1rem;line-height:1;color:var(--text-muted);}' +
            '.lc-star.on{color:var(--gold);border-color:var(--gold);}' +
            '.lc-star:hover{border-color:var(--gold);color:var(--gold);}' +
            '.lc-starred{box-shadow:inset 3px 0 0 var(--gold);}' +
            // Deep side-by-side scouting write-ups (Report-Card-grade prose).
            '.lc-deep{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px;}' +
            '@media(max-width:640px){.lc-deep{grid-template-columns:1fr;}}' +
            '.lc-deep-col{background:var(--surface);border:1px solid var(--hairline);border-radius:10px;padding:12px 14px;}' +
            '.lc-deep-win{border-color:var(--gold);box-shadow:inset 0 0 0 1px var(--gold);}' +
            '.lc-deep-head{display:flex;align-items:center;justify-content:space-between;gap:8px;' +
                'font-family:var(--display-font);font-weight:700;letter-spacing:0.4px;' +
                'margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--hairline);}' +
            '.lc-deep-dr{font-size:0.72rem;color:var(--text-muted);white-space:nowrap;font-family:var(--body-font,inherit);font-weight:600;}' +
            '.lc-deep-report{font-size:0.86rem;line-height:1.58;color:var(--text);margin:0 0 12px;}' +
            '.lc-deep-rlabel{font-size:0.65rem;letter-spacing:0.6px;text-transform:uppercase;color:var(--text-muted);margin-bottom:5px;}' +
            '.lc-deep-recs{display:flex;flex-direction:column;gap:6px;}' +
            '.lc-rec{font-size:0.8rem;line-height:1.45;color:var(--text-muted);padding:6px 9px;' +
                'border-left:2px solid var(--gold);background:rgba(255,255,255,0.03);border-radius:4px;}' +
            '.lc-rec b{color:var(--text);}' +
            '.lc-rec-clean{font-size:0.8rem;line-height:1.45;color:var(--text-muted);font-style:italic;padding:6px 2px;}' +
            // Matchup Edges block — head-to-head counters between the two rosters.
            '.lc-edges{display:flex;flex-direction:column;gap:5px;margin-top:12px;}' +
            '.lc-edge{font-size:0.8rem;line-height:1.45;color:var(--text-muted);padding:6px 10px;' +
                'border-radius:6px;background:rgba(255,255,255,0.03);border-left:2px solid var(--hairline);overflow:hidden;}' +
            '.lc-edge b{color:var(--text);}' +
            '.lc-edge-h2h{border-left-color:#f97316;}' +
            '.lc-edge-team{font-weight:700;color:var(--text);margin-right:3px;}' +
            '.lc-edge-pts{color:var(--gold);font-weight:700;float:right;font-variant-numeric:tabular-nums;margin-left:8px;}';
        (document.head || document.documentElement).appendChild(st);
    })();

    // Build a default name from the lineup itself: the two highest-OVR players,
    // with the era of the headliner. e.g. "LeBron + Curry ('16)". Falls back
    // gracefully if names/eras are missing.
    function suggestName(roster) {
        const ps = SLOTS.map(s => roster[s]).filter(Boolean)
            .slice().sort((a, b) => (b.ovr || 0) - (a.ovr || 0));
        if (!ps.length) return 'My Lineup';
        const first = ps[0].name ? ps[0].name.split(' ').slice(-1)[0] : 'Lineup';
        const second = ps[1] && ps[1].name ? ps[1].name.split(' ').slice(-1)[0] : '';
        const yr = (String(ps[0].eraTeam || '').match(/'?(\d{2})/) || [])[1];
        const core = second ? `${first} + ${second}` : first;
        return yr ? `${core} ('${yr})` : core;
    }

    // Compute the FULL rating at save time, while this roster is the live one the
    // engine sees correctly. We freeze dr + grades into the save so the comparison
    // never has to re-run the engine against a detached roster — that re-run was
    // returning identical numbers for different lineups ("measured exactly the
    // same"). A saved rating is a snapshot, by design.
    // Grading is best-effort. If the engine throws (bad slot, detached roster,
    // a rare stat/archetype combo the DR/synergy math chokes on), we log the
    // real error and return ok:false with dr:0/grades:null instead of null —
    // the caller saves the lineup regardless. A rating failure should never be
    // able to block the save itself; only the save-worthy data (the roster) is
    // actually required.
    function snapshotRating(roster) {
        let dr = 0, ok = true;
        if (typeof calcDominanceRating === 'function') {
            try { dr = Math.round(calcDominanceRating(roster) * 100) / 100; }
            catch (e) { console.error('[LineupCompare] calcDominanceRating threw:', e); ok = false; }
        }
        let grades = null;
        if (typeof computeRosterGrades === 'function') {
            try {
                const g = computeRosterGrades(roster, dr);
                // Keep only serializable bits (drop the scoreToGrade function).
                grades = {
                    weightedScore: g.weightedScore,
                    categories: (g.categories || []).map(c => ({ label: c.label, score: c.score })),
                };
            } catch (e) { console.error('[LineupCompare] computeRosterGrades threw:', e); ok = false; }
        }
        return { dr, grades, ok };
    }

    // Save the CURRENT builder roster (read via window.roster from script.js).
    // Naming happens in an inline field under the buttons (#lc-save-form), not
    // prompt(): some in-app browsers block prompt(), which made Save a dead
    // button there. Called with no argument it opens the field; the field's
    // submit calls it again with the name.
    function saveFormEls() {
        return { form: document.getElementById('lc-save-form'), input: document.getElementById('lc-save-name'), btn: document.getElementById('lc-save-btn') };
    }
    function closeSaveForm() {
        const { form, btn } = saveFormEls();
        if (form) form.hidden = true;
        if (btn) btn.hidden = false;
    }
    function saveCurrentLineup(nameArg) {
        const roster = window.roster;
        if (!roster) { toast('Builder not ready yet.'); return; }
        const filled = SLOTS.every(s => roster[s]);
        if (!filled) { toast('Fill all five slots before saving a lineup.'); return; }

        const suggested = suggestName(roster);
        if (typeof nameArg !== 'string') {
            const { form, input, btn } = saveFormEls();
            if (form && input) {
                input.value = suggested;
                form.hidden = false;
                if (btn) btn.hidden = true;
                input.focus();
                input.select();
                return;
            }
            nameArg = (window.prompt ? (prompt('Name this lineup:', suggested) || '') : suggested);
        }
        const name = String(nameArg).trim();
        if (!name) { toast('Give the lineup a name to save it.'); return; }
        closeSaveForm();

        // Deep-copy the five player objects so the save is frozen in time.
        const snap = {};
        let copyOk = true;
        SLOTS.forEach(s => {
            try { snap[s] = JSON.parse(JSON.stringify(roster[s])); }
            catch (e) { copyOk = false; }
        });
        if (!copyOk) { toast('Could not capture this lineup — try re-drafting a slot.'); return; }

        // Rating is a nice-to-have, not a precondition — a lineup with real DR
        // 0/null grades is still a legitimate save. Previously any throw anywhere
        // in the DR/grade pipeline (calcDominanceRating, computeRosterGrades, and
        // everything they call — including the synergy math) killed the WHOLE
        // save with a generic "Could not grade this lineup" toast, which is what
        // made saving feel broken specifically on heavily-loaded/high-synergy
        // rosters: the more the engine has to compute, the more surface area for
        // one stray exception to nuke the save outright. Now a grading failure
        // degrades gracefully instead of blocking the save.
        const rating = snapshotRating(roster);

        const saves = loadSaves();
        saves.unshift({
            id: nextId(),
            name,
            ts: Date.now(),
            dr: rating.dr,
            grades: rating.grades,
            roster: snap,
        });
        if (!writeSaves(saves)) return;   // toast already shown on failure
        if (typeof playSound === 'function') playSound('draft');
        renderSavedList();
        toast(rating.ok
            ? `Saved "${name}" (${saves.length} total)`
            : `Saved "${name}" (rating unavailable — check console for details)`);
    }

    function deleteSave(id) {
        writeSaves(loadSaves().filter(s => s.id !== id));
        renderSavedList();
        refreshCompareSelects();
    }

    // Toggle a lineup's starred flag. Starred lineups sort to the top and show a
    // filled star — a quick way to pin your keepers above experiments.
    function toggleStar(id) {
        const saves = loadSaves();
        const s = saves.find(x => x.id === id);
        if (!s) return;
        s.starred = !s.starred;
        if (!writeSaves(saves)) return;
        renderSavedList();
        if (typeof playSound === 'function') playSound('hover');
    }

    // Load a saved lineup back into the live builder.
    function loadSaveIntoBuilder(id) {
        const s = loadSaves().find(x => x.id === id);
        const roster = window.roster;
        if (!roster) { toast('Builder not ready yet.'); return; }
        if (!s) { toast('That lineup is no longer available.'); renderSavedList(); return; }
        try {
            SLOTS.forEach(slot => { roster[slot] = JSON.parse(JSON.stringify(s.roster[slot])); });
        } catch (e) { toast('Could not load that lineup.'); return; }
        if (typeof window.renderRoster === 'function') window.renderRoster();
        if (typeof window.updateDashboard === 'function') window.updateDashboard();
        closePanel();
        toast(`Loaded "${s.name}" into the builder`);
    }

    // ── tiny toast ───────────────────────────────────────────────────────────
    let toastTimer = null;
    function toast(msg) {
        let el = document.getElementById('lc-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'lc-toast';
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

    // ── grade one saved roster ───────────────────────────────────────────────
    // Prefer the FROZEN snapshot captured at save time (dr + grades). Only fall
    // back to a live recompute for old saves that predate snapshotting. This is
    // what fixes "two teams measured exactly the same": we no longer re-run the
    // engine against detached rosters at compare time.
    function gradeOf(saved) {
        if (typeof saved.dr === 'number' && saved.grades && saved.grades.categories) {
            return { dr: saved.dr, grades: saved.grades };
        }
        // Legacy fallback (saves made before this fix).
        const r = saved.roster;
        const dr = (typeof saved.dr === 'number') ? saved.dr
                 : (typeof calcDominanceRating === 'function') ? calcDominanceRating(r) : 0;
        const g = (typeof computeRosterGrades === 'function') ? computeRosterGrades(r, dr) : null;
        const grades = g ? { weightedScore: g.weightedScore,
            categories: (g.categories || []).map(c => ({ label: c.label, score: c.score })) } : null;
        return { dr, grades };
    }

    // ── full scouting write-up for one saved lineup ──────────────────────────
    // The Compare panel used to only borrow a single sentence of scout voice.
    // This runs the SAME engine the Lineup Report Card uses — buildScoutingReport
    // (voice) over evaluateTeamPrinciples (basketball IQ) — against the saved
    // roster, and returns the full multi-paragraph read plus its recommendations.
    // buildScoutingReport is argument-driven, but a couple of downstream helpers
    // historically peek at the live global roster, so we briefly point window.roster
    // at the saved lineup for the duration of the call and restore it in finally —
    // guaranteeing the prose describes THIS team, not whatever's in the builder.
    function fullScoutOf(saved) {
        if (typeof buildScoutingReport !== 'function' || !saved || !saved.roster) return null;
        const g = gradeOf(saved);
        const _live = window.roster;
        try {
            window.roster = saved.roster;
            const out = buildScoutingReport(saved.roster, { dr: g.dr, wins: null });
            return {
                report: (out && out.report) ? out.report : '',
                recommendations: (out && out.recommendations) ? out.recommendations : [],
            };
        } catch (e) { return null; }
        finally { window.roster = _live; }
    }

    // Render one team's deep column: full scouting paragraph + its recommendations,
    // styled to echo the Report Card. `won` gilds the winner's column.
    function deepColumn(saved, scout, grade, overall, won) {
        const rep = (scout && scout.report)
            ? esc(scout.report)
            : 'No scouting read available for this lineup.';
        // No recommendations means the engine found no below-par function — say so
        // explicitly rather than dropping the section, so a clean bill of health
        // reads as a verdict instead of looking like the panel failed to render.
        let recs = '';
        if (scout && scout.recommendations && scout.recommendations.length) {
            const rows = scout.recommendations
                .map(r => `<div class="lc-rec"><b>${esc(r.label)}:</b> ${esc(r.fix)}</div>`).join('');
            recs = `<div class="lc-deep-rlabel">How it gets better</div><div class="lc-deep-recs">${rows}</div>`;
        } else if (scout && scout.report) {
            recs = `<div class="lc-deep-rlabel">How it gets better</div>`
                 + `<div class="lc-deep-recs"><div class="lc-rec-clean">No construction changes needed — this roster has no below-par function.</div></div>`;
        }
        return `<div class="lc-deep-col${won ? ' lc-deep-win' : ''}">
            <div class="lc-deep-head">
                <span>${esc(saved.name)}${won ? ' 👑' : ''}</span>
                <span class="lc-deep-dr">DR ${grade.dr.toFixed(1)} · OVR ${overall}</span>
            </div>
            <p class="lc-deep-report">${rep}</p>
            ${recs}
        </div>`;
    }

    // ── render: saved-lineup list ────────────────────────────────────────────
    function renderSavedList() {
        const host = document.getElementById('lc-saved-list');
        if (!host) return;
        const saves = loadSaves();
        if (!saves.length) {
            host.innerHTML = `<div style="color:var(--text-muted);font-size:0.85rem;padding:14px 4px;">No saved lineups yet. Build a five-man lineup and hit “Save Lineup”.</div>`;
            return;
        }
        host.innerHTML = saves.map(s => {
            const names = ['PG','SG','SF','PF','C'].map(slot => s.roster[slot] ? s.roster[slot].name : '—');
            const starred = !!s.starred;
            return `<div class="lc-save-row${starred ? ' lc-starred' : ''}">
                <button class="lc-mini-btn lc-star${starred ? ' on' : ''}" onclick="LineupCompare.star('${s.id}')" title="${starred ? 'Unstar' : 'Star'} this lineup">${starred ? '★' : '☆'}</button>
                <div class="lc-save-main">
                    <div class="lc-save-name">${escapeHtml(s.name)}</div>
                    <div class="lc-save-sub">${names.map(escapeHtml).join(' · ')}</div>
                </div>
                <div class="lc-save-dr">${(s.dr || 0).toFixed(1)}</div>
                <div class="lc-save-actions">
                    <button class="lc-mini-btn" onclick="LineupCompare.load('${s.id}')" title="Load into builder">↦</button>
                    <button class="lc-mini-btn lc-del" onclick="LineupCompare.del('${s.id}')" title="Delete">✕</button>
                </div>
            </div>`;
        }).join('');
        refreshCompareSelects();
    }

    function refreshCompareSelects() {
        const saves = loadSaves();
        ['lc-sel-a','lc-sel-b'].forEach((selId, i) => {
            const sel = document.getElementById(selId);
            if (!sel) return;
            const prev = sel.value;
            sel.innerHTML = `<option value="">— pick lineup ${i === 0 ? 'A' : 'B'} —</option>` +
                saves.map(s => `<option value="${s.id}">${s.starred ? '\u2605 ' : ''}${escapeHtml(s.name)} (${(s.dr||0).toFixed(1)})</option>`).join('');
            if (saves.some(s => s.id === prev)) sel.value = prev;
        });
    }

    // ── render: the comparison ───────────────────────────────────────────────
    // ════════════════════════════════════════════════════════════════════════
    // COMPARE-SPECIFIC SCALING
    // The Compare view deliberately DROPS Usage Balance and Star Power from the
    // visible head-to-head (you asked to stop leaning on them) and instead layers
    // in playoff TRAITS (from gauntlet-config) and META attributes (players-meta).
    // None of this touches DR or the Report Card — it only shapes what Compare
    // shows and how the verdict reads.
    //
    // FUTURE HOOK: head-to-head matchup relationships (e.g. Kawhi vs LeBron, Dwight
    // vs Jokic) will plug in via _matchupEdge(rosterA, rosterB) — see the stub at
    // the bottom. When that script lands, runComparison can fold its output in as a
    // sixth category without disturbing anything here.
    // ════════════════════════════════════════════════════════════════════════

    const SLOTS_ORDER = ['PG','SG','SF','PF','C'];

    // Count the series traits a roster carries, using the global TRAIT_* sets from
    // gauntlet-config.js (loaded before this file). Mirrors engine detectTraits but
    // self-contained so Compare doesn't depend on engine internals.
    function _rosterTraitProfile(roster) {
        const prof = { ice: 0, ironMan: 0, survivalist: 0, eliteIQ: 0, blitz: 0 };
        const has = (set, k) => (typeof set !== 'undefined' && set.has && set.has(k));
        SLOTS_ORDER.forEach(slot => {
            const p = roster[slot];
            if (!p) return;
            const k = `${p.name}|${p.eraTeam}`;
            if (has(typeof TRAIT_ICE !== 'undefined' ? TRAIT_ICE : null, k)) prof.ice++;
            if (has(typeof TRAIT_IRON_MAN !== 'undefined' ? TRAIT_IRON_MAN : null, k)) prof.ironMan++;
            if (has(typeof TRAIT_SURVIVALIST !== 'undefined' ? TRAIT_SURVIVALIST : null, k)) prof.survivalist++;
            if (has(typeof TRAIT_ELITE_IQ !== 'undefined' ? TRAIT_ELITE_IQ : null, k)) prof.eliteIQ++;
            if (has(typeof TRAIT_BLITZ !== 'undefined' ? TRAIT_BLITZ : null, k)) prof.blitz++;
        });
        return prof;
    }

    // Read a player's meta attributes, applying the season key over the name
    // wildcard exactly like players-meta.js intends.
    function _meta(p) {
        const M = (typeof window !== 'undefined' && window.PLAYERS_META) ? window.PLAYERS_META : null;
        if (!M || !p) return {};
        const base = M[p.name] || {};
        const season = M[`${p.name}|${p.eraTeam}`] || {};
        return Object.assign({}, base, season);
    }

    // Average a meta attribute across the five starters (ignoring missing values,
    // defaulting a missing attribute to a neutral 5 so depth still counts).
    function _avgMeta(roster, attr) {
        let sum = 0, n = 0;
        SLOTS_ORDER.forEach(slot => {
            const p = roster[slot]; if (!p) return;
            const v = _meta(p)[attr];
            sum += (typeof v === 'number' ? v : 5); n++;
        });
        return n ? sum / n : 5;
    }

    // PLAYOFF METTLE (0–100): how a roster holds up in a real series. Built from the
    // series traits — Ice (closes games), Iron Man (no fatigue), Survivalist (owns
    // elimination), Elite IQ (adapts). Each trized contribution is capped so one
    // category can't run away, then scaled to 0–100.
    function _playoffMettle(roster) {
        const t = _rosterTraitProfile(roster);
        // Diminishing returns: first of each trait matters most.
        const dim = n => (n <= 0 ? 0 : 1 + Math.log2(n)); // 1, 2, 2.58, 3 ...
        const raw =
            dim(t.ice)        * 9 +   // closing ability weighted highest
            dim(t.survivalist)* 7 +
            dim(t.ironMan)    * 6 +
            dim(t.eliteIQ)    * 6 +
            dim(t.blitz)      * 3;    // blitz is double-edged, weighted least
        // raw maxes out around ~40 for a stacked playoff roster; scale to 100.
        return Math.max(0, Math.min(100, Math.round(40 + raw * 1.5)));
    }

    // CLUTCH & IQ (0–100): meta-driven late-game shot-making + feel, blended.
    function _clutchIQ(roster) {
        const clutch = _avgMeta(roster, 'clutch');
        const iq     = _avgMeta(roster, 'iq');
        // 1–10 each → weight clutch slightly higher for a "who do you trust at the
        // end of a game" read. Map ~5.5 avg to ~55, 8+ to elite.
        const blended = clutch * 0.6 + iq * 0.4;       // 1–10
        return Math.max(0, Math.min(100, Math.round((blended - 1) / 9 * 100)));
    }

    // DEFENSE (meta-aware, 0–100): blends the roster's DEF grade with meta defensive
    // skills (shotBlocking, perimeterDef) so a team of genuine stoppers reads higher
    // than raw DEF totals alone.
    function _defenseScore(roster, baseDefScore) {
        const rim = _avgMeta(roster, 'shotBlocking');
        const per = _avgMeta(roster, 'perimeterDef');
        const metaDef = ((rim + per) / 2 - 1) / 9 * 100;   // 0–100
        // 60% the existing grade, 40% the meta read.
        return Math.max(0, Math.min(100, Math.round(baseDefScore * 0.6 + metaDef * 0.4)));
    }

    // Build the Compare categories: Offense, Defense(meta), Playoff Mettle, Clutch
    // & IQ, Positional Fit. Usage Balance and Star Power are intentionally omitted.
    function compareCategories(saved) {
        const r = saved.roster;
        const base = (saved.grades && saved.grades.categories) ? saved.grades.categories : [];
        const byLabel = {};
        base.forEach(c => { byLabel[c.label] = c.score; });
        const off = (byLabel['Offense'] != null) ? byLabel['Offense'] : 50;
        const def = (byLabel['Defense'] != null) ? byLabel['Defense'] : 50;
        const fit = (byLabel['Positional Fit'] != null) ? byLabel['Positional Fit'] : 50;
        const spacing = (byLabel['Spacing'] != null) ? byLabel['Spacing'] : 50;
        return [
            { label: 'Offense',        score: off },
            { label: 'Defense',        score: _defenseScore(r, def) },
            { label: 'Spacing',        score: spacing },
            { label: 'Playoff Mettle', score: _playoffMettle(r) },
            { label: 'Clutch & IQ',    score: _clutchIQ(r) },
            { label: 'Positional Fit', score: fit },
        ];
    }

    // Re-derive an Overall from DR + the SHARED intangible layer (same brain
    // Duel uses), with DR leading. The intangible (clutch/IQ/motor + trait
    // mettle + matchup) is folded into an effective DR as a small bounded nudge,
    // so Compare and Duel separate teams by identical math. The visible Playoff
    // Mettle / Clutch & IQ bars stay as context but no longer ALSO feed Overall
    // (that double-dip now lives once, inside compareRating).
    function compareOverall(saved, cats, nudge) {
        const rating = (window.LineupIntangibles)
            ? LineupIntangibles.compareRating(saved.roster) : 0;
        const effDR = saved.dr + rating + (nudge || 0);               // DR + bounded intangible + matchup buff
        const drScore = Math.max(0, Math.min(100, Math.round((effDR - 50) / 0.49)));
        const get = l => (cats.find(c => c.label === l) || {}).score || 0;
        return Math.max(0, Math.min(100, Math.round(
            drScore               * 0.62 +   // DR (intangible-adjusted) carries it
            get('Offense')        * 0.16 +
            get('Defense')        * 0.16 +
            get('Positional Fit') * 0.06
        )));
    }

    // Matchup relationships live in player-matchups.js (window.MatchupEngine) —
    // head-to-head counters only, per Matchup Ideology. renderEdges() surfaces them.

    // Render the Matchup Edges callout — the head-to-head counters live between these
    // two specific rosters. This is the visible "the report sees the advantage" piece;
    // the numbers it lists are the same nudges folded into Overall.
    function renderEdges(A, B) {
        const ME = window.MatchupEngine;
        if (!ME) return '';
        const last = k => String(k).split('|')[0];
        const mr = ME.matchupReasons(A.roster, B.roster);
        if (!mr.length) return '';
        let rows = '';
        mr.forEach(m => {
            const teamName = m.side === 'A' ? A.name : B.name;
            // 'contain' = a stopper taxing an OP star (limits, doesn't beat); 'duel' =
            // one great genuinely outplaying another. Phrasing must not imply the
            // container is the better player — it only denies some dominance.
            const contain = m.type === 'contain';
            const verb = contain ? 'contains' : 'outduels';
            const icon = contain ? '🛡️ ' : '';
            rows += `<div class="lc-edge lc-edge-h2h"><span class="lc-edge-pts">+${m.edge.toFixed(1)}</span>`
                 +  `<span class="lc-edge-team">${icon}${esc(teamName)}:</span> <b>${esc(last(m.a))}</b> ${verb} <b>${esc(last(m.b))}</b> — ${esc(m.note)}</div>`;
        });
        return `<div class="lc-edges"><div class="rc-section-label" style="margin:12px 0 6px;">MATCHUP EDGES</div>${rows}</div>`;
    }

    function runComparison() {
        const idA = (document.getElementById('lc-sel-a') || {}).value;
        const idB = (document.getElementById('lc-sel-b') || {}).value;
        const out = document.getElementById('lc-result');
        if (!out) return;
        if (!idA || !idB || idA === idB) {
            out.innerHTML = `<div style="color:var(--text-muted);padding:12px 4px;">Pick two different saved lineups to compare.</div>`;
            return;
        }
        const A = loadSaves().find(s => s.id === idA);
        const B = loadSaves().find(s => s.id === idB);
        if (!A || !B) return;

        const ga = gradeOf(A), gb = gradeOf(B);

        // Compare-specific categories: Offense, Defense(meta), Playoff Mettle,
        // Clutch & IQ, Positional Fit. Usage Balance + Star Power are intentionally
        // dropped from the head-to-head per design.
        const catsA = compareCategories(A);
        const catsB = compareCategories(B);
        const cats = catsA.map((c, idx) => ({ label: c.label, a: c.score, b: catsB[idx].score }));

        // Matchup layer (player-matchups.js): head-to-head buffs each roster earns for
        // holding a stopper/dueler whose target is across the floor. BUFF-ONLY — neither
        // team is ever docked; the star's side keeps its rating, the specialist's side
        // just gains value.
        const ME = window.MatchupEngine;
        const buffA = ME ? ME.matchupBuff(A.roster, B.roster) : 0;  // A's stoppers vs B's stars
        const buffB = ME ? ME.matchupBuff(B.roster, A.roster) : 0;  // B's stoppers vs A's stars
        const overallA = compareOverall(A, catsA, buffA);
        const overallB = compareOverall(B, catsB, buffB);
        const winner = overallA === overallB ? null : (overallA > overallB ? 'A' : 'B');

        // Trait profiles power the deeper verdict.
        const trA = _rosterTraitProfile(A.roster);
        const trB = _rosterTraitProfile(B.roster);

        // Build the "why" — a deep verdict from category gaps, DR, and playoff traits.
        const verdict = buildVerdict(A, B, ga, gb, cats, overallA, overallB, winner, trA, trB);

        // Full Report-Card-grade scouting write-ups for BOTH lineups, so the
        // comparison reads as deep as the single-team report card.
        const scoutA = fullScoutOf(A);
        const scoutB = fullScoutOf(B);
        const deepBlock = (scoutA || scoutB)
            ? `<div class="lc-deep">
                    ${deepColumn(A, scoutA, ga, overallA, winner === 'A')}
                    ${deepColumn(B, scoutB, gb, overallB, winner === 'B')}
               </div>`
            : '';

        const drRow = `<div class="lc-cmp-row lc-cmp-head">
            <div class="lc-cmp-cat">Dominance Rating</div>
            <div class="lc-cmp-val ${ga.dr>=gb.dr?'lc-win':''}">${ga.dr.toFixed(1)}</div>
            <div class="lc-cmp-bar"><div class="lc-bar-a" style="width:${barPct(ga.dr,gb.dr,'a')}%"></div><div class="lc-bar-b" style="width:${barPct(ga.dr,gb.dr,'b')}%"></div></div>
            <div class="lc-cmp-val ${gb.dr>=ga.dr?'lc-win':''}">${gb.dr.toFixed(1)}</div>
        </div>`;

        const catRows = cats.map(c => `
            <div class="lc-cmp-row">
                <div class="lc-cmp-cat">${c.label}</div>
                <div class="lc-cmp-val ${c.a>=c.b?'lc-win':''}">${c.a}</div>
                <div class="lc-cmp-bar"><div class="lc-bar-a" style="width:${c.a}%;"></div><div class="lc-bar-b" style="width:${c.b}%;"></div></div>
                <div class="lc-cmp-val ${c.b>=c.a?'lc-win':''}">${c.b}</div>
            </div>`).join('');

        out.innerHTML = `
            <div class="lc-cmp-titles">
                <div class="lc-cmp-name ${winner==='A'?'lc-winner':''}">${escapeHtml(A.name)}${winner==='A'?' 👑':''}</div>
                <div class="lc-cmp-vs">VS</div>
                <div class="lc-cmp-name ${winner==='B'?'lc-winner':''}">${escapeHtml(B.name)}${winner==='B'?' 👑':''}</div>
            </div>
            <div class="lc-overall">
                <span class="${overallA>=overallB?'lc-win':''}">Overall ${overallA}</span>
                <span class="lc-overall-sep">/</span>
                <span class="${overallB>=overallA?'lc-win':''}">${overallB}</span>
            </div>
            ${drRow}
            ${catRows}
            <div class="lc-verdict">
                <div class="rc-section-label" style="margin-bottom:6px;">SCOUT'S VERDICT</div>
                <p class="lc-verdict-text">${verdict}</p>
                ${renderEdges(A, B)}
                ${deepBlock}
            </div>`;
        if (typeof playSound === 'function') playSound('hover');
    }

    // Bar widths: the higher value fills full, the other scales relative to it.
    function barPct(a, b, side) {
        const max = Math.max(a, b, 0.0001);
        return Math.round(((side === 'a' ? a : b) / max) * 100);
    }

    // ── the verdict prose — "why is one better" ──────────────────────────────
    // Driven by the category deltas (the same grades the user sees) plus DR, and
    // garnished with a line of real scouting voice via buildScoutingReport on the
    // winner. Wins-based tone is left null (we don't recompute the wins model here);
    // the comparison hinges on DR + construction, which is exactly the question.
    function buildVerdict(A, B, ga, gb, cats, overallA, overallB, winner, trA, trB) {
        if (!winner) {
            return `These two grade out dead even. Whichever way you lean comes down to taste — there's no separating them on construction.`;
        }
        const win = winner === 'A' ? A : B;
        const lose = winner === 'A' ? B : A;
        const winG = winner === 'A' ? ga : gb;
        const winTr = winner === 'A' ? trA : trB;
        const loseTr = winner === 'A' ? trB : trA;
        const wI = winner === 'A' ? 'a' : 'b';
        const lI = winner === 'A' ? 'b' : 'a';

        // Biggest edges for the winner and the loser's best counter-punch.
        const edges = cats.map(c => ({ label: c.label, diff: c[wI] - c[lI] }))
                          .sort((x, y) => y.diff - x.diff);
        const topEdges = edges.filter(e => e.diff >= 4).slice(0, 2).map(e => e.label);
        const loseEdge = edges[edges.length - 1];

        const drGap = Math.abs(ga.dr - gb.dr);
        let lead;
        if (drGap >= 6)      lead = `${esc(win.name)} is the clearly stronger team`;
        else if (drGap >= 2) lead = `${esc(win.name)} edges it out`;
        else                 lead = `It's tight, but ${esc(win.name)} has the slight edge`;

        let body = '';
        if (topEdges.length === 2) {
            body = ` — the separation is in ${topEdges[0].toLowerCase()} and ${topEdges[1].toLowerCase()}, where it's a level above.`;
        } else if (topEdges.length === 1) {
            body = ` — it wins on ${topEdges[0].toLowerCase()}, and that's enough to tip the balance.`;
        } else {
            body = ` — no single category runs away with it; ${esc(win.name)} is just the more complete build across the board.`;
        }

        let counter = '';
        if (loseEdge && loseEdge.diff <= -4) {
            counter = ` ${esc(lose.name)} isn't without its case — it's the better team in ${loseEdge.label.toLowerCase()} — but it loses the bigger battles.`;
        } else {
            counter = ` ${esc(lose.name)} doesn't have a clean answer.`;
        }

        // ── Playoff-trait read: the part that makes the report feel deep. Translate
        // the winner's series traits into concrete "in a seven-game series" language,
        // and flag where the loser actually counters. ──
        let playoff = '';
        const tBits = [];
        if (winTr.ice > 0 && winTr.ice > loseTr.ice) {
            tBits.push(`${winTr.ice === 1 ? 'a genuine closer' : `${winTr.ice} ice-in-veins closers`} for the games that come down to the final possession`);
        }
        if (winTr.survivalist > 0 && winTr.survivalist >= loseTr.survivalist) {
            tBits.push(`the kind of dogs who show up in elimination games`);
        }
        if (winTr.ironMan > 0 && winTr.ironMan > loseTr.ironMan) {
            tBits.push(`a workhorse who won't fade in Games 5 through 7`);
        }
        if (winTr.eliteIQ > loseTr.eliteIQ && winTr.eliteIQ >= 2) {
            tBits.push(`the collective IQ to adjust as a series wears on`);
        }
        if (tBits.length) {
            const lead2 = tBits.length === 1 ? tBits[0]
                        : tBits.slice(0, -1).join(', ') + ', and ' + tBits[tBits.length - 1];
            playoff = ` In a series, it has ${lead2}.`;
        }
        // If the loser owns the close-game gene and the winner doesn't, say so —
        // that's exactly the upset vector.
        if (loseTr.ice > winTr.ice) {
            playoff += ` Don't sleep on ${esc(lose.name)} in a tight one, though — it has the better late-game shot-making, and a single cold night can flip a round.`;
        } else if (loseTr.survivalist > winTr.survivalist && loseTr.survivalist > 0) {
            playoff += ` And ${esc(lose.name)} is the tougher out in an elimination game, so a 3-1 lead wouldn't be safe.`;
        }

        // NOTE: this verdict is the COMPARATIVE synthesis (why one team beats the
        // other). The full per-team scout voice now lives in the side-by-side deep
        // columns rendered below (fullScoutOf), so we no longer graft the winner's
        // opening sentence on here — that just duplicated the deep column's first line.
        return lead + body + counter + playoff;
    }
    function esc(s) { return escapeHtml(String(s || '')); }

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    }

    // ── panel open/close ─────────────────────────────────────────────────────
    function openPanel() {
        const ov = document.getElementById('lc-overlay');
        if (!ov) return;
        ov.style.display = 'flex';
        renderSavedList();
        const out = document.getElementById('lc-result');
        if (out) out.innerHTML = `<div style="color:var(--text-muted);padding:12px 4px;">Pick two lineups above and hit Compare.</div>`;
    }
    function closePanel() {
        const ov = document.getElementById('lc-overlay');
        if (ov) ov.style.display = 'none';
    }

    // public surface
    window.LineupCompare = {
        save: saveCurrentLineup,
        cancelSave: closeSaveForm,
        open: openPanel,
        close: closePanel,
        compare: runComparison,
        load: loadSaveIntoBuilder,
        del: deleteSave,
        star: toggleStar,
        _render: renderSavedList,
        // ── Exposed for compare.js (Compare Mode) ───────────────────────────
        // Compare Mode is an N-way board built on top of the SAME grading/scout
        // pipeline this panel uses — it must not re-derive DR, categories, or
        // prose on its own (see "derives NOTHING about basketball" at the top
        // of this file). Rather than duplicate that math, we hand out the
        // internals directly so both surfaces stay identical by construction.
        list: loadSaves,
        gradeOf,
        categoriesOf: compareCategories,
        overallOf: compareOverall,
        scoutOf: fullScoutOf,
        matchupEdges: renderEdges,
        esc,
    };
})();
