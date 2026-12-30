# FOOTBALL LEGACY — STAGE 3 REPORT: CONTRACTS, WAGES, TRANSFER MARKET, TABLES
Date: 2026-12-30
Status: Engine layer written and unit-tested in Node. NOT yet wired to the UI screens; browser tests NOT RUN.

## What was added
New additive module: world/domain/contracts_market.js (FLMarket v1), loaded from world/index.html right after domain/shared_world.js. It reads FL_World squads and writes only S.sw records through FLShared (plus the FL_World squad arrays).

### Contracts and wages
- FLMarket.wageFor(player): deterministic weekly wage from overall and age (youth discount <21, veteran discount >32, floor 300).
- FLMarket.seasonEnd(date) / seasonYears(date, n): contracts run to 30 June of the football season.
- FLMarket.sign(S,{playerId,clubId,wage,until,kind}): creates a contract through FLShared.contract (contract.signed / contract.renewed events) and supersedes any earlier active contract of the same player.
- FLMarket.contractOf(S,playerId), FLMarket.activeContracts(S,filter), FLMarket.expiring(S,date,days).
- FLMarket.expire(S,date): marks contracts past their end date as expired and emits contract.expired once per contract.
- FLMarket.payroll(S,{date,clubId}): books one 'wage' ledger entry per active player contract for the ISO week (idempotent per player per ISO week), deducts the total from the club treasury (club.balance, mirrored to S.pres.cash when present) and emits payroll.settled.

### Unified transfer market
- FLMarket.listings(S): deterministic market list from the senior squads of the other clubs in the user's league (same world records for every role), with ask price (1.15 x player value) and wage demand.
- FLMarket.bid(S,{playerId,toClub,fee,wage}): validates club funds and minimum seller squad size; records the transfer through FLShared.transfer (transfer.completed), books the transfer_fee ledger entry, moves the player between the FL_World squads, signs the new contract (3 seasons) and returns the transfer and contract. A repeated call returns the same record (duplicate:true) without a second charge.
- FLMarket.replayTransfers(S): re-applies the recorded transfers to the generated squads after a reload (the FL_World squad cache is rebuilt from the deterministic generator on every load).

### League tables from the shared registry
- FLMarket.table(S,competition): standings computed only from finished S.sw.matches that carry a real score (manager results). Referee matches without a score are ignored.
- FLMarket.tableForClub(S,clubId), FLMarket.positionOf(S,clubId).

## Files
- world/domain/contracts_market.js (new)
- world/index.html (script tag for contracts_market.js?v=1)
- tests/contracts_market.test.js (new, Node/vm suite)

## Test status
- Node: tests/contracts_market.test.js — 11 tests covering wage model, season/ISO week helpers, contract signing and supersede, payroll idempotency, expiry, listings, bid (squad move, fee ledger, contract, idempotent retry), rejected bid on insufficient funds, replay after cache loss, league table from shared matches.
- Existing suites re-run unchanged: shared_world 13/13, manager41 20/20, coach_ui_v4 6/6 (run again after this change; full 12-file run listed in the final message).
- Browser / mobile / Playwright: NOT RUN.
- Screenshots: NOT TAKEN.

## Still NOT done (honest gaps)
- No UI yet: the president/coach screens do not show the market list, the bid button, the wage bill or the shared league table. This pass is the engine only.
- App start does not yet call FLMarket.replayTransfers(S) (hook pending).
- Weekly payroll is not yet called from the day-advance flow (nextday.js).
- Player/agent existing contract flows still record wage 0 unless they pass a wage.
- Manager's own season table is still separate; FLMarket.table reads only the shared registry.
- Match Engine 2.0, 2D Match Centre: NOT IMPLEMENTED.
