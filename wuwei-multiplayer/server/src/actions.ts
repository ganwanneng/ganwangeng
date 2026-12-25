// 五位契约联机版 server: rooms + tick sync.
// No WebSocket in this runtime: clients tick ~10Hz, each tick uploads own
// state + events and returns the full room snapshot. Host client simulates
// bots/round flow and uploads bot states; server owns hp/money/score/bomb.
import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, asc, eq, lt } from "drizzle-orm";
import * as schema from "./schema";
import {
  BOMB_TIME_MS, FREEZE_MS, ROUND_TIME_MS, SHOP, SITES, STALE_MS, WIN_SCORE,
  type Team,
} from "./shared";

type Db = ReturnType<Ctx["db"]>;
type Room = typeof schema.rooms.$inferSelect;
type Player = typeof schema.players.$inferSelect;

const stateSchema = z.object({
  x: z.number().default(0), y: z.number().default(0), z: z.number().default(0),
  yaw: z.number().default(0), pitch: z.number().default(0),
  weapon: z.string().default(""), slot: z.number().int().default(0),
  crouch: z.boolean().default(false), moving: z.boolean().default(false),
  fireSeq: z.number().int().default(0),
  tracer: z.tuple([z.number(), z.number(), z.number()]).nullable().default(null),
});
const botSchema = stateSchema.extend({
  id: z.string(), name: z.string(), team: z.enum(["atk", "def"]),
  bslot: z.number().int().default(0), agent: z.string().default("qingyu"),
  hp: z.number().default(100), alive: z.boolean().default(true),
  takeoverPid: z.string().nullable().default(null),
});
export type PlayerState = z.infer<typeof stateSchema>;
export type BotState = z.infer<typeof botSchema>;

const snapshotSchema = z.object({
  ok: z.boolean(),
  error: z.string().nullable(),
  serverTime: z.number(),
  room: z.object({
    code: z.string(), hostId: z.string(), phase: z.string(), round: z.number(),
    scoreAtk: z.number(), scoreDef: z.number(),
    winner: z.string().nullable(), winReason: z.string().nullable(),
    bomb: z.object({ site: z.string(), x: z.number(), z: z.number(), explodeAt: z.number() }).nullable(),
    carrierId: z.string().nullable(),
    dropped: z.object({ x: z.number(), z: z.number() }).nullable(),
    freezeUntil: z.number(), roundEndsAt: z.number(), phaseEndsAt: z.number(),
  }).nullable(),
  players: z.array(z.object({
    pid: z.string(), name: z.string(), team: z.string(), slot: z.number(),
    agent: z.string(), hp: z.number(), armor: z.number(), alive: z.boolean(), kills: z.number(),
    deaths: z.number(), money: z.number(), stale: z.boolean(), state: stateSchema,
  })),
  bots: z.array(botSchema),
  feed: z.array(z.object({ kind: z.string(), text: z.string(), at: z.number() })),
  myToken: z.string().nullable(),
  drainedHits: z.array(z.object({ botId: z.string(), dmg: z.number(), part: z.string(), shooterPid: z.string() })),
});
type Snapshot = z.infer<typeof snapshotSchema>;

function parseJson<T>(s: string, fallback: T): T {
  try { return JSON.parse(s) as T; } catch { return fallback; }
}
function feed(room: Room, kind: string, text: string) {
  const list = parseJson<{ kind: string; text: string; at: number }[]>(room.eventsJson, []);
  list.push({ kind, text, at: Date.now() });
  room.eventsJson = JSON.stringify(list.slice(-8));
}
async function loadRoom(db: Db, code: string): Promise<Room | null> {
  const rows = await db.select().from(schema.rooms).where(eq(schema.rooms.code, code));
  return rows[0] ?? null;
}
async function loadPlayers(db: Db, code: string): Promise<Player[]> {
  return db.select().from(schema.players)
    .where(eq(schema.players.roomCode, code)).orderBy(asc(schema.players.joinedAt));
}
async function saveRoom(db: Db, room: Room) {
  room.updatedAt = Date.now();
  const { code, ...rest } = room;
  await db.update(schema.rooms).set(rest).where(eq(schema.rooms.code, code));
}
async function savePlayer(db: Db, p: Player) {
  const { roomCode, pid, ...rest } = p;
  await db.update(schema.players).set(rest)
    .where(and(eq(schema.players.roomCode, roomCode), eq(schema.players.pid, pid)));
}

function snapshot(room: Room | null, players: Player[], drainedHits: Snapshot["drainedHits"] = [], myToken: string | null = null): Snapshot {
  const now = Date.now();
  if (!room) {
    return { ok: false, error: "房间不存在或已解散", serverTime: now, room: null, players: [], bots: [], feed: [], myToken: null, drainedHits };
  }
  const match = parseJson<{ bots: BotState[] }>(room.matchJson, { bots: [] });
  return {
    ok: true, error: null, serverTime: now,
    room: {
      code: room.code, hostId: room.hostId, phase: room.phase, round: room.round,
      scoreAtk: room.scoreAtk, scoreDef: room.scoreDef, winner: room.winner,
      winReason: room.winReason,
      bomb: parseJson(room.bombJson ?? "null", null),
      carrierId: room.carrierId,
      dropped: parseJson(room.droppedJson ?? "null", null),
      freezeUntil: room.freezeUntil, roundEndsAt: room.roundEndsAt, phaseEndsAt: room.phaseEndsAt,
    },
    players: players.map((p) => ({
      pid: p.pid, name: p.name, team: p.team, slot: p.slot, agent: p.agent,
      hp: p.hp, armor: p.armor, alive: p.alive === 1, kills: p.kills, deaths: p.deaths,
      money: p.money, stale: now - p.lastSeen > STALE_MS,
      state: stateSchema.parse(parseJson(p.stateJson, {})),
    })),
    bots: (match.bots ?? []).map((b) => botSchema.parse(b)),
    feed: parseJson(room.eventsJson, []),
    myToken,
    drainedHits,
  };
}

function endRound(room: Room, players: Player[], winner: Team, reason: string) {
  if (room.phase !== "playing") return;
  room.phase = "roundEnd";
  room.winner = winner;
  room.winReason = reason;
  room.phaseEndsAt = Date.now() + 5_000;
  if (winner === "atk") room.scoreAtk += 1; else room.scoreDef += 1;
  for (const p of players) {
    p.money = Math.min(16000, p.money + (p.team === winner ? 1400 : 800));
  }
  feed(room, "round", `${winner === "atk" ? "攻方" : "守方"}拿下回合 · ${reason}`);
}

function startRound(room: Room, players: Player[]) {
  const now = Date.now();
  room.phase = "playing";
  room.round += 1;
  room.winner = null;
  room.winReason = null;
  room.bombJson = null;
  room.droppedJson = null;
  room.freezeUntil = now + FREEZE_MS;
  room.roundEndsAt = room.freezeUntil + ROUND_TIME_MS;
  room.phaseEndsAt = 0;
  const carrier = players.find((p) => p.team === "atk" && p.slot === 0);
  room.carrierId = carrier ? carrier.pid : "bot-atk-0";
  const match = parseJson<{ bots: BotState[]; expected?: number }>(room.matchJson, { bots: [] });
  room.matchJson = JSON.stringify({ bots: [], expected: match.expected ?? 0 });
  for (const p of players) { p.hp = 100; p.armor = 100; p.alive = 1; }
}

async function persistAll(db: Db, room: Room, players: Player[]) {
  await saveRoom(db, room);
  for (const p of players) await savePlayer(db, p);
}

function cleanName(raw: string): string {
  const cleaned = raw.replace(/[<>"'&\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 12);
  return cleaned || "玩家";
}
function newToken(): string {
  return `${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}
function authed(players: Player[], pid: string, token: string | undefined): Player | null {
  const me = players.find((p) => p.pid === pid);
  if (!me || !token || me.token !== token) return null;
  return me;
}
const tokenField = z.string().min(8).max(96);
const nameField = z.string().trim().min(1, "先填个名字").max(12, "名字最多 12 个字");
const pidField = z.string().min(8).max(64);
const codeField = z.string().trim().toUpperCase().length(6);

export const Actions = {
  createRoom: defineAction({
    description: "创建一个联机房间，返回房间码和房间快照，创建者成为房主。",
    request: z.object({ name: nameField, pid: pidField }),
    response: snapshotSchema,
    async handler(ctx, args): Promise<Snapshot> {
      const db = ctx.db<typeof schema>();
      const now = Date.now();
      await db.delete(schema.rooms).where(lt(schema.rooms.updatedAt, now - 6 * 3600_000));
      const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      let code = "";
      for (let tries = 0; tries < 20; tries++) {
        code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
        if (!(await loadRoom(db, code))) break;
      }
      await db.insert(schema.rooms).values({
        code, hostId: args.pid, phase: "lobby", createdAt: now, updatedAt: now,
      });
      const token = newToken();
      await db.insert(schema.players).values({
        roomCode: code, pid: args.pid, name: cleanName(args.name), team: "atk", slot: 0, token,
        agent: Math.random() < 0.5 ? "qingyu" : "lanfeng",
        lastSeen: now, joinedAt: now,
      });
      const room = await loadRoom(db, code);
      return snapshot(room, await loadPlayers(db, code), [], token);
    },
  }),

  joinRoom: defineAction({
    description: "用房间码和名字加入房间；同一设备重连会恢复原身份和队伍。",
    request: z.object({
      code: codeField, name: nameField, pid: pidField,
      team: z.enum(["atk", "def"]).optional(), token: tokenField.optional(),
    }),
    response: snapshotSchema,
    async handler(ctx, args): Promise<Snapshot> {
      const db = ctx.db<typeof schema>();
      const room = await loadRoom(db, args.code);
      if (!room) return snapshot(null, []);
      const players = await loadPlayers(db, args.code);
      const now = Date.now();
      const existing = players.find((p) => p.pid === args.pid);
      if (existing) {
        if (!args.token || existing.token !== args.token) {
          return { ...snapshot(room, players), ok: false, error: "这个身份已在房间里，请用原来的设备重连" };
        }
        existing.name = cleanName(args.name);
        existing.lastSeen = now;
        await savePlayer(db, existing);
        return snapshot(room, await loadPlayers(db, args.code), [], existing.token);
      }
      const atkN = players.filter((p) => p.team === "atk").length;
      const defN = players.filter((p) => p.team === "def").length;
      let team: Team = args.team ?? (atkN <= defN ? "atk" : "def");
      if ((team === "atk" ? atkN : defN) >= 5) team = team === "atk" ? "def" : "atk";
      if ((team === "atk" ? atkN : defN) >= 5) {
        return { ...snapshot(room, players), ok: false, error: "房间已满（最多 10 名真人）" };
      }
      const usedSlots = new Set(players.filter((p) => p.team === team).map((p) => p.slot));
      let slot = 0;
      while (usedSlots.has(slot)) slot++;
      const token = newToken();
      await db.insert(schema.players).values({
        roomCode: args.code, pid: args.pid, name: cleanName(args.name), team, slot, token,
        agent: Math.random() < 0.5 ? "qingyu" : "lanfeng",
        alive: room.phase === "lobby" ? 1 : 0,
        lastSeen: now, joinedAt: now,
      });
      feed(room, "join", `${cleanName(args.name)} 加入了${team === "atk" ? "攻方" : "守方"}`);
      await saveRoom(db, room);
      return snapshot(room, await loadPlayers(db, args.code), [], token);
    },
  }),

  setTeam: defineAction({
    description: "在大厅切换攻方/守方（每队最多 5 名真人）。",
    request: z.object({ code: codeField, pid: pidField, team: z.enum(["atk", "def"]), token: tokenField }),
    response: snapshotSchema,
    async handler(ctx, args): Promise<Snapshot> {
      const db = ctx.db<typeof schema>();
      const room = await loadRoom(db, args.code);
      if (!room) return snapshot(null, []);
      const players = await loadPlayers(db, args.code);
      const me = authed(players, args.pid, args.token);
      if (!me) return { ...snapshot(room, players), ok: false, error: "身份校验失败，请重新加入房间" };
      if (room.phase !== "lobby") return snapshot(room, players);
      const n = players.filter((p) => p.team === args.team && p.pid !== args.pid).length;
      if (n >= 5) return { ...snapshot(room, players), ok: false, error: "这一队真人已满 5 人" };
      const used = new Set(players.filter((p) => p.team === args.team && p.pid !== args.pid).map((p) => p.slot));
      let slot = 0;
      while (used.has(slot)) slot++;
      me.team = args.team;
      me.slot = slot;
      await savePlayer(db, me);
      return snapshot(room, await loadPlayers(db, args.code));
    },
  }),

  leaveRoom: defineAction({
    description: "离开房间；房主离开时自动把房主转给下一位玩家。",
    request: z.object({ code: codeField, pid: pidField, token: tokenField }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await loadPlayers(db, args.code);
      if (!authed(existing, args.pid, args.token)) return { ok: false };
      await db.delete(schema.players)
        .where(and(eq(schema.players.roomCode, args.code), eq(schema.players.pid, args.pid)));
      const room = await loadRoom(db, args.code);
      if (room) {
        const players = await loadPlayers(db, args.code);
        if (players.length === 0) {
          await db.delete(schema.hitQueue).where(eq(schema.hitQueue.roomCode, args.code));
          await db.delete(schema.rooms).where(eq(schema.rooms.code, args.code));
        } else if (room.hostId === args.pid) {
          room.hostId = players[0]?.pid ?? room.hostId;
          await saveRoom(db, room);
        }
      }
      return { ok: true };
    },
  }),

  startMatch: defineAction({
    description: "房主开始比赛：重置比分金钱，人不够的位置由人机补满 5v5。",
    request: z.object({ code: codeField, pid: pidField, token: tokenField }),
    response: snapshotSchema,
    async handler(ctx, args): Promise<Snapshot> {
      const db = ctx.db<typeof schema>();
      const room = await loadRoom(db, args.code);
      if (!room) return snapshot(null, []);
      const players = await loadPlayers(db, args.code);
      if (!authed(players, args.pid, args.token)) {
        return { ...snapshot(room, players), ok: false, error: "身份校验失败，请重新加入房间" };
      }
      if (room.hostId !== args.pid) {
        return { ...snapshot(room, players), ok: false, error: "只有房主能开始游戏" };
      }
      for (const team of ["atk", "def"] as Team[]) {
        players.filter((p) => p.team === team).forEach((p, i) => { p.slot = i; });
      }
      for (const p of players) {
        p.money = 800; p.kills = 0; p.deaths = 0;
        p.agent = Math.random() < 0.5 ? "qingyu" : "lanfeng";
      }
      room.scoreAtk = 0; room.scoreDef = 0; room.round = 0;
      room.eventsJson = "[]";
      const expected = Math.max(0, 10 - players.length);
      room.matchJson = JSON.stringify({ bots: [], expected });
      startRound(room, players);
      feed(room, "round", `比赛开始 · 先到 ${WIN_SCORE} 分获胜，人机补满 5v5`);
      await persistAll(db, room, players);
      return snapshot(room, players);
    },
  }),

  backToLobby: defineAction({
    description: "房主把房间带回大厅，方便换队或重开一局。",
    request: z.object({ code: codeField, pid: pidField, token: tokenField }),
    response: snapshotSchema,
    async handler(ctx, args): Promise<Snapshot> {
      const db = ctx.db<typeof schema>();
      const room = await loadRoom(db, args.code);
      if (!room) return snapshot(null, []);
      const players = await loadPlayers(db, args.code);
      if (!authed(players, args.pid, args.token) || room.hostId !== args.pid) return snapshot(room, players);
      room.phase = "lobby";
      room.bombJson = null; room.droppedJson = null; room.carrierId = null;
      room.matchJson = JSON.stringify({ bots: [], expected: 0 });
      for (const p of players) { p.hp = 100; p.armor = 100; p.alive = 1; }
      await persistAll(db, room, players);
      return snapshot(room, players);
    },
  }),

  tick: defineAction({
    description: "联机同步心跳：上报自己的位置/朝向/事件，拿回全房间快照（房主同时上报人机状态）。",
    request: z.object({
      code: codeField, pid: pidField, token: tokenField,
      state: stateSchema.optional(),
      events: z.array(z.record(z.string(), z.unknown())).max(40).default([]),
      hostBots: z.array(botSchema).max(12).optional(),
      expectedBots: z.number().int().min(0).max(10).optional(),
    }),
    response: snapshotSchema,
    async handler(ctx, args): Promise<Snapshot> {
      const db = ctx.db<typeof schema>();
      const room = await loadRoom(db, args.code);
      if (!room) return snapshot(null, []);
      const players = await loadPlayers(db, args.code);
      const me = authed(players, args.pid, args.token);
      if (!me) return { ...snapshot(room, players), ok: false, error: "身份校验失败，请重新加入房间" };
      const now = Date.now();

      // Host migration: host silent too long, a fresh player takes over bots.
      const host = players.find((p) => p.pid === room.hostId);
      if ((!host || now - host.lastSeen > STALE_MS) && room.hostId !== args.pid) {
        room.hostId = args.pid;
        feed(room, "join", `${me.name} 接任房主（原房主掉线）`);
      }
      const isHost = room.hostId === args.pid;

      me.lastSeen = now;
      if (args.state) me.stateJson = JSON.stringify(args.state);
      const myState = stateSchema.parse(parseJson(me.stateJson, {}));

      const num = (v: unknown, d = 0) => (typeof v === "number" && Number.isFinite(v) ? v : d);
      const str = (v: unknown) => (typeof v === "string" ? v : "");

      const damageHuman = (target: Player, dmg: number, killer: Player | null, killerName: string) => {
        if (target.alive !== 1 || room.phase !== "playing" || now < room.freezeUntil) return;
        let eff = dmg;
        if (target.armor > 0) { target.armor = Math.max(0, target.armor - dmg); eff = dmg * 0.5; }
        target.hp -= eff;
        if (target.hp > 0) return;
        target.hp = 0;
        target.alive = 0;
        target.deaths += 1;
        if (killer) { killer.kills += 1; killer.money = Math.min(16000, killer.money + 300); }
        feed(room, "kill", `${killerName} 击倒了 ${target.name}`);
        if (room.carrierId === target.pid) {
          const st = stateSchema.parse(parseJson(target.stateJson, {}));
          room.carrierId = null;
          room.droppedJson = JSON.stringify({ x: st.x, z: st.z });
          feed(room, "bomb", "包掉在了地上，攻方快去捡");
        }
      };

      for (const ev of args.events) {
        const kind = str(ev.kind);
        if (kind === "hit") {
          const dmg = Math.max(1, Math.min(320, Math.round(num(ev.dmg))));
          const botId = str(ev.botId);
          const targetPid = str(ev.targetPid);
          if (room.phase !== "playing" || now < room.freezeUntil) continue;
          if (botId) {
            // Human/takeover shot a bot: queue for the host to apply.
            if (me.alive === 1) {
              await db.insert(schema.hitQueue).values({
                roomCode: args.code, botId, dmg, part: str(ev.part) || "body", shooterPid: args.pid, createdAt: now,
              });
            }
          } else if (targetPid) {
            const target = players.find((p) => p.pid === targetPid);
            const fromBotTeam = str(ev.fromBotTeam);
            if (!target) continue;
            if (fromBotTeam) {
              if (!isHost || fromBotTeam === target.team) continue;
              damageHuman(target, dmg, null, cleanName(str(ev.fromBotName) || "人机"));
            } else {
              if (me.alive !== 1 || me.team === target.team) continue;
              damageHuman(target, dmg, me, me.name);
            }
          }
        } else if (kind === "botDied" && isHost) {
          const takeover = players.find((p) => p.pid === str(ev.takeoverPid));
          if (takeover && takeover.alive === 1) {
            takeover.hp = 0; takeover.alive = 0; takeover.deaths += 1;
            if (room.carrierId === takeover.pid) {
              room.carrierId = null;
              room.droppedJson = JSON.stringify({ x: num(ev.x), z: num(ev.z) });
              feed(room, "bomb", "包掉在了地上，攻方快去捡");
            }
          }
          const killer = players.find((p) => p.pid === str(ev.killerPid));
          if (killer) { killer.kills += 1; killer.money = Math.min(16000, killer.money + 300); }
          feed(room, "kill", `${killer ? killer.name : cleanName(str(ev.killerName) || "人机")} 击倒了 ${cleanName(str(ev.botName) || "人机")}`);
          if (room.carrierId === str(ev.botId)) {
            room.carrierId = null;
            room.droppedJson = JSON.stringify({ x: num(ev.x), z: num(ev.z) });
            feed(room, "bomb", "包掉在了地上，攻方快去捡");
          }
        } else if (kind === "plant" || kind === "botPlant") {
          if (room.phase !== "playing" || room.bombJson) continue;
          const x = kind === "plant" ? myState.x : num(ev.x);
          const z = kind === "plant" ? myState.z : num(ev.z);
          const site = SITES.find((s) => Math.hypot(s.x - x, s.z - z) <= s.r + 1);
          if (!site) continue;
          if (kind === "plant") {
            if (me.team !== "atk" || me.alive !== 1) continue;
            const dropped = parseJson<{ x: number; z: number } | null>(room.droppedJson ?? "null", null);
            const nearDrop = dropped && Math.hypot(dropped.x - x, dropped.z - z) < 4;
            if (room.carrierId !== me.pid && !nearDrop) continue;
            feed(room, "bomb", `${me.name} 在 ${site.id} 点下包！${BOMB_TIME_MS / 1000} 秒后引爆`);
          } else {
            if (!isHost) continue;
            feed(room, "bomb", `人机在 ${site.id} 点下包！${BOMB_TIME_MS / 1000} 秒后引爆`);
          }
          room.bombJson = JSON.stringify({ site: site.id, x, z, explodeAt: now + BOMB_TIME_MS });
          room.carrierId = null;
          room.droppedJson = null;
        } else if (kind === "defuse" || kind === "botDefuse") {
          if (room.phase !== "playing" || !room.bombJson) continue;
          const bomb = parseJson<{ x: number; z: number } | null>(room.bombJson, null);
          if (!bomb) continue;
          if (kind === "defuse") {
            if (me.team !== "def" || me.alive !== 1) continue;
            if (Math.hypot(bomb.x - myState.x, bomb.z - myState.z) > 4) continue;
            feed(room, "bomb", `${me.name} 成功拆包`);
          } else {
            if (!isHost) continue;
            feed(room, "bomb", "人机成功拆包");
          }
          room.bombJson = null;
          endRound(room, players, "def", "拆包成功");
        } else if (kind === "pickup") {
          if (me.team !== "atk" || me.alive !== 1 || !room.droppedJson) continue;
          const dropped = parseJson<{ x: number; z: number } | null>(room.droppedJson, null);
          if (dropped && Math.hypot(dropped.x - myState.x, dropped.z - myState.z) < 3.5) {
            room.carrierId = me.pid;
            room.droppedJson = null;
            feed(room, "bomb", `${me.name} 捡起了包`);
          }
        } else if (kind === "pickupBot" && isHost) {
          if (room.droppedJson && str(ev.botId).startsWith("bot-atk-")) {
            room.carrierId = str(ev.botId);
            room.droppedJson = null;
            feed(room, "bomb", "人机捡起了包");
          }
        } else if (kind === "takeoverHp" && isHost) {
          const target = players.find((p) => p.pid === str(ev.pid));
          if (target && target.alive === 1) {
            target.hp = Math.max(1, Math.min(100, Math.round(num(ev.hp, target.hp))));
            target.armor = Math.max(0, Math.min(100, Math.round(num(ev.armor, target.armor))));
          }
        } else if (kind === "buy") {
          const weapon = SHOP.find((w) => w.id === str(ev.weaponId));
          if (!weapon || me.alive !== 1) continue;
          const buyWindow = room.phase === "roundEnd" || room.phase === "playing";
          if (!buyWindow || me.money < weapon.price) continue;
          me.money -= weapon.price;
        }
      }

      if (isHost && args.hostBots) {
        room.matchJson = JSON.stringify({
          bots: args.hostBots.map((b) => ({ ...b, name: cleanName(b.name) })),
          expected: args.expectedBots ?? args.hostBots.length,
        });
      }

      // Time-based round transitions, checked on every tick.
      if (room.phase === "playing") {
        const bomb = parseJson<{ explodeAt: number } | null>(room.bombJson ?? "null", null);
        if (bomb && now >= bomb.explodeAt) {
          room.bombJson = null;
          endRound(room, players, "atk", "包引爆了");
        } else if (!bomb && now >= room.roundEndsAt && room.roundEndsAt > 0) {
          endRound(room, players, "def", "时间到，攻方没下包");
        } else if (now > room.freezeUntil + 500) {
          const match = parseJson<{ bots: BotState[]; expected?: number }>(room.matchJson, { bots: [] });
          const botsReady = (match.bots?.length ?? 0) >= (match.expected ?? 0);
          if (botsReady) {
            const aliveOf = (team: Team) =>
              players.filter((p) => p.team === team && p.alive === 1).length +
              (match.bots ?? []).filter((b) => b.team === team && b.alive && !b.takeoverPid).length;
            const atkAlive = aliveOf("atk");
            const defAlive = aliveOf("def");
            if (defAlive === 0 && atkAlive > 0) endRound(room, players, "atk", "团灭守方");
            else if (atkAlive === 0 && defAlive > 0 && !room.bombJson) endRound(room, players, "def", "团灭攻方");
          }
        }
      } else if (room.phase === "roundEnd" && now >= room.phaseEndsAt) {
        if (room.scoreAtk >= WIN_SCORE || room.scoreDef >= WIN_SCORE) {
          room.phase = "ended";
          room.winner = room.scoreAtk > room.scoreDef ? "atk" : "def";
          room.winReason = `先到 ${WIN_SCORE} 分`;
          room.bombJson = null;
          feed(room, "round", `比赛结束 · ${room.winner === "atk" ? "攻方" : "守方"}获胜 ${room.scoreAtk}:${room.scoreDef}`);
        } else {
          startRound(room, players);
        }
      }

      await persistAll(db, room, players);

      let drainedHits: Snapshot["drainedHits"] = [];
      if (isHost) {
        const rows = await db.select().from(schema.hitQueue)
          .where(eq(schema.hitQueue.roomCode, args.code)).orderBy(asc(schema.hitQueue.id));
        drainedHits = rows.map((r) => ({ botId: r.botId, dmg: r.dmg, part: r.part, shooterPid: r.shooterPid }));
        if (rows.length > 0) {
          await db.delete(schema.hitQueue).where(eq(schema.hitQueue.roomCode, args.code));
        }
      }
      return snapshot(room, players, drainedHits);
    },
  }),
} satisfies ActionsModule;
