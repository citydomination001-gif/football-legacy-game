# Football Legacy — World Edition 4.0.0 · Release Notes & Stage Log

Release date: 2026-12-28

## 4.0.0 — Full simulation core (Stages 1–15)

### Stage 1 — Stabilization
- D-01: restored automatic Monday training by delegating `FL_COACH_V2.act('trainweek')` through `coach3` to the legacy coach layer.
- D-02: removed the dead duplicate `trainWeek`.
- D-07: unified the active version string.
- D-09: added `FLSave` JSON backup/import with validation and confirmation.

### Stage 2 — Data provenance & import harness
- Added `FLProvenance` with all required tags: VERIFIED_REAL, IMPORTED_LICENSED, IMPORTED_OPEN, GENERATED, ESTIMATED, HISTORICAL, UNKNOWN.
- Added offline `FLImport` (JSON/CSV, duplicate handling, merge-by-id, no network calls) and a clearly-labelled GENERATED demo pack.

### Stage 3 — Save v2 & migrations
- Save schema v2 adds `meta`: save_version, engine_version, data_version, created_at, updated_at, last_resolved_week, feature_flags, migrated_from.
- Idempotent migration from legacy 3.4 saves; backup import migrates safely.

### Stage 4 — Player & staff model
- Deterministic 29-attribute generated player model (`FLPlayerModel`) plus season stat accumulation (apps, starts, goals, assists, minutes, cards, rating, MOTM).
- Deterministic 7-role generated staff model (`FLStaffModel`) and Staff tab integration.

### Stage 5 — Tactics v2
- Consumes width, marking, roles, duties, player instructions (shoot/run/stay/cut/cross/pass/width/tk) and captain/penalty/free-kick/corner takers.
- Set-piece takers influence chance quality and shooter selection.

### Stage 6 — Match engine v2 core
- Adds penalties, free kicks and corners with xG, shot/save/goal events and designated taker weighting.
- Match appearances feed `FLPlayerModel` season stats.

### Stage 7 — Calibration & match report v2
- Added deterministic `FLCalibration` (xG, goal probability, Poisson outcomes, home advantage).
- Match report shows set-piece, save and chance events alongside xG.

### Stage 8 — Training, familiarity & medical
- Added `FLTraining` weekly plans, focus-specific attribute growth, tactical familiarity and injury/medical status.

### Stage 9 — Transfers & scouting v2
- Added `FLTransfer`: valuation, noisy scout reports with confidence/verdict, deterministic offer generation, accept/reject.

### Stage 10 — Staff lifecycle & team management
- Added `FLStaffLifecycle`: renew, hire, release, team talks and morale summary.

### Stage 11 — Board, objectives & manager career
- Added `FLBoard`: club objectives, confidence evaluation, job security, season history.

### Stage 12 — Finance & sponsorship ledger
- Added `FLFinance`: ledger entries, ticket income, sponsor offers/signing, wages and weekly settlement.

### Stage 13 — Youth academy & loans
- Added `FLAcademy`: deterministic GENERATED intake, promotion to senior squad, loan offers, development.

### Stage 14 — News/inbox, season review, data packs
- Added `FLNews` (inbox push, match news, season review, read state) and wired the coach Inbox tab to `c2.inbox`.

### Stage 15 — Hardening, a11y & cleanup
- Added `FLHardening` module inventory/safe wrapper/a11y helper; Settings shows Simulation Core modules.
- Unified build at **4.0.0**; cache-busting query versions bumped.

## Coach UI integration (4.0.0)
- Added `world/ui/coach_v4_bridge.js`: live 4.0 Simulation Core panels and actions in every coach tab (home, training, tactics, staff, medical, finances, board, youth, transfers, scouting, inbox).
- Wired `FLFinance`, `FLBoard`, `FLStaffModel`, `FLStaffLifecycle`, `FLAcademy`, `FLTransfer` and `FLTraining` to real UI buttons and state.

## Shared World — Stage 3 (2026-12-30): FLMarket engine
- New `world/domain/contracts_market.js` (FLMarket): player contracts with wage and 30 June expiry, weekly payroll ledger entries (one per contract per ISO week), unified transfer market (listings from the world squads, bid with fee, squad move and 3-season contract, idempotent retry, replay after reload) and league tables built only from finished shared matches with a real score.
- Tests: `tests/contracts_market.test.js` (11 tests).

## Shared World — Stage 4 (2026-12-30): market, payroll and table on screen
- New `world/ui/market_ui.js` (FLMarketUI): president «Μεταγραφές» tab is the unified market (ask price, wage, «Προσφορά» button) with the club contract list; president «Οικονομικά» adds the contract wage bill and «Πληρωμή μισθοδοσίας εβδομάδας»; president «Πρωτάθλημα»/«Γραφείο» add the shared-registry table; coach «Μεταγραφές» adds the same market panel, «Βαθμολογία» the shared table, «Οικονομικά» the contract wage summary.
- `FLMarket.ensureClubContracts` (seeds the club squad contracts) and `FLMarket.wageBill`.
- `world/app.js`: render hooks FLMarketUI.sync / extend; president transfers delegation; «Μισθοί/εβδ.» reads FLMarket.wageBill.
- `world/nextday.js`: contract expiry and weekly payroll on «Επόμενο» for the president; Monday ticket income is now also credited to the club treasury.
- Tests: `tests/market_ui.test.js` (8 tests). Total Node tests: 123/123.

## Verification
- Node syntax checks on all active world, core and domain scripts.
- Tests: stage1, stage2, stage3, stage4, stage5, stage6, stages7_15.

## Data policy
- Player and staff identities/ratings are original GENERATED models, not real-world scouting data.
- No private API keys, no live private databases, no forbidden sources.

## Shared World — Stage 4.1 (2026-12-31): browser/mobile audit and polish
- Live desktop check of Stage 4 as president passed (unified market 30 bids, payroll toast twice-guard, shared table empty state, finances panel).
- Mobile audit at 390×844 and 844×390 found header overlap/horizontal overflow and clipped tables; fixed in world/fm.css v4.2 (compact header, hidden secondary tools, scrollable tables, sticky rail in short heights, larger portrait hint).
- President «Σύλλογος» now renders a real club profile (crest, country flag, league/tier, stadium, capacity, academy/facilities levels, named colour swatches) — raw gre101, hex codes and «Κοινό ID σε όλους τους ρόλους» removed.
- Breadcrumb role-aware: president club tab → «Διοίκηση · Σύλλογος»; duplicate label collapse.
- world.js getSquad guarantees unique player names inside every squad (SENIOR/U19) deterministically; no rand-stream change for attributes.
- Tests: tests/stage5_polish.test.js (3). Total Node tests 128/128.


## Stage 5 — Match Engine 2.0 core (2027-01-01): FLMatch2
- New `world/domain/match_engine2.js` (FLMatch2 v2): pure, deterministic minute-by-minute engine for the shared world. Seed → PRNG; picks the best XI with one goalkeeper; attack/defence strength from overall, shooting, technique, defending, physical and position group; home advantage 3.5%.
- 90 minutes with possession, fouls and cards, chances, shot xG (0.03–0.50), outcomes goal/save/block/off, assists, corners, rare penalties, momentum in six 15-minute blocks, and shot coordinates on a 105×68 pitch for the future 2D Match Centre.
- Returns the complete match record: score, result, home/away stats (goals, xG, shots, on target, corners, fouls, cards, possession %), minute-sorted events, shots array, momentum array and per-player stats.
- Loaded from `world/index.html` (domain/match_engine2.js?v=1; world.js cache v=3).
- Tests: `tests/match_engine2.test.js` (8 tests). Total Node tests: 136/136.

## Stage 4.2 — live re-check of 4.1 and club colours (2027-01-01)
- Live desktop re-check as president (Amber Crown): breadcrumb, club profile, unified market, contract payroll panel and the «Συνέχεια» payroll toast all pass; no JS errors, no NaN/undefined.
- Found: club "Ταυτότητα συλλόγου" showed the same colour twice (Κυανό / #0891b2) and the market list still had a few same full names across different clubs (30 rows, 27 unique).
- Fixed: `world.js` now gives every club two distinct colours (same random stream, no other club data moved).
- Still open: global unique player names across clubs; 2D Match Centre UI on top of FLMatch2.

## Stage 5.2 — 2D Match Centre UI πάνω από το FLMatch2 (2027-01-02)
- Νέο `world/ui/match_centre_ui.js` (`FLMatchCentreUI` v1): χάρτης σουτ σε γήπεδο 105×68 (SVG, μέγεθος = xG, χρώμα ανά έκβαση, καθρεφτισμένη η φιλοξενούμενη), 9 στατιστικά σύγκρισης, 6 μπλοκ momentum (15′), πλήρες timeline, σκορ και seed.
- Ζωντανό σε αναφορά αγώνα προπονητή και σε ολοκληρωμένο αγώνα διαιτητή μέσω `FLMatchCentreUI.extend` στο `app.js` render (app.js?v=18, fm.css?v=3, match_centre_ui.js?v=1).
- `tests/match_centre_ui.test.js` (8 tests). Σύνολο: **17 suites, 144/144 tests**.
- Ανοιχτό: F2 (μοναδικά ονόματα παικτών σε όλο τον κόσμο), ενοποίηση παλιάς μηχανής με FLMatch2.
