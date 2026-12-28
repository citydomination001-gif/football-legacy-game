# Football Legacy — World Edition · Release Notes & Stage Log

## 3.4.1 — Stage 1: Stabilization (2026-12-28)

- **D-01 fixed:** `FL_COACH_V2.act('trainweek')` now delegates through `coach3.js` to the legacy coach action layer, restoring the automatic Monday weekly training triggered by `nextday.js`.
- **D-02 fixed:** removed the dead first duplicate `trainWeek()` in `world/coach2.js`; one hoisted implementation remains.
- **D-07 fixed:** unified the active UI version to **3.4.1** in `world/index.html` and the splash screen.
- **D-09 fixed:** added `world/save.js` (`FLSave`) and Settings → Backup & Επαναφορά. Users can download a JSON backup and import a previous save; import validates role, screen, clubId and coach state, rejects malformed/future backups, and confirms before replacing.
- Added cache-busting query versions for the touched scripts.
- Added regression fixtures and tests: `tests/fixtures/save_v34_min.json`, `tests/stage1.test.js`.

**Verification:** `node tests/stage1.test.js` → 9 passed, 0 failed. All active JS files pass `node --check`.
