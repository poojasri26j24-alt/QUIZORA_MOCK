export const SQLITE_DB_NAME = 'quizora.db';

export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  display_name TEXT NOT NULL,
  bio TEXT NOT NULL,
  favorite_region TEXT NOT NULL,
  avatar_emoji TEXT NOT NULL,
  total_quizzes_completed INTEGER NOT NULL DEFAULT 0,
  total_questions_answered INTEGER NOT NULL DEFAULT 0,
  total_correct INTEGER NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 0,
  daily_goal_target INTEGER NOT NULL DEFAULT 5,
  daily_progress_count INTEGER NOT NULL DEFAULT 0,
  daily_progress_date TEXT,
  daily_challenge_completed_date TEXT,
  current_streak_days INTEGER NOT NULL DEFAULT 0,
  best_streak_days INTEGER NOT NULL DEFAULT 0,
  last_active_date TEXT,
  readiness_score INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  icon TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  region_tag TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_favorite INTEGER NOT NULL DEFAULT 0,
  is_completed INTEGER NOT NULL DEFAULT 0,
  last_viewed_at TEXT
);

CREATE TABLE IF NOT EXISTS topics (
  category_id TEXT PRIMARY KEY,
  introduction TEXT NOT NULL,
  historical_facts_json TEXT NOT NULL,
  examples_json TEXT NOT NULL,
  did_you_know TEXT NOT NULL,
  related_category_ids_json TEXT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  prompt TEXT NOT NULL,
  options_json TEXT NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  tags_json TEXT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS attempts (
  id TEXT PRIMARY KEY,
  mode TEXT NOT NULL,
  category_id TEXT NOT NULL,
  correct_count INTEGER NOT NULL,
  total_count INTEGER NOT NULL,
  accuracy_percent INTEGER NOT NULL,
  points_earned INTEGER NOT NULL,
  duration_seconds INTEGER NOT NULL,
  completed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id TEXT,
  question_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  selected_index INTEGER NOT NULL,
  is_correct INTEGER NOT NULL,
  time_spent_seconds INTEGER NOT NULL,
  answered_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  question_id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS challenges (
  reward_key TEXT PRIMARY KEY,
  challenge_date TEXT,
  points_awarded INTEGER NOT NULL DEFAULT 0,
  claimed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS achievements (
  badge_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  reward_points INTEGER NOT NULL,
  unlocked INTEGER NOT NULL DEFAULT 0,
  unlocked_at TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;
