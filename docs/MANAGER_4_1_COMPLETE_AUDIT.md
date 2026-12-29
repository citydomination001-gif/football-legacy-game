# MANAGER 4.1 — COMPLETE AUDIT AND ISSUE REGISTER

Date: 2026-12-29. Scope: Manager (Προπονητής) role on main after the first 4.1 pass, inspected against the Developer Prompt PDF.

## Baseline architecture
- world/index.html loads world_data, world, core (provenance, import_harness, hardening, locale, i18n), domain (player_model, staff_model, match_calibration, training_medical, transfer_scout, staff_lifecycle, board_career, finance_ledger, academy_loan, news_review), save, app, coach2, coach3, coach_v4_bridge, nextday.
- State: S.c2 owns manager state; FL_BRIDGE exposes the shared shell; FL_COACH_V2 + FL_COACH3 + FL_COACH_V4 wrap rendering and actions.
- Tests before this pass: 82/82 Node tests passing (71 original + 11 added in 4.1 first pass).

## Issue register (verified by code inspection)

| ID | Area | Location | Verified issue | Severity |
|----|------|----------|----------------|----------|
| T-01 | Training | coach2.js trainWeek | FLNews.push called with an array instead of a message object after training | High |
| T-02 | Training | coach2.js / training_medical.js | v.indiv stored by UI but ignored by runWeek | High |
| T-03 | Training | coach2.js trainWeek | Manual button and Monday hook were guarded by lastTrainWeek only; match also incremented v.week, so counters mixed | High |
| C-01 | Calendar | coach3.js finishMatch | Match advanced S.date by 7 days and incremented v.week independently of the calendar | High |
| C-02 | Calendar | coach2.js / bridge | Weekly training and finance used v.week (also changed by match) as week key | High |
| Y-01 | Youth | coach2.js / ui bridge | Two separate intake implementations (coach2 and v4 bridge) with duplicate rules and offsets | High |
| Y-02 | Youth | coach2.js promoteYouth / bridge | Promotion and transfer messages bypassed FLNews ids | Medium |
| Y-03 | Youth | academy_loan.js | Loan offer exists only as a model; no UI action claims otherwise (verified) | Low |
| B-01 | Board | coach2.js / bridge / coach3.js | v.conf (Manager) and v.board4.confidence were separate; direct v.conf edits did not update board4 | High |
| B-02 | Board | board_career.js evaluate | Evaluated only the league objective; youth/finances objectives were display-only | High |
| B-03 | Board | bridge v4:evaluate | Repeated presses changed confidence instead of evaluating once per completed season | High |
| S-01 | Staff | bridge ensure | v.staff4 generated separately from v.staff used by staff screen; hire/fire did not reflect in 4.0 panel | High |
| F-01 | Finance | coach2 transfers/hire/board | Real cash movements (transfers, hire/fire, upgrades, grants) were not written to FLFinance ledger | High |
| F-02 | Finance | bridge settleWeek | Ledger settled weekly, but other cash movements could desync fin4.balance | Medium |
| F-03 | Finance | coach2 vFinances | Projection wording could be read as actual income | Low |
| I-01 | Inbox | coach2 vInbox | No ids/read state/filters/delete; legacy messages lack ids | High |
| M-01 | Match | coach3 advanceTo | Minute cap works (1-90), decisions at 24/45/62/80; verified no deadlock in Node, but browser path not exercised | Medium |
| M-02 | Match | coach3 finishMatch | Post-match updates guarded by m.finished; but match changed calendar as C-01 | High |
| K-01 | Save | save.js | Migration is pure and validation exists; no automatic backup copy before migration in the live save path | Medium |
| UI-01 | UI | all 16 tabs | Node renders all tabs; real browser sweep still NOT RUN | Medium |
| E-01 | Evidence | docs/test report | Previous report correctly states browser/E2E NOT RUN | Info |

## decisions for the fix pass
- FLNews.push accepts message objects only; it normalises ids, dedupes and keeps 50 newest.
- FLTraining.runWeek accepts per-player focus and intensity overrides, with recovery handling per player.
- FLCalendar (attached to FLTraining module for load compatibility) derives week ids from in-game date; training, finance and talk guards use it. Matches no longer move the calendar.
- FLAcademy.clubIntake is the single intake service for coach2 and v4 bridge.
- v.conf is the single Manager-board confidence; board4.confidence mirrors it. Season evaluation runs once per completed season through FLBoard.evaluate with league, youth and finance facts; button shows read-only progress.
- v.staff is the single staff source; staff4 is a derived view for the 4.0 panel.
- Real cash movements are recorded to FLFinance ledger with actual balance after.
- Inbox gains ids, read/unread, filters and delete.
- No IDs, save key, S.c2 shape, tabs, formations or roles are replaced; migrations are additive.

## Not certified in this pass
- Full browser/Playwright sweep, mobile portrait/landscape and audio checks are NOT RUN unless explicitly reported in the test report.
- 2D Match Centre and phase Match Engine 2.0 remain not implemented.
