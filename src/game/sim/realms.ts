export const REALMS = [
  { name: "Taman Bersuci", subtitle: "Air jernih, hati bersih", kind: "garden", message: "Assalamu’alaikum! Aku Sami. Sebelum salat, kita bersuci. Mari menyeberangi jembatan dan mengunjungi checkpoint." },
  { name: "Gerbang Salat", subtitle: "Langkah menuju kebaikan", kind: "gate", message: "Selamat datang! Bersiaplah dengan pakaian yang sopan dan tempat yang bersih sebelum salat." },
  { name: "Hutan Gerakan", subtitle: "Bergerak dengan tenang", kind: "forest", message: "Di hutan ini kita belajar bergerak dengan tenang. Gerakan salat dilakukan tertib, tidak terburu-buru." },
  { name: "Gua Bacaan", subtitle: "Permata kata yang baik", kind: "cave", message: "Kristal ini mengingatkan kita pada bacaan yang indah. Belajar bacaan salat sedikit demi sedikit bersama guru." },
  { name: "Istana Rukun", subtitle: "Pilar ibadah", kind: "palace", message: "Rukun salat seperti pilar istana. Kita belajar mengerjakannya dengan benar dan tertib bersama guru." },
  { name: "Benteng Penjaga", subtitle: "Menjaga kebiasaan baik", kind: "fort", message: "Sahabat yang baik menjaga kebiasaan salat. Yuk, terus belajar dan berlatih bersama keluarga." },
  { name: "Istana Sahabat Salat", subtitle: "Rumah para sahabat", kind: "final", message: "Alhamdulillah, kamu sampai! Teruslah belajar salat. Petualangan kebaikan berlanjut setiap hari." },
] as const;
export type Quality = "low" | "medium" | "high";
export const QUALITY = { low: { dpr: 1, shadows: false, particles: 12 }, medium: { dpr: 1.25, shadows: true, particles: 24 }, high: { dpr: 1.5, shadows: true, particles: 40 } };
export type RealmSave = { avatar: "L" | "P"; checkpoints: number[]; quality: Quality };
export const REALM_KEY = "salat3d-realms-v1";
export function cleanRealmSave(value: unknown): RealmSave {
  const v = (value && typeof value === "object" ? value : {}) as Partial<RealmSave>;
  const checkpoints: number[] = [];
  for (let i = 0; i < REALMS.length; i++) { if (!v.checkpoints?.includes(i)) break; checkpoints.push(i); }
  return { avatar: v.avatar === "P" ? "P" : "L", quality: v.quality === "high" || v.quality === "medium" ? v.quality : "low", checkpoints };
}
export function realmUnlocked(save: RealmSave, index: number) { return index >= 0 && index < 7 && (index === 0 || save.checkpoints.includes(index - 1)); }
export function completeCheckpoint(save: RealmSave, index: number): RealmSave { return realmUnlocked(save, index) ? cleanRealmSave({ ...save, checkpoints: [...save.checkpoints, index] }) : save; }
export const TARGETS = [{ x: -3, z: 3, name: "Sami", type: "companion" }, { x: 0, z: -5, name: "Checkpoint", type: "checkpoint" }, { x: 0, z: -10, name: "Gerbang berikutnya", type: "portal" }] as const;
export function nearbyTarget(p: { x: number; z: number }): number | null { const i = TARGETS.findIndex(t => Math.hypot(p.x - t.x, p.z - t.z) < 2.2); return i < 0 ? null : i; }
export const JUMP_SPEED = 6.2, GRAVITY = 18;
export type JumpState = { y: number; vy: number; held: boolean };
export function stepJump(state: JumpState, jump: boolean, delta: number) {
  const dt = Math.max(0, Math.min(delta, .05));
  if (jump && !state.held && state.y === 0) state.vy = JUMP_SPEED;
  state.held = jump; state.vy -= GRAVITY * dt; state.y = Math.max(0, state.y + state.vy * dt);
  if (state.y === 0) state.vy = 0;
}
export function joystickVector(dx: number, dy: number, radius: number) { const length = Math.hypot(dx, dy); if (length < radius * .12) return { forward: 0, right: 0 }; const scale = Math.max(radius, length); return { forward: -dy / scale, right: dx / scale }; }
export function blocked(x: number, z: number) {
  // River banks leave the rendered bridge as the only crossing.
  if (z > -1.9 && z < -.1 && Math.abs(x) > 1.15) return true;
  return z < -11.3 || Math.abs(x) > 11.5 || z > 11.5;
}