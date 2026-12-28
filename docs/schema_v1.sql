-- Football Legacy — World Edition 4.x
-- Logical SQLite schema v1 (design artefact; runtime remains JS/localStorage)
-- Date: 2026-12-28
-- All IDs are opaque TEXT. All timestamps are ISO-8601 TEXT.
-- Provenance is stored in data_provenance (entity_type, entity_id, field_name).

PRAGMA foreign_keys = ON;

-- ============================================================
-- 1. SYSTEM / PROVENANCE
-- ============================================================

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS save_meta (
  save_id TEXT PRIMARY KEY,
  save_version INTEGER NOT NULL,
  engine_version TEXT,
  data_version TEXT,
  created_at TEXT,
  updated_at TEXT,
  last_resolved_week INTEGER,
  feature_flags TEXT
);

CREATE TABLE IF NOT EXISTS source_registry (
  source_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  source_url TEXT,
  license TEXT,
  license_url TEXT,
  terms_snapshot_date TEXT,
  attribution_text TEXT,
  commercial_use TEXT CHECK (commercial_use IN ('yes','with_conditions','no','unclear','not_assessed')),
  redistribution TEXT CHECK (redistribution IN ('yes','with_conditions','no','unclear')),
  allowed_for_project INTEGER NOT NULL CHECK (allowed_for_project IN (0,1)),
  review_notes TEXT
);

CREATE TABLE IF NOT EXISTS import_batch (
  batch_id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES source_registry(source_id),
  imported_at TEXT NOT NULL,
  source_version TEXT,
  manifest_hash TEXT,
  record_count INTEGER,
  status TEXT CHECK (status IN ('planned','validated','loaded','rejected')),
  notes TEXT
);

CREATE TABLE IF NOT EXISTS data_provenance (
  prov_id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  field_name TEXT NOT NULL DEFAULT '*',
  provenance_tag TEXT NOT NULL CHECK (provenance_tag IN
    ('VERIFIED_REAL','IMPORTED_LICENSED','IMPORTED_OPEN','GENERATED','ESTIMATED','HISTORICAL','UNKNOWN')),
  source_id TEXT REFERENCES source_registry(source_id),
  source_record_id TEXT,
  source_url TEXT,
  license TEXT,
  retrieved_at TEXT,
  valid_from TEXT,
  valid_to TEXT,
  confidence REAL CHECK (confidence BETWEEN 0 AND 100),
  method TEXT,
  UNIQUE (entity_type, entity_id, field_name)
);

-- ============================================================
-- 2. WORLD DATA
-- ============================================================

CREATE TABLE IF NOT EXISTS country (
  country_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  iso2 TEXT UNIQUE,
  iso3 TEXT,
  continent TEXT,
  flag TEXT
);

CREATE TABLE IF NOT EXISTS competition (
  competition_id TEXT PRIMARY KEY,
  country_id TEXT REFERENCES country(country_id),
  name TEXT NOT NULL,
  short_name TEXT,
  type TEXT NOT NULL CHECK (type IN ('league','cup','international','youth','other')),
  tier INTEGER,
  format TEXT,
  reputation INTEGER CHECK (reputation BETWEEN 1 AND 100)
);

CREATE TABLE IF NOT EXISTS competition_season (
  season_id TEXT PRIMARY KEY,
  competition_id TEXT NOT NULL REFERENCES competition(competition_id),
  label TEXT NOT NULL,
  start_date TEXT,
  end_date TEXT,
  rounds INTEGER,
  status TEXT CHECK (status IN ('planned','active','finished','archived'))
);

CREATE TABLE IF NOT EXISTS venue (
  venue_id TEXT PRIMARY KEY,
  name TEXT,
  city TEXT,
  country_id TEXT REFERENCES country(country_id),
  capacity INTEGER CHECK (capacity >= 0)
);

CREATE TABLE IF NOT EXISTS club (
  club_id TEXT PRIMARY KEY,
  country_id TEXT NOT NULL REFERENCES country(country_id),
  name TEXT NOT NULL,
  short_name TEXT,
  founded_year INTEGER,
  reputation INTEGER NOT NULL CHECK (reputation BETWEEN 1 AND 100),
  venue_id TEXT REFERENCES venue(venue_id),
  training_level INTEGER NOT NULL DEFAULT 1 CHECK (training_level BETWEEN 1 AND 10),
  youth_level INTEGER NOT NULL DEFAULT 1 CHECK (youth_level BETWEEN 1 AND 10),
  balance INTEGER NOT NULL DEFAULT 0,
  primary_color TEXT,
  secondary_color TEXT
);

CREATE TABLE IF NOT EXISTS player (
  player_id TEXT PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  display_name TEXT NOT NULL,
  birth_date TEXT,
  nationality_country_id TEXT REFERENCES country(country_id),
  position_primary TEXT NOT NULL CHECK (position_primary IN
    ('GK','DL','DC','DR','DM','MC','AM','ML','MR','AML','AMR','FC')),
  foot TEXT CHECK (foot IN ('Left','Right','Both')),
  height_cm INTEGER,
  weight_kg INTEGER,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','retired','free_agent','inactive')),
  current_ability INTEGER CHECK (current_ability BETWEEN 1 AND 99),
  potential INTEGER CHECK (potential BETWEEN 1 AND 99),
  generated INTEGER NOT NULL DEFAULT 1 CHECK (generated IN (0,1)),
  generation_version TEXT
);

CREATE INDEX IF NOT EXISTS idx_player_nationality ON player(nationality_country_id);
CREATE INDEX IF NOT EXISTS idx_player_position ON player(position_primary);

CREATE TABLE IF NOT EXISTS player_attribute (
  player_id TEXT NOT NULL REFERENCES player(player_id) ON DELETE CASCADE,
  attr_key TEXT NOT NULL,
  value INTEGER NOT NULL CHECK (value BETWEEN 1 AND 99),
  PRIMARY KEY (player_id, attr_key)
);

CREATE TABLE IF NOT EXISTS staff (
  staff_id TEXT PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  display_name TEXT NOT NULL,
  birth_date TEXT,
  nationality_country_id TEXT REFERENCES country(country_id),
  role TEXT NOT NULL,
  reputation INTEGER CHECK (reputation BETWEEN 1 AND 100),
  club_id TEXT REFERENCES club(club_id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','unemployed','retired')),
  generated INTEGER NOT NULL DEFAULT 1 CHECK (generated IN (0,1))
);

CREATE INDEX IF NOT EXISTS idx_staff_club_role ON staff(club_id, role);

CREATE TABLE IF NOT EXISTS staff_attribute (
  staff_id TEXT NOT NULL REFERENCES staff(staff_id) ON DELETE CASCADE,
  attr_key TEXT NOT NULL,
  value INTEGER NOT NULL CHECK (value BETWEEN 1 AND 99),
  PRIMARY KEY (staff_id, attr_key)
);

-- ============================================================
-- 3. SQUADS / CONTRACTS / CAREER
-- ============================================================

CREATE TABLE IF NOT EXISTS squad_registration (
  registration_id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES player(player_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  season_id TEXT NOT NULL REFERENCES competition_season(season_id),
  squad_group TEXT NOT NULL CHECK (squad_group IN ('SENIOR','U19','U21','RESERVE')),
  shirt_number INTEGER,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','loaned_out','loaned_in','left','retired')),
  registered_at TEXT,
  UNIQUE (season_id, player_id)
);

CREATE INDEX IF NOT EXISTS idx_squad_club_season ON squad_registration(club_id, season_id, squad_group);

CREATE TABLE IF NOT EXISTS player_contract (
  contract_id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES player(player_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  wage_weekly INTEGER NOT NULL CHECK (wage_weekly >= 0),
  signing_bonus INTEGER DEFAULT 0 CHECK (signing_bonus >= 0),
  release_clause INTEGER CHECK (release_clause IS NULL OR release_clause >= 0),
  squad_role TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','expired','terminated','negotiating')),
  source_offer_id TEXT
);

CREATE INDEX IF NOT EXISTS idx_contract_player ON player_contract(player_id, status);
CREATE INDEX IF NOT EXISTS idx_contract_club ON player_contract(club_id, end_date);

CREATE TABLE IF NOT EXISTS staff_contract (
  contract_id TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL REFERENCES staff(staff_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  wage_weekly INTEGER NOT NULL CHECK (wage_weekly >= 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','expired','terminated'))
);

CREATE TABLE IF NOT EXISTS manager (
  manager_id TEXT PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  display_name TEXT NOT NULL,
  nationality_country_id TEXT REFERENCES country(country_id),
  birth_date TEXT,
  reputation INTEGER NOT NULL DEFAULT 1 CHECK (reputation BETWEEN 1 AND 100),
  preferred_formation TEXT,
  playing_style TEXT,
  generated INTEGER NOT NULL DEFAULT 1 CHECK (generated IN (0,1))
);

CREATE TABLE IF NOT EXISTS manager_attribute (
  manager_id TEXT NOT NULL REFERENCES manager(manager_id) ON DELETE CASCADE,
  attr_key TEXT NOT NULL,
  value INTEGER NOT NULL CHECK (value BETWEEN 1 AND 100),
  PRIMARY KEY (manager_id, attr_key)
);

CREATE TABLE IF NOT EXISTS manager_contract (
  contract_id TEXT PRIMARY KEY,
  manager_id TEXT NOT NULL REFERENCES manager(manager_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  salary_weekly INTEGER NOT NULL CHECK (salary_weekly >= 0),
  bonuses_json TEXT,
  promises_json TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','expired','terminated'))
);

CREATE TABLE IF NOT EXISTS manager_career (
  career_id TEXT PRIMARY KEY,
  manager_id TEXT NOT NULL REFERENCES manager(manager_id),
  club_id TEXT REFERENCES club(club_id),
  start_date TEXT NOT NULL,
  end_date TEXT,
  matches INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  titles INTEGER DEFAULT 0,
  achievements_json TEXT
);

CREATE TABLE IF NOT EXISTS achievement (
  achievement_id TEXT PRIMARY KEY,
  manager_id TEXT NOT NULL REFERENCES manager(manager_id),
  label TEXT NOT NULL,
  club_id TEXT REFERENCES club(club_id),
  season_id TEXT REFERENCES competition_season(season_id),
  achieved_at TEXT,
  description TEXT
);

-- ============================================================
-- 4. TACTICS
-- ============================================================

CREATE TABLE IF NOT EXISTS tactic (
  tactic_id TEXT PRIMARY KEY,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  manager_id TEXT REFERENCES manager(manager_id),
  name TEXT,
  formation_id TEXT NOT NULL,
  mentality TEXT NOT NULL DEFAULT 'balanced' CHECK (mentality IN
    ('verydef','def','cautious','balanced','positive','attacking')),
  tempo INTEGER NOT NULL DEFAULT 50 CHECK (tempo BETWEEN 0 AND 100),
  press INTEGER NOT NULL DEFAULT 50 CHECK (press BETWEEN 0 AND 100),
  width INTEGER NOT NULL DEFAULT 50 CHECK (width BETWEEN 0 AND 100),
  pass_directness INTEGER NOT NULL DEFAULT 50 CHECK (pass_directness BETWEEN 0 AND 100),
  defensive_line INTEGER NOT NULL DEFAULT 50 CHECK (defensive_line BETWEEN 0 AND 100),
  time_wasting INTEGER NOT NULL DEFAULT 0 CHECK (time_wasting BETWEEN 0 AND 100),
  foul_aggression INTEGER NOT NULL DEFAULT 50 CHECK (foul_aggression BETWEEN 0 AND 100),
  counter_attack INTEGER NOT NULL DEFAULT 0 CHECK (counter_attack IN (0,1)),
  offside_trap INTEGER NOT NULL DEFAULT 0 CHECK (offside_trap IN (0,1)),
  marking TEXT NOT NULL DEFAULT 'zonal' CHECK (marking IN ('zonal','man')),
  gk_distribution TEXT NOT NULL DEFAULT 'mixed' CHECK (gk_distribution IN ('short','mixed','long')),
  familiarity INTEGER NOT NULL DEFAULT 50 CHECK (familiarity BETWEEN 0 AND 100),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS tactic_slot (
  tactic_id TEXT NOT NULL REFERENCES tactic(tactic_id) ON DELETE CASCADE,
  slot_index INTEGER NOT NULL CHECK (slot_index BETWEEN 0 AND 10),
  position_code TEXT NOT NULL CHECK (position_code IN
    ('GK','DL','DC','DR','DM','MC','AM','ML','MR','AML','AMR','FC')),
  player_id TEXT REFERENCES player(player_id),
  role TEXT,
  duty TEXT CHECK (duty IN ('Defend','Support','Attack','Stopper','Cover')),
  individual_instruction TEXT,
  PRIMARY KEY (tactic_id, slot_index)
);

CREATE TABLE IF NOT EXISTS tactic_set_piece (
  tactic_id TEXT NOT NULL REFERENCES tactic(tactic_id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('captain','penalty','free_kick','corner')),
  player_id TEXT NOT NULL REFERENCES player(player_id),
  PRIMARY KEY (tactic_id, kind)
);

-- ============================================================
-- 5. FIXTURES / MATCHES / STANDINGS
-- ============================================================

CREATE TABLE IF NOT EXISTS fixture (
  fixture_id TEXT PRIMARY KEY,
  season_id TEXT NOT NULL REFERENCES competition_season(season_id),
  competition_id TEXT NOT NULL REFERENCES competition(competition_id),
  round INTEGER,
  kickoff_at TEXT,
  home_club_id TEXT NOT NULL REFERENCES club(club_id),
  away_club_id TEXT NOT NULL REFERENCES club(club_id),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN
    ('scheduled','played','postponed','cancelled','awarded')),
  UNIQUE (season_id, round, home_club_id, away_club_id)
);

CREATE INDEX IF NOT EXISTS idx_fixture_season_round ON fixture(season_id, round);

CREATE TABLE IF NOT EXISTS matches (
  match_id TEXT PRIMARY KEY,
  fixture_id TEXT NOT NULL UNIQUE REFERENCES fixture(fixture_id),
  home_score INTEGER NOT NULL DEFAULT 0 CHECK (home_score >= 0),
  away_score INTEGER NOT NULL DEFAULT 0 CHECK (away_score >= 0),
  home_xg REAL NOT NULL DEFAULT 0,
  away_xg REAL NOT NULL DEFAULT 0,
  home_possession INTEGER,
  away_possession INTEGER,
  engine_version TEXT NOT NULL,
  seed INTEGER,
  status TEXT NOT NULL DEFAULT 'finished' CHECK (status IN ('live','finished','abandoned')),
  finished_at TEXT
);

CREATE TABLE IF NOT EXISTS match_lineup (
  lineup_id TEXT PRIMARY KEY,
  match_id TEXT NOT NULL REFERENCES matches(match_id) ON DELETE CASCADE,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  player_id TEXT NOT NULL REFERENCES player(player_id),
  is_starter INTEGER NOT NULL CHECK (is_starter IN (0,1)),
  position_code TEXT,
  minutes_played INTEGER NOT NULL DEFAULT 0,
  rating REAL CHECK (rating BETWEEN 1 AND 10),
  UNIQUE (match_id, player_id)
);

CREATE TABLE IF NOT EXISTS match_event (
  event_id TEXT PRIMARY KEY,
  match_id TEXT NOT NULL REFERENCES matches(match_id) ON DELETE CASCADE,
  minute INTEGER NOT NULL CHECK (minute BETWEEN 0 AND 130),
  stoppage INTEGER NOT NULL DEFAULT 0,
  seq INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  club_id TEXT REFERENCES club(club_id),
  player_id TEXT REFERENCES player(player_id),
  related_player_id TEXT REFERENCES player(player_id),
  xg REAL,
  detail TEXT,
  UNIQUE (match_id, minute, stoppage, seq)
);

CREATE TABLE IF NOT EXISTS match_player_stat (
  match_id TEXT NOT NULL REFERENCES matches(match_id) ON DELETE CASCADE,
  player_id TEXT NOT NULL REFERENCES player(player_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  minutes INTEGER NOT NULL DEFAULT 0,
  goals INTEGER NOT NULL DEFAULT 0,
  assists INTEGER NOT NULL DEFAULT 0,
  shots INTEGER NOT NULL DEFAULT 0,
  shots_on_target INTEGER NOT NULL DEFAULT 0,
  xg REAL NOT NULL DEFAULT 0,
  passes INTEGER NOT NULL DEFAULT 0,
  key_passes INTEGER NOT NULL DEFAULT 0,
  tackles INTEGER NOT NULL DEFAULT 0,
  saves INTEGER NOT NULL DEFAULT 0,
  yellow_cards INTEGER NOT NULL DEFAULT 0,
  red_cards INTEGER NOT NULL DEFAULT 0,
  rating REAL CHECK (rating BETWEEN 1 AND 10),
  PRIMARY KEY (match_id, player_id)
);

CREATE TABLE IF NOT EXISTS standing (
  season_id TEXT NOT NULL REFERENCES competition_season(season_id),
  competition_id TEXT NOT NULL REFERENCES competition(competition_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  played INTEGER NOT NULL DEFAULT 0,
  won INTEGER NOT NULL DEFAULT 0,
  drawn INTEGER NOT NULL DEFAULT 0,
  lost INTEGER NOT NULL DEFAULT 0,
  goals_for INTEGER NOT NULL DEFAULT 0,
  goals_against INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL DEFAULT 0,
  position INTEGER,
  PRIMARY KEY (season_id, competition_id, club_id)
);

CREATE VIEW IF NOT EXISTS player_season_stats AS
SELECT
  mp.player_id,
  f.season_id,
  COUNT(*) AS appearances,
  SUM(mp.minutes) AS minutes,
  SUM(mp.goals) AS goals,
  SUM(mp.assists) AS assists,
  SUM(mp.shots) AS shots,
  SUM(mp.shots_on_target) AS shots_on_target,
  SUM(mp.xg) AS xg,
  AVG(mp.rating) AS avg_rating
FROM match_player_stat mp
JOIN matches m ON m.match_id = mp.match_id
JOIN fixture f ON f.fixture_id = m.fixture_id
GROUP BY mp.player_id, f.season_id;

-- ============================================================
-- 6. TRAINING / MEDICAL
-- ============================================================

CREATE TABLE IF NOT EXISTS training_plan (
  plan_id TEXT PRIMARY KEY,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  season_id TEXT NOT NULL REFERENCES competition_season(season_id),
  week INTEGER NOT NULL,
  focus TEXT NOT NULL,
  intensity TEXT NOT NULL CHECK (intensity IN ('verylow','low','normal','high','veryhigh')),
  days_json TEXT,
  individual_focus_json TEXT,
  created_at TEXT,
  UNIQUE (club_id, season_id, week)
);

CREATE TABLE IF NOT EXISTS training_resolution (
  resolution_id TEXT PRIMARY KEY,
  plan_id TEXT REFERENCES training_plan(plan_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  season_id TEXT NOT NULL REFERENCES competition_season(season_id),
  week INTEGER NOT NULL,
  resolved_at TEXT NOT NULL,
  gains_summary TEXT,
  injuries_created INTEGER DEFAULT 0,
  UNIQUE (club_id, season_id, week)
);

CREATE TABLE IF NOT EXISTS injury (
  injury_id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES player(player_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  injury_type TEXT NOT NULL,
  severity INTEGER NOT NULL CHECK (severity BETWEEN 1 AND 5),
  occurred_at TEXT NOT NULL,
  expected_return TEXT,
  actual_return TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','recovered','retired')),
  recurrence_risk REAL CHECK (recurrence_risk BETWEEN 0 AND 1),
  source TEXT,
  match_id TEXT REFERENCES matches(match_id)
);

CREATE INDEX IF NOT EXISTS idx_injury_player_status ON injury(player_id, status);

CREATE TABLE IF NOT EXISTS medical_treatment (
  treatment_id TEXT PRIMARY KEY,
  injury_id TEXT NOT NULL REFERENCES injury(injury_id),
  treatment_date TEXT NOT NULL,
  treatment_type TEXT NOT NULL,
  weeks_saved INTEGER DEFAULT 0,
  cost INTEGER DEFAULT 0,
  notes TEXT
);

-- ============================================================
-- 7. TRANSFERS / SCOUTING
-- ============================================================

CREATE TABLE IF NOT EXISTS transfer_window (
  window_id TEXT PRIMARY KEY,
  season_id TEXT REFERENCES competition_season(season_id),
  competition_id TEXT REFERENCES competition(competition_id),
  window_type TEXT CHECK (window_type IN ('summer','winter','registration','special')),
  opens_at TEXT,
  closes_at TEXT,
  status TEXT CHECK (status IN ('planned','open','closed'))
);

CREATE TABLE IF NOT EXISTS transfer_offer (
  offer_id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES player(player_id),
  from_club_id TEXT REFERENCES club(club_id),
  to_club_id TEXT REFERENCES club(club_id),
  direction TEXT NOT NULL CHECK (direction IN ('in','out')),
  fee INTEGER CHECK (fee IS NULL OR fee >= 0),
  currency TEXT DEFAULT 'EUR',
  installments_json TEXT,
  add_ons_json TEXT,
  sell_on_pct REAL CHECK (sell_on_pct IS NULL OR sell_on_pct BETWEEN 0 AND 100),
  exchange_player_id TEXT REFERENCES player(player_id),
  wage_offer INTEGER CHECK (wage_offer IS NULL OR wage_offer >= 0),
  contract_years INTEGER,
  signing_bonus INTEGER,
  release_clause INTEGER,
  status TEXT NOT NULL CHECK (status IN
    ('draft','submitted','countered','accepted','rejected','withdrawn','contract','completed','failed')),
  created_at TEXT NOT NULL,
  expires_at TEXT,
  rejection_reason TEXT,
  window_id TEXT REFERENCES transfer_window(window_id)
);

CREATE INDEX IF NOT EXISTS idx_offer_player_status ON transfer_offer(player_id, status);
CREATE INDEX IF NOT EXISTS idx_offer_club_direction ON transfer_offer(to_club_id, from_club_id, direction);

CREATE TABLE IF NOT EXISTS transfer_clause (
  clause_id TEXT PRIMARY KEY,
  offer_id TEXT NOT NULL REFERENCES transfer_offer(offer_id) ON DELETE CASCADE,
  clause_type TEXT NOT NULL,
  value INTEGER,
  description TEXT
);

CREATE TABLE IF NOT EXISTS loan (
  loan_id TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES player(player_id),
  from_club_id TEXT NOT NULL REFERENCES club(club_id),
  to_club_id TEXT NOT NULL REFERENCES club(club_id),
  season_id TEXT NOT NULL REFERENCES competition_season(season_id),
  fee INTEGER DEFAULT 0,
  wage_split_pct REAL CHECK (wage_split_pct BETWEEN 0 AND 100),
  buy_option INTEGER DEFAULT 0 CHECK (buy_option IN (0,1)),
  buy_obligation INTEGER DEFAULT 0 CHECK (buy_obligation IN (0,1)),
  start_date TEXT,
  end_date TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','returned','completed','terminated'))
);

CREATE TABLE IF NOT EXISTS scouting_assignment (
  assignment_id TEXT PRIMARY KEY,
  scout_id TEXT NOT NULL REFERENCES staff(staff_id),
  club_id TEXT NOT NULL REFERENCES club(club_id),
  player_id TEXT REFERENCES player(player_id),
  region TEXT,
  target TEXT,
  start_date TEXT,
  end_date TEXT,
  cost INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','completed','cancelled')),
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS scouting_report (
  report_id TEXT PRIMARY KEY,
  assignment_id TEXT REFERENCES scouting_assignment(assignment_id),
  scout_id TEXT NOT NULL REFERENCES staff(staff_id),
  player_id TEXT NOT NULL REFERENCES player(player_id),
  knowledge INTEGER NOT NULL CHECK (knowledge BETWEEN 0 AND 100),
  accuracy INTEGER NOT NULL CHECK (accuracy BETWEEN 0 AND 100),
  ability_low INTEGER,
  ability_high INTEGER,
  potential_low INTEGER,
  potential_high INTEGER,
  recommendation TEXT,
  notes TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS shortlist (
  club_id TEXT NOT NULL REFERENCES club(club_id),
  player_id TEXT NOT NULL REFERENCES player(player_id),
  added_at TEXT,
  note TEXT,
  PRIMARY KEY (club_id, player_id)
);

-- ============================================================
-- 8. FINANCE
-- ============================================================

CREATE TABLE IF NOT EXISTS finance_entry (
  entry_id TEXT PRIMARY KEY,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  entry_date TEXT NOT NULL,
  category TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('in','out')),
  amount INTEGER NOT NULL CHECK (amount >= 0),
  currency TEXT DEFAULT 'EUR',
  reference_type TEXT,
  reference_id TEXT,
  note TEXT,
  created_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_finance_club_date ON finance_entry(club_id, entry_date);

CREATE TABLE IF NOT EXISTS budget (
  budget_id TEXT PRIMARY KEY,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  season_id TEXT NOT NULL REFERENCES competition_season(season_id),
  category TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  period TEXT,
  notes TEXT,
  UNIQUE (club_id, season_id, category)
);

CREATE TABLE IF NOT EXISTS sponsorship (
  deal_id TEXT PRIMARY KEY,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  sponsor_name TEXT NOT NULL,
  amount_per_year INTEGER NOT NULL CHECK (amount_per_year >= 0),
  start_date TEXT,
  end_date TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('offered','active','expired','terminated')),
  bonuses_json TEXT,
  notes TEXT
);

-- ============================================================
-- 9. BOARD / NEWS
-- ============================================================

CREATE TABLE IF NOT EXISTS board_confidence (
  confidence_id TEXT PRIMARY KEY,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  season_id TEXT REFERENCES competition_season(season_id),
  recorded_at TEXT NOT NULL,
  results REAL CHECK (results BETWEEN 0 AND 100),
  club_vision REAL CHECK (club_vision BETWEEN 0 AND 100),
  finances REAL CHECK (finances BETWEEN 0 AND 100),
  youth REAL CHECK (youth BETWEEN 0 AND 100),
  discipline REAL CHECK (discipline BETWEEN 0 AND 100),
  transfers REAL CHECK (transfers BETWEEN 0 AND 100),
  overall REAL CHECK (overall BETWEEN 0 AND 100)
);

CREATE INDEX IF NOT EXISTS idx_board_confidence_club_date ON board_confidence(club_id, recorded_at);

CREATE TABLE IF NOT EXISTS board_objective (
  objective_id TEXT PRIMARY KEY,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  season_id TEXT NOT NULL REFERENCES competition_season(season_id),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  target TEXT,
  progress REAL,
  weight REAL,
  status TEXT NOT NULL DEFAULT 'on_track' CHECK (status IN ('on_track','at_risk','failed','achieved','pending')),
  deadline TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS board_request (
  request_id TEXT PRIMARY KEY,
  club_id TEXT NOT NULL REFERENCES club(club_id),
  season_id TEXT REFERENCES competition_season(season_id),
  request_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','withdrawn')),
  requested_at TEXT,
  resolved_at TEXT,
  amount INTEGER,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS news_item (
  news_id TEXT PRIMARY KEY,
  club_id TEXT REFERENCES club(club_id),
  created_at TEXT NOT NULL,
  category TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 1 CHECK (priority BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  body TEXT,
  related_entity_type TEXT,
  related_entity_id TEXT,
  read_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_news_club_date ON news_item(club_id, created_at);
