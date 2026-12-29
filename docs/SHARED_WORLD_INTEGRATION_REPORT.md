# FOOTBALL LEGACY — SHARED WORLD INTEGRATION REPORT (Foundation Pass)
Date: 2026-12-29
Status: shared core implemented and wired; four roles NOT yet accepted as complete.

## Contract acceptance
The contract is adopted for Player, President, Agent/Scout and Referee. Manager UI, tactics, training, match engine, transfers, staff and career were not redesigned. Only the load hook and shared-core calls were added.

## Implemented
- world/domain/shared_world.js: FLShared v1.
  - ensure(S): additive S.sw container.
  - emit(S,type,payload,key): structured events with unique ids, processed status, processed-once map.
  - processDay(S,date,key,fn): per-date/per-process calendar guard.
  - ledger(S,tx): unique id, date, amount, currency, type, from, to, related, description, status; idempotent by key.
  - contract(S,...): player/staff/representation contracts + contract.signed / contract.renewed events.
  - transfer(S,...): transfer record + transfer.completed event.
  - matchEvent(S,...), history(S,...).
  - clickGuard(S,key): 800 ms duplicate-click guard for instant double taps.
  - migrateState(S,store): validates, writes fl_ultimate_v1_backup_pre_shared, adds S.sw, verifies, rolls back on failure.
- world/index.html loads domain/shared_world.js before app.js.
- world/app.js: on load migrates via FLShared; role actions emit/ledger/contract:
  - Player: training, transfer/signing bonus/contract, asset purchase, shot match events.
  - President: ticket income, club transfer + squad move, stadium expansion, facility upgrade, sponsor income.
  - Referee: match.started, referee.decision.recorded per incident, match.finished, fee ledger, career history.
  - Agent: agency.client.signed + representation contract, weekly agency commission ledger (once per client per ISO week), scout hire ledger + staff contract + staff.hired.
- world/nextday.js: President Monday ticket income now goes through FLShared.ledger and sponsor/ticket event, keyed per club/date.
- Manager: S.c2 was not modified; only additive S.sw exists. Existing Manager code path remains owner of its own state.

## Deferred / not implemented
- Matches, fixtures, competition tables, transfer market and squads of the four roles are not yet migrated to a full single-source model. Referee still uses three fixed incidents, not real fixtures/Match events.
- Player career still is not fully bound to the FL_World player record (legacy S.pc name/attrs remain).
- Player contracts do not yet drive wages, squad legality, or renewals.
- External data research and source registry for FootballDatabase.eu, FootballDatabase.com, WorldFootball.net and FBref not yet written; no external data imported in this pass.
- Browser E2E, mobile viewport, screenshots, save/load round-trip in real browser: NOT RUN.
- Manager Match Engine 2.0 and 2D Match Centre remain not implemented from the previous report.

## Test status
Node suites: see docs/SHARED_WORLD_TEST_REPORT.md. Browser tests NOT RUN.
