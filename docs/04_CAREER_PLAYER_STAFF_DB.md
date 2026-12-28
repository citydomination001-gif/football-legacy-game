# Football Legacy — World Edition 4.x
## Manager Career Specification + Player/Staff Database Design

**Έκδοση σχεδίου:** 1.0 (28 Δεκεμβρίου 2026)  
**Σχέση με 3.4:** Προσθετικό σχέδιο πάνω στο υπάρχον `S.c2`/`S.coach` μοντέλο. Δεν επιτρέπεται να σπάσει το `fl_ultimate_v1` save.

---

# ΜΕΡΟΣ A — MANAGER CAREER SPECIFICATION

## A1. Στόχος

Ο Προπονητής δεν είναι απλώς οθόνη τακτικής. Είναι **καριέρα** με ταυτότητα, συμβόλαιο, στόχους, πίεση, φήμη, αποφάσεις και συνέπειες. Το 3.4 έχει ήδη βάσιμα στοιχεία (board confidence, objectives, transfers, training, staff). Το 4.x τα ενώνει σε ένα συνεκτικό career model.

## A2. Manager profile

```text
Manager {
  manager_id, first_name, last_name, nationality_country_id,
  birth_date, reputation 1..100,
  attributes: {
    coaching 1..100, motivation 1..100, tactical_knowledge 1..100,
    youth_development 1..100, negotiation 1..100, media 1..100,
    discipline 1..100, adaptability 1..100, man_management 1..100
  },
  badges: [..], preferred_formation, playing_style,
  career_history: [ {club_id, from, to, matches, wins, draws, losses, titles, achievements} ],
  achievements: [..], current_contract_id
}
```

- Τα attributes είναι **original generated/estimated** (εκτός αν ο χρήστης τα ορίσει ή προέρχονται από licensed source) και έχουν provenance.
- Στην πρώτη καριέρα: reputation χαμηλή–μέτρια ανάλογα με club/league· ο χρήστης ξεκινά ως «νέος προπονητής».
- Τα attributes επηρεάζουν: training growth, team talk, negotiation, youth, board/media, tactical familiarity.

## A3. Contract with club

```text
ManagerContract {
  contract_id, manager_id, club_id,
  start_date, end_date, salary_weekly,
  bonuses: {league_position, promotion, cup_round, title},
  promises: [ {type, target, deadline, status} ],
  status: active|terminated|expired
}
```

- Ο μισθός του manager είναι έξοδος του club (στο finance ledger).
- Τα bonuses πληρώνονται όταν επιτευχθεί ο στόχος.
- Οι «promises» (π.χ. «θα δώσεις χρόνο σε νέους», «θα μείνεις εντός budget») επηρεάζουν board confidence και μπορούν να σπάσουν.
- Απόλυση: απόφαση board βάσει confidence/objectives· ο manager μπαίνει σε job market.

## A4. Board confidence — πολυδιάστατο

Αντί για ένα μόνο τυχαίο νούμερο, το board confidence έχει διαστάσεις:

| Διάσταση | Βάρος (default) | Τι την αλλάζει |
|---|---:|---|
| Results | 40% | νίκες/ισοπαλίες/ήττες, θέση, στόχος |
| Club vision / style | 15% | τακτική συνέπεια, υποσχέσεις, ταυτότητα |
| Finances | 15% | μισθοδοσία εντός budget, ζημιές, μεταγραφές |
| Youth | 10% | προωθήσεις U19, χρόνος νέων |
| Discipline | 10% | κάρτες, πρόστιμα, media incidents |
| Transfers | 10% | ποιότητα/ισορροπία squad, υπερπληρωμές |

`overall_confidence = weighted_average(διαστάσεων)` με clamp 0–100. Το UI δείχνει και τις διαστάσεις, όχι μόνο το overall.

**Ζώνες:** ≥75 απόλυτη στήριξη, 55–74 σταθερή, 35–54 πίεση, <35 κίνδυνος. Ο κανόνας απόλυσης πρέπει να είναι ρητός (π.χ. overall <25 για 3 συνεχόμενες εβδομάδες ή αποτυχία κρίσιμου στόχου στο τέλος σεζόν) και να μην είναι «κρυφή τυχαιότητα».

## A5. Objectives

Κάθε σεζόν, το board ορίζει 3–5 στόχους:

- **League:** θέση/πρόκριση/τίτλος (με βάση reputation και περσινή θέση).
- **Cup:** φτάσε σε συγκεκριμένο γύρο.
- **Finances:** μισθοδοσία ≤ `wage_budget`, συνολικό balance ≥ threshold.
- **Youth:** τουλάχιστον N προωθήσεις/συμμετοχές U19.
- **Style/development:** προαιρετικό (π.χ. νεανική ενδεκάδα, θετικό goal difference).

Κάθε στόχος έχει: `target`, `status` (on_track/at_risk/failed/achieved), `progress`, `weight`, `deadline`, `source`.

**Απαίτηση:** να μην εμφανίζεται «Σε τροχιά» χωρίς υπολογισμό. Στο 3.4 κάποια labels είναι σταθερά — αυτό διορθώνεται στο career stage.

## A6. Weekly managerial loop

| Βήμα | Ενέργειες | State/αποτέλεσμα |
|---|---|---|
| 1. Review | News/inbox, medical, board, finances, table | Ενημερωμένη εικόνα· read flags |
| 2. Plan | Training focus/intensity/days/individual, rest | `training_plan`, `familiarity_target` |
| 3. Squad | XI/tactics/roles/set pieces, captain | `tactic`, `xi`, `roles/duties` |
| 4. Market | Scouting assignments, offers, contract talks | `offers`, `scout_reports`, `shortlist` |
| 5. Resolve | Training week (growth, fitness, injuries, morale), staff effects | player attributes/fitness/injuries/morale |
| 6. Match | Pre-match, live decisions, subs, team talk | match state/events/stats/ratings |
| 7. Aftermath | Report, board/fan/media reaction, finances | confidence, news, ledger, morale |
| 8. Advance | Calendar day/week, fixtures, window deadlines | date, season round, events |

**Κρίσιμο:** το weekly resolve πρέπει να γίνεται **μία φορά** ανά εβδομάδα και να είναι idempotent ως προς το ίδιο week (guard με `last_resolved_week`). Αυτό λύνει το D-01 χωρίς διπλή προπόνηση.

## A7. Team management

### A7.1 Morale & dynamics

- Individual morale 0–100 επηρεάζεται από: αποτελέσματα, χρόνο συμμετοχής, ομιλίες, συμβόλαιο, φήμη, προπονητή.
- Squad atmosphere = weighted avg + cohesion + πρόσφατα αποτελέσματα.
- Team talk: επιλέγει tone (calm/assertive/passionate) + target (team/defense/attack/individual)· αποτέλεσμα από motivation/man_management, morale, πρόσφατα αποτελέσματα· risk αν λάθος tone.
- Promises: playing time, role, development· σπάνε αν δεν τηρούνται.
- Χρήση στο engine: morale multiplier (μικρό, όχι υπερβολικό).

### A7.2 Captain & leadership

- Captain επηρεάζει team talk, cohesion, νεότερους.
- Αν λείπει/τραυματίας, vice-captain.
- Ο κακός captain μπορεί να δημιουργήσει ένταση (προαιρετικό).

## A8. Transfer & scouting system (target)

### A8.1 Transfer windows

- Από league calendar: καλοκαιρινό και χειμερινό παράθυρο (generated ημερομηνίες αν δεν υπάρχουν πραγματικές).
- Εκτός window: μόνο free agents/loans αν το επιτρέπει ο κανόνας ή pre-contract.
- Κάθε offer έχει deadline και status.

### A8.2 Scouting knowledge

```text
ScoutKnowledge { scout_id, player_id, knowledge 0..100, last_updated, accuracy 0..100 }
```

- Όσο μεγαλύτερη knowledge, τόσο μικρότερο error band στα attributes/ability.
- Το UI δείχνει range (π.χ. 64–72) αντί ψεύτικης ακρίβειας.
- Κόστος/χρόνος ανάθεσης ανά region/player.
- Reports: recommendation, risk, contract/financial estimate, comparison.

### A8.3 Offer workflow

```text
TransferOffer {
  offer_id, player_id, from_club_id, to_club_id, direction,
  fee, currency, installments[], add_ons[], sell_on_pct, exchange_player_id?,
  wage_offer, contract_years, signing_bonus, release_clause?,
  status: draft|submitted|countered|accepted|rejected|withdrawn|completed|failed,
  created_at, expires_at, rejection_reason
}
```

- **Inquiry** (optional) → **Bid** → club response (accept/counter/reject) → **Contract talks** (player/agent) → **Registration/medical** → **completed**.
- Το `completeTransfer` του 3.4 είναι η βάση· πρέπει να επεκταθεί με windows, player terms, installments, loans, AI interest.
- Club AI: valuation από ability/age/contract/potential, squad need, financial situation, replacement difficulty.
- Player AI: wage, reputation, playing time, league, ambition, loyalty.
- Incoming bids: accept/reject/counter, replacement planning.
- **Loans:** loan fee, wage split, option/obligation to buy, recall clause.
- **Free agents:** no club, signing bonus, wage.
- **Contract renewals:** expiry warnings, negotiation, release clauses.
- **Registration:** squad size limit, homegrown/foreign quota configurable per league; αν δεν εφαρμοστεί, να μη διαφημίζεται.

### A8.4 Squad rules

- Senior squad 18–30, matchday 11 + bench 7–9.
- GK guard (τουλάχιστον 1 GK διαθέσιμος, αλλιώς warning).
- Position compatibility warnings.
- Suspensions/injuries unavailable.

## A9. Staff system (target)

Ρόλοι: Assistant, Goalkeeping Coach, Fitness Coach, Youth Coach, Physio, Chief Scout, Head of Youth, Analyst, Director of Football (προαιρετικό).

```text
StaffMember {
  staff_id, first_name, last_name, nationality, birth_date,
  role, attributes { coaching, judging_ability, judging_potential, fitness, physiotherapy, tactics, motivation, negotiation, youth },
  reputation, salary_weekly, contract_start, contract_end,
  club_id, status
}
```

- Ο κάθε ρόλος έχει 2–4 σχετικά attributes που επηρεάζουν συγκεκριμένα outputs (π.χ. fitness coach → recovery/training, physio → recovery speed/recurrence, youth coach → U19 growth, chief scout → report accuracy).
- Προσλήψεις, απολύσεις, ανανεώσεις, προπονητικά σεμινάρια (courses).
- Staff wage cost στο ledger.

## A10. Youth academy (target)

- `academy_level 1..10`, `youth_facilities`, `youth_recruitment`.
- Ετήσιο intake: αριθμός/quality από level, reputation, recruiting, randomness· κάθε player tagged `GENERATED` (εκτός αν υπάρχει licensed source).
- Ηλικίες 15–18· U19/U21 squads.
- Ανάπτυξη: weekly training, minutes, position familiarity, mentorship.
- Προώθηση σε senior με συμβόλαιο.
- Δάνεια για νέους με option χρόνου συμμετοχής.
- Δεν εγγυόμαστε «wonder kids»· reports με uncertainty.

## A11. Medical (target)

- Injury types (muscle, knee, ankle, concussion, etc.) με severity 1–5, expected weeks, recurrence risk.
- `medical_treatment`: rest, physio, specialist, rush.
- Rush: μειώνει εβδομάδες αλλά αυξάνει recurrence risk.
- Fitness/recovery curve· return-to-play protocol.
- Injury πρόληψη από fitness coach/rotation.
- Κάθε τραυματισμός event στο news.

## A12. Finances (target)

### A12.1 Ledger

Κάθε κίνηση είναι εγγραφή:

```text
FinanceEntry { entry_id, club_id, date, category, direction(in|out), amount, currency, reference_type, reference_id, note }
```

Κατηγορίες εσόδων: tickets, season_tickets, matchday, sponsors, TV, prize_money, merchandise, transfer_sales, loans, other.
Κατηγορίες εξόδων: wages_players, wages_staff, manager_salary, transfer_buys, loan_fees, bonuses, facilities, travel, medical, taxes/other.

- `club.balance` = derived από ledger (ή kept in sync με reconciliation).
- Weekly/monthly budgets· board wage budget vs actual.
- Sponsors: offers με duration, amount, bonuses, activation· αποδοχή/απόρριψη.
- TV/prize: μοντέλο ανά league/position.
- Sustainability rule (δικό μας, απλοποιημένο): π.χ. wage bill ≤ 70% revenue over rolling period, με warning/transfer restriction — να δηλωθεί ως "club rule", όχι επίσημος UEFA/FFP κανόνας.
- Δεν επιτρέπεται negative balance χωρίς συνέπεια· overdraft/loan/board intervention.

## A13. News / inbox (target)

- Event types: match_result, injury, transfer, board, media, training, youth, finance, milestone, suspension, window_deadline.
- Κάθε message: id, date, category, priority, title, body, related entity, read_at, actions.
- Read/unread badge.
- Οι αποφάσεις μπορούν να δημιουργούν follow-up.

## A14. Season & career progression

- End-of-season review: final position, objectives, finances, youth, board confidence, player development.
- Promotion/relegation, prize money, new season fixtures, contract expiries, aging, retirements, youth intake.
- Manager history/achievements.
- Job market: μετά από απόλυση/λήξη, offers με βάση reputation· interviews στόχοι.
- New season state migration χωρίς reset προσωπικού/ιστορικού.

---

# ΜΕΡΟΣ B — PLAYER / STAFF DATABASE DESIGN

## B1. Αρχές

1. **Identity ≠ Ability.** Ταυτότητα (όνομα/χώρα/ηλικία) μπορεί να είναι πραγματική όπου υπάρχει πηγή. Ικανότητα είναι generated εκτός αν υπάρχει licensed source.
2. **Static world vs dynamic save.** Οι βάσεις/seed είναι read-only data pack· τα contracts, injuries, morale, stats κ.λπ. ζουν στο save.
3. **Stable IDs.** Κανένα όνομα δεν είναι PK. Χρησιμοποιούνται opaque IDs· name aliases ξεχωριστά.
4. **Provenance.** Κάθε record/field έχει tags πηγής όπως στο Research Report.
5. **Versioned data.** Κάθε data pack έχει `data_version` και manifest hash. Το save ξέρει με ποια έκδοση ξεκίνησε.

## B2. Entities (λογικό μοντέλο)

- `country` — χώρα/ISO/ήπειρος.
- `competition` — πρωτάθλημα/κύπελλο/διοργάνωση.
- `club` — σύλλογος, reputation, stadium, facilities, balance.
- `venue` — στάδιο, πόλη, χωρητικότητα.
- `player` — ταυτότητα, θέση, σωματικά.
- `player_attribute` — 1–99 ανά attribute.
- `staff`, `staff_attribute`.
- `contract_player`, `contract_staff`, `manager_contract`.
- `squad_registration` — player/club/season/group (SENIOR/U19) και status.
- `tactic`, `tactic_slot`, `tactic_set_piece`.
- `training_plan`, `training_resolution`.
- `injury`, `medical_treatment`.
- `transfer_offer`, `transfer_clause`, `loan`.
- `match`, `match_lineup`, `match_event`, `match_player_stat`.
- `competition_season`, `fixture`, `standing`.
- `finance_entry`, `budget`, `sponsorship`.
- `board_confidence`, `board_objective`, `board_request`.
- `news_item`, `scouting_assignment`, `scouting_report`, `shortlist`.
- `manager`, `manager_career`, `achievement`.
- `source_registry`, `import_batch`, `data_provenance`.

(Το πλήρες DDL βρίσκεται στο `docs/schema_v1.sql`.)

## B3. Player attributes

### B3.1 Ομάδες

**Technical (outfield):** corners, crossing, dribbling, finishing, first_touch, free_kick, heading, long_shots, long_throws, marking, passing, penalty_taking, tackling, technique.

**Mental:** aggression, anticipation, bravery, composure, concentration, decisions, determination, flair, leadership, off_the_ball, positioning, teamwork, vision, work_rate.

**Physical:** acceleration, agility, balance, jumping, natural_fitness, pace, stamina, strength.

**Goalkeeper:** aerial, command, communication, eccentricity, handling, kicking, one_on_ones, reflexes, rushing_out, punching, throwing.

**Hidden/profile:** consistency, big_matches, injury_proneness, versatility, ambition, loyalty, pressure, professionalism, temperament, controversy.

### B3.2 Values & scaling

- Κάθε attribute 1–99· `0` = unknown (μόνο αν provenance UNKNOWN), όχι «ανίκανος».
- Στο engine κανονικοποίηση σε 0–1: `(value - 1)/98`.
- `overall` είναι **derived** με position weights· δεν είναι ξεχωριστό «κρυφό» νούμερο που αντιφάσκει με attributes. Υπολογίζεται ξανά μετά από κάθε αλλαγή.
- Position weights (παραδείγματα):
  - GK: GK attributes 65%, mental 20%, physical 15%.
  - DC: defending/marking/tackling/heading/positioning/strength/pace.
  - FB/WB: pace/stamina/tackling/crossing/positioning/work rate.
  - DM: tackling/positioning/passing/stamina/teamwork/anticipation.
  - CM: passing/vision/technique/stamina/decisions/teamwork.
  - AM/WD: technique/dribbling/passing/vision/flair/off the ball/pace.
  - ST: finishing/composure/off the ball/pace/heading/strength.
- Ο χρήστης βλέπει στο player page `overall` και το role-fit· όχι μόνο ένα νούμερο.

## B4. Generated player model v1 (original simulation model)

Αυτό είναι το «κρυφό» μοντέλο που αντικαθιστά την ανάγκη για μη-αδειοδοτημένα πραγματικά ratings.

### B4.1 Inputs

- `club_reputation` 1–99, `league_strength` 1–99, `country_strength`, `player_age`, `position`, `role_archetype`, `potential_tier`, `random_seed`, optional `academy_level`.
- Κάθε player έχει deterministic seed από `player_id + generator_version`.

### B4.2 Current ability (CA) & potential (PA)

- `base_ca = club_reputation * 0.72 + league_strength * 0.18 + national_squad_bonus + noise(-8..+8)`.
- `age_factor`: peak 24–29· νέοι κάτω από 21 χαμηλότερο CA αλλά υψηλότερο growth· μετά 31 πτώση.
- `PA = CA + potential_gap`· gap από potential_tier (0–5, 5–15, 15–30) και age (νέοι μεγαλύτερο gap).
- Clamp 20–95 (σπάνια 96–99 μόνο elite μοντέλο).
- Τα CA/PA είναι `GENERATED` και **δεν** ισχυριζόμαστε ότι είναι πραγματικά.

### B4.3 Attribute generation

- Για κάθε position archetype, base weights σε τεχνικά/νοητικά/φυσικά.
- `attr = archetype_base + (CA-50)*skill_slope + noise`· ηλικία επηρεάζει physical (κορυφή 24–28), mental (αυξάνεται με ηλικία), technical (σταθερή).
- GK χρησιμοποιεί GK attribute set· outfield GK attributes μηδενικά/unknown.
- Attributes clamp 1–99· `overall` derived.
- Χαρακτηριστικά (hidden): professionalism, ambition, loyalty, injury_proneness κ.λπ. από archetype + noise· επηρεάζουν development, transfers, injuries, morale.
- Consistency check: `overall` από attributes πρέπει να συσχετίζεται με CA στόχο (tolerance ±5)· αν όχι, rebalance.

### B4.4 Growth

```text
growth_chance = base(age) * potential_room_factor * facility_factor * staff_factor * intensity_factor * minutes_factor
growth_amount = ceil(room * 0.05 * intensity)  (clamp 1..3)
```

- Age: <18 ψηλό, 18–23 μέτριο, 24–28 χαμηλό, 29+ σχεδόν μηδέν (φυσική πτώση).
- Potential room: `max(0, PA - CA)`.
- Facility: `0.7 + training_level/10 * 0.3`.
- Staff: assistant/fitness/youth effects.
- Intensity: verylow..veryhigh με injury risk αντιστρόφως.
- **Δεν** ανεβάζουμε CA αυτόματα επειδή κάποιος έπαιξε 1 αγώνα· απαιτείται συσσωρευμένη προπόνηση/χρόνος.

### B4.5 Position familiarity & role fit

- Κάθε player έχει `position_familiarity[position_code]` 0–100 (native 100, adjacent 70–90, other 30–60).
- Role familiarity ανά role group 0–100, αυξάνεται με training/αγώνες.
- Το UI δείχνει `compat` badge (natural/accomplished/competent/unconvincing).

## B5. Staff attributes

- `coaching`, `judging_ability`, `judging_potential`, `tactical_knowledge`, `fitness`, `physiotherapy`, `motivation`, `discipline`, `negotiation`, `youth_development`, `media`.
- Κάθε staff role έχει primary/secondary attributes· μη σχετικά attributes μπορούν να είναι χαμηλά.
- `staff_rating(role)` για τους υπάρχοντες υπολογισμούς πρέπει να προκύπτει από weighted avg των σχετικών attributes, ώστε να μη σπάσει το 3.4 `staffRating`.
- Staff generated με reputation/league/club level· provenance `GENERATED`.

## B6. Data integrity rules

- Κάθε player ανήκει σε έναν club (ή free agent)· `squad_registration` για σεζόν/group.
- Κανένας club χωρίς τουλάχιστον 16 senior players και 1 GK στον seed· τα λείποντα συμπληρώνονται generated.
- Κανένα fixture χωρίς έγκυρα club/competition/season.
-Κανένα tactic slot χωρίς valid position code· XI ≤ 11 starters + bench ≤ 9.
- Κανένα contract χωρίς player/club/start/end.
- Κανένα match event χωρίς match/minute/type.
- Provenance υποχρεωτικό σε κάθε record που προέρχεται από import· generated tags σε generated.
- Τα IDs δεν αλλάζουν σε updates· aliases για rename.

## B7. Generated vs real — παράδειγμα παρουσίασης

Στο player page:

- **Ονοματεπώνυμο/εθνικότητα/ηλικία:** εμφανίζεται με provenance badge (π.χ. `Wikidata` ή `Generated`).
- **Attributes:** badge `Generated simulation model v1` — όχι «επίσημα».
- **Season stats:** από `match_player_stats` (πραγματικά του save), όχι hash.
- **Contract:** από `contract_player` (generated όροι), με expiry.
- **Market value:** `ESTIMATED` από μοντέλο.

Αυτό είναι κεντρικό για την αξιοπιστία του project και την αποφυγή ψεύτικων ισχυρισμών.

---

## B8. Τι πρέπει να κλειδώσει πρώτα (στάδια 1–4)

1. Schema + DDL + import manifest.
2. Save migration με fixture.
3. Player/staff ID & provenance.
4. Generated model v1 με deterministic outputs και tests.
5. Μόνο μετά: engine v2/tactics consumption, ώστε να μη χτιστεί πάνω σε λάθος δεδομένα.
