# Football Legacy — World Edition 4.x
## Audit & Research Pack (πριν από οποιαδήποτε αλλαγή κώδικα)

**Ημερομηνία:** 28 Δεκεμβρίου 2026  
**Κατάσταση:** Σχεδιασμός / έγκριση. Δεν έχει αλλάξει κώδικας εφαρμογής.

| Έγγραφο | Περιεχόμενο |
|---|---|
| [01_AUDIT_REPORT.md](01_AUDIT_REPORT.md) | Πλήρες repository audit: αρχεία, runtime, 16 καρτέλες προπονητή, άλλοι ρόλοι, mis-wires, defects, guardrails. |
| [02_RESEARCH_DATA_LICENSING.md](02_RESEARCH_DATA_LICENSING.md) | Πίνακας πηγών, άδειες, dataset availability matrix, provenance tags, controlled import. |
| [03_GDD_TACTICS_MATCH.md](03_GDD_TACTICS_MATCH.md) | Game Design Document, tactical specification, match engine specification. |
| [04_CAREER_PLAYER_STAFF_DB.md](04_CAREER_PLAYER_STAFF_DB.md) | Manager career spec, player/staff database design, generated model, progression. |
| [05_TECH_ARCHITECTURE_ROADMAP_TESTPLAN.md](05_TECH_ARCHITECTURE_ROADMAP_TESTPLAN.md) | Technical architecture, database outline, 15-stage roadmap, test plan. |
| [schema_v1.sql](schema_v1.sql) | Πλήρες logical SQLite schema v1. |

## Κρίσιμα ευρήματα audit (σύνοψη)

1. Ο Προπονητής 3.4 είναι η βαθύτερη λειτουργική περιοχή· οι άλλοι ρόλοι είναι πιο ρηχοί.
2. Η αυτόματη προπόνηση μέσω «Επόμενο» δεν εκτελείται (coach3 `act` επιστρέφει `false`).
3. Υπάρχει νεκρή διπλή `trainWeek`.
4. Πλάτος, μαρκάρισμα, ρόλοι/καθήκοντα, εκτελεστές στατικών και μέρος των ατομικών οδηγιών δεν διαβάζονται από τη μηχανή.
5. Το player page εμφανίζει hash-generated εμφανίσεις/συμβόλαιο αντί για πραγματικά state.
6. Inbox είναι στατικό.
7. Υπάρχουν legacy αντίγραφα/leftovers και ασυνέπειες έκδοσης.
8. Απουσιάζουν automated tests και save versioning.

## Guardrails

- Το `localStorage` key `fl_ultimate_v1`, τα player/club IDs και τα `S.c2` πεδία παραμένουν συμβατά.
- Κάθε αλλαγή γίνεται additive με migrations + fixtures.
- Καμία μη-αδειοδοτημένη πηγή· τα player attributes είναι original generated μοντέλο και σημαίνονται.
