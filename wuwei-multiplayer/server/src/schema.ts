import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const rooms = sqliteTable("rooms", {
  code: text("code").primaryKey(),
  hostId: text("host_id").notNull(),
  phase: text("phase", { enum: ["lobby", "playing", "roundEnd", "ended"] })
    .notNull()
    .default("lobby"),
  round: integer("round").notNull().default(0),
  scoreAtk: integer("score_atk").notNull().default(0),
  scoreDef: integer("score_def").notNull().default(0),
  winner: text("winner"),
  winReason: text("win_reason"),
  bombJson: text("bomb_json"),
  carrierId: text("carrier_id"),
  droppedJson: text("dropped_json"),
  freezeUntil: integer("freeze_until").notNull().default(0),
  roundEndsAt: integer("round_ends_at").notNull().default(0),
  phaseEndsAt: integer("phase_ends_at").notNull().default(0),
  matchJson: text("match_json").notNull().default('{"bots":[]}'),
  eventsJson: text("events_json").notNull().default("[]"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const players = sqliteTable(
  "players",
  {
    roomCode: text("room_code").notNull(),
    pid: text("pid").notNull(),
    name: text("name").notNull(),
    team: text("team", { enum: ["atk", "def"] }).notNull(),
    slot: integer("slot").notNull().default(0),
    agent: text("agent").notNull().default("qingyu"),
    hp: integer("hp").notNull().default(100),
    armor: integer("armor").notNull().default(100),
    alive: integer("alive").notNull().default(1),
    kills: integer("kills").notNull().default(0),
    deaths: integer("deaths").notNull().default(0),
    money: integer("money").notNull().default(800),
    token: text("token").notNull().default(""),
    stateJson: text("state_json").notNull().default("{}"),
    lastSeen: integer("last_seen").notNull(),
    joinedAt: integer("joined_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.roomCode, t.pid] })],
);

export const hitQueue = sqliteTable("hit_queue", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomCode: text("room_code").notNull(),
  botId: text("bot_id").notNull(),
  dmg: integer("dmg").notNull(),
  part: text("part").notNull().default("body"),
  shooterPid: text("shooter_pid").notNull(),
  createdAt: integer("created_at").notNull(),
});
