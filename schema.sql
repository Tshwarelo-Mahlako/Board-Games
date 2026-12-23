CREATE TABLE IF NOT EXISTS games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  winner TEXT NOT NULL CHECK (winner IN ('red', 'blue')),
  variant TEXT NOT NULL DEFAULT '12-piece' CHECK (variant IN ('12-piece')),
  red_cows INTEGER NOT NULL CHECK (red_cows BETWEEN 0 AND 12),
  blue_cows INTEGER NOT NULL CHECK (blue_cows BETWEEN 0 AND 12),
  turns INTEGER NOT NULL CHECK (turns > 0),
  finished_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tournament_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_name TEXT NOT NULL,
  player_country TEXT NOT NULL,
  tier TEXT NOT NULL,
  stage_reached TEXT NOT NULL,
  won_tournament INTEGER NOT NULL DEFAULT 0,
  matches_won INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- One row per player per completed match. Powers the player leaderboard
-- and each player's personal game history across every board game.
CREATE TABLE IF NOT EXISTS player_matches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'local',
  player_name TEXT NOT NULL,
  opponent_name TEXT,
  result TEXT NOT NULL CHECK (result IN ('win', 'loss', 'draw')),
  turns INTEGER NOT NULL DEFAULT 0,
  played_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_player_matches_name ON player_matches (player_name);
CREATE INDEX IF NOT EXISTS idx_player_matches_game ON player_matches (game);
