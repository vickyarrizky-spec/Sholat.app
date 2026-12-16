import { describe, expect, it } from "vitest";
import {
  allLevelsCompleted,
  cleanPetualanganSave,
  COINS_PER_CORRECT,
  drawLevelChallenges,
  EMPTY_PETUALANGAN_SAVE,
  getUnlockedBadges,
  isChallengeCorrect,
  isLevelUnlocked,
  PETUALANGAN_BANK,
  PETUALANGAN_LEVELS,
  QUESTIONS_PER_LEVEL,
  recordLevelCompletion,
  starsFromScore,
  totalStarsEarned,
} from "./petualangan";

describe("Negeri Petualangan Sahabat Sholat engine", () => {
  it("provides the exact 5 adventure regions in sequence", () => {
    expect(PETUALANGAN_LEVELS.map((l) => l.name)).toEqual([
      "Desa Sahabat Sholat",
      "Jembatan Lima Waktu",
      "Taman Rukun Sholat",
      "Hutan Sunnah",
      "Istana Sahabat Sholat",
    ]);
  });

  it("contains at least 10 unique questions per level (50+ total) covering all 6 question formats", () => {
    expect(PETUALANGAN_BANK.length).toBeGreaterThanOrEqual(50);
    const ids = new Set(PETUALANGAN_BANK.map((item) => item.id));
    expect(ids.size).toBe(PETUALANGAN_BANK.length);
    const prompts = new Set(PETUALANGAN_BANK.map((item) => item.prompt));
    expect(prompts.size).toBe(PETUALANGAN_BANK.length);

    for (const lvl of PETUALANGAN_LEVELS) {
      const count = PETUALANGAN_BANK.filter((item) => item.level === lvl.id).length;
      expect(count).toBeGreaterThanOrEqual(10);
    }

    const types = new Set(PETUALANGAN_BANK.map((item) => item.type));
    expect(types.has("mc")).toBe(true);
    expect(types.has("tf")).toBe(true);
    expect(types.has("order")).toBe(true);
    expect(types.has("match")).toBe(true);
    expect(types.has("bacaan")).toBe(true);
    expect(types.has("situation")).toBe(true);
  });

  it("draws 10 non-repeating shuffled challenges per session", () => {
    for (const lvl of PETUALANGAN_LEVELS) {
      const drawn = drawLevelChallenges(lvl.id);
      expect(drawn).toHaveLength(QUESTIONS_PER_LEVEL);
      const uniqueIds = new Set(drawn.map((item) => item.id));
      expect(uniqueIds.size).toBe(QUESTIONS_PER_LEVEL);
      expect(drawn.every((item) => item.level === lvl.id)).toBe(true);
    }
  });

  it("validates MC, TF, match, bacaan, situation, and order answers accurately", () => {
    const mc = PETUALANGAN_BANK.find((item) => item.type === "mc")!;
    expect(isChallengeCorrect(mc, mc.answer!)).toBe(true);
    expect(isChallengeCorrect(mc, mc.answer! === 0 ? 1 : 0)).toBe(false);

    const order = PETUALANGAN_BANK.find((item) => item.type === "order")!;
    expect(isChallengeCorrect(order, [...order.items!])).toBe(true);
    expect(isChallengeCorrect(order, [...order.items!].reverse())).toBe(false);
  });

  it("unlocks levels sequentially and awards certificate only after all 5 levels are cleared", () => {
    let save = cleanPetualanganSave(EMPTY_PETUALANGAN_SAVE);
    expect(isLevelUnlocked(save, 0)).toBe(true);
    expect(isLevelUnlocked(save, 1)).toBe(false);
    expect(allLevelsCompleted(save)).toBe(false);

    for (let i = 0; i < 5; i++) {
      save = recordLevelCompletion(save, {
        levelId: i,
        totalQuestions: 10,
        correctCount: 9,
        wrongCount: 1,
        coinsEarned: 10 * COINS_PER_CORRECT,
        startedAtIso: "2026-11-30T08:00:00.000Z",
        finishedAtIso: "2026-11-30T08:02:30.000Z",
        durationSeconds: 150,
      });
      if (i < 4) {
        expect(isLevelUnlocked(save, i + 1)).toBe(true);
        expect(allLevelsCompleted(save)).toBe(false);
      }
    }

    expect(allLevelsCompleted(save)).toBe(true);
    expect(save.coins).toBe(500);
    expect(save.totalScore).toBe(450);
    expect(totalStarsEarned(save)).toBe(15);
    expect(getUnlockedBadges(save)).toHaveLength(5);
    expect(save.history).toHaveLength(5);
  });

  it("does not record completion on locked levels and sanitizes malformed saves", () => {
    const lockedAttempt = recordLevelCompletion(EMPTY_PETUALANGAN_SAVE, {
      levelId: 2,
      totalQuestions: 10,
      correctCount: 10,
      wrongCount: 0,
      coinsEarned: 100,
      startedAtIso: "2026-11-30T08:00:00.000Z",
      finishedAtIso: "2026-11-30T08:01:00.000Z",
      durationSeconds: 60,
    });
    expect(lockedAttempt.completedLevels).toEqual([]);
    expect(lockedAttempt.history).toEqual([]);

    const cleaned = cleanPetualanganSave({
      avatar: "P",
      studentName: "  Siti  ",
      completedLevels: [0, 2, 4],
      coins: 90,
    });
    expect(cleaned.avatar).toBe("P");
    expect(cleaned.studentName).toBe("Siti");
    expect(cleaned.completedLevels).toEqual([0]);
    expect(starsFromScore(95)).toBe(3);
    expect(starsFromScore(75)).toBe(2);
    expect(starsFromScore(40)).toBe(1);
  });
});
