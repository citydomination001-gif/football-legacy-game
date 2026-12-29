# MANAGER 4.0 — INTEGRATION AUDIT

Date: 2026-12-29
Scope: Manager (Προπονητής) role on main branch (world/ build), before Manager 4.1 changes.

## 1. System map

- world/index.html loads world_data -> world -> core/* -> domain/* -> save -> locale -> i18n -> app -> coach2 -> coach3 -> ui/coach_v4_bridge -> nextday.
- app.js owns global state, 16 coach tabs (TABS.coach), role shell and shared screens.
- coach2.js adds deep manager screens and stores all manager-specific state in S.c2.
- coach3.js adds 31 formations, tactics, match minute engine, season table and live report.
- Domain modules (FLPlayerModel, FLTraining, FLFinance, FLBoard, FLAcademy, FLNews) are loaded but were only partly wired to the coach screens.

## 2. What genuinely worked

- Deterministic world generation: continents, countries, leagues, clubs, squads, IDs and crested badges.
- Save format S.c2 and localStorage key fl_ultimate_v1; additive bridge modules do not replace the key.
- 16 coach tabs render through FL_COACH_V2/FL_COACH3 and the v4 bridge.
- Tactical screen: formation catalogue (31), roles/duties, mentality, tempo, press, width, pass length, line, marking, set-piece takers, per-player instructions; tacMods() already converted these into real attack/defence/chance modifiers.
- Match minute simulation: possession, shots, xG, cards, injuries, substitutions (5), half-time team talks, set pieces, live report, season fixtures/table, other results, new season.
- Transfer/scouting, staff, medical, editor and youth screens exist and persist in S.c2.
- Existing regression baseline: 71/71 Node tests passed on the untouched main archive.

## 3. Mock, isolated or duplicated systems found

1. Player profile fabricated data: vPlayer() derived appearances and goals from FL_World.hash(id|stats) and contract expiry from hash(id|contract) instead of recorded data. FLPlayerModel.addAppearance existed but written stats were never shown.
2. Duplicate training engines: coach2.trainWeek() used its own formulas and did not call FLTraining.runWeek(); the Monday hook and the manual button could both train in the same week (double progress). FLTraining expected numeric injury weeks while coach2 stores {t,w} objects, so its medical handling silently deleted injuries.
3. Duplicate youth world: the 4.0 bridge kept v.youth4 as 4 generated objects that were not in the world squad. FLAcademy.promote() only flipped group on that detached object, so the "promoted" player never appeared in the senior roster.
4. Finance ledger was isolated: FLFinance.settleWeek() changed only fin4.balance, not the real club balance; sponsors could be signed repeatedly; no weekly settlement hook.
5. Match minutes: finishMatch() called FLPlayerModel.addAppearance({minutes:90, start:true}) for every player in m.ps, including late substitutes; p.apps was also incremented separately, creating two competing counters.
6. Inbox: match and training messages were unshifted without ids and bypassed FLNews.push; no event-driven ids/read state.
7. English (and other non-Greek) language froze the page: core/i18n.js built one giant RegExp from the whole dictionary and ran it over every DOM text node on every mutation.

## 4. Defect register (pre-4.1)

| ID | Severity | Location | Defect |
|----|----------|----------|--------|
| M-01 | High | core/i18n.js | Non-Greek UI freezes because of giant regex translation in MutationObserver walk |
| M-02 | High | coach2.js vPlayer | Fabricated appearances/goals and contract year |
| M-03 | High | coach2.js trainWeek / domain/training_medical.js | Two training engines, double training, object injuries deleted |
| M-04 | High | ui/coach_v4_bridge.js | Promoted youth never reaches the real senior squad |
| M-05 | Medium | coach3.js finishMatch | All players credited 90 minutes; separate apps counter |
| M-06 | Medium | domain/finance_ledger.js + bridge | Ledger not linked to club balance; duplicate sponsors; no weekly settle |
| M-07 | Medium | coach2.js youthIntake | No per-season intake cap; intake players lacked provenance tag |
| M-08 | Medium | domain/news_review.js + coach3.js | Inbox items without ids; bypassed FLNews |
| M-09 | Low | coach3.js | Opponents had one fixed strength profile; no tactical identity |
| M-10 | Low | coach3.js newSeason | Board objectives were not evaluated/recorded between seasons |

## 5. Constraints preserved

- No real club, player or competition names or logos; all crests are generated SVG and all players are generated data with GENERATED provenance.
- Live palette unchanged: #012806, #1B512D, #12372A, #3A435E, #B1CF5F, #F6F7EB.
- Existing IDs, save key, S.c2 shape, 16 tabs, 31 formations, transfer/scouting, match decisions and report paths kept.

## 6. Out of scope / not delivered in this increment

- Full 2D Canvas Match Centre (22 players, ball, highlights, playback controls) — NOT IMPLEMENTED.
- Phase-based Match Engine 2.0 for the user's own match — NOT IMPLEMENTED; the minute engine remains authoritative.
- Deep tactical A/B tuning beyond existing tacMods effects — only regression coverage added, no rebalance.
- Real-world statistics are never invented; no licensed real dataset was connected.
