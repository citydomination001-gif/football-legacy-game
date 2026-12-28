# Football Legacy — World Edition 3.4
## Πλήρες Audit Υπάρχοντος Project (πριν από οποιαδήποτε αλλαγή κώδικα)

**Ημερομηνία audit:** 28 Δεκεμβρίου 2026  
**Repo:** `citydomination001-gif/football-legacy-game`, branch `main`  
**Βάση audit:** δημόσιο δέντρο repo + συγχρονισμένα τοπικά αντίγραφα (root `index.html`, `rebuild/`, `v2–v8.html`, `world/`).  
**Ενεργή έκδοση:** `world/` — World Edition 3.4 / Coach Ultimate.  
**Μέθοδος:** στατική ανάγνωση κώδικα, ανίχνευση πραγματικών μεταβολών state, έλεγχος handler chains και προηγούμενη end-to-end επαλήθευση σε browser. Δεν έγινε καμία αλλαγή σε κώδικα εφαρμογής.  
**Περιορισμός:** το audit είναι evidence-based σε επίπεδο κώδικα και ροών· δεν αποτελεί ακόμη πλήρες automated test pass. Όπου κάτι δεν είχε διαβαστεί εξαντλητικά, δηλώνεται ρητά.

---

## 1. Εκτελεστική σύνοψη

Το project είναι ένα **client-side SPA πρωταθλήματος**, με έναν παγκόσμιο seed κόσμο και πέντε ρόλους (Προπονητής, Πρόεδρος, Διαιτητής, Ατζέντης, Παίκτης). Ο ρόλος του **Προπονητή είναι μακράν ο πληρέστερος** και η έκδοση 3.4 προσθέτει 31 σχηματισμούς, τακτική οθόνη, μηχανή αγώνα με αποφάσεις/αλλαγές, πρόγραμμα και βαθμολογία.

Το βασικό συμπέρασμα του audit:

- **Λειτουργεί πραγματικά:** προπόνηση (η ενεργή δεύτερη `trainWeek`), μεταγραφές (ταμείο, μισθολογικό όριο, μετακίνηση παίκτη), σκάουτινγκ (αναθέσεις/αναφορές), προσωπικό, ακαδημία, ιατρικό, διοίκηση, editor, τακτική αποθήκευση, μηχανή αγώνα, πρόγραμμα, βαθμολογία.
- **Λειτουργεί μερικώς:** οικονομικά (υπολογισμός/σύνοψη, όχι πλήρες cash-flow), διοίκηση (στόχοι εν μέρει στατικοί), παίκτης (οι εμφανίσεις/γκολ/συμβόλαιο είναι hash-generated προβολή), εισερχόμενα (στατικά μηνύματα), ρυθμίσεις (γλώσσα/νόμισμα αποθηκεύονται, δεν εφαρμόζονται παντού).
- **Υπάρχουν πραγματικά mis-wires:** η αυτόματη προπόνηση Δευτέρας από το `nextday.js` δεν εκτελείται· αρκετά τακτικά πεδία δεν καταναλώνονται από τη μηχανή· υπάρχει νεκρή πρώτη `trainWeek`.
- **Υπάρχει τεχνικό χρέος:** παλιά αντίγραφα (`rebuild/`, `v2–v8.html`), `zz_test.txt`, διπλό `<title>`/έκδοση 3.3 σε σημεία UI, απουσία automated tests και σαφούς save-versioning.

**Απόφαση:** πριν από νέα χαρακτηριστικά, η επόμενη φάση πρέπει να κλειδώσει πρώτα τα 8 ευρήματα του §8 (σταδιακά, με tests), χωρίς αλλαγή IDs, δομής `S.c2` ή του `localStorage` key `fl_ultimate_v1`.

---

## 2. Απόθεμα αρχείων (repository inventory)

| Ομάδα | Περιεχόμενο | Κατάσταση | Σχόλιο |
|---|---|---|---|
| Root | `index.html` (~395 KB), `rebuild/`, `v2.html`–`v8.html` | Legacy / πιθανά αντίγραφα | Δεν είναι η ενεργή εφαρμογή. Πρέπει να επισημανθούν ως archived και να μη συγχέονται με το `world/`. |
| `world/` | `index.html`, `styles.css`, `theme.css`, `world_data.js`, `world.js`, `app.js`, `coach2.js`, `coach3.js`, `nextday.js`, backgrounds, icons, manifest | **Ενεργό** | Εδώ δουλεύει η 3.4. |
| `world/zz_test.txt` | 5 bytes | Leftover | Να αφαιρεθεί σε cleanup stage. |
| Άλλα root assets | icons, manifest, `.nojekyll` | Ενεργά βοηθητικά | Το `.nojekyll` απαραίτητο για GitHub Pages. |

### 2.1 Ενεργά αρχεία και ρόλοι

| Αρχείο | Μέγεθος | Ρόλος |
|---|---:|---|
| `world_data.js` | ~22 KB | `LEGACY_WORLD`, `NAME_POOLS` — πρώτες ύλες seed. |
| `world.js` | ~8 KB | `FL_World.buildWorld()`, πρόσβαση σε squad/club/league. |
| `app.js` | ~70 KB | Shell, ρόλοι, routing tabs, `FL_BRIDGE`, αρχικό state/αποθήκευση, fallback views. |
| `coach2.js` | ~112 KB | `FL_COACH_V2`: 16 καρτέλες προπονητή, προπόνηση, μεταγραφές, σκάουτινγκ, προσωπικό, ακαδημία, ιατρικό, οικονομικά, διοίκηση, editor. |
| `coach3.js` | ~64 KB | Additive wrapper: 31 σχηματισμοί, τακτική 3.4, μηχανή αγώνα, fixtures/table/home overrides. |
| `nextday.js` | ~5.5 KB | Ημερολόγιο, κουμπί «Επόμενο», εβδομαδιαία hooks, header patches. |

---

## 3. Runtime αρχιτεκτονική και state

### 3.1 Φόρτωση και globals

Η σειρά φόρτωσης στο `world/index.html` είναι:

1. `world_data.js`
2. `world.js`
3. `app.js`
4. `coach2.js`
5. `coach3.js`
6. `nextday.js`

Βασικά globals:

- `FL_World`: κατασκευή και πρόσβαση στον κόσμο.
- `FL_BRIDGE`: `S` (getter), `W`, `club`, `league`, `country`, `save`, `render`, `toast`, `findPlayerById`, `tableHtml`, `fixturesFor` κ.ά.
- `FL_COACH_V2`: αρχικά από `coach2.js`, μετά **αντικαθίσταται** από `coach3.js` με wrapper `NEW = {home, tactics, fixtures, table}` και fallback `PREV`.
- `FL_COACH3`: εκθέτει directly `FORMS`, `startMatch`, `advanceTo`, `chooseDecision`, `doSub`, `newSeason`, `V`, `act`.
- `FL_DAY`: ημερολόγιο/`advance`.
- `FL_C2`, `FL_C2x`, `FL_M3`: setters από UI.

### 3.2 Persistence

- Key: **`fl_ultimate_v1`**.
- `S` αρχικά: `{screen, role, sel, tab, date, clubId}`.
- Coach 3.4 δεδομένα ζουν κυρίως σε **`S.c2`** (αρχικοποιείται από `st()` στο `coach2.js`).
- Υπάρχει και παλαιότερο `S.coach` (legacy) που δημιουργείται στο `startCareer`.
- `coach3` προσθέτει/διαβάζει πεδία μέσα στο ίδιο `S.c2` (π.χ. `season`, `match`, `lastMatch`, `m3view`, `roles`, `duties`).
- Η αποθήκευση γίνεται με `JSON.stringify(S)` σε `localStorage`; σφάλματα καταπίνονται σιωπηλά (`try/catch`).

**Συνέπεια για μελλοντικές αλλαγές:** κάθε migration πρέπει να είναι προσθετική πάνω σε `S.c2`, να μη μετονομάζει υπάρχοντα πεδία και να μη θεωρεί ότι το `S.coach` είναι η πηγή αλήθειας για τον coach.

### 3.3 Handler chain

- Τα κουμπιά `data-act="c2:..."` πιάνουν από listener του `coach2.js` και καλούν το εσωτερικό `act()` → `handleExtra()` → `actOld()`.
- Τα κουμπιά `data-act="m3:..."` πιάνουν από listener του `coach3.js` και καλούν `act3()`.
- Το `coach3` **αντικαθιστά** το `FL_COACH_V2.act` με `function(a,id){return false;}`. Άρα όποιος καλεί εξωτερικά `FL_COACH_V2.act('trainweek',...)` δεν φτάνει στο `coach2`.

---

## 4. Status legend

| Status | Έννοια |
|---|---|
| **ΛΕΙΤΟΥΡΓΕΙ** | Υπάρχει UI, handler, πραγματική μετάλλαξη state και ανάγνωση από το σύστημα. |
| **ΜΕΡΙΚΩΣ** | Ένα μέρος λειτουργεί πραγματικά· λείπουν κανόνες, συνέπειες ή συνέχεια. |
| **ΜΟΝΟ UI** | Υπάρχει οθόνη/κουμπί αλλά δεν αλλάζει ουσιαστικά το παιχνίδι. |
| **MIS-WIRED** | Υπάρχει αποθήκευση αλλά δεν καταναλώνεται, ή το γεγονός δεν φτάνει ποτέ στον handler. |
| **ΛΕΙΠΕΙ** | Δεν υπάρχει. |

---

## 5. Audit καρτελών Προπονητή (16 tabs)

Οι 16 καρτέλες είναι: `home, inbox, squad, tactics, training, transfers, scouting, fixtures, table, staff, youth, medical, finances, board, editor, settings`. Το «Παίκτης» ανοίγει από τη λίστα της Ομάδας, δεν είναι αυτόνομη καρτέλα.

| # | Καρτέλα | Πού | Τι υπάρχει σήμερα | Status | Τι λείπει / κίνδυνος | Έλεγχος |
|---:|---|---|---|---|---|---|
| 1 | Αρχική | `coach3 vHome3`, fallback `coach2 vHome` | Σύνοψη ομάδας, επόμενος αγώνας, βαθμολογία, CTA προς αγώνα/τακτική. | **ΛΕΙΤΟΥΡΓΕΙ** | Το `vHome3` είναι η ενεργή οθόνη· το παλιό `vHome` μένει ως fallback. Ο έλεγχος επόμενου αγώνα πρέπει να ταυτίζεται με το ημερολόγιο. | Άνοιγμα + έναρξη αγώνα + επιστροφή. |
| 2 | Εισερχόμενα | `coach2 vInbox` | 4 σταθερά μηνύματα (`Πρόεδρος`, `Βοηθός`, `Σκάουτ`, `Ιατρικό`) σε `v.inbox`. | **ΜΟΝΟ UI** | Δεν παράγονται από γεγονότα, δεν έχουν read state/actions/ημερομηνία. Το `v.inbox` αρχικοποιείται μία φορά. | Έλεγχος ότι νέα γεγονότα δεν προσθέτουν μήνυμα. |
| 3 | Ομάδα | `coach2 vSquad` | Λίστα senior squad, φίλτρα ALL/GK/DEF/MID/ATT, click → `vPlayer`. | **ΛΕΙΤΟΥΡΓΕΙ** (λίστα) | Το player page περιέχει μη-πραγματικά season stats (βλ. #4). | Φίλτρο και άνοιγμα παίκτη. |
| 4 | Παίκτης (detail) | `coach2 vPlayer` | Προφίλ, extended attributes `X(p)`, φυσική/ηθικό, θέση/ηλικία/εθνικότητα, στοιχεία συμβολαίου, «Φετινή σεζόν». | **ΜΕΡΙΚΩΣ / παραπλανητικό** | `apps`, `goals`, `contract expiry` παράγονται από `FL_World.hash(...)` — δεν είναι καταγεγραμμένα παιχνίδια/συμβόλαια. Τα attributes είναι deterministic generated, όχι licensed real data. | Σύγκριση με `S.c2` και match stats. |
| 5 | Τακτική | `coach3 vTactics3` (και παλιό `coach2 vTactics`) | 31 σχηματισμοί, XI, ρόλοι/καθήκοντα, νοοτροπία, tempo/press/width/pass/line, waste/aggro, counter/offside, GK distribution, individual instructions, set-piece takers. | **ΛΕΙΤΟΥΡΓΕΙ η αποθήκευση· ΜΕΡΙΚΩΣ η επίδραση** | Η μηχανή διαβάζει ment/tempo/press/line/pass/counter/offside/aggro/waste. **Δεν διαβάζει width, mark, roles/duties, set-piece takers**· από individual μόνο `shoot`, `run`, `stay`. Το `c2:mark` αποθηκεύει, αλλά δεν επηρεάζει. | `tacMods()` και `pickShooter()` όπως παρατίθενται στο §6. |
| 6 | Προπόνηση | `coach2 vTraining` / `trainWeek` | Εβδομαδιαία εξέλιξη overall, φυσική, τραυματισμοί, GK boost, U19 focus, staff factors, μηνιαίο/εβδομαδιαίο μήνυμα. | **ΛΕΙΤΟΥΡΓΕΙ** μέσω κουμπιού | Υπάρχουν **δύο** `trainWeek` (γραμμές 187 και 1152). Η δεύτερη (hoisted) υπερισχύει και είναι η πλήρης. Η πρώτη είναι νεκρή. Η κλήση από `nextday` δεν φτάνει (βλ. §6.4). | Σύγκριση overall/fitness πριν-μετά, 2 κλήσεις. |
| 7 | Μεταγραφές | `coach2 vTransfers` | Λίστες στόχων/προσφορών, `bidFee`, `wageNeg`, `completeTransfer`, `acceptBid`, `rejectBid`, στάδια `open → contract/counter/withdrawn/done`, αφαίρεση από `c.balance`, όριο `v.wb`, μετακίνηση παίκτη. | **ΛΕΙΤΟΥΡΓΕΙ** | Λείπουν transfer windows, loans, installments, player interest, registration rules, AI squad reaction. | Έλεγχος ταμείου/μισθοδοσίας/roster πριν-μετά. |
| 8 | Σκάουτινγκ | `coach2 vScouting`, `assignScout`, `genReport`, `collectReport` | Ανάθεση σκάουτ, αναφορές, shortlist, αξιολόγηση. | **ΛΕΙΤΟΥΡΓΕΙ βασικά** | Δεν υπάρχει fog-of-war/σφάλμα εκτίμησης, κόστος ανάθεσης, χρονική διάρκεια ή αντίπαλη πληροφορία. | Δημιουργία ανάθεσης → αναφορά. |
| 9 | Πρόγραμμα | `coach3 vFixtures3` | Πρόγραμμα σεζόν/αγωνιστικές, αποτελέσματα/επόμενοι αγώνες. | **ΛΕΙΤΟΥΡΓΕΙ** | Πρέπει να ταυτίζεται με `season.round`, bye handling. | Μετά από προσομοίωση αγώνα. |
| 10 | Βαθμολογία | `coach3 vTable3` | Πίνακας από season state. | **ΛΕΙΤΟΥΡΓΕΙ** | Ισοβαθμίες/κριτήρια, ενημέρωση μετά από κάθε αγώνα. | Μετά από αποτέλεσμα. |
| 11 | Προσωπικό | `coach2 vStaff`, `hireCand`, `fireStaff` | Ρόλοι staff, υποψήφιοι, πρόσληψη με 4-week wage cost, απόλυση, effects σε training/medical/youth. | **ΛΕΙΤΟΥΡΓΕΙ** | Δεν υπάρχουν συμβόλαια/λήξη, courses, ειδικές ικανότητες, αγορά/πώληση προσωπικού. | Πρόσληψη → έλεγχος μισθών/εμφάνισης σε trainWeek. |
| 12 | Ακαδημία | `coach2 vYouth`, `promoteYouth`, `youthIntake` | U19 squad, intake, προώθηση, ανάπτυξη μέσω προπόνησης. | **ΛΕΙΤΟΥΡΓΕΙ βασικά** | Δεν υπάρχουν ηλικιακές ομάδες, δάνεια, scouting δικτύου, φιλοσοφία ακαδημίας. | Intake → promote → έλεγχος roster. |
| 13 | Ιατρικό | `coach2 vMedical`, `medTreat`, `medRush`, `medRest` | Λίστα τραυματισμών, θεραπεία, rush/rest, επίδραση σε fitness/availability. | **ΛΕΙΤΟΥΡΓΕΙ βασικά** | Δεν υπάρχουν είδη τραυματισμού, υποτροπές, risk/recovery curve, επιστροφή σε αγώνα. | Τραυματισμός → θεραπεία → επιστροφή. |
| 14 | Οικονομικά | `coach2 vFinances`, `finCalc` | Ταμείο, μισθοδοσία, έσοδα/έξοδα, projections. | **ΜΕΡΙΚΩΣ** | Δεν είναι πλήρες ledger/cash-flow, sponsors/TV/prize money, FFP-like έλεγχος, εβδομαδιαία ροή. | Σύγκριση `finCalc` με πραγματικές μεταβολές. |
| 15 | Διοίκηση | `coach2 vBoard`, `askBoard`, `makeObj` | Confidence, μέλη συμβουλίου με derived levels, στόχοι σεζόν, αιτήματα (grant/wage/training/youth/stadium), log. | **ΜΕΡΙΚΩΣ** | Κάποια στόχοι εμφανίζονται ως «σε τροχιά»/σταθερά (π.χ. κύπελλο «αναμένεται κλήρωση»), χωρίς πλήρη υπολογισμό προόδου. | Έλεγχος κάθε request και confidence. |
| 16 | Editor | `coach2 vEditor`, `vEditorClub`, `vEditorPlayer`, `FL_C2x` | Επεξεργασία attributes/θέσης/ηλικίας/νούμερο/δυναμικού/μισθού/αξίας, club reputation/capacity/levels/balance, reset, edits map. | **ΛΕΙΤΟΥΡΓΕΙ** | Πολύ ισχυρό, χωρίς audit/undo πέρα από individual/club reset, χωρίς validation σε όλα τα πεδία, χωρίς ένδειξη provenance. | Αλλαγή → αποθήκευση → reload → έλεγχος όλων των roles. |
| 17 | Ρυθμίσεις (κοινή) | `app.js settingsHtml` | Γλώσσα ΕΛ/EN/DE/ES, νόμισμα EUR/GBP/USD, music/sfx. | **ΜΕΡΙΚΩΣ** | Αποθηκεύονται στο `S.settings`· δεν υπάρχει πλήρης εφαρμογή μετάφρασης/μετατροπής παντού. | Αλλαγή → reload → έλεγχος label/νομίσματος. |

> Σημείωση: ο πίνακας έχει 17 γραμμές γιατί το «Παίκτης» είναι detail view και οι «Ρυθμίσεις» είναι κοινή καρτέλα. Οι 16 rail tabs του coach παραμένουν όπως ορίζονται στο `TABS.coach`.

---

## 6. Cross-cutting συστήματα

### 6.1 Μηχανή αγώνα (coach3)

**Τι κάνει σήμερα:** `startMatch` δημιουργεί match object με `minute`, `score`, `stats`, `events`, `myIds`, `oppIds`, `ps` (player stats), `subsUsed`, `boost`, `decisionAt`, `decision`. Το `simMinute` υπολογίζει team strengths από attributes, fitness/morale, εφαρμόζει `tacMods`, παράγει possession, φάουλ/κάρτες, ευκαιρίες. Το `simChance` παράγει shots/xG-like `q`, goal/save/miss/corner. Υπάρχουν `chooseDecision`, `advanceTo`, `doSub`, `finishMatch`, report.

**Απόφαση:** **ΛΕΙΤΟΥΡΓΕΙ** ως πλήρες βασικό match loop. Δεν είναι ακόμη FM-level simulated phase model· είναι stochastic minute model με χρήσιμα inputs. Είναι κατάλληλο ως baseline και πρέπει να αντικατασταθεί/επεκταθεί με calibrated engine v2, όχι να πεταχτεί.

**Ρητά ευρήματα:**

- Το `tacMods(v)` χρησιμοποιεί: `ment`, `tempo`, `press`, `line`, `pass`, `counter`, `offside`, `aggro`, `waste`.
- **Δεν χρησιμοποιεί:** `width`, `mark`, `roles`, `duties`, `cap/pk/fk/cor`.
- Στο `pickShooter`, από τα individual instructions χρησιμοποιούνται μόνο `shoot`, `run`, `stay`. Τα `width`, `cut`, `cross`, `pass`, `tk` δεν διαβάζονται.
- Το «Πρόσωπο με πρόσωπο» και το «Πλάτος» είναι visible controls χωρίς αποτέλεσμα μηχανής.
- Ρόλοι/καθήκοντα και εκτελεστές στατικών είναι UI state χωρίς μηχανική επίδραση σήμερα.

### 6.2 Τακτική αποθήκευση

Το `FL_M3.set` αποθηκεύει `role`, `duty`, `xi`, `tempo/press/width/pass/line`, `waste`, `aggro`, `cap/pk/fk/cor`. Το `FL_M3.pi` αποθηκεύει individual ανά player id. Το `c2:mark` φτάνει στο `actOld` και θέτει `v.mark`. Άρα **η αποθήκευση είναι πραγματική**· το κενό είναι στην κατανάλωση από το engine.

### 6.3 Σχέσεις state

- `S.c2.formation/xi/roles/duties` είναι η πηγή για το `vTactics3`.
- `S.c2.season.rounds/round` είναι η πηγή για fixtures/table/home.
- `S.c2.match` είναι το ενεργό παιχνίδι· `S.c2.lastMatch` είναι η τελευταία αναφορά.
- `S.c2.injuries` είναι map player→injury object· χρησιμοποιείται από medical/training και ίσως από διαθεσιμότητα.
- `S.coach` (legacy) μένει στο state· δεν πρέπει να διαγραφεί σε migration χωρίς fallback.

### 6.4 Ημερολόγιο και «Επόμενο»

Το `nextday.js`:

- αυξάνει `S.date` κατά 1 ημέρα,
- καλεί `coachDay(w)` την Δευτέρα (`w===0`) με `window.FL_COACH_V2.act('trainweek',null)`,
- αλλιώς αυξάνει fitness +1 σε διαθέσιμους παίκτες,
- για Πρόεδρο προσθέτει έσοδα εισιτηρίων,
- κάνει `B.save(); B.render(); patch();`.

**Εύρημα:** επειδή το `coach3` έχει αντικαταστήσει το `FL_COACH_V2.act` με συνάρτηση που επιστρέφει πάντα `false`, η κλήση `'trainweek'` δεν φτάνει ποτέ στο `coach2`. Άρα:

- το κουμπί «Ολοκλήρωση προπόνησης εβδομάδας» (c2 listener) **δουλεύει**,
- η αυτόματη Δευτέρα του «Επόμενο» **δεν κάνει προπόνηση**, μόνο περνάει η ημερομηνία και +1 fitness στις άλλες μέρες.

Αυτό είναι **P1 mis-wire** γιατί ο χρόνος και η προπόνηση αποκλίνουν.

### 6.5 Άλλοι ρόλοι (προκαταρκτικό, βάσει app.js)

| Ρόλος | Tabs | Εκτίμηση |
|---|---|---|
| Πρόεδρος | desk, squad, transfers, academy, stadium, facilities, finances, sponsors, staff, league, club, settings | **ΜΕΡΙΚΩΣ–ΛΕΙΤΟΥΡΓΕΙ** σε βασικά οικονομικά/εγκαταστάσεις/χορηγούς· λιγότερο βαθύ από coach. |
| Διαιτητής | career, match, laws, profile, settings | **ΜΕΡΙΚΩΣ**: mini-game κλήσεων/καρτών/VAR, career progression· περιορισμένο βάθος. |
| Ατζέντης | dash, clients, scout, transfers, finance, staff, world, settings | **ΜΕΡΙΚΩΣ–ΛΕΙΤΟΥΡΓΕΙ**: clients/scouting/negotiation/finance. |
| Παίκτης | overview, training, transfers, relations, lifestyle, matches, stats, settings | **ΜΕΡΙΚΩΣ**: προσωπική καριέρα, σχέσεις, lifestyle, stats· ρηχότερο από coach. |

Οι υπόλοιποι ρόλοι δεν είναι στόχος της πρώτης φάσης, αλλά **δεν πρέπει να σπάσουν** από αλλαγές στο `FL_BRIDGE`, στο `S` ή στα IDs.

---

## 7. Τι λείπει για να χαρακτηριστεί «full FM-inspired»

### 7.1 Θεμελιώδη κενά

1. **Πραγματικό data layer & provenance:** δεν υπάρχει διάκριση real/imported/generated σε επίπεδο record.
2. **Transfer market realism:** παράθυρα, AI offers, loans, installments, player terms, registration.
3. **Tactical semantics:** ρόλοι/καθήκοντα/πλάτος/μαρκάρισμα/στατικές δεν επηρεάζουν σήμερα.
4. **Match engine depth:** δεν υπάρχουν φάσεις/ζώνες, ατομικές ενέργειες, πίεση, fatigue ανά λεπτό, τραυματισμοί εντός αγώνα, τιμωρίες, xG breakdown.
5. **Career layer:** δεν υπάρχει manager profile/contract/reputation/ιστορικό, board objectives με πλήρη πρόοδο, αξιολόγηση, απόλυση/νέα δουλειά.
6. **News/inbox event-driven:** στατικά μηνύματα.
7. **Οικονομικό σύστημα:** όχι πλήρες ledger/προϋπολογισμός/FFP.
8. **Tests & versioning:** δεν υπάρχουν automated tests, save migrations, fixtures.

### 7.2 Τι ΔΕΝ πρέπει να γίνει

- Να μη θεωρηθεί ότι ένα κουμπί = feature.
- Να μη χρησιμοποιηθούν μη-αδειοδοτημένα datasets ή scraping.
- Να μη μετονομαστούν/διαγραφούν IDs, `S.c2` πεδία ή το `localStorage` key.
- Να μη γίνει «big bang» rewrite του coach2/coach3 χωρίς fallback.

---

## 8. Defect list — προτεραιότητα πριν από features

| ID | Σοβαρότητα | Εύρημα | Απόδειξη | Απαιτούμενη ενέργεια (μετά την έγκριση) | Test |
|---|---|---|---|---|---|
| D-01 | **P1** | `nextday` δεν εκτελεί εβδομαδιαία προπόνηση | `coach3` wrapper `act:function(){return false;}` · `nextday coachDay` καλεί `FL_COACH_V2.act('trainweek')` | Επαναφορά delegation (`PREV.act`) ή χρήση εσωτερικού `FL_COACH3`/exposed action· όχι αλλαγή UI | Προσομοίωση 2 Δευτέρων → `v.week` +2, overall/fitness/lastTrain αλλάζουν. |
| D-02 | P2 | Δύο `trainWeek` στο `coach2.js` (γρ. 187 & 1152) | grep/line numbers | Αφαίρεση νεκρής πρώτης· μία πηγή αλήθειας | Στατικό test μοναδικότητας ονόματος. |
| D-03 | **P1** | Τακτικά πεδία χωρίς επίδραση | `tacMods` / `pickShooter` / `vTactics3` | Σύνδεση width/mark/roles/duties/set-pieces/PI με engine v2· μέχρι τότε ένδειξη «προεπισκόπηση» ή αφαίρεση επίδρασης | A/B Monte Carlo ανά οδηγία. |
| D-04 | P1 | Player σεζόν/συμβόλαιο = hash-generated | `vPlayer` `hh = FL_World.hash(...)`, `apps`, `goals`, `exp` | Αντικατάσταση με πραγματικά `match_player_stats`/contracts· generated tags όπου ισχύει | Σύγκριση μετά από αγώνα. |
| D-05 | P1 | Inbox στατικό | `vInbox` σταθερός πίνακας | Event-driven news service | Νέο τραυματισμός/μεταγραφή → μήνυμα. |
| D-06 | P2 | Οικονομικά/στόχοι διοίκησης μερικοί | `vBoard`, `finCalc` | Πλήρες ledger + objective evaluators | Μηνιαίο reconciliation. |
| D-07 | P2 | UI σύγχυση έκδοσης/ρόλων | `renderSplash` λέει 3.3 / FIVE ROLES, title world/ index 3.4 | Ενιαίο version string από config | Visual/string snapshot. |
| D-08 | P2 | Legacy assets/leftovers | root index, rebuild/, v2–v8, `zz_test.txt` | Archive/cleanup με χωριστό commit και ενημέρωση README | repo tree assertion. |
| D-09 | P2 | Καμία αυτόματη προστασία save | `save()` try/catch σιωπηλό | Export/import save, schema version, migration tests | Fixture save v1→v2. |

---

## 9. Guardrails συμβατότητας

1. **Save:** key `fl_ultimate_v1` παραμένει. Κάθε αλλαγή γίνεται additive. Πριν από migration, export snapshot και migration test με fixture που μοιάζει με πραγματικό `S.c2`.
2. **IDs:** player/club/league/country IDs δεν αλλάζουν. Τυχόν νέο ID σύστημα γίνεται alias.
3. **Modules:** πρώτα additive wrappers (όπως `coach3`), μετά εσωτερικό refactor. Κανένα module δεν σβήνει πριν περάσουν τα role regression tests.
4. **Data:** κανένα dataset δεν μπαίνει στον κώδικα χωρίς source/licence/provenance record.
5. **UI:** κάθε κουμπί πρέπει να έχει ένα contract: `state → handler → engine → observable effect → test`.

---

## 10. Πρώτο ορόσημο μετά την έγκριση

**Stage 0 — Stabilization & evidence baseline (χωρίς νέα features):**

- D-01, D-02, D-04, D-05 πρώτα, με tests.
- Δημιουργία test fixtures από υπάρχον state.
- Καταγραφή baseline simulation distributions (γκολ/σουτ/κάρτες/τραυματισμοί) πριν από engine v2.
- Απόφαση για κάθε D-03 πεδίο: «μπαίνει στο engine v2» ή «κρύβεται προσωρινά».

**Κριτήριο εξόδου:** κανένα γνωστό mis-wire στα κρίσιμα loops· ένας πλήρης κύκλος προπόνησης-αγώνα-αποτελέσματος-αποθήκευσης-επαναφόρτωσης περνά χωρίς απώλεια state.
