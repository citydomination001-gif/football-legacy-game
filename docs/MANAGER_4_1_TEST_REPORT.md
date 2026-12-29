# MANAGER 4.1 — TEST REPORT

Date: 2026-12-29
Environment: Node.js v22.23.2, local copy of main, vm-based test harness (same harness as the existing suites).
Command: cd tests; for f in *.test.js; do node "$f"; done

## Result summary

| Suite | Result | Count |
|-------|--------|-------|
| coach_ui_v4.test.js | PASS | 6 / 6 |
| locale_i18n.test.js | PASS | 9 / 9 |
| main_menu.test.js | PASS | 6 / 6 |
| manager41.test.js (new) | PASS | 11 / 11 |
| stage1.test.js | PASS | 9 / 9 |
| stage2.test.js | PASS | 8 / 8 |
| stage3.test.js | PASS | 6 / 6 |
| stage4.test.js | PASS | 5 / 5 |
| stage5.test.js | PASS | 6 / 6 |
| stage6.test.js | PASS | 6 / 6 |
| stages7_15.test.js | PASS | 10 / 10 |
| TOTAL | PASS | 82 / 82 |

Baseline before changes: 71 / 71. No existing test was removed or weakened; 11 new tests added.

## New Manager 4.1 tests (manager41.test.js)

1. PASS i18n trie translates in English and stays fast on a long repeated string.
2. PASS Unified training decrements object injury weeks without deleting them and grows overall, legacy attrs and fm attrs.
3. PASS Weekly training cannot run twice in the same week (button twice leaves v.week and lastTrain unchanged).
4. PASS Match stats record real minutes: starter 90, player subbed off at 60 gets 60, incoming sub gets 30, unused player 0.
5. PASS Player profile renders recorded season stats and the honest "Δεν έχει καταχωρηθεί" contract value.
6. PASS Opponent identities are deterministic per club and at least two identities exist across sampled clubs.
7. PASS Sponsor signing is idempotent; same-week settlement adds no extra ledger entries.
8. PASS coach2 promotion moves the real U19 player to SENIOR with the same ID and a second call is a no-op.
9. PASS v4 youth list entries exist in the live U19 squad; v4 promote moves the real player.
10. PASS v4 weekly settlement changes the real club balance once; second call returns null.
11. PASS Tactical A/B: attacking raises attack and lowers defence vs balanced; high tempo raises attack; high press raises defence; high line raises attack and lowers defence; wide play raises attack and lowers defence; man marking raises defence; attack vs defend duties move attack and defence in opposite directions.

## Not run / limitations

- Browser automation (Playwright or manual Chrome): NOT RUN for 4.1. The English freeze was diagnosed from the regex path and fixed in code, and covered by a Node timing test, not by a live browser session.
- Mobile portrait and landscape notice: NOT RUN.
- 2D Match Centre and phase Match Engine 2.0: NOT IMPLEMENTED, therefore no tests.
- Real-world dataset validation: not applicable; all generated data remains tagged GENERATED.
