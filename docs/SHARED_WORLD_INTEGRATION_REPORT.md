# FOOTBALL LEGACY — SHARED WORLD INTEGRATION REPORT (Foundation Pass)
Date: 2026-12-29
Status: Pass 2 — Player and President now read/write real world records; Referee uses real league fixtures; Manager results registered in shared matches. Remaining gaps listed below are NOT complete.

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


## Pass 2 — real-record bindings (2026-12-29)
- FLShared.match(S,{matchId,competition,round,date,homeClub,awayClub,source}) registers one scheduled match per matchId (idempotent, stored in S.sw.matches).
- FLShared.matchFinish(S,matchId,{homeGoals,awayGoals,grade,correct,checks}) marks that record finished once; a referee finish records grade/correct/checks with score=null (no invented score), a manager finish records the real h/a goals.
- Player: S.pc.playerId binds to the FL_World U19 player (new careers pick the real U19 #3 record, name/pos/age/attrs copied from it). Training writes the attribute and recomputed overall back to the real player record; shooting updates the real player stats (goals/apps/minutes) through FLPlayerModel.ensureStats. Accepting an offer moves the real player from the old squad array to the new club SENIOR squad.
- President: club.balance is the single treasury. ensurePres mirrors club.balance into the legacy S.pres.cash read model; every cash mutation (tickets, transfers, stadium, facilities, sponsor, Monday income via nextday) calls syncPres so the club balance is authoritative.
- Referee: start-ref takes the next real league fixture from FL_BRIDGE.fixturesFor(league) and stores league/round/homeId/awayId on the match; it registers the shared match and finishes it with no score.
- Manager: finishMatch in coach3.js now registers the real match (home, away, round, score, competition) in FLShared inside try/catch; no Manager state S.c2 is read or written by the hook.
- world/index.html cache versions: app.js v15, coach3.js v9, domain/shared_world.js v2.

## Still NOT done (honest gaps)
- Player contracts in S.sw.contracts do not yet drive wages/renewals or squad legality; agent commissions still use S.agent cash, not a shared wallet.
- Referee incidents are still the fixed three-incident set; fixture is now real but incidents are not derived from match events.
- Fixtures/tables/transfer market are not yet one canonical dataset for all roles (Manager has its own season tables; other roles read generated fixtures).
- Manager contracts, finances and training are not yet mirrored into the shared ledger/contracts (only match results are).
- Browser/Playwright/mobile E2E, English switch, screenshots, real-browser save/load round trip, external data import: NOT RUN / NOT IMPLEMENTED.
- Manager Match Engine 2.0 and 2D Canvas Match Centre: NOT IMPLEMENTED.
