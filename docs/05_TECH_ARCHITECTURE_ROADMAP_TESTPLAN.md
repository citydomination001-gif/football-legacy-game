# Football Legacy — World Edition 4.x
## Technical Architecture + Database Schema Outline + 15-Stage Roadmap + Test Plan

**Έκδοση σχεδίου:** 1.0 (28 Δεκεμβρίου 2026)  
**Σχετικά έγγραφα:** `01_AUDIT_REPORT.md`, `02_RESEARCH_DATA_LICENSING.md`, `03_GDD_TACTICS_MATCH.md`, `04_CAREER_PLAYER_STAFF_DB.md`, `schema_v1.sql`.

---

# ΜΕΡΟΣ A — TECHNICAL ARCHITECTURE

## A1. Constraints

- Frontend-only static site σε GitHub Pages (χωρίς server, χωρίς μυστικά).
- Υπάρχον stack: vanilla JS, globals, `localStorage`, world seed.
- Υποχρεωτική συμβατότητα με `fl_ultimate_v1`, player/club IDs και υπάρχοντα saves.
- Mobile-first απόδοση· το world είναι μεγάλο (8,689 clubs) αλλά το static seed είναι μικρό.
- Καμία αλλαγή σε άλλους ρόλους χωρίς regression tests.

## A2. Target architecture (σταδιακά, additive)

```text
┌──────────────────────────────────────────────────────────────┐
│                        UI Shell (app.js)                      │
│  role tabs · routing · settings · accessibility · i18n       │
└───────────────┬──────────────────────────────┬───────────────┘
                │                              │
      ┌─────────▼─────────┐          ┌─────────▼─────────┐
      │ Coach UI / Match  │          │ Other role UIs    │
      │ (existing/new)    │          │ (unchanged)       │
      └─────────┬─────────┘          └─────────┬─────────┘
                │                              │
      ┌─────────▼──────────────────────────────▼─────────┐
      │                Domain layer (pure-ish)           │
      │ tactics · match · career · transfers · finance  │
      │ training · medical · youth · staff · news        │
      └─────────┬────────────────────────────────────────┘
                │
      ┌─────────▼─────────┐    ┌─────────────────────────┐
      │   State / Store    │◄──►│  Persistence adapter     │
      │  S, normalization  │    │  localStorage + export   │
      └─────────┬──────────┘    └─────────────────────────┘
                │
      ┌─────────▼─────────┐    ┌─────────────────────────┐
      │  World data layer  │    │ Offline import pipeline  │
      │  W / data packs    │◄───│ Node scripts + manifest  │
      └────────────────────┘    └─────────────────────────┘
```

**Κανόνας:** το domain layer δεν αγγίζει DOM. Τα UI modules διαβάζουν/γράφουν μόνο μέσω δημόσιων functions/commands.

## A3. Suggested file/module map

Διατηρούμε τα υπάρχοντα paths και προσθέτουμε σταδιακά:

```text
world/
  index.html
  app.js                 (shell)
  coach2.js, coach3.js   (legacy coach, διατηρούνται μέχρι το migration)
  nextday.js
  core/
    state.js             (state access, defaults, save version)
    migrate.js           (migrations)
    rng.js               (seeded RNG)
    events.js            (event bus)
    storage.js           (localStorage/export/import, quota handling)
  data/
    loader.js            (manifest/data packs)
    provenance.js        (tags/source display)
    generator.js         (generated players/staff/attributes)
  domain/
    tactics.js
    match2.js
    career.js
    training.js
    transfers.js
    finance.js
    medical.js
    youth.js
    staff.js
    news.js
  ui/
    coach-core.js        (thin views; shared components)
    match-ui.js
    player-page.js
docs/
  schema_v1.sql · reports
data/
  manifest.json
  world/ (versioned packs)
tools/
  import/ (offline: fetch, normalize, validate, build)
tests/
  unit/ integration/ simulation/ e2e/
```

**Σειρά φόρτωσης:** τα core → data → domain → ui → app. Στην πρώτη φάση μπορούν να φορτωθούν ως additive wrappers μετά τα υπάρχοντα, ώστε να μη σπάσει το 3.4.

## A4. State model & migrations

### A4.1 Proposed additive metadata

```text
S.meta = {
  save_version: 1,
  engine_version: "3.4",
  data_version: "seed-1",
  created_at, updated_at,
  last_resolved_week: null,
  feature_flags: { engine_v2: false, career_v2: false, ... }
}
```

- Το `S.c2` παραμένει η κύρια πηγή για τον coach.
- Τα νέα domain objects μπορούν να ζήσουν σε `S.career`, `S.worldState`, `S.transfers2` κ.λπ., αλλά οι αναγνώσεις παλιών πεδίων συνεχίζουν να δουλεύουν.
- `save()` γίνεται `try/catch` με έλεγχο quota και warning· αν αποτύχει, εμφανίζεται μήνυμα και προσφέρεται export.
- Πριν από κάθε migration: `backup = deepClone(S)`· αν η migration αποτύχει, rollback στο backup και προειδοποίηση.

### A4.2 Migration philosophy

- Μόνο additive fields και deterministic defaults.
- Κάθε migration είναι function `(S) => S` με id/version.
- Tests με fixtures από 3.4-shaped state.
- Καμία σιωπηλή αλλαγή τύπου (π.χ. array → object) χωρίς μετατροπή.

## A5. Persistence

- `localStorage` παραμένει canonical για mobile/simplicity.
- Export: JSON download με `save_version` + checksum.
- Import: validation + preview + migration.
- Optional IndexedDB μόνο για μεγάλα data/archive, όχι για να σπάσει το localStorage flow.
- Τα static data packs δεν μπαίνουν στο save· μόνο IDs/version.

## A6. World data layer

- Το `W` (buildWorld) είναι read-only cache.
- Κάθε data pack έχει `manifest.json`: `data_version`, `generated_at`, `source_registry`, `license_notices`, file hashes.
- `data/loader.js` φορτώνει μόνο ό,τι χρειάζεται· lazy loading αν το μέγεθος αυξηθεί.
- Το provenance εμφανίζεται μέσω `provenance.js`· όχι inline strings σε κάθε view.

## A7. Event bus & news

- `FL_Events.emit(topic, payload)` / `on`.
- Topics: `match.finished`, `transfer.completed`, `injury.created`, `board.request.resolved`, `training.week.resolved`, `season.finished`, `window.opened`.
- `news.js` ακούει και δημιουργεί `news_item`· το inbox διαβάζει από εκεί.
- Τα events δεν αντικαθιστούν tests· είναι integration points.

## A8. Determinism & idempotency

- `rng.js`: seeded PRNG (mulberry32/xorshift) με `next()`, `int()`, `chance()`, `pick()`.
- `match.seed = hash(match_id + engine_version)`.
- Weekly training: guard `last_resolved_week` ώστε να μην τρέχει δύο φορές για τον ίδιο week.
- Transfer operation id / idempotency key για submit/accept ώστε διπλό click να μη διπλοχρεώνει.

## A9. Error handling

- `window.onerror` / `unhandledrejection` → toast + console, χωρίς να κολλάει το UI.
- Τα actions επιστρέφουν `{ok, error}`· τα UI δείχνουν μήνυμα.
- Κανένα silent `catch` σε κρίσιμα saves/μεταγραφές.
- Fallback view αν ένα tab αποτύχει.

## A10. Performance budgets

| Μέτρο | Στόχος |
|---|---:|
| Initial JS payload (gzip) | < 350 KB (χωρίς world data) |
| World build (8,689 clubs) | < 300 ms σε mid mobile |
| Render tab | < 50 ms |
| Simulation ενός αγώνα (engine v2) | < 10 ms |
| Υπόλοιπες αγωνιστικές (π.χ. 20 αγώνες) | < 150 ms |
| Save/load | < 50 ms |
| Memory | χωρίς leak σε 20 tab switches |

Αν το world build είναι βαρύ, caching/profiling πριν από features.

## A11. Security & privacy

- Κανένα API key/secret στον κώδικα ή στο repo.
- Offline import scripts δεν τρέχουν στο GitHub Pages· τα keys μένουν σε περιβάλλον build.
- Καμία αποστολή προσωπικών δεδομένων.
- Sanitization σε κάθε user-editable string που μπαίνει σε HTML (`esc`).
- Editor: validation ranges και confirmation για destructive reset.

## A12. Build / deploy

- GitHub Pages από `main`· `.nojekyll`.
- Cache-busting σε αλλαγμένα JS (`?v=N`) όπως ήδη.
- GitHub Actions (χωρίς μυστικά): `node --check` για JS, schema validation, unit/simulation tests, σύντομο smoke E2E (αν είναι εφικτό).
- Release notes/doc ενημέρωση.

---

# ΜΕΡΟΣ B — DATABASE SCHEMA OUTLINE

Το πλήρες SQLite DDL βρίσκεται στο **`docs/schema_v1.sql`**. Εδώ η λογική σύνοψη.

## B1. Groups

| Group | Πίνακες | Σκοπός |
|---|---|---|
| Metadata | `schema_migrations`, `save_meta`, `source_registry`, `import_batch` | versioning, provenance, import audit |
| World | `country`, `competition`, `competition_season`, `venue`, `club`, `player`, `player_attribute`, `staff`, `staff_attribute` | static/seed δεδομένα |
| Squads/contracts | `squad_registration`, `player_contract`, `staff_contract`, `manager_contract` | σχέση παίκτη-συλλόγου, όροι |
| Tactics | `tactic`, `tactic_slot`, `tactic_set_piece` | σχηματισμός, ρόλοι, οδηγίες |
| Matches | `fixture`, `match`, `match_lineup`, `match_event`, `match_player_stat`, `standing` | πρόγραμμα, αποτελέσματα, stats |
| Training/medical | `training_plan`, `training_resolution`, `injury`, `medical_treatment` | εξέλιξη, διαθεσιμότητα |
| Transfers | `transfer_offer`, `transfer_clause`, `loan`, `scouting_assignment`, `scouting_report`, `shortlist` | αγορά/πώληση/σκάουτινγκ |
| Finance | `finance_entry`, `budget`, `sponsorship` | ledger, όρια, χορηγοί |
| Board/career | `board_confidence`, `board_objective`, `board_request`, `manager`, `manager_career`, `achievement`, `news_item` | διοίκηση, καριέρα, ειδήσεις |
| Provenance | `data_provenance` | tag/source ανά record/field |

## B2. Key constraints

- `club.country_id → country`, `competition.country_id → country`.
- `player.nationality_country_id → country`.
- `squad_registration(player_id, club_id, season_id, group)` unique.
- `player_attribute(player_id, attr_key)` PK composite.
- `tactic.club_id`, `tactic_slot(tactic_id, slot_index)` unique.
- `fixture(competition_season_id, round, home_club_id, away_club_id)` unique.
- `match_event(match_id, minute, seq)` unique.
- `match_player_stat(match_id, player_id)` unique.
- `transfer_offer` status enum· αιτιατό `rejection_reason`.
- `finance_entry` ποσό signed ή direction+amount (επιλέγεται ένα· εδώ direction + positive amount).
- `data_provenance(entity_type, entity_id, field_name)` μοναδικό.
- `save_meta` μία γραμμή ανά save· `schema_migrations` append-only.

## B3. Runtime vs SQL

Το SQL schema είναι **λογικό/οδηγός** για data pack, validation και ενδεχόμενο export. Στο browser το state παραμένει JS objects/localStorage. Δεν απαιτείται SQLite runtime. Αν αργότερα χρειαστεί, μπορεί να χρησιμοποιηθεί SQLite/WASM ή build-time.

---

# ΜΕΡΟΣ C — 15-STAGE IMPLEMENTATION ROADMAP

Κάθε stage είναι μικρό, με exit criteria. Τα stages 1–4 **δεν** προσθέτουν νέα μεγάλη features· σταθεροποιούν τη βάση. Τα 5–14 χτίζουν το FM-inspired βάθος. Το 15 είναι hardening/release.

| Stage | Τίτλος | Βασικό παραδοτέο | Exit criteria | Κύριος κίνδυνος |
|---:|---|---|---|---|
| 1 | Baseline freeze & stabilization | Tests harness, save fixtures, D-01/D-02 fix, version string, backup/export | D-01/D-02 regression tests pass· no UI «3.3»· export/import OK | Αλλαγή σε `coach3` wrapper να σπάσει άλλους ρόλους |
| 2 | Data schema, provenance & import harness | `schema_v1.sql`, source registry, manifest, small data pack (metadata) | Schema validation· κάθε row έχει provenance· καμία μη-αδειοδοτημένη πηγή | Λάθος IDs/aliases· ODbL share-alike |
| 3 | Save v2 & migrations | Versioned save adapter, migration v1→v2, fixtures, validation | Παλιό save φορτώνει με μηδέν απώλεια· fallback σε failure | Κατέστρεψη `S.c2` ή `localStorage` key |
| 4 | Generated player/staff model v1 & real stats | `generator.js`, attributes/provenance, stats/contracts tables, player page | Player page δείχνει πραγματικά match stats/contracts· deterministic generator tests· no hash season stats | Υπερβολική ισχύς/ανισορροπία· κακή απόδοση |
| 5 | Tactics v2 state & all inputs consumed | Roles/duties/width/mark/set pieces/PI wired to `tactics.js` | Κάθε visible instruction αλλάζει output metric· no-op test περνά | Πολυπλοκότητα χωρίς σαφή semantics |
| 6 | Match engine v2 core | Phase-based engine, seeded RNG, player stats, feature flag | Monte Carlo αρχικά εντός tolerance· invariants· 3.4 fallback | Calibration χρόνος/υπερβολική προσομοίωση |
| 7 | Match calibration & match UI v2 | 10k simulations report, decisions/subs UI, post-match explanation | A8 targets εντός ορίων· E2E match flow≈15 λεπτά χρήστη | UI overload σε κινητό |
| 8 | Training, development, familiarity, medical | Training plan, growth, familiarity, injuries, recovery | Weekly loop μία φορά· growth curve tested· injury/recovery E2E | Exploit/progression πολύ γρήγορη |
| 9 | Transfers & scouting v2 | Windows, offers, contracts, loans, AI, scouting uncertainty | Offer workflow end-to-end· AI clubs ενεργά· window rules tested | Υπερβολική πολυπλοκότητα/edge cases |
| 10 | Staff lifecycle & team management | Staff contracts, attributes, morale, team talk, captain, promises | Staff effects μετρήσιμα· morale E2E· no orphan contracts | Ανισορροπία morale/staff effects |
| 11 | Board, objectives & manager career | Multi-dimensional confidence, contracts, job market, history | Objectives υπολογίζονται πραγματικά· sacking rule tested· career timeline | Άδικη απόλυση/δύσκολη καριέρα |
| 12 | Finance & sponsorship ledger | Ledger, budgets, sponsors, prize/TV, sustainability rule | Reconciliation balance=ledger· budget alerts· sponsor E2E | Λάθος πρόσημα/διπλοχρέωση |
| 13 | Youth academy & loan pathway | Intake, development, promotion, loans, U19 stats | Intake→promote→loan→return E2E· provenance generated | Υπερπαραγωγή ταλέντων |
| 14 | News/inbox, season review, new season & allowed data packs | Event-driven news, season review, new season migration, CC0/CC-BY import | Όλα τα events δημιουργούν news· new season χωρίς απώλεια· licence notices | Υπερφόρτωση ειδήσεων· data bugs |
| 15 | Hardening, accessibility, cleanup, 4.0 | Performance, a11y, error handling, archive legacy, docs, release | Όλα τα tests pass· budgets met· no P0/P1 defects· release notes | Τελευταία στιγμή regressions |

## C1. Stage gates (τι πρέπει να ισχύει πριν προχωρήσει)

- **Gate 1 (μετά Stage 4):** save compatibility + deterministic data + no fake stats.
- **Gate 2 (μετά Stage 7):** tactics/engine calibrated και observable.
- **Gate 3 (μετά Stage 11):** career loop plausible χωρίς exploits.
- **Gate 4 (μετά Stage 14):** full season + new season + news/data packs δουλεύουν.
- **Release gate (Stage 15):** tests, performance, accessibility, licence notices, save fixtures.

## C2. Ρεαλιστική σειρά εξάρτησης

`1 → 2 → 3 → 4` είναι σειρά. Τα `5–7` εξαρτώνται από `4`. Τα `8,9,10,12,13` μπορούν εν μέρει παράλληλα μετά το `5–7`, αλλά η κάθε μία προσθέτει tests πριν την επόμενη. Το `11` θέλει `8–12` για να έχει νόημα. Το `14` θέλει events/τήρηση από όλα. Το `15` κλείνει.

---

# ΜΕΡΟΣ D — TEST PLAN

## D1. Test pyramid

1. **Static checks:** `node --check` σε κάθε JS, JSON validation, schema validation, manifest hashes, duplicate function scan.
2. **Unit tests (pure domain):** RNG, tactics modifiers, role modifiers, growth, injury, finance math, objective evaluation, valuation, transfer state machine.
3. **Contract/integration tests:** state → handler → engine → output, save/load, migration, import.
4. **Simulation tests:** Monte Carlo με σταθερά seeds· κατανομές/acceptance ranges.
5. **E2E browser:** πραγματικά clicks/οθόνες (Playwright ή ισοδύναμο), mobile viewport.
6. **Manual exploratory:** νέες οθόνες, accessibility, mobile.

## D2. Critical regression fixtures

- **Fixture S3.4:** save που μοιάζει με πραγματικό μίνι state του coach 3.4 (με `S.c2`, season, tactics, injuries, staff, finances). Περιλαμβάνει legacy `S.coach`.
- **Fixture mid-season:** αγώνας σε εξέλιξη, τραυματισμοί, pending offer.
- **Fixture new-season:** μετά από completion σεζόν.
- **Fixture other roles:** president/referee/agent/player μικρά states.

Κάθε fixture φορτώνεται μετά από κάθε stage· απαιτείται `deepEqual` στα μη-αλλαγμένα πεδία και σωστά defaults στα νέα.

## D3. Feature tests (minimum)

| Περιοχή | Tests |
|---|---|
| Save | v1→v2 migration· backup· quota failure· export/import round-trip· old keys preserved |
| Calendar | «Επόμενο» ×7 → ακριβώς 1 weekly resolve· no double training· fitness/injury |
| Training | intensity/focus/staff/age/potential effects· injury chance bounds· U19 growth |
| Tactics | state setter· reload persistence· each instruction effect· role/duty effect· invalid XI guard |
| Match | start→90'→report· subs limit· score==goal events· possession sum· invalids/NaN |
| Transfer | bid→counter→accept→contract→complete· insufficient funds· wage cap· window closed· loan |
| Squad | filters· player detail stats from match· contract expiry· GK guard |
| Staff | hire/fire/expire· wage ledger· role effect |
| Medical | injury→treatment→recovery→availability· rush risk |
| Board | objective progress· request approve/reject· confidence changes· sacking rule |
| Finance | ledger sum == balance· sponsor duration· wage budget alert |
| News | event→news item· read state· priority/no duplicates |
| Data | provenance required· IDs stable· no forbidden source· licence notices in manifest |
| Other roles | smoke load each tab· no JS errors after coach changes |

## D4. Simulation acceptance (engine v2)

- 10,000 matches ανά scenario· όρια A8 του GDD.
- Επιπλέον:
  - καμία ομάδα με NaN/undefined stats,
  - goal events = score,
  - xG/SoT consistency,
  - home advantage 2–4% relative,
  - high press trade-off: turnovers up, fouls up, late fitness down,
  - width up: crosses up, central attack down,
  - man marking: duels up, fouls up.

**Rule:** Αν ένα tactical control δεν αλλάζει κανένα metric σε 10k sims, θεωρείται `MIS-WIRED` και δεν επιτρέπεται να μείνει visible ως ενεργό.

## D5. E2E σενάρια

1. **Career week:** load fixture → training → advance → news → match → report → save/reload.
2. **Match day:** prematch → kickoff → decision → sub → finish → table/fixtures updated → player stats.
3. **Transfer window:** shortlist → scout → bid → contract → complete → squad/wage/ledger.
4. **Injury crisis:** create injury → medical → advance → availability.
5. **Board request:** request grant/training → approve/reject → board log/confidence.
6. **New season:** finish season → review → new season → fixtures/table reset → contracts/aging.
7. **Other roles smoke:** President/Referee/Agent/Player tabs load without error.
8. **Save:** export → clear → import → identical state.
9. **Data provenance:** open player → badge/source visible· no `VERIFIED_REAL` on generated.

## D6. Performance tests

- Cold load / world build / tab render / match sim times εντός A10.
- Memory growth μετά από 30 tab switches/10 matches: χωρίς συνεχή αύξηση.
- Mobile viewport (π.χ. 360×800) touch targets/overflow.

## D7. Accessibility checks

- Keyboard navigation στα βασικά actions.
- Focus visible· contrast WCAG AA.
- Όχι μόνο χρώμα για status (badges + text).
- `aria-label` σε icon buttons.
- Reduce motion.

## D8. Licensing / data checks

- Κάθε record σε data pack έχει provenance.
- Κανένα forbidden source name/host σε imports/scripts.
- Attribution strings: football-data.org (αν χρησιμοποιηθεί), OpenLigaDB ODbL, CC-BY sources.
- StatsBomb/Metrica/SoccerNet δεν βρίσκονται σε production data/visuals.
- Καμία real player ability χωρίς άδεια.
- Review checklist πριν από κάθε data pack commit.

## D9. CI gates

- `static-check` (syntax, duplicate functions, schema).
- `unit` (γρήγορα).
- `simulation` (μπορεί nightly/πιο βαρύ).
- `e2e-smoke` (βασικά flows).
- `licence-audit` (grep/registry assertions).
- Release: όλα + manual checklist.

## D10. Definition of Done (για κάθε feature)

1. UI υπάρχει και είναι κατανοητό.
2. Action handler αποθηκεύει/μετάλλάσσει σωστά.
3. Domain consumer διαβάζει το state.
4. Φαίνεται μετρήσιμο αποτέλεσμα.
5. Tests: unit + integration + E2E όπου εφαρμόζεται.
6. Save compatibility επιβεβαιωμένη.
7. Provenance/άδεια όπου υπάρχει data.
8. Performance budget.
9. Documentation/Release note.
10. Καμία παραπλανητική ένδειξη (π.χ. fake stats).

---

## Τέλος σχεδίου

Η υλοποίηση ξεκινά **μόνο μετά την έγκριση** των παραπάνω και με Stage 1. Το παρόν repository audit + research/licensing report είναι τα στοιχεία τεκμηρίωσης που ζητήθηκαν πριν από οποιαδήποτε αλλαγή κώδικα εφαρμογής.
