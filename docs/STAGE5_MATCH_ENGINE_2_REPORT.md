# FOOTBALL LEGACY — STAGE 5 REPORT: LIVE RE-CHECK AFTER 4.1 AND MATCH ENGINE 2.0 CORE (FLMatch2)

Date: 2027-01-01
Status: live desktop re-check of the Stage 4.1 deploy done; club-colour defect fixed in code; Match Engine 2.0 core (FLMatch2) written and covered by Node tests. The 2D Match Centre UI on top of FLMatch2 is next.

## 1. Live re-check after the Stage 4.1 deploy (desktop, Πρόεδρος · Amber Crown · World Edition 4.0.0)

Passed:
- Breadcrumb «Διοίκηση · Σύλλογος» (no «Διοίκηση · Διοίκηση»).
- «Σύλλογος»: crest «AC», «Amber Crown», «Ελλάδα 🇬🇷 · Super League 1 · Επίπεδο 1», «Amber Crown Arena», «63.383», «Ακαδημία 10 / 10», «Εγκαταστάσεις 8 / 10», «Ταυτότητα συλλόγου» with colour swatches and the shared-world text. No «gre101», no «Κοινό ID σε όλους τους ρόλους», no hex codes as text.
- «Μεταγραφές»: «Ενιαία αγορά μεταγραφών», 30 rows each with a «Προσφορά» button; prices and wages numeric (no NaN/undefined).
- «Οικονομικά»: «Μισθοδοσία συμβολαίων» €301K/week, 25 contracts, «Πληρωμή μισθοδοσίας εβδομάδας» button, treasury/among stats normal.
- «Συνέχεια» once: date ΣΑΒΒΑΤΟ 1 ΑΥΓ → ΚΥΡΙΑΚΗ 2 ΑΥΓ; payroll toast «Μισθοδοσία εβδομάδας €301K» appears; no JavaScript errors.

Findings that remain after 4.1:
- F1 (fixed today): «Ταυτότητα συλλόγου» showed the same colour twice — «Κυανό» and «Κυανό», both #0891b2 — because world.js could draw the same palette entry twice for the two club colours.
- F2 (open): the unified market list still shows a few identical full names in different clubs (30 rows, 27 unique names: «Νίκος Φωτόπουλος» ×2, «Κώστας Σταθόπουλος» ×2, «Κώστας Ρίζος» ×2). The Stage 4.1 fix guaranteed uniqueness inside one squad only, not across the world.

## 2. Changes in this pass

### 2.1 Distinct club colours — world/world.js
- Club creation still makes the same two colour draws from the same palette with the same random stream (no other club data moves), but if the second colour equals the first it takes the next colour in COLORS. Every club now has two different swatches.

### 2.2 Match Engine 2.0 core — world/domain/match_engine2.js (FLMatch2 v2)
New pure, deterministic engine for the shared world (no DOM, no storage):
- Seed → FNV-1a hash → mulberry32 PRNG, so the same seed gives the same match.
- pickXI(): best eleven from a squad with exactly one goalkeeper; strength(): attack and defence from overall, shooting, technique, defending, physical and the position group (ATT/MID/DEF/GK weights); home side gets +3.5% on both.
- 90 minutes: possession per minute, fouls, yellow/red cards, chance probability from attack vs defence, shot xG in 0.03–0.50, outcomes goal (xG×1.12) / save / block / off, assists, corners, rare penalties with an xG bonus.
- Shot map coordinates on a 105×68 m pitch (distance and angle derived from xG) for a future 2D Match Centre.
- Momentum timeline in six 15-minute blocks, each with home/away xG and a −100…+100 momentum index.
- Returns the full record: score, result, home/away stats (goals, xG, shots, on target, corners, fouls, yellow, red, possession %), minute-sorted events with Greek text, shots array, momentum array and per-player stats (goals, assists, shots, on target).
- Calibration held by tests: equal teams produce a realistic total scoring level and a modest home edge; a much stronger team (88 vs 58) wins clearly more often with a positive average goal difference.
- Wired into world/index.html (domain/match_engine2.js?v=1; world.js cache v=3).

## 3. Tests

- New tests/match_engine2.test.js (8 tests): module shape and full record; same seed same match / other seed other match; internal consistency of shots, xG, goals and on target and possession = 100%; shot coordinates on the pitch and minutes 1–90 with sorted events; six momentum blocks inside −100…100 summing to total xG; stronger team dominance; realistic scoring level and home edge for equal teams; pickXI returns eleven with one goalkeeper.
- All previous suites re-run green: total Node tests 136 passed, 0 failed.

## 4. Files

- new: world/domain/match_engine2.js, tests/match_engine2.test.js, docs/STAGE5_MATCH_ENGINE_2_REPORT.md
- modified: world/world.js (distinct second club colour), world/index.html (script tag + world.js?v=3), docs/06_RELEASE_NOTES.md

## 5. Still open / next

- 2D Match Centre UI on top of FLMatch2: pitch with shot map, momentum bars and minute timeline in the coach match report; then feeding referee and president views from the same match record.
- Global unique player names across clubs (market list duplicates).
- Live re-check of the colour fix after deploy.
- Depth passes for player, president, referee and scout roles.
