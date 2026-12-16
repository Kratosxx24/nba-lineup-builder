# Phone builder: before and after (375 × 812)

Proposal A from `AUDIT_2026-11.md`, built on the `phone-builder` branch. All shots are
375px wide, light theme unless noted, loaded with `?mute=1`.

| | Before (`main` 2bc309b) | After (`phone-builder`) |
|---|---|---|
| Top of the builder | ![](before-top.jpg) | ![](after-top.jpg) |
| Roster | ![](before-roster.jpg) | ![](after-roster-dark.jpg) (dark) |
| Player picker | ![](before-picker.jpg) | ![](after-picker.jpg) |
| View All Players | ![](before-database.jpg) | ![](after-database.jpg) |
| Team panel + Save | (dashboard sat above the roster; Save used `prompt()`) | ![](after-team-and-save.jpg) |
| Synergies | (rendered above the roster, pushing it down) | ![](after-synergies.jpg) |

What changed:

- **Scoreboard.** Cap space, Record, DR and Chem sit in one fixed-height bar at the top of
  the builder and Dynasty Roulette, above the roster, and stay visible under the top bar as
  the page scrolls (66px on phones; on laptops it also holds the grade and the scouting
  read). It mirrors the dashboard; it computes nothing.
- **Team panel.** The synergies and the full scouting read sit below the roster.
- **Roster rows.** Five fixed-height rows (132px, empty or filled): position, round avatar (team-colour initials until
  photos arrive), name, year or era, archetype, OVR, cost, Drop. Five fit on one phone screen.
- **Picker as a bottom sheet** on phones (tap outside or Escape to close); desktop unchanged.
- **Save Lineup** uses an inline name field instead of `prompt()`.
- **View All Players** shows 60 rows at a time with Show more, and a compact phone row.

Checked at 1280 and 375, light and dark: no layout shift from 0 to 5 players, no sideways
scroll, text contrast ≥ 4.5:1 in 26 states per combination. Seeded score snapshot identical
to `main`.
