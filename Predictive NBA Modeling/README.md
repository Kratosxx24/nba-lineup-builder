# Predictive NBA Modeling

Standalone research tool — **not part of the Lineup Builder app.** Nothing in
`index.html` loads anything from this folder, and nothing here reads or writes
`players.js`/`script.js`/`gauntlet-engine.js`. It exists purely for Claude Code
sessions to project hypothetical or real NBA seasons from a 5-man roster.

## Files

- **`projection-model.js`** — the model. `projectSeason(roster)` takes a
  `{PG, SG, SF, PF, C}` roster (each player: `name, usg, ts, ws, off, def,
  arch[], age?`) and returns a projected win-loss record + Dominance Rating.
  Run directly (`node projection-model.js`) for a worked example.
- **`backtest-2025-26.js`** — validation run: projects all 30 teams' 2025-26
  season from real 2024-25 stats, compares to actual 2025-26 records. This is
  what the Win-Loss formula was calibrated against. Run directly to reproduce.

## Where the formula stands (as of the last refit)

- Win-Loss: refit via linear regression on the 30-team backtest —
  `wins = -93.15 + 0.178*totalOff + 0.661*totalDef`. Mean absolute error
  **8.8 wins**, bias **~0**, R² **0.42** across 30 real teams.
- Dominance Rating: NOT refit — still the original historical-card-calibrated
  0-100 scale from the app's `gauntlet-engine.js`. Treat it as a rough
  relative-strength read between hypothetical rosters, not a validated
  predictor the way `expectedWins` now is.

## Known limitations (don't re-discover these from scratch)

1. **R²=0.42 is a real ceiling, not a bug.** A method that only sees 5
   starters' stats can't see bench depth, coaching, health luck, or
   continuity — explains a lot of why individual teams still miss by
   15-25 wins even with the bias fixed (e.g. Pistons, Pacers in the backtest).
2. **off/def are hand-calibrated, not looked-up.** There's no public "off
   rating" for a player — every roster you build needs off/def estimated by
   comparison to players already scored in `backtest-2025-26.js` or the
   app's `players.js`.
3. Untested extras removed in the refit: the old elite-player-OVR bonuses,
   named synergies (Twin Towers, Heliocentric Spacing, etc.), and the usage
   soft-cap win penalty. They were calibrated to the pre-refit (biased) scale
   — reintroducing any of them needs its own backtest, not a guess.
4. See the header comments in `projection-model.js` for the full history of
   what changed and why (v1 → the -21.5 win bias discovery → the refit).
