import { describe, expect, it } from "vitest";
import { EMPTY_ADVENTURE, LOCATIONS, cleanSave, completedLocations, keyboardInput, locationUnlocked, score, stepPlayer, submitAnswer } from "./adventure";

describe("Petualangan Sahabat Salat rules", () => {
  it("provides exactly five locations and requested level names", () => {
    expect(LOCATIONS.map(l => l.name)).toEqual(["Taman Ilmu", "Desa Muslim", "Masjid Cahaya", "Hutan Pengetahuan", "Istana Sahabat Salat"]);
    expect(LOCATIONS.map(l => l.title)).toEqual(["Penjelajah Taman Ilmu", "Sahabat Masjid", "Penjaga Gerakan Salat", "Ahli Bacaan Salat", "Pahlawan Sahabat Salat"]);
  });
  it("keeps later locations locked until all preceding missions are complete", () => {
    expect(locationUnlocked(EMPTY_ADVENTURE, 1)).toBe(false);
    const almost = { avatar: "L" as const, completed: ["arti", "fardu"] };
    expect(locationUnlocked(almost, 1)).toBe(false);
    const done = submitAnswer(almost, 0, 2, 2).save;
    expect(locationUnlocked(done, 1)).toBe(true);
    expect(locationUnlocked(done, 2)).toBe(false);
  });
  it("wrong answers allow retry without points or completion", () => {
    const wrong = submitAnswer(EMPTY_ADVENTURE, 0, 0, 2);
    expect(wrong.correct).toBe(false); expect(wrong.awarded).toBe(0); expect(wrong.save.completed).toEqual([]);
    expect(submitAnswer(wrong.save, 0, 0, 0).correct).toBe(true);
  });
  it("correct answers give points exactly once even on replay", () => {
    const first = submitAnswer(EMPTY_ADVENTURE, 0, 0, 0);
    expect(first.awarded).toBe(20); expect(score(first.save)).toBe(20);
    const again = submitAnswer(first.save, 0, 0, 0);
    expect(again.awarded).toBe(0); expect(score(again.save)).toBe(20);
  });
  it("completed levels remain available after save restoration without duplicates", () => {
    let save = EMPTY_ADVENTURE;
    LOCATIONS.forEach((l, i) => l.missions.forEach((q, m) => { save = submitAnswer(save, i, m, q.answer).save; }));
    const restored = cleanSave(JSON.parse(JSON.stringify({ ...save, completed: [...save.completed, "arti"] })));
    expect(completedLocations(restored)).toBe(5); expect(restored.completed).toHaveLength(18); expect(score(restored)).toBe(360);
    LOCATIONS.forEach((_, i) => expect(locationUnlocked(restored, i)).toBe(true));
  });
  it("does not accept answers in a locked location", () => {
    expect(submitAnswer(EMPTY_ADVENTURE, 1, 0, 1).save.completed).toEqual([]);
  });
  it("keyboard and touch axes both move forward and screen-right relative to camera", () => {
    const camera = { x: 0, z: -1 };
    for (const input of [keyboardInput(new Set(["KeyW"])), { forward: 1, right: 0, run: false }]) {
      const player = { x: 0, z: 0, yaw: 0, moving: false, running: false };
      stepPlayer(player, input, .05, camera); expect(player.z).toBeLessThan(0);
    }
    for (const input of [keyboardInput(new Set(["KeyD"])), { forward: 0, right: 1, run: false }]) {
      const player = { x: 0, z: 0, yaw: 0, moving: false, running: false };
      stepPlayer(player, input, .05, camera); expect(player.x).toBeGreaterThan(0);
    }
  });
  it("running is faster than walking", () => {
    const walk = { x: 0, z: 0, yaw: 0, moving: false, running: false }, run = { ...walk };
    stepPlayer(walk, { forward: 1, right: 0, run: false }, .05, { x: 0, z: -1 });
    stepPlayer(run, { forward: 1, right: 0, run: true }, .05, { x: 0, z: -1 });
    expect(Math.abs(run.z)).toBeGreaterThan(Math.abs(walk.z));
  });
});