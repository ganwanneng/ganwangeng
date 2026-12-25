// Shared game constants: server validates with these, client renders with these.
// Pure data only — no server imports, so the client bundle can import it too.

export type Team = "atk" | "def";

export const MAP_HALF = 48;
export const ROUND_TIME_MS = 100_000;
export const FREEZE_MS = 5_000;
export const BOMB_TIME_MS = 25_000;
export const PLANT_MS = 3_000;
export const DEFUSE_MS = 7_000;
export const WIN_SCORE = 5;
export const STALE_MS = 8_000;

// Same coordinates as the single-player 莲花古城 map.
export const SITES = [
  { id: "A", x: -40, z: -20, r: 7 },
  { id: "B", x: 0, z: -24, r: 7 },
  { id: "C", x: 40, z: -20, r: 7 },
] as const;

export function spawnFor(team: Team, slot: number): { x: number; z: number; yaw: number } {
  const offs = [-5.2, -2.6, 0, 2.6, 5.2];
  const x = offs[slot % 5] ?? 0;
  if (team === "atk") return { x, z: 42 - Math.abs(slot - 2) * 0.8, yaw: Math.PI };
  return { x, z: -42 + Math.abs(slot - 2) * 0.8, yaw: 0 };
}

// Wall colliders: [cx, cz, w, d, h, kind]  kind: wall|crate|platform|pool|roof
export type Collider = [number, number, number, number, number, string];
export const COLLIDERS: Collider[] = [
  // perimeter handled by bounds; inner buildings forming 3 lanes + connectors
  [-24, 18, 20, 10, 5, "wall"], [24, 18, 20, 10, 5, "wall"],
  [-24, -2, 16, 14, 6, "wall"], [24, -2, 16, 14, 6, "wall"],
  [-13, -20, 10, 16, 6, "wall"], [15, -20, 10, 16, 6, "wall"],
  [-36, 2, 8, 18, 5, "wall"], [36, 2, 8, 18, 5, "wall"],
  [-13, 32, 12, 6, 4, "wall"], [13, 32, 12, 6, 4, "wall"],
  [-44, -14, 6, 10, 5, "wall"], [44, -14, 6, 10, 5, "wall"],
  [2, -12, 8, 6, 4.5, "wall"],
  // mid lotus pool (low, jumpable rim)
  [0, 8, 14, 8, 0.7, "pool"],
  // crates / platforms you can jump on
  [-36, -20, 2.4, 2.4, 1.15, "crate"], [-33.4, -20, 2.4, 2.4, 2.3, "crate"],
  [36, -20, 2.4, 2.4, 1.15, "crate"], [33.4, -20, 2.4, 2.4, 2.3, "crate"],
  [2, -22, 3, 3, 1.15, "crate"], [-2, 26, 2.4, 2.4, 1.15, "crate"],
  [2, 26, 2.4, 2.4, 1.15, "crate"], [-36, 14, 2.4, 2.4, 1.15, "crate"],
  [36, 14, 2.4, 2.4, 1.15, "crate"], [-8, -36, 4, 2, 1.1, "platform"],
  [12, -36, 4, 2, 1.1, "platform"], [-44, 30, 3, 3, 1.15, "crate"],
  [44, 30, 3, 3, 1.15, "crate"], [0, -38, 3, 3, 2.3, "crate"],
  [-20, -34, 2.4, 2.4, 1.15, "crate"], [22, -34, 2.4, 2.4, 1.15, "crate"],
  // low walls for cover
  [-18, 8, 6, 1.2, 1.25, "platform"], [18, 8, 6, 1.2, 1.25, "platform"],
  [-36, -34, 6, 1.2, 1.25, "platform"], [36, -34, 6, 1.2, 1.25, "platform"],
  [2, -36, 1.2, 6, 1.25, "platform"],
];

export interface WeaponDef {
  id: string; cat: string; slot: 0 | 1 | 2; name: string; price: number;
  mag: number; reserve: number; auto: boolean; cd: number; reload: number;
  head: number; body: number; leg: number; spread: number; speed: number;
  kick: number; scopeFov?: number; sound: string; tint: number;
}
export const DEFAULT_RIFLE: WeaponDef = {
  id: "def-rifle", cat: "步枪", slot: 0, name: "契约步枪", price: 0, mag: 30, reserve: 90,
  auto: true, cd: 0.11, reload: 1.8, head: 120, body: 36, leg: 28, spread: 0.013,
  speed: 5.4, kick: 0.6, sound: "rifle", tint: 0x363b41,
};
export const DEFAULT_PISTOL: WeaponDef = {
  id: "def-pistol", cat: "手枪", slot: 1, name: "契约手枪", price: 0, mag: 12, reserve: 48,
  auto: false, cd: 0.22, reload: 1.2, head: 78, body: 26, leg: 22, spread: 0.016,
  speed: 5.8, kick: 0.7, sound: "pistol", tint: 0x2e3237,
};
export const KNIFE: WeaponDef = {
  id: "knife", cat: "近战", slot: 2, name: "战术匕首", price: 0, mag: 0, reserve: 0,
  auto: false, cd: 0.42, reload: 0, head: 55, body: 55, leg: 55, spread: 0,
  speed: 6.4, kick: 0, sound: "knife", tint: 0x9aa4ae,
};
export const SHOP: WeaponDef[] = [
  { id: "p9", cat: "手枪", slot: 1, name: "夜莺 P9", price: 400, mag: 15, reserve: 45, auto: false, cd: 0.21, reload: 1.15, head: 84, body: 28, leg: 23, spread: 0.014, speed: 5.8, kick: 0.7, sound: "pistol", tint: 0x2c3e46 },
  { id: "b93", cat: "手枪", slot: 1, name: "连珠 B93", price: 650, mag: 20, reserve: 60, auto: true, cd: 0.09, reload: 1.4, head: 60, body: 20, leg: 16, spread: 0.026, speed: 5.75, kick: 0.45, sound: "smg", tint: 0x3d3428 },
  { id: "r45", cat: "手枪", slot: 1, name: "重锤 R45", price: 700, mag: 8, reserve: 32, auto: false, cd: 0.34, reload: 1.5, head: 110, body: 45, leg: 36, spread: 0.02, speed: 5.65, kick: 1.05, sound: "pistol", tint: 0x4a4038 },
  { id: "smg9", cat: "冲锋枪", slot: 0, name: "蜂鸟 SMG-9", price: 1200, mag: 32, reserve: 96, auto: true, cd: 0.075, reload: 1.6, head: 62, body: 24, leg: 19, spread: 0.024, speed: 5.65, kick: 0.4, sound: "smg", tint: 0x2e4038 },
  { id: "k7", cat: "冲锋枪", slot: 0, name: "影刺 K-7", price: 1500, mag: 35, reserve: 105, auto: true, cd: 0.068, reload: 1.5, head: 66, body: 23, leg: 18, spread: 0.028, speed: 5.6, kick: 0.38, sound: "smg", tint: 0x33283f },
  { id: "vx90", cat: "冲锋枪", slot: 0, name: "旋风 VX-90", price: 1900, mag: 50, reserve: 150, auto: true, cd: 0.06, reload: 2.0, head: 58, body: 21, leg: 17, spread: 0.032, speed: 5.55, kick: 0.34, sound: "smg", tint: 0x27384a },
  { id: "r47", cat: "步枪", slot: 0, name: "裂风 R-47", price: 2700, mag: 30, reserve: 90, auto: true, cd: 0.115, reload: 1.9, head: 140, body: 38, leg: 30, spread: 0.015, speed: 5.35, kick: 0.68, sound: "rifle", tint: 0x4a3a2c },
  { id: "ar9", cat: "步枪", slot: 0, name: "莲心 AR-9", price: 2900, mag: 25, reserve: 100, auto: true, cd: 0.095, reload: 1.6, head: 132, body: 35, leg: 27, spread: 0.011, speed: 5.42, kick: 0.58, sound: "rifle", tint: 0x1f3d3a },
  { id: "m4c", cat: "步枪", slot: 0, name: "守望 M4-契", price: 3100, mag: 30, reserve: 90, auto: true, cd: 0.1, reload: 1.7, head: 124, body: 34, leg: 27, spread: 0.009, speed: 5.45, kick: 0.5, sound: "rifle", tint: 0x2c3644 },
  { id: "l96", cat: "狙击枪", slot: 0, name: "斥候 L96 轻狙", price: 2500, mag: 5, reserve: 20, auto: false, cd: 1.15, reload: 2.4, head: 170, body: 72, leg: 52, spread: 0.055, speed: 5.3, kick: 1.15, scopeFov: 34, sound: "sniper", tint: 0x37473a },
  { id: "sr7", cat: "狙击枪", slot: 0, name: "鹰眼 SR-7", price: 3600, mag: 6, reserve: 24, auto: false, cd: 1.35, reload: 2.6, head: 240, body: 105, leg: 78, spread: 0.062, speed: 5.22, kick: 1.32, scopeFov: 29, sound: "sniper", tint: 0x1d2c46 },
  { id: "awmx", cat: "狙击枪", slot: 0, name: "雷霆 AWM-X 重狙", price: 4700, mag: 5, reserve: 15, auto: false, cd: 1.6, reload: 2.8, head: 320, body: 150, leg: 110, spread: 0.07, speed: 5.15, kick: 1.5, scopeFov: 25, sound: "sniper", tint: 0x23282e },
];
export const KNIFE_SHOP: WeaponDef[] = [
  { id: "knife2", cat: "近战", slot: 2, name: "契约短刀", price: 300, mag: 0, reserve: 0, auto: false, cd: 0.36, reload: 0, head: 70, body: 70, leg: 70, spread: 0, speed: 6.55, kick: 0, sound: "knife", tint: 0x2fd6c8 },
  { id: "knife3", cat: "近战", slot: 2, name: "莲刃", price: 650, mag: 0, reserve: 0, auto: false, cd: 0.4, reload: 0, head: 95, body: 95, leg: 95, spread: 0, speed: 6.7, kick: 0, sound: "knife", tint: 0xe8b64c },
];
SHOP.push(...KNIFE_SHOP);
export const ALL_WEAPONS: WeaponDef[] = [DEFAULT_RIFLE, DEFAULT_PISTOL, KNIFE, ...SHOP];

export const BOT_NAMES = ["阿澈", "小满", "石头", "阿梨", "老K", "团团", "阿野", "米粒", "阿森", "小舟"];
export const AGENTS = {
  qingyu: { name: "青玉", hair: 0x14524a, cloth: 0x2e8f7a, cloth2: 0xeef3ea, skin: 0xf2c9a4 },
  lanfeng: { name: "岚风", hair: 0xe8edf2, cloth: 0x3a6fd8, cloth2: 0xf2f5fa, skin: 0xf2c9a4 },
} as const;
export type AgentId = keyof typeof AGENTS;
