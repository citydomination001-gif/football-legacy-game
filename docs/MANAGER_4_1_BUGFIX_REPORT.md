# MANAGER 4.1 — BUGFIX REPORT

Each entry: file -> function/module -> previous behaviour -> new behaviour -> tests -> known limitations.

## 1. i18n freeze with non-Greek languages
- File/module: world/core/i18n.js -> build/t/html.
- Previous: one RegExp built from the full dictionary, replacing over every text node; English saved state made /world/ effectively frozen.
- New: dictionary trie built once per language; exact-match lookup first, then linear trie scan; regex removed. Translation only runs for strings containing Greek characters.
- Tests: manager41.test.js "i18n uses the trie..." plus unchanged locale_i18n.test.js (9/9).
- Limitation: translated output depends on dictionary coverage; unknown strings stay Greek.

## 2. Fabricated player statistics
- File/module: world/coach2.js -> vPlayer().
- Previous: appearances and goals from FL_World.hash(id+"|stats"); contract year from hash(id+"|contract").
- New: reads FLPlayerModel.ensureStats(p) (apps, goals, assists, minutes, rating) and shows honest "Δεν έχει καταχωρηθεί" when no contract date exists.
- Tests: manager41.test.js "player profile shows recorded season stats...".
- Limitation: existing saves have no historical match stats; they begin from zero unless legacy p.apps existed (migrated into p.stats at next match).

## 3. Unified weekly training
- Files/modules: world/domain/training_medical.js -> runWeek/weeklyPlan; world/coach2.js -> trainWeek().
- Previous: coach2 had its own formula; FLTraining was unused by the button; object injuries {t,w} were deleted after one week; no attribute growth; Monday and manual could both train.
- New: trainWeek calls FLTraining.runWeek for senior and U19; handles numeric and {t,w} injuries, decrements weeks, reports recoveries; updates overall plus fm and legacy attributes per focus; v.lastTrainWeek guard makes Monday/manual a single weekly action; recovery focus prevents growth and boosts fitness.
- Tests: manager41 "unified training engine..." and "weekly training cannot be applied twice..."; stages7_15 Stage 8 test still passes.
- Limitation: focus/attempt mapping is a deterministic approximation; no per-minute training load.

## 4. Youth intake and promotion integrity
- Files/modules: world/coach2.js -> youthIntake/promoteYouth; world/ui/coach_v4_bridge.js -> youthShow/ensure/promote action; world/domain/academy_loan.js -> intake(offset).
- Previous: v4 youth list was 4 detached generated objects; v4 promote never touched the real squad; intake had no season cap and no provenance.
- New: v4 youth list always rehydrates from the live U19 squad (top 4 shown); v4 promote moves the actual player object from U19 to SENIOR with the same ID, records v.reg for reload, blocks duplicates/under-16; intake is capped at 3 generations per season and tagged GENERATED; coach2 promote is idempotent because the player leaves U19.
- Tests: manager41 "youth promotion moves the real U19..." and "v4 youth list is backed by the real U19...".
- Limitation: squad-size limits are not enforced on promotion; loans remain domain-only.

## 5. Real match minutes and single appearance counter
- File/module: world/coach3.js -> startMatch/doSub/finishMatch.
- Previous: every player in m.ps got 90 minutes and start:true; p.apps was incremented separately from FLPlayerModel.
- New: m.onAt/m.offAt track substitution minutes; finishMatch computes end-start; starters get start:true, used subs false, unused players are not counted; FLPlayerModel stats are authoritative and mirrored to legacy p.apps/goals/assists/minutes/ratings.
- Tests: manager41 "match stats record real minutes...".
- Limitation: red-card minutes and stoppage time are not modelled; 90 minutes is the cap.

## 6. Finance ledger and sponsors
- Files/modules: world/domain/finance_ledger.js -> signSponsor/settleWeek; world/ui/coach_v4_bridge.js -> settleWeek/action; world/nextday.js -> Monday hook.
- Previous: sponsor button added duplicate sponsors; ledger settlement did not touch club balance; no weekly automation.
- New: sponsor signup is idempotent per offer id; settleWeek accepts week and is once-per-week; bridge syncs club.balance and fin4.balance; Monday auto-runs settlement after training.
- Tests: manager41 "sponsor signing and weekly settlement..." and "v4 weekly settlement updates the club balance once"; stages7_15 Stage 12 passes.
- Limitation: annual revenue projections remain an estimate; contracts do not expire yet.

## 7. Event-driven inbox
- File/module: world/domain/news_review.js -> push.
- Previous: ids from Date.now+random; duplicates possible; coach3 wrote plain objects.
- New: monotonic sequence in ids, de-duplication by id, 50-item cap; match and training events go through FLNews.push.
- Tests: stages7_15 Stage 14 passes; manager41 training test exercises inbox push.
- Limitation: read/unread UI toggle is minimal; no push notifications.

## 8. Opponent AI identity and board season review
- File/module: world/coach3.js -> oppStyle/simMinute/newSeason.
- Previous: all opponents used one fixed multiplier; board history was never written at new season.
- New: deterministic identity per club (balanced, press, counter, possession, low block) with small attack/defence/possession modifiers; newSeason records position/points and evaluates board confidence when v.board4 exists.
- Tests: manager41 "opponent AI identities are deterministic and varied"; existing match tests unaffected.
- Limitation: identity is static per club, does not adapt in-match yet.

## 9. Verification status
- Node regression: baseline 71/71 before changes; after changes runs are recorded in MANAGER_4_1_TEST_REPORT.md.
- Browser/Playwright/2D canvas checks: NOT RUN in this increment.


## Second 4.1 integration pass (Developer Prompt PDF)

### T-01 / T-02 / T-03 — training inbox and individual plans
- coach2.js trainWeek now passes a message object to FLNews.push (previously an array), and FLNews.push rejects non-object or subject-less messages.
- training_medical.js runWeek accepts individual focus and individual intensity maps; per-player recovery stops growth and restores fitness. The training table now exposes an intensity selector per player.
- Weekly training is keyed by FLCalendar.weekId(season, S.date), not by v.week.
- Tests: manager41 training message, individual training and calendar-week idempotency tests PASS.

### C-01 / C-02 — one calendar scheduler
- coach3.js finishMatch no longer adds 7 days to S.date and no longer increments v.week. Matches advance the fixture round only.
- coach2.js syncs the displayed week from S.date; training and team talk use calendar week ids; finance uses the same key.
- Tests: match does not change date/week PASS; next-week training after date change PASS.

### Y-01 / Y-02 — single youth intake service
- academy_loan.js adds FLAcademy.clubIntake(W, club, v, opts): one fee, 28-day cooldown, three intakes per season, unique deterministic ids, GENERATED provenance, ledger entry.
- coach2 youth button and v4 bridge button both call only this service; repeated clicks in the same date/season cannot bypass the fee or the cap.
- Promotion messages in both screens now go through FLNews.
- Tests: both buttons share fee/cooldown/cap PASS; real U19 promotion PASS.

### B-01 / B-02 / B-03 — board confidence and evaluation
- v.conf is the single live board confidence; board4.confidence mirrors it on every render and every confidence-changing action (talk, team talk, board requests, promotion, match, new season).
- FLBoard.evaluate accepts a full context (position, youth apps, actual balance); FLBoard.progress returns read-only objective progress; evaluation is guarded to once per completed season.
- newSeason records the season once, evaluates with real facts, keeps confidence instead of resetting to 62.
- Tests: once-per-season evaluation, three objectives, confidence mirror and carry-over PASS.

### S-01 — single staff source
- v.staff remains the only staff record; v.staff4 is now a derived view built from v.staff on every render. Hiring/firing updates the 4.0 panel immediately.
- Tests: staff count equals filled roles and firing removes the role from staff4 PASS.

### F-01 / F-02 / F-03 — finance ledger
- FLFinance.record writes an actual transaction with balanceAfter. Transfers in/out, staff hire/severance, board grant and facility upgrades record entries.
- Weekly settlement synced to calendar week; ledger balance follows real club balance.
- Finance screen labels the annual projection as an estimate, not actual income.
- Tests: firing a staff member writes a ledger entry and fin4.balance equals club balance PASS.

### I-01 — inbox
- vInbox normalises legacy ids, dedupes, shows unread count and unread filter; actions mark read and delete.
- Tests: id/read/filter/delete PASS.

### K-01 — save backup
- app.js writes one additive pre-migration backup under fl_ultimate_v1_backup_pre_migration before migrating an older save; the main key fl_ultimate_v1 is unchanged.
- Test coverage: existing stage 1–3 save tests PASS; dedicated browser restore NOT RUN.

### Still not implemented
- Phase Match Engine 2.0, 2D Canvas Match Centre, full in-game date assignment for every fixture, old staff screening screen, loan activation, browser/Playwright full sweep and mobile checks.
