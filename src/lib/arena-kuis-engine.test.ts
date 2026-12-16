import { describe, expect, it } from "vitest";
import { ALL_CHALLENGE_CODES, ARENA_QUESTIONS } from "./arena-kuis-data";
import {
  buildCsvReport,
  commitCompletedSession,
  computeClassSessionSummary,
  createDefaultArenaStore,
  DEFAULT_ARENA_SETTINGS,
  evaluateChoiceAnswer,
  evaluateOrderAnswer,
  selectQuestionsForSession,
  type ArenaSessionRecord,
  type TurnAnswersByQuestion,
} from "./arena-kuis-engine";

describe("Arena Cerdas Sahabat Sholat engine (Mode Bergantian Maju ke Depan)", () => {
  it("contains all 7 challenge types A through G", () => {
    const codes = new Set(ARENA_QUESTIONS.map((q) => q.code));
    for (const c of ALL_CHALLENGE_CODES) {
      expect(codes.has(c)).toBe(true);
    }
  });

  it("evaluates choice and order answers accurately", () => {
    const mc = ARENA_QUESTIONS.find((q) => q.code === "B")!;
    expect(evaluateChoiceAnswer(mc, mc.correctIndex!)).toBe(true);
    expect(evaluateChoiceAnswer(mc, mc.correctIndex! === 0 ? 1 : 0)).toBe(false);

    const order = ARENA_QUESTIONS.find((q) => q.code === "D")!;
    const correctIds = order.orderItems!.map((i) => i.id);
    expect(evaluateOrderAnswer(order, correctIds)).toBe(true);
    expect(evaluateOrderAnswer(order, [...correctIds].reverse())).toBe(false);
  });

  it("computes class session score, topic accuracy, and review recommendations per turn", () => {
    const qs = selectQuestionsForSession(DEFAULT_ARENA_SETTINGS).slice(0, 2);
    const q0 = qs[0]!;
    const q1 = qs[1]!;

    const answers: TurnAnswersByQuestion = {
      [q0.id]: { choiceIndex: q0.correctIndex!, correct: true, recordedAtIso: "2026-11-30T10:00:00Z" },
      [q1.id]: {
        choiceIndex: q1.correctIndex! === 0 ? 1 : 0,
        correct: false,
        recordedAtIso: "2026-11-30T10:01:00Z",
      },
    };

    const summary = computeClassSessionSummary(qs, answers, 75);
    expect(summary.totalQuestions).toBe(2);
    expect(summary.answeredCount).toBe(2);
    expect(summary.correctCount).toBe(1);
    expect(summary.wrongCount).toBe(1);
    expect(summary.scorePercent).toBe(50);
    expect(summary.passed).toBe(false);
    expect(summary.questionRows).toHaveLength(2);
  });

  it("prevents duplicate history records on repeated save for the same sessionId and generates CSV per question", () => {
    const qs = selectQuestionsForSession(DEFAULT_ARENA_SETTINGS).slice(0, 2);
    const answers: TurnAnswersByQuestion = {
      [qs[0]!.id]: { choiceIndex: qs[0]!.correctIndex!, correct: true, recordedAtIso: "2026-11-30T10:00:00Z" },
    };
    const summary = computeClassSessionSummary(qs, answers, 75);
    const record: ArenaSessionRecord = {
      sessionId: "arena-fixed-1",
      title: "Sesi Kuis Kelas (Giliran Maju ke Depan)",
      kkm: 75,
      startedAtIso: "2026-11-30T09:50:00Z",
      finishedAtIso: "2026-11-30T10:05:00Z",
      questionIds: qs.map((q) => q.id),
      answers,
      summary,
    };

    let store = createDefaultArenaStore();
    store = commitCompletedSession(store, record);
    store = commitCompletedSession(store, record);
    expect(store.sessions).toHaveLength(1);

    const csv = buildCsvReport(record);
    const lines = csv.split("\r\n");
    expect(lines).toHaveLength(3); // Header + 2 soal
    expect(lines[1]).toContain("Benar");
  });
});
