import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CharacterShowcaseCanvas } from "@/game/scene/AdventureChildCharacter";
import { AdventureAudio } from "@/game/audio";
import { updateProgress } from "@/lib/progress";
import {
  ALL_CHALLENGE_CODES,
  ARENA_QUESTIONS,
  CHALLENGE_LABELS,
  type ArenaQuestion,
  type QuizChallengeCode,
} from "@/lib/arena-kuis-data";
import {
  buildCsvReport,
  commitCompletedSession,
  computeClassSessionSummary,
  deterministicShuffledOrder,
  evaluateChoiceAnswer,
  evaluateOrderAnswer,
  loadArenaStore,
  saveArenaStore,
  selectQuestionsForSession,
  type ActiveDraftSession,
  type ArenaSessionRecord,
  type ArenaStore,
  type QuestionTurnRecord,
  type QuizSettings,
  type TurnAnswersByQuestion,
} from "@/lib/arena-kuis-engine";
import { PrayerPoseArtwork } from "./PrayerPoseArtwork";

type ViewMode = "home" | "settings" | "play" | "results";

const LETTERS = ["A", "B", "C", "D"] as const;

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function ArenaKuis() {
  const [store, setStore] = useState<ArenaStore>(() => loadArenaStore());
  const [view, setView] = useState<ViewMode>("home");
  const [storageWarning, setStorageWarning] = useState(false);

  // Kunci PIN Guru (opsional untuk menjaga pengaturan)
  const [teacherLocked, setTeacherLocked] = useState(false);
  const [pinModalAction, setPinModalAction] = useState<(() => void) | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // Pilihan karakter 3D pada halaman pembuka
  const [heroAvatar, setHeroAvatar] = useState<"L" | "P">("L");

  // Status sesi mode proyektor
  const [draft, setDraft] = useState<ActiveDraftSession | null>(() => loadArenaStore().activeDraft);
  const [timeLeft, setTimeLeft] = useState<number>(store.settings.durationSeconds);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [answerLocked, setAnswerLocked] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Susunan kartu sementara untuk soal tipe D
  const [orderPickedIds, setOrderPickedIds] = useState<string[]>([]);

  // Sesi terpilih pada halaman hasil
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    () => loadArenaStore().sessions[0]?.sessionId ?? null,
  );

  const savingSessionRef = useRef<string | null>(null);
  const audioRef = useRef<AdventureAudio | null>(null);
  const projectorRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    audioRef.current = new AdventureAudio();
    return () => {
      audioRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    audioRef.current?.start(view === "play" && store.settings.soundEnabled, 5);
  }, [view, store.settings.soundEnabled]);

  const persistStore = useCallback((next: ArenaStore) => {
    setStore(next);
    const ok = saveArenaStore(next);
    setStorageWarning(!ok);
  }, []);

  const runAsTeacher = useCallback(
    (action: () => void) => {
      if (!teacherLocked) {
        action();
        return;
      }
      setPinInput("");
      setPinError("");
      setPinModalAction(() => action);
    },
    [teacherLocked],
  );

  const playSfx = useCallback(
    (kind: "correct" | "wrong") => {
      if (!store.settings.soundEnabled || !audioRef.current) return;
      audioRef.current.setEnabled(true);
      if (kind === "correct") audioRef.current.celebrate();
      else audioRef.current.wrong();
    },
    [store.settings.soundEnabled],
  );

  // Simpan otomatis draft sesi ke localStorage agar jawaban tidak hilang bila halaman tertutup/terputus
  useEffect(() => {
    if (!draft) return;
    setStore((prev) => {
      if (prev.activeDraft === draft) return prev;
      const next = { ...prev, activeDraft: draft };
      const ok = saveArenaStore(next);
      setStorageWarning(!ok);
      return next;
    });
  }, [draft]);

  const sessionQuestions: ArenaQuestion[] = useMemo(() => {
    if (!draft) return selectQuestionsForSession(store.settings);
    const map = new Map(ARENA_QUESTIONS.map((q) => [q.id, q]));
    return draft.questionIds.map((id) => map.get(id)).filter((q): q is ArenaQuestion => Boolean(q));
  }, [draft, store.settings]);

  const currentQuestion: ArenaQuestion | undefined = draft ? sessionQuestions[draft.currentIndex] : undefined;
  const currentRecord: QuestionTurnRecord | undefined =
    draft && currentQuestion ? draft.answers[currentQuestion.id] : undefined;

  // Timer mundur pada mode proyektor
  useEffect(() => {
    if (view !== "play" || !timerRunning || answerLocked) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setAnswerLocked(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, timerRunning, answerLocked]);

  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const resetQuestionUi = useCallback(
    (autoStartTimer: boolean) => {
      setTimeLeft(store.settings.durationSeconds);
      setTimerRunning(autoStartTimer);
      setShowAnswer(false);
      setAnswerLocked(false);
      setShowExplanation(false);
      setOrderPickedIds([]);
    },
    [store.settings.durationSeconds],
  );

  const startNewQuiz = () => {
    runAsTeacher(() => {
      const qs = selectQuestionsForSession(store.settings);
      const nowIso = new Date().toISOString();
      const newDraft: ActiveDraftSession = {
        sessionId: `arena-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        startedAtIso: nowIso,
        questionIds: qs.map((q) => q.id),
        currentIndex: 0,
        answers: {},
      };
      savingSessionRef.current = null;
      setDraft(newDraft);
      resetQuestionUi(true);
      setView("play");
    });
  };

  const resumeDraftQuiz = () => {
    if (!draft) return;
    runAsTeacher(() => {
      resetQuestionUi(false);
      setView("play");
    });
  };

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (projectorRootRef.current?.requestFullscreen) {
          await projectorRootRef.current.requestFullscreen();
        }
      } catch {
        // Mode proyektor penuh tetap aktif melalui tampilan CSS
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // Abaikan
      }
    }
  };

  const goToQuestion = (nextIndex: number) => {
    if (!draft) return;
    const bounded = Math.max(0, Math.min(sessionQuestions.length - 1, nextIndex));
    setDraft({ ...draft, currentIndex: bounded });
    resetQuestionUi(true);
  };

  const repeatCurrentQuestion = () => {
    if (!draft || !currentQuestion) return;
    runAsTeacher(() => {
      const nextAnswers: TurnAnswersByQuestion = { ...draft.answers };
      delete nextAnswers[currentQuestion.id];
      setDraft({ ...draft, answers: nextAnswers });
      resetQuestionUi(true);
    });
  };

  const answerChoiceQuestion = (choiceIndex: number) => {
    if (!draft || !currentQuestion || answerLocked) return;
    const correct = evaluateChoiceAnswer(currentQuestion, choiceIndex);
    const record: QuestionTurnRecord = {
      choiceIndex,
      correct,
      recordedAtIso: new Date().toISOString(),
    };
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [currentQuestion.id]: record,
        },
      };
    });
    setShowAnswer(true);
    setTimerRunning(false);
    playSfx(correct ? "correct" : "wrong");
  };

  const submitOrderAnswer = () => {
    if (!draft || !currentQuestion || currentQuestion.kind !== "order_pose" || answerLocked) return;
    const totalItems = currentQuestion.orderItems?.length ?? 0;
    if (orderPickedIds.length !== totalItems) return;

    const correct = evaluateOrderAnswer(currentQuestion, orderPickedIds);
    const record: QuestionTurnRecord = {
      orderIds: [...orderPickedIds],
      correct,
      recordedAtIso: new Date().toISOString(),
    };
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [currentQuestion.id]: record,
        },
      };
    });
    setShowAnswer(true);
    setTimerRunning(false);
    playSfx(correct ? "correct" : "wrong");
  };

  const finishAndSaveSession = () => {
    if (!draft) return;
    runAsTeacher(() => {
      // Cegah penyimpanan ganda ketika tombol ditekan berkali-kali
      if (savingSessionRef.current === draft.sessionId) return;
      savingSessionRef.current = draft.sessionId;
      setTimerRunning(false);

      const summary = computeClassSessionSummary(sessionQuestions, draft.answers, store.settings.kkm);
      const record: ArenaSessionRecord = {
        sessionId: draft.sessionId,
        title: "Sesi Kuis Kelas (Giliran Maju ke Depan)",
        kkm: store.settings.kkm,
        startedAtIso: draft.startedAtIso,
        finishedAtIso: new Date().toISOString(),
        questionIds: [...draft.questionIds],
        answers: draft.answers,
        summary,
      };

      const nextStore = commitCompletedSession(store, record);
      persistStore(nextStore);
      setDraft(null);
      setSelectedSessionId(record.sessionId);

      updateProgress((p) => ({
        ...p,
        kuisTerbaik: Math.max(p.kuisTerbaik, summary.scorePercent),
        urutanSelesai: p.urutanSelesai || summary.correctCount > 0,
      }));

      if (isFullscreen && document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => undefined);
      }
      setIsFullscreen(false);
      playSfx("correct");
      setView("results");
    });
  };

  const updateSettings = (patch: Partial<QuizSettings>) => {
    const nextSettings: QuizSettings = { ...store.settings, ...patch };
    persistStore({ ...store, settings: nextSettings });
  };

  const toggleChallengeCode = (code: QuizChallengeCode) => {
    const cur = store.settings.selectedCodes;
    const exists = cur.includes(code);
    if (exists && cur.length === 1) return;
    const nextCodes = exists ? cur.filter((c) => c !== code) : [...cur, code];
    updateSettings({ selectedCodes: nextCodes });
  };

  const activeResultRecord: ArenaSessionRecord | undefined =
    store.sessions.find((s) => s.sessionId === selectedSessionId) ?? store.sessions[0];

  const handleExportCsv = (record: ArenaSessionRecord) => {
    const csv = buildCsvReport(record);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hasil-arena-sholat-${record.finishedAtIso.slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalCorrectSoFar = draft
    ? Object.values(draft.answers).filter((item) => item.correct).length
    : 0;

  return (
    <div className="space-y-5">
      {storageWarning && (
        <div role="alert" className="rounded-2xl border border-orange-300 bg-orange-50 px-4 py-3 text-sm font-bold text-orange-900">
          Penyimpanan peramban hampir penuh. Gunakan ekspor CSV agar hasil kuis tetap aman.
        </div>
      )}

      {/* Bar Kontrol Guru Atas */}
      {view !== "play" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-3 print:hidden">
          <div className="flex flex-wrap items-center gap-2 text-sm text-sky-950">
            <ShieldCheck className="h-5 w-5 text-sky-700" />
            <span className="font-bold">Kontrol Guru:</span>
            <span>{teacherLocked ? "Terkunci" : "Terbuka"}</span>
            <span aria-hidden="true">·</span>
            <span>Kuis Proyektor Kelas</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !store.settings.soundEnabled })}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-bold text-foreground transition hover:bg-secondary"
            >
              {store.settings.soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-700" /> : <VolumeX className="h-4 w-4" />}
              {store.settings.soundEnabled ? "Suara Aktif" : "Suara Mati"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (teacherLocked) {
                  runAsTeacher(() => setTeacherLocked(false));
                } else {
                  setTeacherLocked(true);
                }
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-bold text-foreground transition hover:bg-secondary"
            >
              {teacherLocked ? <Unlock className="h-4 w-4 text-orange-600" /> : <Lock className="h-4 w-4 text-sky-700" />}
              {teacherLocked ? "Buka Kunci Guru" : "Kunci Kontrol Guru"}
            </button>
          </div>
        </div>
      )}

      {/* ==================== 1. HALAMAN UTAMA KUIS ==================== */}
      {view === "home" && (
        <section className="overflow-hidden rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 via-emerald-50/60 to-amber-50 p-5 shadow-soft sm:p-8">
          <div className="grid items-stretch gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
              <div className="space-y-3">
                <p className="text-sm font-bold text-sky-800">
                  Kuis Interaktif Pembelajaran PAI Kelas II – Fase A
                </p>
                <h2 className="text-balance font-display text-3xl font-bold leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  ARENA CERDAS SAHABAT SHOLAT
                </h2>
                <p className="max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
                  Tampilan proyektor layar penuh untuk pembelajaran tatap muka di kelas. Siswa maju bergantian ke
                  depan menjawab tantangan gambar dan bacaan sholat dengan bimbingan guru.
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm font-bold text-emerald-900">
                  <span>Mode: Siswa Bergantian Maju ke Depan</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {selectQuestionsForSession(store.settings).length} Soal (Variasi A–G)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{store.settings.durationSeconds} detik/soal</span>
                </div>
              </div>

              {draft && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-300 bg-orange-50 px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-orange-950">Sesi kuis sebelumnya masih tersimpan</p>
                    <p className="text-xs text-orange-800 tabular-nums">
                      Terhenti di Soal {draft.currentIndex + 1} dari {draft.questionIds.length}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resumeDraftQuiz}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-500 px-4 font-bold text-white transition hover:bg-orange-600"
                  >
                    <Play className="h-4 w-4" /> Lanjutkan Sesi
                  </button>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={startNewQuiz}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-lg font-bold text-primary-foreground btn-chunky transition hover:brightness-105"
                >
                  <Play className="h-5 w-5" /> MULAI KUIS
                </button>
                <button
                  type="button"
                  onClick={() => runAsTeacher(() => setView("settings"))}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-sky-300 bg-white px-4 py-3 text-base font-bold text-sky-900 transition hover:bg-sky-100/60"
                >
                  <Settings className="h-5 w-5 text-sky-700" /> PENGATURAN KUIS
                </button>
                <button
                  type="button"
                  onClick={() => setView("results")}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 border-orange-300 bg-orange-100/80 px-4 py-3 text-base font-bold text-orange-950 transition hover:bg-orange-200/80"
                >
                  <Trophy className="h-5 w-5 text-orange-600" /> LIHAT HASIL
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-emerald-200 bg-white/90 p-4 lg:col-span-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-emerald-900">Karakter Sahabat Sholat 3D</p>
                <div className="flex rounded-lg bg-emerald-50 p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setHeroAvatar("L")}
                    className={`rounded-md px-2.5 py-1 transition ${heroAvatar === "L" ? "bg-white text-emerald-900 shadow-sm" : "text-emerald-700"}`}
                  >
                    Putra
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroAvatar("P")}
                    className={`rounded-md px-2.5 py-1 transition ${heroAvatar === "P" ? "bg-white text-emerald-900 shadow-sm" : "text-emerald-700"}`}
                  >
                    Putri
                  </button>
                </div>
              </div>
              <CharacterShowcaseCanvas avatar={heroAvatar} />
              <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs font-bold text-slate-700">
                <div className="rounded-xl bg-sky-50 px-3 py-2 tabular-nums">
                  Durasi: {store.settings.durationSeconds} detik/soal
                </div>
                <div className="rounded-xl bg-amber-50 px-3 py-2 tabular-nums">
                  Riwayat Sesi: {store.sessions.length} tersimpan
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== 2. PENGATURAN KUIS (KHUSUS GURU) ==================== */}
      {view === "settings" && (
        <section className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Pengaturan Kuis Mengajar</h2>
              <p className="text-sm text-muted-foreground">
                Atur durasi soal, batas tuntas kelas, variasi bentuk soal A–G, dan kode kontrol guru.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView("home")}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 font-bold text-foreground transition hover:bg-secondary"
            >
              <ChevronLeft className="h-4 w-4" /> Kembali ke Pembuka
            </button>
          </div>

          <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
            <h3 className="text-lg font-bold text-emerald-950">Durasi, KKM & Kode Guru</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="quiz-duration" className="block text-xs font-bold text-slate-700">
                  Durasi per Soal
                </label>
                <select
                  id="quiz-duration"
                  value={store.settings.durationSeconds}
                  onChange={(e) => updateSettings({ durationSeconds: Number(e.target.value) })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-white px-3 text-sm font-bold tabular-nums"
                >
                  {[15, 30, 45, 60, 90].map((sec) => (
                    <option key={sec} value={sec}>
                      {sec} detik
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="quiz-kkm" className="block text-xs font-bold text-slate-700">
                  Batas Tuntas Kelas (KKM)
                </label>
                <select
                  id="quiz-kkm"
                  value={store.settings.kkm}
                  onChange={(e) => updateSettings({ kkm: Number(e.target.value) })}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-white px-3 text-sm font-bold tabular-nums"
                >
                  {[65, 70, 75, 80, 85].map((k) => (
                    <option key={k} value={k}>
                      Nilai {k}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="teacher-pin" className="block text-xs font-bold text-slate-700">
                  Kode PIN Guru (4–6 angka)
                </label>
                <input
                  id="teacher-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={store.settings.teacherPin}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/\D/g, "").slice(0, 6);
                    if (clean.length >= 4) updateSettings({ teacherPin: clean });
                    else if (clean.length > 0) setStore((p) => ({ ...p, settings: { ...p.settings, teacherPin: clean } }));
                  }}
                  className="mt-1.5 h-11 w-full rounded-xl border border-input bg-white px-3 text-sm font-bold tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-amber-950">Variasi Bentuk Soal (A–G)</h3>
              <button
                type="button"
                onClick={() => updateSettings({ selectedCodes: [...ALL_CHALLENGE_CODES] })}
                className="text-xs font-bold text-primary underline"
              >
                Aktifkan Semua Bentuk (A–G)
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {ALL_CHALLENGE_CODES.map((code) => {
                const checked = store.settings.selectedCodes.includes(code);
                const count = ARENA_QUESTIONS.filter((q) => q.code === code).length;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => toggleChallengeCode(code)}
                    aria-pressed={checked}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm font-bold transition ${
                      checked ? "border-primary bg-white text-slate-900 shadow-sm" : "border-border bg-muted/50 text-slate-500"
                    }`}
                  >
                    <span className="truncate pr-2">{CHALLENGE_LABELS[code]}</span>
                    <span className="shrink-0 tabular-nums text-xs">{count} soal</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={startNewQuiz}
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-primary px-6 font-bold text-primary-foreground btn-chunky"
            >
              <Play className="h-5 w-5" /> Simpan & Mulai Kuis
            </button>
          </div>
        </section>
      )}

      {/* ==================== 3. MODE KUIS PROYEKTOR (FULLSCREEN STAGE) ==================== */}
      {view === "play" && draft && currentQuestion && (
        <section
          ref={projectorRootRef}
          className={
            isFullscreen
              ? "fixed inset-0 z-50 flex flex-col overflow-y-auto bg-gradient-to-br from-sky-50 via-emerald-50/70 to-amber-50 p-4 sm:p-6"
              : "space-y-4 rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 via-emerald-50/50 to-amber-50 p-4 shadow-soft sm:p-6"
          }
        >
          {/* Bar Kontrol Proyektor Guru */}
          <header className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-white/95 px-3 py-2.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setIsFullscreen(false);
                  setView("home");
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-sm font-bold hover:bg-secondary"
              >
                <ChevronLeft className="h-4 w-4" /> Keluar
              </button>
              <div className="px-2 text-sm font-bold text-slate-800 tabular-nums">
                Giliran Soal {draft.currentIndex + 1} / {sessionQuestions.length}
                <span className="mx-2 text-slate-400">·</span>
                <span className={timeLeft <= 5 ? "text-destructive" : "text-sky-800"}>{formatTimer(timeLeft)}</span>
                <span className="mx-2 text-slate-400">·</span>
                <span className="text-emerald-700">Benar: {totalCorrectSoFar}</span>
              </div>
              <button
                type="button"
                onClick={() => runAsTeacher(() => setTimerRunning((r) => !r))}
                aria-label={timerRunning ? "Jeda timer" : "Jalankan timer"}
                className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border bg-background px-3 text-sm font-bold hover:bg-secondary"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {timerRunning ? "Jeda" : "Timer"}
              </button>
              <button
                type="button"
                onClick={repeatCurrentQuestion}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-sm font-bold hover:bg-secondary"
              >
                <RotateCcw className="h-4 w-4" /> Ulangi Soal
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => runAsTeacher(() => setShowAnswer((s) => !s))}
                aria-pressed={showAnswer}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition ${
                  showAnswer ? "border-emerald-500 bg-emerald-600 text-white" : "border-border bg-background hover:bg-secondary"
                }`}
              >
                {showAnswer ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showAnswer ? "Sembunyikan Jawaban" : "Tampilkan Jawaban"}
              </button>
              <button
                type="button"
                onClick={() =>
                  runAsTeacher(() => {
                    setAnswerLocked((l) => !l);
                    if (!answerLocked) setTimerRunning(false);
                  })
                }
                aria-pressed={answerLocked}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition ${
                  answerLocked ? "border-orange-500 bg-orange-500 text-white" : "border-border bg-background hover:bg-secondary"
                }`}
              >
                {answerLocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {answerLocked ? "Buka Kunci" : "Kunci Jawaban"}
              </button>
              <button
                type="button"
                onClick={() => runAsTeacher(() => setShowExplanation((e) => !e))}
                aria-pressed={showExplanation}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition ${
                  showExplanation ? "border-sky-600 bg-sky-600 text-white" : "border-border bg-background hover:bg-secondary"
                }`}
              >
                <Sparkles className="h-4 w-4" /> Pembahasan
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ soundEnabled: !store.settings.soundEnabled })}
                aria-label={store.settings.soundEnabled ? "Matikan suara" : "Aktifkan suara"}
                className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-background hover:bg-secondary"
              >
                {store.settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Keluar layar penuh" : "Layar penuh proyektor"}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-sm font-bold hover:bg-secondary"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                {isFullscreen ? "Keluar Penuh" : "Layar Penuh"}
              </button>
            </div>
          </header>

          {/* Panggung Soal Proyektor Lebar Penuh */}
          <div className="flex flex-1 flex-col justify-between rounded-3xl border border-sky-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-sky-800 sm:text-base">
                <div className="flex flex-wrap items-center gap-2">
                  <span>{CHALLENGE_LABELS[currentQuestion.code]}</span>
                  <span aria-hidden="true">·</span>
                  <span>Materi: {currentQuestion.topic}</span>
                </div>
                {answerLocked && <span className="text-orange-700">Jawaban Dikunci Guru</span>}
              </div>

              <h2 className="text-balance font-display text-2xl font-bold leading-snug text-slate-900 sm:text-3xl lg:text-4xl">
                {currentQuestion.prompt}
              </h2>

              {/* Soal A & G dengan ilustrasi utama gerakan sholat */}
              {currentQuestion.pose && (
                <div className="grid items-center gap-6 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <PrayerPoseArtwork pose={currentQuestion.pose} size="lg" hideLabel />
                  </div>
                  <div className="grid gap-3 md:col-span-7">
                    {currentQuestion.options?.map((opt, idx) => {
                      const pickedThis = currentRecord?.choiceIndex === idx;
                      const isCorrectOpt = showAnswer && idx === currentQuestion.correctIndex;
                      const isWrongPicked = showAnswer && pickedThis && idx !== currentQuestion.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={answerLocked}
                          onClick={() => answerChoiceQuestion(idx)}
                          className={`flex min-h-16 items-center justify-between gap-3 rounded-2xl border-2 px-5 py-3 text-left text-lg font-bold transition sm:text-xl ${
                            isCorrectOpt
                              ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                              : isWrongPicked
                                ? "border-destructive bg-red-50 text-red-900"
                                : pickedThis
                                  ? "border-sky-600 bg-sky-50 text-sky-950"
                                  : "border-border bg-background hover:bg-sky-50/50"
                          }`}
                        >
                          <span>
                            <span className="mr-3 text-sky-700">{LETTERS[idx]}.</span>
                            {opt}
                          </span>
                          {isCorrectOpt && <Check className="h-6 w-6 shrink-0 text-emerald-700" />}
                          {isWrongPicked && <X className="h-6 w-6 shrink-0 text-destructive" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Soal B, C, F, G tanpa ilustrasi samping */}
              {!currentQuestion.pose &&
                currentQuestion.kind !== "pick_image" &&
                currentQuestion.kind !== "order_pose" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {currentQuestion.options?.map((opt, idx) => {
                      const pickedThis = currentRecord?.choiceIndex === idx;
                      const isCorrectOpt = showAnswer && idx === currentQuestion.correctIndex;
                      const isWrongPicked = showAnswer && pickedThis && idx !== currentQuestion.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={answerLocked}
                          onClick={() => answerChoiceQuestion(idx)}
                          className={`flex min-h-16 items-center justify-between gap-3 rounded-2xl border-2 px-5 py-4 text-left text-lg font-bold transition sm:text-2xl ${
                            isCorrectOpt
                              ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                              : isWrongPicked
                                ? "border-destructive bg-red-50 text-red-900"
                                : pickedThis
                                  ? "border-sky-600 bg-sky-50 text-sky-950"
                                  : "border-border bg-background hover:bg-sky-50/50"
                          }`}
                        >
                          <span>
                            {currentQuestion.kind !== "tf" && (
                              <span className="mr-3 text-sky-700">{LETTERS[idx]}.</span>
                            )}
                            {opt}
                          </span>
                          {isCorrectOpt && <Check className="h-6 w-6 shrink-0 text-emerald-700" />}
                          {isWrongPicked && <X className="h-6 w-6 shrink-0 text-destructive" />}
                        </button>
                      );
                    })}
                  </div>
                )}

              {/* Soal E: Memilih gambar gerakan sholat */}
              {currentQuestion.kind === "pick_image" && currentQuestion.poseOptions && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {currentQuestion.poseOptions.map((item, idx) => {
                    const pickedThis = currentRecord?.choiceIndex === idx;
                    const isCorrectOpt = showAnswer && idx === currentQuestion.correctIndex;
                    const isWrongPicked = showAnswer && pickedThis && idx !== currentQuestion.correctIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={answerLocked}
                        onClick={() => answerChoiceQuestion(idx)}
                        className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition ${
                          isCorrectOpt
                            ? "border-emerald-600 bg-emerald-50"
                            : isWrongPicked
                              ? "border-destructive bg-red-50"
                              : pickedThis
                                ? "border-sky-600 bg-sky-50"
                                : "border-border bg-background hover:bg-sky-50/40"
                        }`}
                      >
                        <PrayerPoseArtwork pose={item.pose} size="md" hideLabel />
                        <span className="inline-flex items-center gap-1.5 text-lg font-bold text-slate-900">
                          {LETTERS[idx]}. {item.label}
                          {isCorrectOpt && <Check className="h-5 w-5 text-emerald-700" />}
                          {isWrongPicked && <X className="h-5 w-5 text-destructive" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Soal D: Menyusun urutan gerakan sholat menggunakan gambar */}
              {currentQuestion.kind === "order_pose" && currentQuestion.orderItems && (
                <OrderQuestionBoard
                  question={currentQuestion}
                  pickedIds={orderPickedIds}
                  setPickedIds={setOrderPickedIds}
                  record={currentRecord}
                  showAnswer={showAnswer}
                  locked={answerLocked}
                  onCheck={submitOrderAnswer}
                  onReset={() => setOrderPickedIds([])}
                />
              )}

              {/* Umpan Balik Langsung Jawaban Siswa di Depan Kelas */}
              {currentRecord && (
                <div
                  role="status"
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-base font-bold sm:text-lg ${
                    currentRecord.correct
                      ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                      : "border-orange-300 bg-orange-50 text-orange-950"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {currentRecord.correct ? (
                      <>
                        <Check className="h-5 w-5 text-emerald-700" /> Hebat! Jawaban sudah tepat.
                      </>
                    ) : (
                      <>
                        <RotateCcw className="h-5 w-5 text-orange-700" /> Belum tepat. Tekan Ulangi Soal jika siswa lain ingin mencoba!
                      </>
                    )}
                  </span>
                </div>
              )}

              {/* Pembahasan Guru */}
              {showExplanation && (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50/90 p-4 text-emerald-950">
                  <p className="text-sm font-bold text-emerald-800">Pembahasan Materi</p>
                  <p className="mt-1 text-base leading-relaxed sm:text-xl">{currentQuestion.explanation}</p>
                </div>
              )}
            </div>

            {/* Navigasi Soal Bawah */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <button
                type="button"
                disabled={draft.currentIndex === 0}
                onClick={() => goToQuestion(draft.currentIndex - 1)}
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-border bg-background px-5 font-bold transition hover:bg-secondary disabled:opacity-40"
              >
                <ChevronLeft className="h-5 w-5" /> Soal Sebelumnya
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {draft.currentIndex < sessionQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => goToQuestion(draft.currentIndex + 1)}
                    className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-primary px-6 font-bold text-primary-foreground btn-chunky"
                  >
                    Soal Berikutnya <ChevronRight className="h-5 w-5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={finishAndSaveSession}
                    className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-emerald-600 px-6 font-bold text-white btn-chunky hover:bg-emerald-700"
                  >
                    <Trophy className="h-5 w-5" /> Akhiri & Simpan Hasil
                  </button>
                )}

                {draft.currentIndex < sessionQuestions.length - 1 && (
                  <button
                    type="button"
                    onClick={finishAndSaveSession}
                    className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-orange-300 bg-orange-50 px-4 text-sm font-bold text-orange-950 hover:bg-orange-100"
                  >
                    Akhiri Sesi
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== 4. PAPAN HASIL SESI MENGAJAR ==================== */}
      {view === "results" && (
        <section className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 print:hidden">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                Hasil Sesi Kuis — Arena Cerdas Sahabat Sholat
              </h2>
              <p className="text-sm text-muted-foreground">
                Ringkasan capaian kelas per soal dan materi untuk evaluasi bersama di kelas.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeResultRecord && (
                <>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-bold hover:bg-secondary"
                  >
                    <Printer className="h-4 w-4" /> Cetak Hasil
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportCsv(activeResultRecord)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 text-sm font-bold text-emerald-950 hover:bg-emerald-100"
                  >
                    <Download className="h-4 w-4" /> Ekspor CSV
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={startNewQuiz}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground"
              >
                <Play className="h-4 w-4" /> Kuis Baru
              </button>
              <button
                type="button"
                onClick={() => setView("home")}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-bold hover:bg-secondary"
              >
                Beranda Kuis
              </button>
            </div>
          </div>

          {!activeResultRecord ? (
            <div className="rounded-2xl border border-dashed border-border bg-sky-50/40 p-8 text-center">
              <p className="text-lg font-bold text-slate-800">Belum ada sesi kuis yang tersimpan.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Tekan MULAI KUIS untuk menjalankan kuis bersama siswa di depan kelas, lalu akhiri dan simpan hasilnya.
              </p>
            </div>
          ) : (
            <>
              {store.sessions.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  <span className="text-xs font-bold text-muted-foreground">Pilih Riwayat Sesi:</span>
                  {store.sessions.map((s) => (
                    <button
                      key={s.sessionId}
                      type="button"
                      onClick={() => setSelectedSessionId(s.sessionId)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        s.sessionId === activeResultRecord.sessionId
                          ? "border-primary bg-secondary text-primary"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      {new Date(s.finishedAtIso).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </button>
                  ))}
                </div>
              )}

              {/* 4 KPI Strip Ringkasan Sesi */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
                  <p className="text-xs font-bold text-sky-800">Skor Capaian Kelas</p>
                  <p className="mt-1 text-3xl font-bold text-sky-950 tabular-nums">
                    {activeResultRecord.summary.scorePercent}%
                  </p>
                  <p className="mt-1 text-xs text-sky-800 tabular-nums">
                    {activeResultRecord.summary.answeredCount} dari {activeResultRecord.summary.totalQuestions} soal dijawab
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-xs font-bold text-emerald-800">Jawaban Benar & Salah</p>
                  <p className="mt-1 text-3xl font-bold text-emerald-950 tabular-nums">
                    {activeResultRecord.summary.correctCount} Benar
                  </p>
                  <p className="mt-1 text-xs text-emerald-800 tabular-nums">
                    {activeResultRecord.summary.wrongCount} perlu bimbingan
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-bold text-amber-900">Materi Hasil Terbaik</p>
                  <p className="mt-1 text-lg font-bold text-amber-950">
                    {activeResultRecord.summary.bestTopic ? activeResultRecord.summary.bestTopic.topic : "Belum ada data"}
                  </p>
                  <p className="mt-1 text-xs text-amber-800 tabular-nums">
                    {activeResultRecord.summary.bestTopic
                      ? `${activeResultRecord.summary.bestTopic.accuracyPercent}% jawaban benar`
                      : "—"}
                  </p>
                </div>

                <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4">
                  <p className="text-xs font-bold text-orange-900">Materi Perlu Diulas</p>
                  <p className="mt-1 text-lg font-bold text-orange-950">
                    {activeResultRecord.summary.weakestTopic
                      ? activeResultRecord.summary.weakestTopic.topic
                      : "Belum ada data"}
                  </p>
                  <p className="mt-1 text-xs text-orange-800 tabular-nums">
                    {activeResultRecord.summary.weakestTopic
                      ? `${activeResultRecord.summary.weakestTopic.accuracyPercent}% jawaban benar`
                      : "—"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm font-bold text-emerald-950">
                Rekomendasi Guru: {activeResultRecord.summary.recommendation}
              </div>

              {/* Tabel Rekap Per Soal */}
              <div className="overflow-x-auto rounded-2xl border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sky-50 text-xs font-bold text-sky-950">
                    <tr>
                      <th className="px-3 py-3">No</th>
                      <th className="px-3 py-3">Bentuk</th>
                      <th className="px-3 py-3">Materi</th>
                      <th className="px-3 py-3">Pertanyaan</th>
                      <th className="px-3 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-white">
                    {activeResultRecord.summary.questionRows.map((row) => (
                      <tr key={row.question.id} className="hover:bg-sky-50/40">
                        <td className="px-3 py-2.5 font-bold text-muted-foreground tabular-nums">
                          {String(row.number).padStart(2, "0")}
                        </td>
                        <td className="px-3 py-2.5 font-bold text-sky-900">{row.question.code}</td>
                        <td className="px-3 py-2.5 font-semibold text-slate-800">{row.question.topic}</td>
                        <td className="px-3 py-2.5 text-slate-700">{row.question.prompt}</td>
                        <td className="px-3 py-2.5 font-bold">
                          {!row.answered ? (
                            <span className="text-muted-foreground">Belum Dijawab</span>
                          ) : row.correct ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <Check className="h-4 w-4" /> Benar
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-orange-700">
                              <RotateCcw className="h-3.5 w-3.5" /> Perlu Bimbingan
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}

      {/* Modal PIN Guru saat Kontrol Guru Terkunci */}
      {pinModalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Verifikasi Kode Guru"
            className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-soft"
          >
            <h3 className="font-display text-xl font-bold text-slate-900">Masukkan Kode PIN Guru</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Kontrol guru sedang dikunci agar pengaturan dan sesi kuis tetap aman. (PIN default: {store.settings.teacherPin})
            </p>
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError("");
              }}
              placeholder="Masukkan PIN..."
              className="mt-4 h-12 w-full rounded-xl border border-input bg-background px-4 text-center text-xl font-bold tracking-widest tabular-nums"
            />
            {pinError && <p className="mt-2 text-sm font-bold text-destructive">{pinError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPinModalAction(null)}
                className="min-h-11 rounded-xl border border-border px-4 font-bold hover:bg-secondary"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pinInput.trim() === store.settings.teacherPin) {
                    const fn = pinModalAction;
                    setPinModalAction(null);
                    setTeacherLocked(false);
                    fn();
                  } else {
                    setPinError("Kode PIN belum sesuai. Coba lagi.");
                  }
                }}
                className="min-h-11 rounded-xl bg-primary px-5 font-bold text-primary-foreground"
              >
                Buka Akses Guru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Komponen interaktif menyusun urutan gambar gerakan sholat (Soal Tipe D). */
function OrderQuestionBoard({
  question,
  pickedIds,
  setPickedIds,
  record,
  showAnswer,
  locked,
  onCheck,
  onReset,
}: {
  question: ArenaQuestion;
  pickedIds: string[];
  setPickedIds: (next: string[]) => void;
  record: QuestionTurnRecord | undefined;
  showAnswer: boolean;
  locked: boolean;
  onCheck: () => void;
  onReset: () => void;
}) {
  const shuffled = useMemo(() => deterministicShuffledOrder(question), [question]);
  const itemsById = useMemo(
    () => new Map((question.orderItems ?? []).map((item) => [item.id, item])),
    [question.orderItems],
  );
  const targetCount = question.orderItems?.length ?? 0;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/40 p-3">
        <p className="mb-2 text-xs font-bold text-sky-900">
          Urutan Pilihan Siswa (ketuk gambar di bawah berurutan 1 → {targetCount}):
        </p>
        {pickedIds.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">Belum ada kartu urutan yang dipilih.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {pickedIds.map((id, idx) => {
              const item = itemsById.get(id);
              if (!item) return null;
              return (
                <div key={id} className="flex flex-col items-center rounded-xl border border-sky-300 bg-white p-2 text-center">
                  <span className="mb-1 text-xs font-bold text-sky-800 tabular-nums">Urutan {idx + 1}</span>
                  <PrayerPoseArtwork pose={item.pose} size="sm" hideLabel />
                  <span className="mt-1 text-xs font-bold text-slate-900">{item.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {shuffled.map((item) => {
          const used = pickedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={used || locked}
              onClick={() => setPickedIds([...pickedIds, item.id])}
              className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-border bg-background p-2.5 transition hover:border-sky-500 hover:bg-sky-50/40 disabled:opacity-35"
            >
              <PrayerPoseArtwork pose={item.pose} size="sm" hideLabel />
              <span className="text-sm font-bold text-slate-900">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={pickedIds.length !== targetCount || locked}
          onClick={onCheck}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 font-bold text-primary-foreground disabled:opacity-40"
        >
          <Check className="h-4 w-4" /> Periksa Urutan
        </button>
        <button
          type="button"
          disabled={pickedIds.length === 0 || locked}
          onClick={onReset}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-bold hover:bg-secondary disabled:opacity-40"
        >
          <RotateCcw className="h-4 w-4" /> Ulangi Susunan
        </button>
        {record && (
          <span className={`text-base font-bold ${record.correct ? "text-emerald-700" : "text-orange-700"}`}>
            {record.correct ? "Urutan Benar!" : "Urutan belum tepat, coba susun kembali."}
          </span>
        )}
      </div>

      {showAnswer && question.orderItems && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-bold text-emerald-950">
          Kunci Urutan: {question.orderItems.map((it, idx) => `${idx + 1}. ${it.label}`).join(" → ")}
        </div>
      )}
    </div>
  );
}
