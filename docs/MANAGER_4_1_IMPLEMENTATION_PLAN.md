# MANAGER 4.1 — IMPLEMENTATION PLAN AND STATUS

Approach: additive edits only; keep world/ architecture, S.c2, fl_ultimate_v1, 16 tabs, 31 formations and all role shells. Baseline archive checked before edits: 71/71 Node tests passed.

## Stage status

| Stage | Scope | Status | Notes |
|-------|-------|--------|-------|
| A | Baseline audit of main | DONE | docs/MANAGER_4_0_INTEGRATION_AUDIT.md |
| B | Real player statistics | DONE | vPlayer reads FLPlayerModel; minutes via onAt/offAt; single counter |
| C | Unified training | DONE | Both Monday auto and button call FLTraining.runWeek; double-train guard |
| D | Youth promotion | DONE | Real U19 to SENIOR with same ID; v.reg persisted; 3-intakes-per-season cap; GENERATED provenance |
| E | Finance and sponsors | DONE | Ledger synced to club balance; idempotent sponsor; once-per-week settlement incl. Monday |
| F | Manager career and board | DONE (core) | Single confidence, once-per-season evaluation with league/youth/finance facts; full career screen still minimal |
| G | Event-driven inbox | DONE | FLNews validation, ids, read/unread, filter, delete; match/training/promotion/transfer/sale messages routed |
| H | Tactical realism | VERIFIED EXISTING + TESTS | tacMods already maps tempo, press, line, width, mentality, duties, marking, per-player instructions; A/B tests added, no rebalance |
| I | Match Engine 2.0 | NOT IMPLEMENTED | Old minute engine remains authoritative; no phase engine/feature flag shipped |
| J | 2D Match Centre | NOT IMPLEMENTED | No Canvas view, playback, highlights or 22-player rendering shipped |
| K | Opposition AI | PARTIAL | Deterministic identities affect attack, defence, possession; no in-match adaptation |
| L | Regression | PARTIAL | Node regression run; browser/Playwright/mobile NOT RUN |

## Detailed change plan delivered

1. i18n trie engine replaces mega-regex; English no longer freezes rendering.
2. Player profile contract date no longer invented; shows recorded season stats.
3. Match minutes tracked from substitution clock; unused players excluded.
4. One weekly training path; object injuries handled; attributes and overall grow together.
5. Finance ledger and club balance reconciled; weekly settlement automatic after Monday training.
6. Real youth promotion in both coach2 and v4 bridge; rollback-safe via S.c2.reg.
7. FLNews used for match/training/promotion messages with unique ids.
8. Opponent tactics identity used in minute simulation.
9. Board evaluation/record on new season.

## Next increment (explicitly not in this release)

- Phase-based Match Engine 2.0 with seeded RNG and legacy flag, feeding shared stats/events.
- 2D Canvas Match Centre on top of that engine: 22 dots, ball, commentary feed, speed 1x/2x/4x, pause, highlights, substitutions.
- Full manager career history screen and board objective per-season progress.
- Browser/Playwright verification on mobile portrait, landscape notice, English switch.

## Compatibility and rollback

- No IDs, save key, S.c2 top-level keys removed. New fields are additive (lastTrainWeek, intakeSeason, intakeSeasonCount, youth4Source, youth4Offset, onAt/offAt inside transient match objects).
- Original files can be restored from the pre-4.1 commit; the 71 baseline tests still pass after the changes.


## Second pass (Developer Prompt PDF) delivered
- Calendar week ids via FLCalendar; match no longer moves date/week; training, talks and finance share weekly guards.
- Individual focus and intensity in the training UI and engine.
- Single clubIntake service used by coach2 and v4 bridge (fee, 28-day cooldown, 3 per season, unique ids, ledger, provenance).
- Board confidence single source; read-only progress button; once-per-season evaluation with real youth apps and balance; confidence carried over.
- v.staff4 derived view from v.staff; hire/fire reflected immediately.
- Ledger records transfers, sales, staff hire/severance, grants and facility upgrades; finance projection labelled estimate.
- Pre-migration backup key fl_ultimate_v1_backup_pre_migration.
- 91/91 Node tests PASS; browser/Playwright NOT RUN.
- Still open: phase Match Engine 2.0, 2D Match Centre, full fixture date mapping and Continue next-event jumps, loan activation, full browser evidence.
