# FOOTBALL LEGACY — STAGE 4 REPORT: UNIFIED MARKET, PAYROLL AND TABLE ON SCREEN
Date: 2026-12-30
Status: UI layer wired and covered by Node tests. Browser / mobile screens NOT RUN yet.

## What was added

### New UI module: world/ui/market_ui.js (FLMarketUI v1)
Additive screen layer over the Stage 3 engine (FLMarket). It is loaded from world/index.html after nextday.js and reads/writes only through FLMarket, FLShared and FL_BRIDGE.

- sync(): runs inside render for the game screen — replays recorded transfers on the rebuilt world cache (FLMarket.replayTransfers) and seeds the user's senior squad contracts (FLMarket.ensureClubContracts) for the president and the coach. Idempotent; saves when something changed.
- President «Μεταγραφές» tab: now the unified market — the same listing for every role with ask price, wage demand and a «Προσφορά» button per player (data-act="mkt:bid"), plus a summary (treasury, weekly wage bill, active contracts) and the club contract list. The old static president list (pres-sign) is no longer rendered.
- President «Οικονομικά» tab: appended «Μισθοδοσία συμβολαίων» panel with the weekly contract wage bill, contract count and a «Πληρωμή μισθοδοσίας εβδομάδας» button (data-act="mkt:payroll"). The existing «Μισθοί/εβδ.» stat now reads FLMarket.wageBill when available.
- President «Πρωτάθλημα» and «Γραφείο» tabs: appended «Πίνακας κοινού κόσμου» — standings from FLMarket.table (only finished shared matches with a real score).
- Coach «Μεταγραφές» tab: appended the same unified market panel, wage bill stats and contract list below the existing coach transfer tools.
- Coach «Βαθμολογία» tab: appended the same shared-registry table.
- Coach «Οικονομικά» tab: appended a contract wage summary panel (no payroll button: the coach club wages are settled by the coach finance ledger).
- Click handler for mkt:bid (buys at ask: fee from treasury, player moves, 3-season contract, idempotent) and mkt:payroll (weekly payroll for the current ISO week, idempotent).

### Engine additions: world/domain/contracts_market.js (v1.1, still additive)
- FLMarket.ensureClubContracts(S, clubId): signs a contract at FLMarket.wageFor(player) for every senior squad player of the club without an active contract; deterministic key seed:<clubId>:<playerId>; returns the number signed (0 when already done).
- FLMarket.wageBill(S, clubId): sum of active contract wages for the club.

### App shell: world/app.js
- render(): calls FLMarketUI.sync() before building the body and FLMarketUI.extend(role, tab, html) after it (all wrapped in try/catch).
- renderPresBody(transfers): delegates to FLMarketUI.presTransfers() when present (old list kept as fallback).
- President finances stat «Μισθοί/εβδ.» reads FLMarket.wageBill(S, S.clubId) when FLMarket is loaded.

### Day advance: world/nextday.js
- advance(): after the date rolls — FLMarket.expire(S, S.date) marks expired contracts and emits contract.expired; for the president role FLMarket.payroll(S, {date, clubId}) books the weekly wage ledger entries (once per ISO week), deducts the total from the club treasury and reports «Μισθοδοσία …» in the day toast.
- Fix: Monday ticket income (presDay) now also adds to the club treasury (club.balance) and mirrors pres.cash; before, the amount was overwritten by ensurePres on the next render.

### Exports
window.FLMarketUI = {version, sync, extend, presTransfers, marketPanel, tablePanel, payrollPanel, wageBill}.

## Files
- world/ui/market_ui.js (new)
- world/domain/contracts_market.js (ensureClubContracts, wageBill)
- world/app.js (render hooks, president transfers delegation, finances stat)
- world/nextday.js (expire + payroll on advance, ticket income fix)
- world/index.html (script tag ui/market_ui.js?v=1; contracts_market v=2, app v=16, nextday v=5)
- tests/market_ui.test.js (new, 8 tests)
- docs/06_RELEASE_NOTES.md (Stage 4 entry)

## Test status
- Node: tests/market_ui.test.js — 8/8 pass: script loaded and squad contracts seeded (idempotent), coach transfers tab shows the unified market with bid buttons, president transfers tab replaced (no pres-sign), bid click completes transfer + fee + contract, day advance charges payroll once per week (and not twice in the same week) with correct balance, president finances panel and payroll button, shared-registry table for president and coach, contract expiry on advance.
- All earlier suites re-run unchanged: 115/115.
- Total: 123/123 Node tests.
- Browser / mobile / Playwright: NOT RUN. Screenshots: NOT TAKEN.

## First browser check (desktop, 2026-12-30 ~17:25, live GitHub Pages build)
Role: President, new game (Amber Crown, Super League 1, Greece).

Passed:
- New game → Πρόεδρος → Ευρώπη → Ελλάδα → Super League 1 → Amber Crown → in game, date Sun 2 Aug 2026, treasury €18.0M. First «Επόμενο» shows toast «Μισθοδοσία €301K (25 συμβόλαια)» and treasury drops to €17.7M.
- «Μεταγραφές»: «Ενιαία αγορά μεταγραφών» panel (FLMarket badge), summary (€17.7M treasury, €301K wage bill, 25 active contracts), 30 listings with ask, wage and «Προσφορά» buttons, «Συμβόλαια ομάδας» below.
- «Οικονομικά» (sub-tab of Διοίκηση in the FM rail): «Μισθοδοσία συμβολαίων» €301K / 25 contracts, button «Πληρωμή μισθοδοσίας εβδομάδας» → toast «Η μισθοδοσία αυτής της εβδομάδας έχει ήδη πληρωθεί.» (no double charge).
- «Πρωτάθλημα»: «Πίνακας κοινού κόσμου» visible with the empty-state text (no scored shared matches yet).
- No JavaScript errors, no undefined/NaN/[object Object] in visible text.

Found and fixed in this pass (tests added):
- The shared table panel was missing when «Πρωτάθλημα» was opened from the left rail: the FM_NAV group sets tab "table" for every role. FLMarketUI.extend now also appends the table panel for president + tab "table".
- A bid above the treasury returned the raw English error and an unformatted number («Αγορά: Insufficient funds: club cannot pay fee 19636000»). FLMarketUI.friendlyError now answers «Το ταμείο δεν φτάνει: η προσφορά κοστίζει €19.6M.» (and Greek text for the other known refusals).

Open findings (NOT fixed yet, for the next pass):
- Διοίκηση → «Σύλλογος» (president club tab) still shows raw placeholder fields: club id «gre101» labelled «Κοινό ID σε όλους τους ρόλους», hex colours «#0891b2 / #0891b2», «76 Ικανότητα». Needs a real club profile screen.
- No standalone «Οικονομικά» entry in the left rail for the president (only as a sub-tab of Διοίκηση) — pre-existing FM nav grouping.
- Duplicate player names inside some squads and in the market list (name generator repeats names).
- Breadcrumb reads «Διοίκηση · Διοίκηση» on the club tab.
- Mobile viewport check NOT done yet.

## Still NOT done (honest gaps)
- No browser or phone check yet: the new panels were only verified in the Node/vm harness (HTML strings + click handler), not on a real screen.
- Coach role: FLMarket payroll is not auto-charged (the coach club wages are settled by FLCoach finance ledger); the coach panel shows the contract wage bill only.
- Manager's own season table (FL_COACH3) is still separate from the shared-registry table; both are shown one after the other.
- Match Engine 2.0, 2D Match Centre: NOT IMPLEMENTED.
- Player, referee and scout roles still do not show the unified market.
