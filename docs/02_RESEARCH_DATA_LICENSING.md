# Football Legacy — Research, Dataset & Licensing Report

**Ημερομηνία έρευνας:** 28 Δεκεμβρίου 2026  
**Σκοπός:** να καθοριστεί τι δεδομένα μπορούν να χρησιμοποιηθούν νόμιμα και τεχνικά, με ποια μορφή και με ποιες προϋποθέσεις, πριν από τον σχεδιασμό βάσης και import pipeline.  
**Σημείωση:** τα παρακάτω είναι σύνοψη δημόσιων όρων/αδειών και δεν αποτελούν νομική συμβουλή. Οι όροι μπορεί να αλλάξουν· πριν από commercial release απαιτείται επανέλεγχος και, όπου χρειάζεται, γραπτή άδεια.

---

## 1. Πολιτική δεδομένων του project

1. **Καμία μη τεκμηριωμένη ιδιωτική API.** Μόνο δημόσια τεκμηριωμένα endpoints ή αρχεία.
2. **Καμία αυτόματη εξαγωγή από sites που το απαγορεύουν** (Transfermarkt, Sofascore, Understat, FBref κ.λπ.).
3. **Καμία αποθήκευση API keys στο frontend.** Το frontend δεν μιλά απευθείας σε live παρόχους· τα δεδομένα περνούν από ελεγχόμενο offline/build-time import και καταλήγουν σε versioned static data pack.
4. **Provenance σε κάθε record/πεδίο.** Ένα dataset μπορεί να είναι ανοιχτό· αυτό δεν σημαίνει ότι όλα τα πεδία είναι αληθινά ή ότι επιτρέπεται κάθε χρήση.
5. **Διαχωρισμός ταυτότητας και ικανότητας.** Ονόματα/χώρες/σύλλογοι/αγώνες μπορούν να είναι πραγματικά όπου επιτρέπεται. Ικανότητες παικτών, μισθοί, αξίες, συμβόλαια, τραυματισμοί και board/finance δεδομένα που δεν έχουν άδεια δημιουργούνται από **original simulation model** και σημαίνονται `GENERATED`/`ESTIMATED`.

---

## 2. Πίνακας πηγών (source directory)

### 2.1 Εγκεκριμένες / χρήσιμες πηγές

| # | Πηγή | Τι δίνει | Πρόσβαση / format | Άδεια | Επιτρεπτή χρήση στο project | Απόφαση |
|---:|---|---|---|---|---|---|
| 1 | **OpenFootball** (`github.com/openfootball/*`, ειδικά `football.json`, `world`, `europe`, `england`) | Fixtures/results ανδρικών πρωταθλημάτων, δομή αγώνων, μερικές σεζόν 2010/11–2026/27· όχι πλήρη player attributes | Δημόσια GitHub αρχεία, JSON/Football.TXT, χωρίς key | **CC0 1.0** (public domain) | Μπορεί να χρησιμοποιηθεί ακόμη και εμπορικά· καλή πηγή για fixtures/results και seed ονομάτων | **CORE — ναι** |
| 2 | **football.json** (τμήμα του OpenFootball) | JSON αποτελέσματα/πρόγραμμα top ευρωπαϊκών πρωταθλημάτων, ενημερώνεται περίπου καθημερινά (απόφαση upstream) | GitHub JSON, χωρίς key | **CC0 1.0** | Ίδια χρήση | **CORE — ναι** |
| 3 | **footballcsv** (`github.com/footballcsv/*`, π.χ. england, world) | CSV αποτελέσματα Αγγλίας/Ισπανίας/Γερμανίας/Αυστρίας/MLS/Βραζιλίας κ.ά. | GitHub CSV | **CC0 1.0** | Historical results & cross-check | **CORE — ναι** |
| 4 | **Wikidata** | Χώρες, ISO codes, πρόσωπα, σύλλογοι, στάδια, ημερομηνίες, κάποια affiliations | SPARQL/REST/dumps, χωρίς key | **CC0** για structured data στους κύριους/Property/Lexeme namespaces· εικόνες/κείμενα άλλων namespaces έχουν άλλες άδειες | Ιδανική για verified metadata (ονόματα, ISO, stadium, country) με QIDs· όχι για attributes | **CORE — ναι (μόνο structured data)** |
| 5 | **football-data.org** | Fixtures, results, tables, teams/squads (paid tiers), scorers, lineups (paid) | REST v4 API, `X-Auth-Token`· free: 12 competitions, delayed scores, 10 calls/min· χωρίς key μόνο areas/competition list, 100 req/24h | **football-data.org General Terms & Conditions**· attribution: «Football data provided by the Football-Data.org API»· ένα key ανά application/domain· μετά από ακύρωση συνδρομής δεν επιτρέπεται να εμφανίζεται η data· logos/photos όχι καλυμμένα | Επιτρέπεται με όρους. Για public GitHub Pages: **δεν** βάζουμε key frontend· offline import από server/build με δικό μας key ή χρήση μόνο σε build environment. Το δωρεάν tier είναι delayed και 12 competitions. | **ΕΓΚΡΙΣΗ ΥΠΟ ΟΡΟΥΣ — offline import μόνο** |
| 6 | **OpenLigaDB** | Γερμανικά πρωταθλήματα/κύπελλα και ό,τι καλύπτουν οι shortcuts· αποτελέσματα/γκολ/ομάδες/στάδια | REST JSON, χωρίς key· `getmatchdata` κ.ά. | **ODbL 1.0**: attribution «Data from OpenLigaDB (www.openligadb.de), licensed under ODbL 1.0», share-alike αν διανέμεται τροποποιημένη βάση, όχι τεχνικοί περιορισμοί· logos εκτός άδειας | Επιτρέπεται. Χρειάζεται προσοχή στο share-alike αν φτιάξουμε δημόσια τροποποιημένη βάση· credit στο app/docs. | **ΕΓΚΡΙΣΗ ΥΠΟ ΟΡΟΥΣ — offline import + attribution** |
| 7 | **schochastics/football-data** | ~1,237,935 αγώνες, 207 top domestic leagues + 20 διεθνή τουρνουά, 1888–2023, parquet | GitHub download | **ODC-By 1.0** (Open Data Commons Attribution) | Επιτρέπεται με attribution· καλό για historical results/coverage | **ΕΓΚΡΙΣΗ — attribution** |
| 8 | **England-football-results** (seanelvidge) | Αγγλικά league results 1888–2026/11/29 (~212,955 αγώνες), point deductions, name changes | GitHub CSV/parquet/sqlite | **CC BY 4.0** (original contributions)· τρίτα δικαιώματα διατηρούνται | Χρήσιμο για historical England· attribution | **ΕΓΚΡΙΣΗ — attribution** |
| 9 | **martj42/international_results** (Kaggle/GitHub) | ~49,000+ διεθνείς αγώνες ανδρών 1872–2026, σκορ, διοργάνωση, ουδέτερη έδρα | CSV | **CC0 1.0** | Historical international results | **ΕΓΚΡΙΣΗ — ναι** |
| 10 | **Wyscout public dataset** | 1,941 αγώνες event data: top-5 Ευρώπης 2017/18, World Cup 2018, Euro 2016 | Figshare αρχεία | Αναφέρεται ως **CC BY 4.0** σε δημόσιες συλλογές· να επαληθευτεί το αρχείο άδειας πριν χρήση | Μόνο έρευνα/calibration, όχι να μπει ως «πραγματική» player ability· μεγάλος όγκος | **RESEARCH ONLY — με επαλήθευση άδειας** |
| 11 | **Football Charts open dataset** | 76,991 αγώνες, 92 leagues, ημ/νία/γκολ, 2023-02–2026-07 | Zenodo CSV | **CC BY 4.0** | Εναλλακτικό historical dataset με attribution | **ΕΓΚΡΙΣΗ — attribution** |

### 2.2 Πηγές μόνο για έρευνα / calibration (όχι production data)

| Πηγή | Τι δίνει | Άδεια / περιορισμός | Απόφαση |
|---|---|---|---|
| **StatsBomb Open Data** (`hudl/open-data`) | Πλήρη event data (πάσες, σουτ, xG, carries, pressure, 360 freeze frames) για επιλεγμένα competitions/seasons | **StatsBomb Public Data User Agreement** (8 Sep 2023): research/analysis, **όχι commercial exploitation**, όχι redistribution/ reproduction raw data σε τρίτους· attribution «Data: StatsBomb» + logo σε δημοσιευμένη ανάλυση | **RESEARCH ONLY**. Μπορούμε να μελετήσουμε κατανομές/calibration offline και να γράψουμε original κώδικα· **δεν** ανεβάζουμε raw files ή derived dataset. |
| **Metrica Sports Sample Data** | 3 anonymized παιχνίδια με synchronised tracking + event data | Το repo **δεν έχει license file**· README ζητά acknowledgement αν χρησιμοποιηθεί δημόσια· anonymized | **RESEARCH ONLY / προαιρετικό**. Όχι υιοθέτηση ως δεδομένα παιχνιδιού χωρίς γραπτή διευκρίνιση. |
| **SoccerNet** | Video benchmarks, action spotting, labels/features | **NDA-gated** για προστατευμένα video, academic/non-commercial, όχι redistribution· labels κάποιων tasks public | **ΟΧΙ για το project**. Δεν χρειάζεται για management sim. |
| **socceraction** | Python library: SPADL, VAEP, xT | **MIT license** — κώδικας μόνο· τα datasets που φορτώνει έχουν τη δική τους άδεια | **ΕΡΓΑΛΕΙΟ/ΑΝΑΦΟΡΑ**, όχι πηγή δεδομένων. |

### 2.3 Απαγορευμένες / μη ασφαλείς πηγές

| Πηγή | Γιατί όχι | Απόφαση |
|---|---|---|
| **Transfermarkt** | Terms of Use §11.1: απαγορεύεται bots/spiders/screen scraping/automated access και χρήση για AI training· databases rights reserved | **ΑΠΑΓΟΡΕΥΜΕΝΟ** — καμία αυτόματη εξαγωγή |
| **Sofascore** | Δεν υπάρχει επίσημο public data API· εσωτερικά `/api/v1/` undocumented· Terms (23 Oct 2026) §2.2 personal non-commercial, §2.8 database protection, §2.9 automated/scraping prohibited | **ΑΠΑΓΟΡΕΥΜΕΝΟ** |
| **Understat** | robots.txt `User-agent: * / Disallow: /` (observed 29 Oct 2026)· χωρίς open licence/API | **ΑΠΑΓΟΡΕΥΜΕΝΟ για automated access** |
| **FBref / Sports Reference** | Terms (updated 19 May 2023) απαγορεύουν automated access που βλάπτει, δημιουργία ανταγωνιστικής database, χρήση για AI training/fine-tuning/prompting· data είναι Opta-licensed | **ΑΠΑΓΟΡΕΥΜΕΝΟ** |
| **football-data.co.uk** free CSV | Fair data usage (updated 24/12/26): private personal betting/academic research only· όχι commercial, όχι AI data-training products, όχι bots/scrapers· μέγιστο light automated 2×/week μόνο για προσωπική χρήση | **ΑΠΑΓΟΡΕΥΜΕΝΟ για το προϊόν/AI pipeline**. Αν ποτέ χρειαστεί, μόνο χειροκίνητη προσωπική έρευνα εκτός production. |
| **ClubElo** | About ζητά citation για χρήση calculations/rankings· terms δεν έχουν σαφή live commercial grant· reports αναφέρουν auth/αστάθεια/αλλαγές API το 2026 | **ΧΡΗΣΗ ΜΕ ΕΠΙΦΥΛΑΞΗ / ΟΧΙ αυτόματο**. Αν χρειαστεί Elo, αρχικά δικό μας υπολογισμένο από επιτρεπτά results. |
| **EA SPORTS FC ratings** (Kaggle re-uploads κ.λπ.) | Τα ratings/attributes και trademarks ανήκουν στην EA/τους κατόχους· ένα Kaggle «CC0» re-upload δεν μεταβιβάζει δικαιώματα της EA | **ΑΠΑΓΟΡΕΥΜΕΝΟ** για real player ability. Χρησιμοποιούμε original generated model. |
| **engsoccerdata** | Αναφέρεται GPL (≥2) και «free for non-commercial use»· έχει και τρίτα δικαιώματα | **RESEARCH ONLY εκτός αν εγκριθεί νομικά**· προτίμηση σε CC0/CC-BY sources |
| **ESPN public endpoints** | Μη τεκμηριωμένα· reports 403/custom UA restrictions· παραβίαση terms πιθανή | **ΟΧΙ** |

---

## 3. Dataset availability matrix (τι θέλουμε vs τι υπάρχει)

| Οντότητα / πεδίο | Διαθέσιμο άδειο source | Ποιότητα | Κενό / σχέδιο |
|---|---|---|---|
| Ήπειροι / χώρες / ISO / σημαίες | Wikidata (CC0), seed NAME_POOLS | Υψηλή | Σημαίες: χρησιμοποιούμε emoji ή original assets· όχι copyrighted logos |
| Πρωταθλήματα / διοργανώσεις / σεζόν | OpenFootball, football-data.org, Wikidata | Καλή–υψηλή | Κάλυψη εκτός top leagues περιορισμένη· για 495 leagues θα μείνουν generated/estimated δομές |
| Σύλλογοι / ονόματα / χώρα / league | Wikidata, OpenFootball, football-data.org | Καλή | 8,689 clubs δεν θα έχουν όλα πλήρη verified metadata· ό,τι λείπει `GENERATED` |
| Στάδια / χωρητικότητα / πόλη | Wikidata (μερική), football-data.org | Μερική | Πολλές χωρητικότητες θα είναι `ESTIMATED` ή generated· να σημανθούν |
| Πρόγραμμα / fixtures | OpenFootball (top leagues), football-data.org (12 free) | Καλή για συγκεκριμένα πρωταθλήματα | Για παγκόσμια κλίμακα: generated schedule με βάση league size· πραγματικά fixtures μόνο όπου υπάρχει source |
| Αποτελέσματα / σκορ / ημερομηνία | OpenFootball, footballcsv, schochastics, England-football-results, martj42 | Πολύ καλή ιστορικά | 2026/27 κενά σε πολλά leagues· generated simulation για υπόλοιπα |
| Λεπτομέρειες αγώνα (σουτ, κατοχή, κάρτες) | football-data.co.uk (αλλά restricted), StatsBomb (research only), Wyscout (research), Football Charts (περιορισμένα) | Καλή μόνο research sources | Δεν μπαίνουν production χωρίς άδεια· match stats θα είναι simulated από engine |
| Ταυτότητες παικτών / ονόματα / εθνικότητα / ημερομηνία γέννησης | Wikidata (μερική), football-data.org squads (paid/free περιορισμένα) | Μερική | Πλήρες ρόστερ 8,689 clubs δεν είναι διαθέσιμο με άδεια· generated players για κάλυψη, με σαφή σήμανση |
| Player attributes / ability (1–99) | **Δεν υπάρχει άδειο, πλήρες, επίσημο dataset** | — | **Original simulation model**: deterministic generation από ηλικία, θέση, club reputation, league strength, potential curve· `GENERATED`. Καμία δήλωση ότι είναι πραγματικά EA/FM ratings |
| Potential / growth | Καμία άδεια | — | Generated με age curve και randomness· `GENERATED` |
| Μισθοί / αξίες / συμβόλαια | Καμία άδεια | — | Generated από reputation/age/ability· `ESTIMATED`/`GENERATED` |
| Μεταγραφές / fees / loans | Καμία άδεια (Transfermarkt forbidden) | — | Generated market model· `GENERATED` |
| Τραυματισμοί / διαθεσιμότητα | Καμία άδεια | — | Simulated medical model· `GENERATED` |
| Tactical roles / familiarity | Καμία εξωτερική ανάγκη | — | Original design |
| Manager/board/finance/contracts | Καμία άδεια | — | Original design |
| Event data / tracking | StatsBomb (research only), Metrica (research only), Wyscout (research, verify), SoccerNet (NDA) | Υψηλή ποιότητα αλλά restricted | Μόνο offline calibration/research· κανένα raw/derived public redistribution |

**Συμπέρασμα:** Το project μπορεί να χρησιμοποιήσει **πραγματικά ονόματα/χώρες/συλλόγους/προγράμματα/αποτελέσματα όπου υπάρχει CC0/CC-BY/ODbL/terms-compatible πηγή**, αλλά η **ατομική ικανότητα, οικονομικά, συμβόλαια, τραυματισμοί και διοικητικά** πρέπει να είναι **original simulation model**. Αυτό είναι και νομικά ασφαλές και σχεδιαστικά σωστό για ένα management sim.

---

## 4. Πρότυπο provenance

### 4.1 Tags

| Tag | Χρήση |
|---|---|
| `VERIFIED_REAL` | Γεγονός επιβεβαιωμένο από εξουσιοδοτημένη πηγή (π.χ. Wikidata/OpenFootball αποτέλεσμα) με source URL και ημερομηνία. |
| `IMPORTED_LICENSED` | Δεδομένο από πηγή με άδεια/terms και υποχρεώσεις (π.χ. football-data.org). |
| `IMPORTED_OPEN` | Δεδομένο από CC0/CC-BY/ODbL πηγή. |
| `HISTORICAL` | Ιστορικό γεγονός/σεζόν που δεν είναι τρέχουσα κατάσταση. |
| `GENERATED` | Δημιουργημένο από original μοντέλο (π.χ. attributes, οικονομικά, fixtures όπου δεν υπάρχει source). |
| `ESTIMATED` | Υπολογισμένη εκτίμηση από μοντέλο/στοιχεία (π.χ. χωρητικότητα, αξία). |
| `UNKNOWN` | Δεν υπάρχει τιμή/πηγή· να μη γεμίζει με ψεύτικη βεβαιότητα. |

### 4.2 Ελάχιστα μεταδεδομένα ανά record/field

- `provenance_tag`
- `source_id` (π.χ. `openfootball`, `wikidata`, `football-data-org`)
- `source_record_id` (QID, match id κ.λπ.)
- `source_url`
- `license`
- `retrieved_at` (ISO date)
- `valid_from` / `valid_to` (αν αφορά σεζόν)
- `confidence` (0–100, για estimated)
- `method` (π.χ. `generator_v1`, `import_openfootball_v1`)

### 4.3 Κανόνες αληθοφάνειας

- Το UI δείχνει provenance στα «Λεπτομέρειες/πηγές» ή σε info badge, ειδικά σε player attributes.
- Κανένα generated νούμερο δεν εμφανίζεται με γλώσσα «επιβεβαιωμένο».
- Τα imported facts δεν σβήνουν από generated updates.
- Το provenance αποθηκεύεται και στον seed/build και στο save state (τουλάχιστον tag/source).

---

## 5. Προτεινόμενος controlled import pipeline

1. **Source registry** (JSON/SQL) με URL, licence, terms snapshot date, επιτρεπτά πεδία, attribution κείμενο.
2. **Fetchers** εκτός frontend (Node build script ή χειροκίνητο λήψη), με User-Agent, caching, rate limit και πηγή στο repo.
3. **Normalizer**: Wikidata QID / OpenFootball team name → εσωτερικό ID με mapping table και alias handling.
4. **Validator**: schema, duplicates, referential integrity, date/season checks, source provenance.
5. **Pack builder**: βγάζει `data/world_*.json` και `manifest.json` με version/hash/licence notice.
6. **Review gate**: δείγμα 100 records + licence checklist πριν από commit.
7. **Frontend**: φορτώνει μόνο static pack· κανένα key· εμφανίζει attribution.

**Δεν** γίνεται live κλήση σε football-data.org/OpenLigaDB μέσα στη σελίδα. Ακόμη και αν αυτό ήταν τεχνικά εφικτό με CORS/keyless endpoint, η αρχιτεκτονική προτιμά cached/versioned data packs.

---

## 6. Πηγές και ημερομηνίες ελέγχου (28 Dec 2026)

- OpenFootball org & `openfootball/football.json`: https://github.com/openfootball/ , https://github.com/openfootball/football.json (CC0, 2026/27 seasons auto-updated daily).
- football-data.org API reference: https://www.football-data.org/documentation/api ; terms/pricing: https://www.football-data.org/about , https://www.football-data.org/pricing (free 12 competitions, 10 req/min, delayed scores, attribution).
- OpenLigaDB terms: https://www.openligadb.de/en/terms-of-use ; licence: https://www.openligadb.de/en/license (ODbL 1.0, terms updated 07.11.2026).
- Wikidata data access: https://www.wikidata.org/wiki/Wikidata:Data_access ; dumps licensing: https://dumps.wikimedia.org/legal.html (CC0 structured data).
- StatsBomb Open Data: https://github.com/hudl/open-data (Public Data User Agreement, licence file dated 8 Sep 2023).
- Metrica sample: https://github.com/metrica-sports/sample-data (README ζητά acknowledgement, χωρίς license file).
- SoccerNet FAQ/data: https://www.soccer-net.org/faq , https://www.soccer-net.org/data (NDA, academic/non-commercial).
- socceraction: https://github.com/ML-KULeuven/socceraction (MIT).
- FBref/Sports Reference terms: https://www.sports-reference.com/termsofuse.html (updated 19 May 2023).
- football-data.co.uk contact/fair use: https://football-data.co.uk/contact.php (updated 24/12/26).
- Transfermarkt terms §11.1: https://www.transfermarkt.com/intern/anb
- Sofascore terms: https://www.sofascore.com/terms-and-conditions (updated 23 Oct 2026).
- Understat robots: https://understat.com/robots.txt (observed 29 Oct 2026).
- ClubElo About: https://www.clubelo.com/About
- Football Charts open dataset: https://www.football-charts.com/football-results-csv (CC BY 4.0).
- England-football-results: https://github.com/seanelvidge/England-football-results (CC BY 4.0).
- schochastics/football-data: https://github.com/schochastics/football-data (ODC-By 1.0).
- martj42 international results: https://www.kaggle.com/datasets/martj42/international-football-results-from-1872-to-2017 (CC0).

---

## 7. Αποφάσεις για την επόμενη φάση

1. **Ναι:** OpenFootball/football.json, Wikidata structured, footballcsv, schochastics, England-football-results, martj42 (με τα ανάλογα attribution).
2. **Ναι υπό όρους:** football-data.org offline import με δικό μας key· OpenLigaDB offline import με ODbL notice/share-alike check.
3. **Research only:** StatsBomb Open Data, Metrica, Wyscout (μετά επαλήθευση άδειας)· κανένα bundling.
4. **Όχι:** Transfermarkt, Sofascore, Understat, FBref, football-data.co.uk, EA FC ratings, SoccerNet.
5. **Player ability:** original deterministic generator v1, με position/age/reputation/league strength και provenance `GENERATED`. Το «real» είναι μόνο ό,τι πηγάζει από επιτρεπτό source.
6. **Πρώτο data pack:** ξεκινά με metadata/Country/League/Club naming και historical results μόνο για επιλεγμένα πρωταθλήματα· το υπόλοιπο world παραμένει generated αλλά με σαφή labels.
