# Lineup Compare — wiring (HTML + CSS + load order)

You'll paste four things. The module logic itself is the separate file
`lineup-compare.js` — drop that in your project folder alongside the others.

The grade math has been extracted into a shared `computeRosterGrades()` function so
the Report Card and the Compare panel use the **same grade ladder** (single source of
truth — no drift). That extraction is already done in the updated `script.js` I've
delivered. If you'd rather hand-apply it, see "script.js note" at the bottom.

---

## A. New file — `lineup-compare.js`

Drop the provided `lineup-compare.js` into your project folder. No edits needed.

## B. `index.html` — load it (after script.js)

In the script block near the bottom, after `script.js` (and after duel.js is fine
too — it just needs `script.js` loaded first), add:

```html
    <script src="lineup-compare.js"></script>
```

Put it **after** `<script src="script.js"></script>` and after the gauntlet/duel
scripts. It only needs `calcDominanceRating`, `computeRosterGrades`, and
`buildScoutingReport` to exist by the time a user clicks, so anywhere late is fine.

## C. `index.html` — two buttons

You already have the Report Card button. Right after it:

**Find:**

```html
    <!-- Report Card button — only shown when roster is full -->
    <button class="action-btn report-card-btn" id="report-card-btn" onclick="showReportCard()" style="display:none;">
        📋 Lineup Report Card
    </button>
```

**Replace with:**

```html
    <!-- Report Card button — only shown when roster is full -->
    <button class="action-btn report-card-btn" id="report-card-btn" onclick="showReportCard()" style="display:none;">
        📋 Lineup Report Card
    </button>
    <button class="action-btn btn-secondary lc-save-btn" id="lc-save-btn" onclick="LineupCompare.save()" style="display:none;">
        💾 Save Lineup
    </button>
    <button class="action-btn btn-secondary lc-compare-btn" onclick="LineupCompare.open()">
        ⚖️ Compare Saved Lineups
    </button>
```

> The Save button is hidden until the lineup is full — same gate as the Report Card.
> If you want it to show/hide in lockstep, find wherever `report-card-btn`'s
> `style.display` is toggled in `script.js` and mirror it for `lc-save-btn`. Quick
> grep: `report-card-btn`. (One spot, around line 789.) If you skip this the button
> just always shows, and `save()` already guards against an unfilled roster.

## D. `index.html` — the compare overlay

Paste this anywhere among the other overlays (e.g. right after the closing
`</div>` of `report-card-overlay`):

```html
    <div id="lc-overlay" class="rc-overlay" style="display:none;" onclick="if(event.target===this)LineupCompare.close()">
        <div class="rc-modal lc-modal">
            <div class="rc-header">
                <div class="rc-title-wrap">
                    <span class="rc-kicker">HEAD TO HEAD</span>
                    <h2 class="rc-title">Compare Lineups</h2>
                </div>
                <button class="rc-close-btn" onclick="LineupCompare.close()">✕</button>
            </div>

            <div class="lc-section">
                <div class="rc-section-label">SAVED LINEUPS</div>
                <div id="lc-saved-list" class="lc-saved-list"></div>
            </div>

            <div class="lc-section">
                <div class="rc-section-label">PICK TWO</div>
                <div class="lc-picker">
                    <select id="lc-sel-a" class="lc-select"></select>
                    <span class="lc-vs-mini">vs</span>
                    <select id="lc-sel-b" class="lc-select"></select>
                    <button class="action-btn lc-go-btn" onclick="LineupCompare.compare()">Compare</button>
                </div>
            </div>

            <div id="lc-result" class="lc-result"></div>

            <button class="action-btn rc-dismiss-btn" onclick="LineupCompare.close()">Close</button>
        </div>
    </div>
```

## E. `styles.css` — append at the end

```css
/* ── Lineup Compare ─────────────────────────────────────────────────────── */
.lc-modal { max-width: 620px; }

.lc-section { display: flex; flex-direction: column; gap: 8px; }

.lc-saved-list { display: flex; flex-direction: column; gap: 6px; max-height: 210px; overflow-y: auto; }
.lc-save-row {
    display: flex; align-items: center; gap: 10px;
    background: var(--surface-hover); border: 1px solid var(--hairline);
    border-radius: 9px; padding: 8px 12px;
}
.lc-save-main { flex: 1; min-width: 0; }
.lc-save-name { font-weight: 600; font-size: 0.92rem; }
.lc-save-sub  { font-size: 0.72rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lc-save-dr   { font-family: var(--display-font); font-weight: 700; color: var(--gold); font-size: 1.05rem; }
.lc-save-actions { display: flex; gap: 5px; }
.lc-mini-btn {
    background: transparent; border: 1px solid var(--hairline); color: var(--text-muted);
    border-radius: 7px; width: 28px; height: 28px; cursor: pointer; font-size: 0.9rem;
    line-height: 1; transition: all .15s;
}
.lc-mini-btn:hover { border-color: var(--gold); color: var(--gold); }
.lc-mini-btn.lc-del:hover { border-color: #ef4444; color: #ef4444; }

.lc-picker { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.lc-select {
    flex: 1; min-width: 150px; padding: 9px 11px; border-radius: 8px;
    border: 1px solid var(--hairline); background: var(--surface); color: var(--text);
    font-size: 0.88rem; cursor: pointer;
}
.lc-vs-mini { color: var(--text-muted); font-weight: 700; font-size: 0.8rem; }
.lc-go-btn { padding: 9px 18px; }

.lc-result { display: flex; flex-direction: column; gap: 4px; }

.lc-cmp-titles { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 4px; }
.lc-cmp-name { flex: 1; font-weight: 700; font-size: 0.95rem; text-align: center; color: var(--text-muted); }
.lc-cmp-name.lc-winner { color: var(--gold); }
.lc-cmp-vs { font-size: 0.7rem; font-weight: 700; color: var(--text-muted); letter-spacing: 1px; }

.lc-overall { display: flex; align-items: center; justify-content: center; gap: 10px;
    font-family: var(--display-font); font-size: 1.05rem; font-weight: 700; margin-bottom: 8px; color: var(--text-muted); }
.lc-overall .lc-win { color: var(--text); }
.lc-overall-sep { color: var(--text-muted); opacity: 0.5; }

.lc-cmp-row {
    display: grid; grid-template-columns: 96px 42px 1fr 42px; align-items: center; gap: 8px;
    padding: 5px 0; border-bottom: 1px solid var(--hairline);
}
.lc-cmp-head { font-weight: 700; }
.lc-cmp-cat { font-size: 0.78rem; color: var(--text-muted); }
.lc-cmp-val { font-size: 0.85rem; text-align: center; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.lc-cmp-val.lc-win { color: var(--gold); font-weight: 700; }
.lc-cmp-bar {
    position: relative; height: 8px; border-radius: 4px; overflow: hidden;
    background: var(--surface-hover); display: flex;
}
.lc-bar-a { height: 100%; background: linear-gradient(90deg,#3b82f6,#60a5fa); }
.lc-bar-b { height: 100%; background: linear-gradient(90deg,#f97316,#fb923c); margin-left: auto; }

.lc-verdict { margin-top: 14px; background: var(--surface-hover); border: 1px solid var(--hairline);
    border-radius: 10px; padding: 12px 14px; }
.lc-verdict-text { margin: 0; font-size: 0.88rem; line-height: 1.5; color: var(--text); }

@media (max-width: 520px) {
    .lc-cmp-row { grid-template-columns: 72px 34px 1fr 34px; gap: 6px; }
    .lc-cmp-cat { font-size: 0.7rem; }
}
```

---

## script.js note (already applied in the delivered file)

The delivered `script.js` extracts the grade math (OFF/DEF/star/usage/fit ladder,
weightedScore, scoreToGrade) out of `showReportCard()` into a standalone
`computeRosterGrades(roster, dr)` and exports it on `window`. `showReportCard()` now
calls that helper instead of computing inline — identical output, just reusable. That's
what lets the Compare panel grade saved lineups with the **exact same** ladder. The DR
itself still comes only from `calcDominanceRating` (the one brain) — nothing about team
strength was re-derived.

If you prefer to apply that extraction by hand instead of taking the full file, tell me
and I'll give you the two find/replace blocks.
