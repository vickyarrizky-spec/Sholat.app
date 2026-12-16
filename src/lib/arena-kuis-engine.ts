import {
  ALL_CHALLENGE_CODES,
  ARENA_QUESTIONS,
  type ArenaQuestion,
  type MateriTopic,
  type QuizChallengeCode,
} from "./arena-kuis-data";

export const ARENA_STORE_KEY = "sholat3d-arena-kuis-v2";

export type QuizSettings = {
  durationSeconds: number;
  selectedCodes: QuizChallengeCode[];
  kkm: number;
  soundEnabled: boolean;
  teacherPin: string;
};

export const DEFAULT_ARENA_SETTINGS: QuizSettings = {
  durationSeconds: 30,
  selectedCodes: [...ALL_CHALLENGE_CODES],
  kkm: 75,
  soundEnabled: true,
  teacherPin: "1234",
};

/** Hasil satu giliran soal yang dijawab di depan kelas. */
export type QuestionTurnRecord = {
  choiceIndex?: number;
  orderIds?: string[];
  correct: boolean;
  recordedAtIso: string;
};

/** Map[questionId] -> QuestionTurnRecord */
export type TurnAnswersByQuestion = Record<string, QuestionTurnRecord>;

export type QuestionResultRow = {
  number: number;
  question: ArenaQuestion;
  answered: boolean;
  correct: boolean;
};

export type TopicAnalysis = {
  topic: MateriTopic;
  totalQuestions: number;
  answeredQuestions: number;
  correctQuestions: number;
  accuracyPercent: number;
};

export type ClassSessionSummary = {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  scorePercent: number;
  passed: boolean;
  questionRows: QuestionResultRow[];
  topicAnalyses: TopicAnalysis[];
  bestTopic: TopicAnalysis | null;
  weakestTopic: TopicAnalysis | null;
  recommendation: string;
};

export type ArenaSessionRecord = {
  sessionId: string;
  title: string;
  kkm: number;
  startedAtIso: string;
  finishedAtIso: string;
  questionIds: string[];
  answers: TurnAnswersByQuestion;
  summary: ClassSessionSummary;
};

export type ActiveDraftSession = {
  sessionId: string;
  startedAtIso: string;
  questionIds: string[];
  currentIndex: number;
  answers: TurnAnswersByQuestion;
};

export type ArenaStore = {
  version: 2;
  settings: QuizSettings;
  activeDraft: ActiveDraftSession | null;
  sessions: ArenaSessionRecord[];
};

export function createDefaultArenaStore(): ArenaStore {
  return {
    version: 2,
    settings: { ...DEFAULT_ARENA_SETTINGS, selectedCodes: [...DEFAULT_ARENA_SETTINGS.selectedCodes] },
    activeDraft: null,
    sessions: [],
  };
}

export function sanitizeSettings(raw: unknown): QuizSettings {
  const s = (raw && typeof raw === "object" ? raw : {}) as Partial<QuizSettings>;
  const durationSeconds =
    typeof s.durationSeconds === "number" && Number.isFinite(s.durationSeconds)
      ? Math.min(180, Math.max(10, Math.round(s.durationSeconds)))
      : DEFAULT_ARENA_SETTINGS.durationSeconds;
  const kkm =
    typeof s.kkm === "number" && Number.isFinite(s.kkm)
      ? Math.min(100, Math.max(50, Math.round(s.kkm)))
      : DEFAULT_ARENA_SETTINGS.kkm;
  const validCodes = Array.isArray(s.selectedCodes)
    ? s.selectedCodes.filter((c): c is QuizChallengeCode => ALL_CHALLENGE_CODES.includes(c))
    : [];
  const selectedCodes = validCodes.length > 0 ? Array.from(new Set(validCodes)) : [...ALL_CHALLENGE_CODES];
  const teacherPin =
    typeof s.teacherPin === "string" && /^\d{4,6}$/.test(s.teacherPin.trim())
      ? s.teacherPin.trim()
      : DEFAULT_ARENA_SETTINGS.teacherPin;
  return {
    durationSeconds,
    selectedCodes,
    kkm,
    soundEnabled: typeof s.soundEnabled === "boolean" ? s.soundEnabled : true,
    teacherPin,
  };
}

export function loadArenaStore(): ArenaStore {
  const base = createDefaultArenaStore();
  if (typeof window === "undefined") return base;
  try {
    const raw = localStorage.getItem(ARENA_STORE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<ArenaStore>;
    return {
      version: 2,
      settings: sanitizeSettings(parsed.settings),
      activeDraft: parsed.activeDraft && typeof parsed.activeDraft === "object" ? parsed.activeDraft : null,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions.slice(0, 20) : [],
    };
  } catch {
    return base;
  }
}

export function saveArenaStore(store: ArenaStore): boolean {
  if (typeof window === "undefined") return true;
  try {
    localStorage.setItem(ARENA_STORE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function selectQuestionsForSession(settings: QuizSettings): ArenaQuestion[] {
  const activeSet = new Set(settings.selectedCodes.length > 0 ? settings.selectedCodes : ALL_CHALLENGE_CODES);
  const filtered = ARENA_QUESTIONS.filter((q) => activeSet.has(q.code));
  return filtered.length > 0 ? filtered : [...ARENA_QUESTIONS];
}

export function evaluateChoiceAnswer(question: ArenaQuestion, choiceIndex: number): boolean {
  if (typeof question.correctIndex !== "number") return false;
  return choiceIndex === question.correctIndex;
}

export function evaluateOrderAnswer(question: ArenaQuestion, orderIds: string[]): boolean {
  if (!question.orderItems || question.orderItems.length === 0) return false;
  if (orderIds.length !== question.orderItems.length) return false;
  return question.orderItems.every((item, idx) => orderIds[idx] === item.id);
}

/** Menghasilkan urutan kartu yang diacak secara deterministik untuk soal tipe D agar tidak sama dengan kunci jawaban. */
export function deterministicShuffledOrder(
  question: ArenaQuestion,
): { id: string; label: string; pose: ArenaQuestion["pose"] & string }[] {
  const items = question.orderItems ?? [];
  if (items.length <= 1) return items;
  const rotated = [...items.slice(1), items[0]!];
  if (rotated.length >= 4) {
    [rotated[1], rotated[2]] = [rotated[2]!, rotated[1]!];
  }
  return rotated;
}

export function computeClassSessionSummary(
  questions: ArenaQuestion[],
  answers: TurnAnswersByQuestion,
  kkm: number,
): ClassSessionSummary {
  const totalQuestions = Math.max(1, questions.length);
  let answeredCount = 0;
  let correctCount = 0;
  let wrongCount = 0;

  const topicStats = new Map<MateriTopic, { total: number; answered: number; correct: number }>();

  const questionRows: QuestionResultRow[] = questions.map((q, idx) => {
    const rec = answers[q.id];
    const stat = topicStats.get(q.topic) ?? { total: 0, answered: 0, correct: 0 };
    stat.total += 1;

    if (rec) {
      answeredCount += 1;
      stat.answered += 1;
      if (rec.correct) {
        correctCount += 1;
        stat.correct += 1;
      } else {
        wrongCount += 1;
      }
    }
    topicStats.set(q.topic, stat);

    return {
      number: idx + 1,
      question: q,
      answered: Boolean(rec),
      correct: Boolean(rec?.correct),
    };
  });

  const scorePercent = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const passed = answeredCount > 0 && scorePercent >= kkm;

  const topicAnalyses: TopicAnalysis[] = Array.from(topicStats.entries())
    .filter(([, s]) => s.answered > 0)
    .map(([topic, s]) => ({
      topic,
      totalQuestions: s.total,
      answeredQuestions: s.answered,
      correctQuestions: s.correct,
      accuracyPercent: Math.round((s.correct / s.answered) * 100),
    }));

  const sorted = [...topicAnalyses].sort((a, b) => b.accuracyPercent - a.accuracyPercent);
  const bestTopic = sorted[0] ?? null;
  const weakestTopic = sorted.length > 0 ? sorted[sorted.length - 1]! : null;

  const weakTopics = topicAnalyses.filter((t) => t.accuracyPercent < kkm).map((t) => t.topic);
  let recommendation = "Pemahaman kelas sangat baik. Pertahankan latihan gerakan dan bacaan sholat bersama.";
  if (answeredCount === 0) {
    recommendation = "Belum ada soal yang dijawab pada sesi ini.";
  } else if (weakTopics.length > 0) {
    recommendation = `Materi yang perlu diulas kembali bersama siswa: ${weakTopics.join(", ")}.`;
  }

  return {
    totalQuestions,
    answeredCount,
    correctCount,
    wrongCount,
    scorePercent,
    passed,
    questionRows,
    topicAnalyses,
    bestTopic,
    weakestTopic,
    recommendation,
  };
}

/**
 * Menyimpan sesi selesai ke daftar riwayat secara idempoten.
 * Jika guru menekan tombol simpan lebih dari sekali untuk sessionId yang sama,
 * entri tidak akan diduplikasi.
 */
export function commitCompletedSession(store: ArenaStore, record: ArenaSessionRecord): ArenaStore {
  const existingIdx = store.sessions.findIndex((s) => s.sessionId === record.sessionId);
  const nextSessions =
    existingIdx >= 0
      ? store.sessions.map((s, idx) => (idx === existingIdx ? record : s))
      : [record, ...store.sessions].slice(0, 20);

  return {
    ...store,
    activeDraft: null,
    sessions: nextSessions,
  };
}

export function buildCsvReport(record: ArenaSessionRecord): string {
  const escape = (val: string | number) => {
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };
  const header = ["No Soal", "Bentuk", "Materi", "Pertanyaan", "Status Jawaban"].map(escape).join(",");
  const rows = record.summary.questionRows.map((row) => {
    const status = !row.answered ? "Belum Dijawab" : row.correct ? "Benar" : "Perlu Bimbingan";
    return [row.number, row.question.code, row.question.topic, row.question.prompt, status].map(escape).join(",");
  });
  return `\uFEFF${[header, ...rows].join("\r\n")}`;
}
