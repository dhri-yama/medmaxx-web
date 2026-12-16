-- MedMaxx daily games: content and schedule.
--
-- Written to run on SQLite now and to move to Supabase (Postgres) later with
-- only type changes:
--   INTEGER PRIMARY KEY            -> bigint generated always as identity
--   payload TEXT + json_valid()    -> jsonb
--   play_date TEXT 'YYYY-MM-DD'    -> date
--   created_at TEXT                -> timestamptz default now()
-- On Supabase, give the anon role SELECT on daily_schedule only where
-- play_date <= (now() at time zone 'Asia/Kolkata')::date, so future answers stay hidden.

PRAGMA foreign_keys = ON;

-- One row per game. items_per_day is how many puzzles a day's set holds
-- (This or That shows 5 pairs a day, Ballpark 3 questions, the rest 1).
CREATE TABLE IF NOT EXISTS games (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  items_per_day INTEGER NOT NULL DEFAULT 1 CHECK (items_per_day > 0)
);

-- Every playable item. The shape of payload depends on the game; see
-- lib/games/types.ts for the TypeScript type of each.
-- For hot-drug and hot-bug every row is also a guessable option, so the
-- whole set of rows is the guess list and the schedule picks the target.
CREATE TABLE IF NOT EXISTS puzzles (
  id         INTEGER PRIMARY KEY,
  game_id    TEXT NOT NULL REFERENCES games(id),
  slug       TEXT NOT NULL,
  subject    TEXT,
  payload    TEXT NOT NULL CHECK (json_valid(payload)),
  status     TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'reviewed', 'retired')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (game_id, slug),
  UNIQUE (game_id, id)
);

-- Which puzzle each game shows on each day. Days are IST calendar days,
-- the same day boundary the site uses (midnight IST).
-- The composite key on (game_id, puzzle_id) stops a day pointing at another game's puzzle.
CREATE TABLE IF NOT EXISTS daily_schedule (
  play_date TEXT NOT NULL CHECK (play_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  game_id   TEXT NOT NULL REFERENCES games(id),
  position  INTEGER NOT NULL DEFAULT 0 CHECK (position >= 0),
  puzzle_id INTEGER NOT NULL,
  PRIMARY KEY (play_date, game_id, position),
  FOREIGN KEY (game_id, puzzle_id) REFERENCES puzzles(game_id, id)
);

CREATE INDEX IF NOT EXISTS daily_schedule_game_date ON daily_schedule (game_id, play_date);

-- Everything a player can pick in Daily Case: each case's answer plus look-alikes.
CREATE TABLE IF NOT EXISTS case_diagnoses (
  name TEXT PRIMARY KEY
);
