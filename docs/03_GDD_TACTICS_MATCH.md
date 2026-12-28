# Football Legacy — World Edition 4.x
## Game Design Document (GDD) + Tactical Specification + Match Engine Specification

**Έκδοση σχεδίου:** 1.0 (28 Δεκεμβρίου 2026)  
**Σχέση με 3.4:** Το παρόν δεν αντικαθιστά τον υπάρχοντα κώδικα. Ορίζει το target design και τις απαιτήσεις για τα επόμενα 15 stages. Η 3.4 είναι το baseline που πρέπει να διατηρηθεί λειτουργικό καθώς χτίζεται το 4.x.

---

# ΜΕΡΟΣ A — GAME DESIGN DOCUMENT (GDD)

## A1. Όραμα

Το Football Legacy να γίνει ένα **FM-inspired, mobile-first, παγκόσμιο ποδοσφαιρικό management sim** που:

- παίζεται σε έναν ενιαίο κόσμο με 6 ηπείρους, 165 χώρες, 495 πρωταθλήματα, 8,689 συλλόγους, 171 κύπελλα και 165 εθνικές ομάδες,
- επιτρέπει πέντε διαφορετικές καριέρες στον ίδιο κόσμο (Προπονητής, Πρόεδρος, Διαιτητής, Ατζέντης, Παίκτης),
- έχει **πραγματικές συνέπειες**: κάθε απόφαση αλλάζει state, κάθε κουμπί έχει αποτέλεσμα, κάθε αποτέλεσμα αφήνει ίχνος στην καριέρα,
- λέει πάντα την αλήθεια για τα δεδομένα του: τι είναι πραγματικό, τι είναι imported και τι είναι generated.

**Μόνιμο μοτίβο:** «Δεν μετράει το κουμπί· μετράει η αλυσίδα `απόφαση → handler → state → μηχανή → εμφανές αποτέλεσμα → test`».

## A2. Pillars

1. **Authenticity without lies** — σωστή ποδοσφαιρική λογική, όχι ψεύτικη βεβαιότητα. Ό,τι δεν έχει άδεια είναι `GENERATED`/`ESTIMATED` και εμφανίζεται ως τέτοιο.
2. **Consequence** — προπόνηση, τακτική, μεταγραφές, οικονομικά, διοίκηση και συναισθήματα επηρεάζουν αγώνα και καριέρα.
3. **Clarity** — ο παίκτης καταλαβαίνει γιατί κέρδισε/έχασε. Το post-match report εξηγεί όχι μόνο σκορ αλλά και τι δούλεψε.
4. **Depth on demand** — γρήγορο weekly loop για mobile, βάθος σε sub-screens για όποιον θέλει.
5. **Living world** — οι υπόλοιποι σύλλογοι, παίκτες, προπονητές και αγορές κινούνται, όχι μόνο ο σύλλογος του χρήστη.

## A3. Audience / Platform

- Mobile browser (κύριο), desktop browser, GitHub Pages static hosting.
- Ελληνική γλώσσα πρώτη· αρχιτεκτονική έτοιμη για EN/DE/ES χωρίς διπλό κώδικα.
- Single-player, τοπικό save, χωρίς server. Προαιρετικά export/import save και data packs.

## A4. Core loops

### A4.1 Weekly loop (Προπονητής)

1. **Διάβασε** — inbox/news, board, finances, medical.
2. **Αποφάσισε** — training plan/focus/intensity, XI/tactics, team talk, transfers/scouting.
3. **Προπόνησε** — training week resolves: growth, fitness, injuries, morale, familiarity.
4. **Προετοιμάσου** — prematch analysis, opponent report, set pieces.
5. **Αγώνας** — match engine, in-match decisions, subs, team talk effects.
6. **Ανάλυσε** — report, player ratings, xG/possessions, board/media reaction.
7. **Προχώρησε** — ημερολόγιο, fixtures, league table, finances, news.

### A4.2 Matchday loop

- Prematch: XI validity, positional familiarity warnings, fitness, morale, opponent shape.
- During: momentum shifts, decisions (e.g. change mentality, sub, target a player), subs.
- Post: result, ratings, injuries, cards/suspensions, confidence, board/fan reaction.

### A4.3 Season loop

- League fixtures (double round-robin; byes για odd sizes), cup (phase 2), transfer windows, board objectives, youth intake, season review, promotion/relegation, new season.

### A4.4 Career loop

- Manager reputation → job offers → contract → objectives → achievements → new club/national team. Προαιρετικά μετά το 4.0.

## A5. Design rules (binding)

- **R-01 Button contract:** Κάθε interactive element έχει `data-act`, handler, state mutation, engine/consumer, observable effect, test.
- **R-02 No fake data:** Κανένα τυχαίο hash δεν εμφανίζεται ως «φετινή σεζόν» ή «συμβόλαιο». Αν είναι simulated, λέγεται simulated/generated.
- **R-03 State ownership:** Κάθε πεδίο έχει έναν ιδιοκτήτη. Τα UI components δεν γράφουν απευθείας σε ξένα modules.
- **R-04 Save safety:** Κάθε αλλαγή additive· version + migration + fixture test. Το `fl_ultimate_v1` δεν αλλάζει όνομα.
- **R-05 Role isolation:** Αλλαγές στον coach δεν σπάνε President/Referee/Agent/Player.
- **R-06 Explainability:** Το match report δίνει αιτίες (π.χ. «υψηλή πίεση → περισσότερα κλεψίματα αλλά πτώση fitness»).
- **R-07 Accessibility:** keyboard/focus, contrast, ≥44px touch targets, μη-χρωματική κωδικοποίηση.

## A6. Information architecture

Διατηρούνται τα υπάρχοντα tab IDs: `home, inbox, squad, tactics, training, transfers, scouting, fixtures, table, staff, youth, medical, finances, board, editor, settings`.

Προτεινόμενες προσθήκες ως subviews (όχι νέα βασικά tabs αρχικά):

- `squad → player`: Overview / Attributes / Contract / Season stats / Development / Medical / Match history.
- `tactics → set pieces`, `tactics → roles guide`, `tactics → familiarity`.
- `transfers → windows`, `shortlist`, `offers`, `loans`.
- `board → objectives`, `confidence`, `requests`, `history`.
- `home → news dashboard`, `next match`, `training summary`.

## A7. Progression & balance

- Club reputation 1–99, league coefficient, financial power.
- Player ability: current ability (CA-like) 1–99, potential 1–99, age curve. Generated αρχικά.
- Manager reputation: από αποτελέσματα, στόχους, τίτλους, stability.
- Board confidence: multi-dimensional (results, finances, youth, discipline, transfers), όχι ένα ενιαίο τυχαίο νούμερο.
- Difficulty: επηρεάζεται από club reputation, board patience, transfer budget, injury severity. Όχι cheat bonuses στο engine χωρίς ένδειξη.

## A8. Target metrics (calibration goals, όχι ισχυρισμοί πραγματικών δεδομένων)

- Γκολ/αγώνα: **2.5–3.0**.
- Ποσοστά αποτελεσμάτων: εντός **43–47%**, ισοπαλία **24–28%**, εκτός **29–33%**.
- Σουτ/ομάδα: **10–15**, shots on target **3.5–5.5**, conversion **10–13%**.
- Κίτρινες: **3.5–4.5**/αγώνα, κόκκινες **0.15–0.30**.
- Τραυματισμοί: **0.2–0.4**/αγώνα (χωρίς να υπολογίζεται ξεχωριστά η προπόνηση).
- Αλλαγές: συνήθως 3–5/ομάδα, όχι 0.
- Τα παραπάνω είναι **στόχοι calibrage**. Να επιβεβαιωθούν με Monte Carlo tests, όχι με «αίσθηση».

## A9. Out of scope για πρώτη έκδοση 4.x

- Multiplayer/online leagues.
- Live real-world sync μέσα στο frontend.
- 3D match visuals.
- Πλήρες scouting δίκτυο με ανθρώπινους σκάουτ ανά χώρα (μπορεί να έρθει αργότερα).
- Licensed real player photos/crests.

---

# ΜΕΡΟΣ B — TACTICAL SPECIFICATION

## B1. Στόχος

Κάθε τακτική επιλογή να είναι **κατανοητή, αποθηκευμένη, καταναλωμένη και μετρήσιμη**. Να μην υπάρχει ένδειξη «ενεργό» χωρίς επίδραση.

## B2. Τακτικό state (λογική μορφή)

```text
Tactic {
  tactic_id, club_id, name, formation_id,
  mentality: verydef|def|cautious|balanced|positive|attacking,
  tempo: 0..100, press: 0..100, width: 0..100,
  passing_directness: 0..100, defensive_line: 0..100,
  time_wasting: 0..100, foul_aggression: 0..100,
  counter_attack: bool, offside_trap: bool,
  marking: zonal|man,
  gk_distribution: short|mixed|long,
  familiarity: 0..100,
  slots[11]: {slot_index, position_code, player_id, role, duty, individual_instruction},
  set_piece_takers: {captain, penalty, free_kick, corner}
}
```

## B3. Σχηματισμοί & θέσεις

- 31 σχηματισμοί (όπως 3.4). Ο καθένας έχει 11 slots `[position_code, x%, y%]`.
- Position codes: `GK, DL, DC, DR, DM, MC, AM, ML, MR, AML, AMR, FC`.
- Κάθε slot έχει **positional familiarity** `compat(player_pos, slot_pos) ∈ [0,1]`:
  - exact = 1.0,
  - adjacent group (π.χ. DL↔ML, MC↔DM, AM↔AML/AMR) = 0.75–0.9,
  - wrong group = 0.4–0.6,
  - GK εκτός GK = 0.1 (και warning/απαγόρευση).
- Η ομάδα έχει `formation_familiarity` 0–100 που αυξάνεται με προπόνηση «tactical» και αγώνες με τον ίδιο σχηματισμό· μειώνεται όταν αλλάζει συχνά.
- Το auto-pick πρέπει να μεγιστοποιεί σκορ: `ability * compat * fitness * morale`, με tie-breakers και guard για GK.

## B4. Ρόλοι & καθήκοντα

Οι 8 ομάδες ρόλων του 3.4 διατηρούνται. Κάθε ρόλος έχει ρητό προφίλ επίδρασης:

| Group | Ρόλοι (παραδείγματα) | Βασική επίδραση |
|---|---|---|
| GK | Goalkeeper, Sweeper Keeper, Ball Playing GK | Sweeper: περισσότερα launches/risk, καλύτερο buildup· GK: σταθερότητα περιοχής |
| FB | Full-Back, Wing-Back, Inverted WB, No-Nonsense FB | WB: πλάτος/overlap, ρίσκο πίσω· IWB: κέντρο, inverted build-up |
| DC | Central Defender, Ball Playing Defender, No-Nonsense CB, Libero | BPD: buildup passing· NCB: λιγότερα ρίσκα, καθαρές επεμβάσεις· Libero: stepping/playmaking |
| DM | DM, Anchor, Deep Lying Playmaker, Ball Winning Midfielder, Half Back | Anchor: positional discipline, screen· Half Back: drops into back line· DLP: progression |
| CM | CM, Box-to-Box, Advanced Playmaker, Mezzala, Carrilero, BWM | B2B: box coverage + stamina cost· Mezzala: half-space attack· Carrilero: lateral cover |
| AM | AM, Advanced Playmaker, Trequartista, Shadow Striker, Enganche | Playmakers: chance creation/vision· Shadow Striker: runs beyond striker |
| WD | Winger, Inside Forward, Inverted Winger, Wide Playmaker, Wide Midfielder | Winger: width/cross· IF/IW: half-space shooting· Wide PM: playmaking από πλάτος |
| ST | Advanced Forward, Poacher, Complete Forward, DLP, Target Man, False Nine, Pressing Forward | Poacher: shot volume in box· DLF/F9: link play· TF: aerial/duels· Pressing F: press triggers |

**Duty:** Defend/Support/Attack (και Stopper/Cover για DC). Το duty αλλάζει:
- `forward_run_bias` (Defend -0.3 · Support 0 · Attack +0.35),
- `risk_tolerance` (Defend -0.2 · Attack +0.25),
- `positional_shift` (π.χ. DC Stopper higher line, Cover deeper),
- `stamina_cost` (+0.05 για Attack/Support συνεχές pressing).

Η μηχανή πρέπει να υπολογίζει `role_effect` ως modifiers σε phase strengths, shot weights, pass risk, press, fouls. Η εφαρμογή να αποθηκεύει ξεχωριστά **role familiarity** (0–100 ανά παίκτη/ρόλο), που μεγαλώνει με προπόνηση/αγώνες.

## B5. Team instructions — target semantics

| Instruction | State | Target effect | Trade-off | Current 3.4 |
|---|---|---|---|---|
| Mentality | `ment` | attack/def multiplier, risk, shot selection | πιο επιθετικό = περισσότερα άνοιγμα πίσω | **Ενεργό** |
| Tempo | `tempo` | περισσότερα possessions/προσπάθειες | λιγότερη ακρίβεια, fatigue | **Ενεργό** (μικρή επίδραση) |
| Press | `press` | περισσότερα turnovers/κλεψίματα, μείωση χώρου | fatigue, φάουλ, κίνδυνος πίσω | **Ενεργό** |
| Defensive line | `line` | line height, offside/through-ball balance | κίνδυνος σε μπάλα στην πλάτη | **Ενεργό** |
| Passing directness | `pass` | progression vs possession retention | απώλειες κατοχής | **Ενεργό** |
| Width | `width` | πλάτος επίθεσης/απομόνωση, crossing | κενό κέντρο, μεγαλύτερες αποστάσεις | **ΔΕΝ καταναλώνεται** |
| Marking | `mark` | zonal: positional shape· man: duels/rotations risk | man = fatigue/fouls, ευάλωτο σε picks | **ΔΕΝ καταναλώνεται** |
| Counter | `counter` | bonus σε transition από κλεψίμο | χαμηλότερη κατοχή αν χάνει | **Ενεργό** |
| Offside trap | `offside` | μείωση through balls | κίνδυνος 1v1/penalty | **Ενεργό** |
| Foul aggression | `aggro` | μείωση αντίπαλης ανάπτυξης | κάρτες/φάουλ/πέναλτι | **Ενεργό** |
| Time wasting | `waste` | μείωση ρυθμού όταν προηγείται | λιγότερες ευκαιρίες, πίεση | **Ενεργό** |
| GK distribution | `gk` | short buildup vs long direct | κίνδυνος build-up ή απώλεια κέντρου | **UI μόνο** (ελέγξτε consumption πριν το ενεργοποιήσετε) |
| Set-piece takers | `cap/pk/fk/cor` | επηρεάζει dead-ball quality, πέναλτι | τίποτα εκτός αν εκτελεί | **UI μόνο** |

## B6. Individual instructions — target semantics

| Instruction | Target effect | Current 3.4 |
|---|---|---|
| shoot | αυξημένη πιθανότητα σουτ από απόσταση | **μερικώς** (pickShooter ×1.5) |
| run | κίνηση στο κενό/πίσω από την άμυνα | **μερικώς** (×1.3) |
| stay | λιγότερο forward runs | **μερικώς** (×0.3) |
| width | κρατά πλάτος/ανοίγει γραμμή | **ΟΧΙ** |
| cut | κίνηση προς τα μέσα | **ΟΧΙ** |
| cross | περισσότερες σέντρες | **ΟΧΙ** |
| pass | πάσα μπροστά/σύντομη; | **ΟΧΙ** |
| tk | πίεση στον αντίπαλο | **ΟΧΙ** |

**Απαίτηση:** ή θα καταναλωθούν όλα, ή θα κρυφτούν πίσω από feature flag μέχρι να είναι έτοιμα. Απαγορεύεται να φαίνονται ενεργά και να μην κάνουν τίποτα.

## B7. Set pieces

- Οι εκτελεστές επηρεάζουν: penalty conversion (penaltyTaking), direct free kick xG (freeKick), corner delivery (corners), captain → leadership/team talk.
- Προσθήκη set-piece routines (near post, far post, short) ως 2η φάση.
- Στατιστικό: goals από set pieces, xG ανά routine.

## B8. Tactical familiarity & cohesion

- `familiarity` 0–100: αρχικά 35–55 ανάλογα με club training level/staff· +2–5 μετά από κάθε προπόνηση tactical· +1–3 μετά από αγώνα με τον σχηματισμό.
- Ποινή αν αλλάζει σχηματισμός μέσα σε λίγες μέρες.
- Cohesion: από team morale, χρόνο μαζί, γλώσσα/εθνικότητες (προαιρετικό), staff.
- Multiplier στο engine: `0.85 + familiarity/100*0.15` (δεν είναι τιμωρία θανάτου).

## B9. Tactical validation requirements

Για κάθε instruction/role δημιουργείται test:

1. **State test:** αλλάζει το state.
2. **Engine test:** σε σταθερό seed/ομάδες, η αλλαγή παράγει στατιστικά διαφορετικό αποτέλεσμα στην αναμενόμενη κατεύθυνση.
3. **Trade-off test:** υπάρχει μετρήσιμο κόστος (π.χ. press → περισσότερα turnovers αλλά και περισσότερα fouls/fatigue).
4. **UI test:** η τιμή εμφανίζεται σωστά μετά από reload.
5. **No-op test:** κανένα visible control δεν επιστρέφει ίδιο αποτέλεσμα με default.

---

# ΜΕΡΟΣ C — MATCH ENGINE SPECIFICATION

## C1. Στόχος

Ένας **deterministic, seedable, client-side hybrid engine** που:

- παράγει ρεαλιστικές κατανομές αγώνα,
- εξηγεί γιατί κέρδισε μια ομάδα,
- καταναλώνει όλα τα tactical inputs,
- παράγει player stats/ratings που χρησιμοποιούνται από career/contracts/news,
- τρέχει σε mobile ~<100ms για προσομοίωση υπόλοιπων αγώνων αγωνιστικής (στόχος).

## C2. Baseline 3.4 (τι κρατάμε)

- `tacMods` aggregate modifiers,
- `simMinute` team strength,
- `simChance` xG-like chance,
- `pickShooter/pickAssist`,
- `chooseDecision/advanceTo/doSub/finishMatch`,
- player rating state,
- match events feed,
- UI match centre.

Το 3.4 μένει ως fallback feature flag μέχρι να περάσει calibration η v2.

## C3. Target engine — επίπεδο φάσης (phase-based hybrid)

Στόχος δεν είναι 22-agent simulation. Είναι **event-driven possession model** με substeps ανά λεπτό:

### C3.1 State

```text
Match {
  match_id, competition_id, season_id, round,
  home_club_id, away_club_id, kickoff_at, referee_id?,
  seed, minute, stoppage_minute, status,
  score {h,a}, stats {h:{...}, a:{...}},
  possession {h,a}, momentum [-1..1],
  lineups {h:{formation, xi[11], bench[], tactics}, a:{...}},
  player_state[player_id]: {fitness, morale, confidence, cards, injury, minutes, rating, stats},
  events[], decisions[], substitutions[]
}
```

### C3.2 Ροή ενός λεπτού

1. **Clock & condition tick:** μείωση fitness ανάλογα με tempo/press/role/minutes· έλεγχος injury triggers.
2. **Momentum/control:** υπολογισμός `control_home = f(midfield, press, familiarity, fatigue, momentum, tactical_style)`.
3. **Possession resolution:** επιλογή κατόχου· υπολογισμός ζώνης έναρξης (defensive/middle/final third).
4. **Progression:** πιθανότητα να φτάσει η μπάλα στο final third, με βάση passing/directness/press/width/roles.
5. **Chance creation:** πιθανότητα για shot/όχι· αν ναι, `xG` από ζώνη/κατάσταση/ρόλο shooter/PI.
6. **Set piece / foul branch:** fouls, cards, penalties, corners, free kicks· εδώ χρησιμοποιούνται aggro/marking/set-piece takers.
7. **Finish/save/miss:** δείγμα αποτελέσματος με βάση xG και finishing/GK.
8. **Events & ratings update.**
9. **Decision triggers:** ανά διαστήματα/κατάσταση, εμφάνιση απόφασης (π.χ. αλλαγή mentality, sub, target player). Ο χρήστης μπορεί να προσπεράσει.
10. **Advance minute** μέχρι τέλος ημιχρόνου/αγώνα· στο 45/90 υπολογισμός stoppage.

### C3.3 Strength formulas (σχηματικές, προς calibration)

```text
team_phase_strength = Σ_i( phase_weight_i × attribute_i × condition_i × morale_i × role_fit_i × familiarity_i ) / Σ_i phase_weight_i

control = sigmoid( a0 + a1*(midfield_strength_diff) + a2*(press_diff) - a3*(tempo_diff) + a4*momentum + a5*home_advantage )

p_enter_final_third = sigmoid( b0 + b1*(attack_progression - opp_defensive_cover) + b2*directness - b3*opp_press - b4*width_effect )

p_shot = sigmoid( c0 + c1*(final_third_presence - opp_box_defense) + c2*role_attack_bias + c3*PI_shoot )

xG_per_shot = base_zone_xG + situation_bonus(counter|set_piece|big_chance) + f(shooter_finishing, GK, defensive_pressure)
```

Οι συντελεστές `a*, b*, c*` δεν είναι μαγικοί αριθμοί· προκύπτουν από calibration simulations και reversible tuning config. Καμία τιμή δεν λειτουργεί εκτός του engine.

### C3.4 Role/duty mapping (παραδείγματα)

- `Wing-Back` + Attack: `cross_weight ×1.35`, `forward_run ×1.4`, `defensive_cover ×0.75`.
- `Anchor` + Defend: `cover_weight ×1.3`, `forward_run ×0.35`.
- `Mezzala` + Attack: `half_space_chance ×1.3`, `central_overload ×0.15`.
- `Shadow Striker`: `box_arrival ×1.4`, `link_play ×0.7`.
- `Ball Playing Defender`: `progression_pass ×1.3`, `risk_pass ×1.2`.
- `Sweeper Keeper`: `gk_sweep ×1.4`, `short_build ×1.2`, `risk_error ×1.15`.

### C3.5 Width & marking (νέες μηχανικές)

- **Width high:** αυξάνει `wide_attack`, `cross_weight`, `1v1_wide`, μειώνει `central_compactness`· αν ο αντίπαλος έχει low press, δίνει περισσότερο χώρο σε build-up από τα πλάγια.
- **Width low:** αυξάνει `central_overload`, `short_pass_options`, μειώνει `cross_weight`.
- **Marking zonal:** μειώνει `opposition_box_chances` σε κανονικές φάσεις, αλλά ευάλωτο σε set pieces/rotations.
- **Marking man:** αυξάνει `duels_won`, `interceptions`, αλλά `fatigue_cost ×1.15`, `foul_risk ×1.2`, κίνδυνος σε picks/switches.
- **Set-piece takers:** penalty `finishing/penalty`, FK xG `free_kick`, corners `corners`, captain `team_talk_bonus`.

### C3.6 Fatigue, injuries, cards

- `fitness` μειώνεται ανά λεπτό: baseline `0.20–0.35` + press/tempo penalty + role duty cost· recovery σε halftime.
- Σε fitness <40: attribute multiplier μειώνεται, injury risk αυξάνεται.
- **Injury triggers:** καθαρό chance ανά minute από fitness, injury proneness, intensity· αντικαθίσταται με forced substitution αν συμβεί.
- **Cards:** fouls από aggro/marking/press· yellow/red με referee strictness (αν υπάρχει referee)· suspension next match μετά από κόκκινη/σωρευμένες κίτρινες.
- **Penalties:** fouls στο box· εκτελεστής από `set_piece_takers.penalty`.

### C3.7 Substitutions

- Max 5 substitutions, max 3 windows + halftime.
- 7–9 bench (από squad).
- Καταγραφή `sub_minute`, `player_out`, `player_in`, `reason`.
- Engine πρέπει να επαναϋπολογίζει team strengths με νέο XI.

### C3.8 Player ratings

- Start 6.0–6.5· adjustments από γκολ, ασίστ, key passes, νίκες μάχης, αποκρούσεις, λάθη, κάρτες.
- Τελικό rating clamp 1–10.
- Rating χρησιμοποιείται από news, morale, market value, contract talks· πρέπει να αποθηκεύεται σε `match_player_stats`.

## C4. Determinism

- Κάθε αγώνας έχει `seed = hash(match_id + season_id + engine_version)`.
- Όλες οι τυχαίες επιλογές από seeded PRNG (π.χ. mulberry32), όχι `Math.random()` απευθείας.
- Live UI και offline simulation πρέπει να δίνουν ίδιο αποτέλεσμα για ίδιο seed/state.
- Replay: `match_id + seed` → πλήρες events log (προαιρετικά στο report).

## C5. Calibration & validation

### C5.1 Monte Carlo

- 10,000 αγώνες για τυπικά ζεύγη ομάδων (ίσες, διαφορά 10, διαφορά 20 reputation).
- Report: goals, home/draw/away, shots, SoT, xG, conversion, fouls, cards, injuries, subs.
- Acceptance στα όρια του A8.

### C5.2 Invariants

- `score == count(goal events)`.
- `possession_home + possession_away == minutes`.
- `shots >= shots_on_target >= goals`.
- `xG >= 0`, `fitness ∈ [0,100]`, `rating ∈ [1,10]`.
- Καμία ομάδα δεν χάνει λόγω NaN/undefined· explicit fallback σε default.
- Κάθε tactical field που είναι ενεργό αλλάζει τουλάχιστον ένα output metric.

### C5.3 Sensitivity tests

- Press +20 → περισσότερα turnovers, περισσότερα fouls, χαμηλότερο fitness.
- Width +30 → περισσότερες crosses, λιγότερη central attack.
- Man marking vs zonal → περισσότερα duels, περισσότερα fouls.
- Attacking mentality vs defensive → περισσότερα shots και περισσότερα goals conceded.
- Injury risk με low fitness → μη-γραμμική αύξηση.

## C6. Engine versioning & feature flag

- `engine_version` στο match state/report.
- `ENGINE_V2` flag στο `window.FL_CONFIG` (ή `S.settings`), default off στο πρώτο stage.
- Όταν ενεργοποιηθεί, το UI δείχνει «Match Engine v2» και το 3.4 μένει ως fallback για regression tests.
- Καμία σιωπηλή αλλαγή σε αποτελέσματα υπαρχόντων saves χωρίς version note.

## C7. Οθόνη αγώνα (target)

- Scoreboard με λεπτό, σκορ, xG, κατοχή.
- «Feed» με events και χρονολογία.
- Tactical bar: mentality, tempo, press, width (γρήγορη αλλαγή).
- Decision prompts: 2–4 επιλογές με σαφές trade-off, όχι random ερώτηση.
- Sub panel: διαθέσιμοι παίκτες, fitness, position fit, cards.
- Post-match: σκορ, xG, shots, possession, ratings, «τι δούλεψε/τι κόστισε», τραυματισμοί, κάρτες.

---

## C8. Σχέση με τα υπόλοιπα systems

- **Training** → fitness, development, familiarity, injuries.
- **Medical** → availability, recovery, injury proneness modifiers.
- **Transfers/contracts** → squad, wage budget, morale.
- **Board** → objectives, confidence, budget.
- **News** → match events/metadata (π.χ. «πρώτη νίκη», «τραυματισμός», «ρεκόρ»).
- **Player role** → προσωπικά stats/ratings από ίδιο engine (μελλοντικά).
- **Referee role** → μπορεί να χρησιμοποιεί το ίδιο match state για κλήσεις/κάρτες.

