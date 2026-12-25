DROP TABLE entries;
--> statement-breakpoint
DROP TABLE entry_details;
--> statement-breakpoint
CREATE TABLE rooms (
  code TEXT PRIMARY KEY,
  host_id TEXT NOT NULL,
  phase TEXT NOT NULL DEFAULT 'lobby',
  round INTEGER NOT NULL DEFAULT 0,
  score_atk INTEGER NOT NULL DEFAULT 0,
  score_def INTEGER NOT NULL DEFAULT 0,
  winner TEXT,
  win_reason TEXT,
  bomb_json TEXT,
  carrier_id TEXT,
  dropped_json TEXT,
  freeze_until INTEGER NOT NULL DEFAULT 0,
  round_ends_at INTEGER NOT NULL DEFAULT 0,
  phase_ends_at INTEGER NOT NULL DEFAULT 0,
  match_json TEXT NOT NULL DEFAULT '{"bots":[]}',
  events_json TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE players (
  room_code TEXT NOT NULL,
  pid TEXT NOT NULL,
  name TEXT NOT NULL,
  team TEXT NOT NULL,
  slot INTEGER NOT NULL DEFAULT 0,
  agent TEXT NOT NULL DEFAULT 'qingyu',
  hp INTEGER NOT NULL DEFAULT 100,
  armor INTEGER NOT NULL DEFAULT 100,
  alive INTEGER NOT NULL DEFAULT 1,
  kills INTEGER NOT NULL DEFAULT 0,
  deaths INTEGER NOT NULL DEFAULT 0,
  money INTEGER NOT NULL DEFAULT 800,
  state_json TEXT NOT NULL DEFAULT '{}',
  last_seen INTEGER NOT NULL,
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (room_code, pid)
);
--> statement-breakpoint
CREATE TABLE hit_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_code TEXT NOT NULL,
  bot_id TEXT NOT NULL,
  dmg INTEGER NOT NULL,
  part TEXT NOT NULL DEFAULT 'body',
  shooter_pid TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
