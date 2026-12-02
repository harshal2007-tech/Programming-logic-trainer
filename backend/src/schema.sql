-- Programming Logic Trainer — SQLite schema (node:sqlite / DatabaseSync)
-- Question identity: every question has a globally unique slug id.
-- Hidden evaluation test cases are marked hidden=1 and never sent to clients.

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  username      TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,               -- "scrypt:<salt>:<hash>"
  role          TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','admin')),
  created_at    INTEGER NOT NULL
);
-- Sign-in treats both identifiers case-insensitively; enforce that at the
-- storage layer too so two accounts cannot differ only by letter case.
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_nocase ON users(username COLLATE NOCASE);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_nocase ON users(email COLLATE NOCASE);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,               -- opaque internal id, never sent to clients
  token_hash TEXT,                           -- SHA-256 of the HttpOnly cookie token
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- Bearer tokens for the native mobile client. Only the SHA-256 hash of the
-- token is stored, so a database leak cannot be replayed as a live credential.
-- Web clients keep using the HttpOnly session cookie.
CREATE TABLE IF NOT EXISTS mobile_tokens (
  id           TEXT PRIMARY KEY,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash   TEXT UNIQUE NOT NULL,
  label        TEXT,
  created_at   INTEGER NOT NULL,
  last_used_at INTEGER,
  expires_at   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_mobile_tokens_user ON mobile_tokens(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mobile_tokens_expiry ON mobile_tokens(expires_at);

CREATE TABLE IF NOT EXISTS languages (
  id          TEXT PRIMARY KEY,              -- java | python | c | cpp
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS topics (
  id          TEXT PRIMARY KEY,              -- slug, e.g. 'java-variables'
  language_id TEXT NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order  INTEGER NOT NULL,
  UNIQUE(language_id, name)
);
CREATE INDEX IF NOT EXISTS idx_topics_lang ON topics(language_id, sort_order);

CREATE TABLE IF NOT EXISTS questions (
  id            TEXT PRIMARY KEY,            -- slug, e.g. 'java-variables-l1-01-age-in-months'
  topic_id      TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  level         INTEGER NOT NULL CHECK (level IN (1,2,3)),
  seq           INTEGER NOT NULL,            -- position within topic (across levels)
  title         TEXT NOT NULL,
  type          TEXT NOT NULL DEFAULT 'coding' CHECK (type IN ('coding','predict_output','debug','complete_code','mcq','concept','practical')),
  statement     TEXT NOT NULL,               -- full problem statement
  objective     TEXT,                        -- learning objective
  concept       TEXT,                        -- concept description
  input_format  TEXT,
  output_format TEXT,
  constraints   TEXT,
  complexity    TEXT,
  starter_code  TEXT NOT NULL,
  edge_cases    TEXT,                        -- JSON array
  tags          TEXT,                        -- JSON array
  source        TEXT,                        -- JSON attribution {title,url,licence}
  verified      INTEGER NOT NULL DEFAULT 0,  -- 1 only after execution verification
  version       INTEGER NOT NULL DEFAULT 1,
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL,
  UNIQUE(topic_id, title)
);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id, level, seq);

CREATE TABLE IF NOT EXISTS question_examples (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id  TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  input        TEXT NOT NULL,
  output       TEXT NOT NULL,
  explanation  TEXT,
  sort_order   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_examples_q ON question_examples(question_id, sort_order);

CREATE TABLE IF NOT EXISTS hints (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  level       INTEGER NOT NULL,              -- 1 = gentle, N = strongest
  text        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_hints_q ON hints(question_id, level);

CREATE TABLE IF NOT EXISTS solutions (
  question_id     TEXT PRIMARY KEY REFERENCES questions(id) ON DELETE CASCADE,
  code            TEXT NOT NULL,
  explanation_en  TEXT NOT NULL,
  explanation_hi  TEXT
);

-- Curriculum-aware reference solutions. The stored solution above remains the
-- canonical advanced answer; a variant lets the same question offer a simpler
-- answer that only uses concepts the learner has already reached.
CREATE TABLE IF NOT EXISTS solution_variants (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id       TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  slug              TEXT NOT NULL,
  label             TEXT NOT NULL,
  level             INTEGER NOT NULL DEFAULT 1,   -- 1 simplest, higher = more advanced
  requires_concepts TEXT NOT NULL DEFAULT '[]',   -- JSON array, e.g. ["loops"]
  code              TEXT NOT NULL,
  explanation_en    TEXT NOT NULL,
  explanation_hi    TEXT,
  verified          INTEGER NOT NULL DEFAULT 0,
  sort_order        INTEGER NOT NULL DEFAULT 0,
  UNIQUE (question_id, slug)
);
CREATE INDEX IF NOT EXISTS idx_solution_variants_q ON solution_variants(question_id, sort_order);

CREATE TABLE IF NOT EXISTS test_cases (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  question_id     TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  input           TEXT NOT NULL,
  expected_output TEXT NOT NULL,
  hidden          INTEGER NOT NULL DEFAULT 1,  -- 1 = private evaluation case
  sort_order      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tests_q ON test_cases(question_id, sort_order);

CREATE TABLE IF NOT EXISTS progress (
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id  TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status       TEXT NOT NULL DEFAULT 'attempted' CHECK (status IN ('attempted','completed','revealed_solution')),
  attempts     INTEGER NOT NULL DEFAULT 1,
  best_passes  INTEGER,
  total_tests  INTEGER,
  completed_at INTEGER,
  updated_at   INTEGER NOT NULL,
  PRIMARY KEY (user_id, question_id)
);
CREATE INDEX IF NOT EXISTS idx_progress_user ON progress(user_id);

CREATE TABLE IF NOT EXISTS submissions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id  TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  language_id  TEXT NOT NULL,
  code         TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('accepted','failed','compile_error','runtime_error','timeout','error')),
  passed       INTEGER,
  total        INTEGER,
  output       TEXT,
  error        TEXT,
  duration_ms  INTEGER,
  created_at   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_submissions_user_time ON submissions(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS bookmarks (
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  created_at  INTEGER NOT NULL,
  PRIMARY KEY (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS drafts (
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  code        TEXT NOT NULL,
  updated_at  INTEGER NOT NULL,
  PRIMARY KEY (user_id, question_id)
);

-- ---------------------------------------------------------------------------
-- Multi-file workspaces
--
-- A workspace belongs to one account and (for the practice editor) one
-- question. Files are stored as text rows so save/rename/reopen work on any
-- server instance without a shared filesystem. Paths are validated by
-- backend/src/workspace.js; they are never used as raw filesystem paths until
-- execution, where they are confined to a fresh temporary directory.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workspaces (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id   TEXT REFERENCES questions(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  language_id   TEXT NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  entry_file_id TEXT,
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_workspaces_user ON workspaces(user_id, updated_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_workspaces_user_question
  ON workspaces(user_id, question_id) WHERE question_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS workspace_files (
  id           TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  path         TEXT NOT NULL,
  content      TEXT NOT NULL DEFAULT '',
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL,
  UNIQUE(workspace_id, path)
);
CREATE INDEX IF NOT EXISTS idx_workspace_files_ws ON workspace_files(workspace_id, path);

-- Quiz attempts are kept server-side so scores survive reloads and devices.
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode        TEXT NOT NULL,
  language_id TEXT,
  level       INTEGER,
  topic       TEXT,
  quiz_mode   TEXT,
  score       INTEGER NOT NULL,
  total       INTEGER NOT NULL,
  duration_ms INTEGER,
  detail      TEXT,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON quiz_attempts(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS content_sources (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  url         TEXT,
  licence     TEXT,
  note        TEXT,
  reviewed_at INTEGER
);

-- Small key/value store for deployment bookkeeping. The content bundle
-- fingerprint lets a restart apply a new bank + verification report exactly
-- once, before the API starts serving, without touching user data.
CREATE TABLE IF NOT EXISTS app_meta (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rate_limit_hits (
  key        TEXT NOT NULL,                  -- e.g. 'exec:<userId>'
  window_start INTEGER NOT NULL,
  count    INTEGER NOT NULL,
  PRIMARY KEY (key, window_start)
);

-- Administrative content changes are recorded independently of the question row.
-- question_id is intentionally not a foreign key so the audit trail survives deletes.
CREATE TABLE IF NOT EXISTS admin_audit (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action      TEXT NOT NULL CHECK (action IN ('create_question','update_question','delete_question')),
  question_id TEXT NOT NULL,
  detail      TEXT,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_time ON admin_audit(created_at DESC);

-- ---------------------------------------------------------------------------
-- PLT Logic Arena
--
-- The server is the only authority for the question sequence, round clock,
-- scoring and winner. Clients receive public question data and their own
-- result only. Arena questions are curated in backend/src/arena_bank.js and
-- are intentionally separate from the practice/quiz banks, so a game balance
-- change can never alter learner progress content.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS arena_rooms (
  id               TEXT PRIMARY KEY,
  code             TEXT NOT NULL UNIQUE,
  host_user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode             TEXT NOT NULL CHECK (mode IN ('solo','multi')),
  language         TEXT NOT NULL CHECK (language IN ('java','python','c','cpp','mixed')),
  max_players      INTEGER NOT NULL CHECK (max_players BETWEEN 1 AND 4),
  status           TEXT NOT NULL DEFAULT 'lobby'
                   CHECK (status IN ('lobby','playing','finished','abandoned')),
  seed             TEXT NOT NULL,
  current_round    INTEGER NOT NULL DEFAULT 0 CHECK (current_round BETWEEN 0 AND 5),
  round_started_at INTEGER,
  round_deadline_at INTEGER,
  started_at       INTEGER,
  finished_at      INTEGER,
  created_at       INTEGER NOT NULL,
  updated_at       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_arena_rooms_status ON arena_rooms(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_arena_rooms_host ON arena_rooms(host_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS arena_players (
  room_id      TEXT NOT NULL REFERENCES arena_rooms(id) ON DELETE CASCADE,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  username     TEXT NOT NULL,
  slot         INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 4),
  is_host      INTEGER NOT NULL DEFAULT 0,
  score        INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  joined_at    INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  completed_at INTEGER,
  PRIMARY KEY (room_id, user_id),
  UNIQUE (room_id, slot)
);
CREATE INDEX IF NOT EXISTS idx_arena_players_user ON arena_players(user_id, joined_at DESC);

CREATE TABLE IF NOT EXISTS arena_room_questions (
  room_id      TEXT NOT NULL REFERENCES arena_rooms(id) ON DELETE CASCADE,
  round        INTEGER NOT NULL CHECK (round BETWEEN 1 AND 5),
  question_id  TEXT NOT NULL,
  language_id  TEXT NOT NULL CHECK (language_id IN ('java','python','c','cpp')),
  sort_order   INTEGER NOT NULL,
  PRIMARY KEY (room_id, round)
);
CREATE INDEX IF NOT EXISTS idx_arena_room_questions_room ON arena_room_questions(room_id, sort_order);

CREATE TABLE IF NOT EXISTS arena_submissions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id      TEXT NOT NULL REFERENCES arena_rooms(id) ON DELETE CASCADE,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  round        INTEGER NOT NULL CHECK (round BETWEEN 1 AND 5),
  question_id  TEXT NOT NULL,
  language_id  TEXT NOT NULL,
  answer       TEXT,
  code         TEXT,
  status       TEXT NOT NULL,
  passed       INTEGER,
  total        INTEGER,
  points       INTEGER NOT NULL DEFAULT 0,
  speed_bonus  INTEGER NOT NULL DEFAULT 0,
  duration_ms  INTEGER,
  detail       TEXT,
  created_at   INTEGER NOT NULL,
  UNIQUE (room_id, user_id, round)
);
CREATE INDEX IF NOT EXISTS idx_arena_submissions_room ON arena_submissions(room_id, round, created_at);

CREATE TABLE IF NOT EXISTS arena_history (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id       TEXT NOT NULL,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode          TEXT NOT NULL,
  language      TEXT NOT NULL,
  players       INTEGER NOT NULL,
  score         INTEGER NOT NULL,
  max_score     INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  rank          INTEGER,
  winner        INTEGER NOT NULL DEFAULT 0,
  completion_ms INTEGER,
  detail        TEXT,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_arena_history_user ON arena_history(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_arena_history_room ON arena_history(room_id);

-- ---------------------------------------------------------------------------
-- Programming Game Arena - solo and local pass-and-play
--
-- These tables are deliberately separate from arena_rooms. The online Arena
-- remains a shared-timer room experience; this flow is turn-based and can be
-- played by 1-4 named people on one signed-in device. The signed-in user owns
-- the session and the persistent question-rotation history. Every answer and
-- score is still calculated on the server.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS game_sessions (
  id                TEXT PRIMARY KEY,
  user_id           TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode              TEXT NOT NULL CHECK (mode IN ('solo','local')),
  category          TEXT NOT NULL CHECK (category IN ('mixed','mcq','program','debug','logic')),
  language          TEXT NOT NULL CHECK (language IN ('java','python','c','cpp','mixed')),
  difficulty        INTEGER NOT NULL CHECK (difficulty BETWEEN 1 AND 3),
  total_questions   INTEGER NOT NULL CHECK (total_questions BETWEEN 1 AND 10),
  status            TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','finished','abandoned')),
  current_round     INTEGER NOT NULL DEFAULT 1,
  current_player_slot INTEGER NOT NULL DEFAULT 1,
  phase             TEXT NOT NULL DEFAULT 'answering' CHECK (phase IN ('answering','feedback')),
  max_score         INTEGER NOT NULL DEFAULT 0,
  rotation_note     TEXT,
  turn_started_at   INTEGER NOT NULL,
  started_at        INTEGER NOT NULL,
  finished_at       INTEGER,
  created_at        INTEGER NOT NULL,
  updated_at        INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_game_sessions_user ON game_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_game_sessions_active ON game_sessions(user_id, status, updated_at DESC);

CREATE TABLE IF NOT EXISTS game_players (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id     TEXT NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  slot           INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 4),
  name           TEXT NOT NULL,
  score          INTEGER NOT NULL DEFAULT 0,
  correct_count  INTEGER NOT NULL DEFAULT 0,
  answered_count INTEGER NOT NULL DEFAULT 0,
  total_ms       INTEGER NOT NULL DEFAULT 0,
  finished_at    INTEGER,
  UNIQUE (session_id, slot)
);
CREATE INDEX IF NOT EXISTS idx_game_players_session ON game_players(session_id, slot);

CREATE TABLE IF NOT EXISTS game_session_questions (
  session_id   TEXT NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  round        INTEGER NOT NULL CHECK (round BETWEEN 1 AND 10),
  question_key TEXT NOT NULL,
  category     TEXT NOT NULL CHECK (category IN ('mcq','program','debug','logic')),
  language_id  TEXT NOT NULL CHECK (language_id IN ('java','python','c','cpp')),
  level        INTEGER NOT NULL CHECK (level BETWEEN 1 AND 3),
  source       TEXT NOT NULL,
  type         TEXT NOT NULL CHECK (type IN ('choice','code')),
  points       INTEGER NOT NULL DEFAULT 20,
  sort_order   INTEGER NOT NULL,
  PRIMARY KEY (session_id, round)
);
CREATE INDEX IF NOT EXISTS idx_game_questions_session ON game_session_questions(session_id, sort_order);

CREATE TABLE IF NOT EXISTS game_answers (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id   TEXT NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  player_id    INTEGER NOT NULL REFERENCES game_players(id) ON DELETE CASCADE,
  round        INTEGER NOT NULL,
  question_key TEXT NOT NULL,
  answer_index INTEGER,
  code         TEXT,
  status       TEXT NOT NULL,
  passed       INTEGER,
  total        INTEGER,
  points       INTEGER NOT NULL DEFAULT 0,
  duration_ms  INTEGER,
  detail       TEXT,
  created_at   INTEGER NOT NULL,
  UNIQUE (session_id, player_id, round)
);
CREATE INDEX IF NOT EXISTS idx_game_answers_session ON game_answers(session_id, round, created_at);

CREATE TABLE IF NOT EXISTS game_question_history (
  user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_key     TEXT NOT NULL,
  category         TEXT NOT NULL,
  language_id      TEXT NOT NULL,
  level            INTEGER NOT NULL,
  source           TEXT NOT NULL,
  last_session_id  TEXT,
  last_played_at   INTEGER NOT NULL,
  times_played     INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, question_key)
);
CREATE INDEX IF NOT EXISTS idx_game_history_user_scope
  ON game_question_history(user_id, category, language_id, level, last_played_at DESC);

-- ---------------------------------------------------------------------------
-- Daily Challenge
--
-- One centrally stored set per Indian calendar date (Asia/Kolkata). The set is
-- created once and shared by every account, so refreshing or signing in from a
-- different device cannot reshuffle the day. Participation and answers are
-- account-scoped; a unique (participation, position) row is the anti-replay
-- guard. Scores and the leaderboard are derived from these saved rows.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS daily_challenges (
  challenge_date   TEXT PRIMARY KEY,                 -- YYYY-MM-DD, Asia/Kolkata
  timezone         TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  title            TEXT NOT NULL,
  total_questions  INTEGER NOT NULL DEFAULT 5 CHECK (total_questions BETWEEN 1 AND 10),
  max_score        INTEGER NOT NULL DEFAULT 100,
  seed             TEXT NOT NULL,
  created_at       INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_challenge_questions (
  challenge_date  TEXT NOT NULL REFERENCES daily_challenges(challenge_date) ON DELETE CASCADE,
  position        INTEGER NOT NULL CHECK (position BETWEEN 1 AND 10),
  question_key    TEXT NOT NULL,
  category        TEXT NOT NULL CHECK (category IN ('mcq','logic','debug','program')),
  language_id     TEXT NOT NULL CHECK (language_id IN ('java','python','c','cpp')),
  level           INTEGER NOT NULL CHECK (level BETWEEN 1 AND 3),
  source          TEXT NOT NULL,
  type            TEXT NOT NULL CHECK (type IN ('choice','code')),
  points          INTEGER NOT NULL DEFAULT 20,
  PRIMARY KEY (challenge_date, position),
  UNIQUE (challenge_date, question_key)
);
CREATE INDEX IF NOT EXISTS idx_daily_questions_key ON daily_challenge_questions(question_key);

CREATE TABLE IF NOT EXISTS daily_participations (
  id                  TEXT PRIMARY KEY,
  challenge_date      TEXT NOT NULL REFERENCES daily_challenges(challenge_date) ON DELETE CASCADE,
  user_id             TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status              TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','completed')),
  score               INTEGER NOT NULL DEFAULT 0,
  correct_count       INTEGER NOT NULL DEFAULT 0,
  answered_count      INTEGER NOT NULL DEFAULT 0,
  total_questions     INTEGER NOT NULL DEFAULT 5,
  max_score           INTEGER NOT NULL DEFAULT 100,
  current_position    INTEGER NOT NULL DEFAULT 1,
  phase               TEXT NOT NULL DEFAULT 'answering' CHECK (phase IN ('answering','feedback')),
  total_ms            INTEGER NOT NULL DEFAULT 0,
  question_started_at INTEGER NOT NULL,
  started_at          INTEGER NOT NULL,
  completed_at        INTEGER,
  updated_at          INTEGER NOT NULL,
  UNIQUE (challenge_date, user_id)
);
CREATE INDEX IF NOT EXISTS idx_daily_participation_user
  ON daily_participations(user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_daily_participation_board
  ON daily_participations(challenge_date, score DESC, correct_count DESC, total_ms ASC, completed_at ASC);

CREATE TABLE IF NOT EXISTS daily_answers (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  participation_id  TEXT NOT NULL REFERENCES daily_participations(id) ON DELETE CASCADE,
  position          INTEGER NOT NULL CHECK (position BETWEEN 1 AND 10),
  question_key      TEXT NOT NULL,
  answer_index      INTEGER,
  code              TEXT,
  status            TEXT NOT NULL,
  passed            INTEGER,
  total             INTEGER,
  points            INTEGER NOT NULL DEFAULT 0,
  duration_ms       INTEGER,
  detail            TEXT,
  created_at        INTEGER NOT NULL,
  UNIQUE (participation_id, position)
);
CREATE INDEX IF NOT EXISTS idx_daily_answers_participation
  ON daily_answers(participation_id, position);

-- Small account-scoped preference record. localStorage keeps the UI instant;
-- this table keeps the choice across devices and browser data clears.
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id        TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  audio_muted    INTEGER NOT NULL DEFAULT 0,
  audio_volume   REAL NOT NULL DEFAULT 0.55,
  music_enabled  INTEGER NOT NULL DEFAULT 0,
  music_volume   REAL NOT NULL DEFAULT 0.16,
  updated_at     INTEGER NOT NULL
);
