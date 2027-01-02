# Football Legacy — Stage 5.2 · 2D Match Centre UI πάνω από το FLMatch2

Ημερομηνία: 2027-01-02

## Τι μπήκε
- Νέο `world/ui/match_centre_ui.js` (`window.FLMatchCentreUI`, v1): παρουσίαση μόνο, χωρίς λογική μηχανής.
  - `recordFor(homeId, awayId, opts)`: φτιάχνει ντετερμινιστικό record `FLMatch2` από τα πραγματικά ρόστερ SENIOR δύο συλλόγων του κοινού κόσμου (seed από clubs/round/ρόλο).
  - `shotMapSVG(rec)`: γήπεδο 105×68 σε SVG (σκούρο πράσινο #12372A, γραμμές Ivory #F6F7EB), ένας κύκλος ανά σουτ στη συντεταγμένη του record, μέγεθος κύκλου = xG, χρώμα ανά έκβαση (Γκολ #B1CF5F, Απόκρουση #FACC15, Μπλοκ #94A3B8, Άστοχο #FB7185). Τα σουτ της φιλοξενούμενης ομάδας καθρεφτίζονται στο αριστερό τέρμα (x→105−x, y→68−y). Στα γκολ εμφανίζεται λεπτό.
  - `statsHTML`: 9 γραμμές σύγκρισης (Γκολ, xG, Σουτ, Στην εστία, Κατοχή %, Κόρνερ, Φάουλ, Κίτρινες, Κόκκινες), με highlight στον νικητή.
  - `momentumHTML`: 6 μπλοκ × 15 λεπτά, μπάρες εκατέρωθεν του κέντρου, τιμή −100…+100.
  - `timelineHTML`: όλα τα events του αγώνα (σέντρα, γκολ, αποκρούσεις, μπλοκ, άστοχα, κάρτες, κόρνερ) με λεπτό.
  - `renderPanel(rec, opts)`: πλήρες `<section class="panel mcentre" data-engine="FLMatch2">` με σκορ, αγωνιστική, seed, και `esc()` σε κάθε όνομα/κείμενο.
- `world/app.js`: στο `render()`, μετά το `FLMarketUI.extend`, καλείται `FLMatchCentreUI.extend(role, tab, body)` μέσα σε try/catch. Cache `app.js?v=18`.
- `world/index.html`: φορτώνει `ui/match_centre_ui.js?v=1` τελευταίο· `fm.css?v=3`.
- `world/fm.css`: στυλ `.mcentre` (Evergreen #012806 φόντο, πράσινο περίγραμμα #1B512D, Ivory κείμενο, Yellow Green σκορ), responsive μονή στήλη κάτω από 820px.
- Θεματοδοσία: το 2D Match Centre εμφανίζεται (α) στην αναφορά αγώνα του προπονητή (`m3view==='report'` με `lastMatch`) για το ίδιο ζευγάρι, και (β) στον διαιτητή στο tab «Επόμενος αγώνας» όταν ο αγώνας έχει τελειώσει (`S.ref.match.done`). Στον διαιτητή το seed είναι `referee|<matchId>`, στον προπονητή `coach|<clubId>|<round>|<side>`.
- Καμία αλλαγή στη μηχανή FLMatch2 ή στα υπάρχοντα δεδομένα· όλα τα υπόλοιπα panels μένουν όπως ήταν (το extend επιστρέφει το html αναλλοίωτο όταν δεν ισχύει η συνθήκη).

## Σημείωση για τα σκορ
Το παλιό match flow του προπονητή (`coach3.js`) και ο διαιτητής κρατούν τα δικά τους αποτελέσματα. Το panel είναι ρητά «2D Match Centre · FLMatch2 v2» με δικό του seed και δικό του σκορ πάνω στο ίδιο ζευγάρι· δεν αντικαθιστά ακόμη την παλιά μηχανή στην αναφορά. Η ενοποίηση (μία μηχανή, ένα record παντού) μένει για επόμενο στάδιο.

## Δοκιμές
- Νέο `tests/match_centre_ui.test.js`: 8 tests — φόρτωση/σειρά script, ντετερμινισμός recordFor, ένα marker ανά σουτ + καθρέφτισμα φιλοξενούμενης + χρώματα έκβασης, 6 μπλοκ momentum, πλήθος events/γραμμών, escaping HTML ονομάτων, εμφάνιση σε coach report και σε referee done state, πλήρες `B.render()` με το panel μέσα.
- `tests/stage5_polish.test.js`: ενημερώθηκαν τα cache-busting asserts στα τρέχοντα (world.js?v=3, fm.css?v=3, app.js?v=18).
- Σύνολο: **17 suites, 144/144 tests**.

## Εκκρεμότητες
- F2: μοναδικά ονόματα παικτών σε όλο τον κόσμο (το Stage 5 έδειξε 30 γραμμές / 27 μοναδικά ονόματα στην ενιαία αγορά).
- Ενοποίηση παλιάς μηχανής προπονητή με FLMatch2 και εμφάνιση ίδιου σκορ στο Match Centre.
- Πρόεδρος/σκάουτερ να παίρνουν το ίδιο record.
