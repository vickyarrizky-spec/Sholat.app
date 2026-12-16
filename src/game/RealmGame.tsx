import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUp,
  Award,
  BookOpen,
  Check,
  Coins,
  Compass,
  Flag,
  Footprints,
  Home,
  LockKeyhole,
  Map,
  MessageCircle,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Settings2,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdventureGame } from "./AdventureGame";
import { CharacterShowcaseCanvas, type CharacterMood } from "./scene/AdventureChildCharacter";
import { RealmScene, type RealmHandle } from "./scene/RealmScene";
import { Joystick } from "./ui/Joystick";
import { PoseIllustration } from "./components/PoseIllustration";
import { usePetualangan } from "./usePetualangan";
import {
  allLevelsCompleted,
  CHALLENGE_TYPE_LABEL,
  COINS_PER_CORRECT,
  drawLevelChallenges,
  formatDurationId,
  getUnlockedAccessories,
  getUnlockedBadges,
  isChallengeCorrect,
  isLevelUnlocked,
  PETUALANGAN_LEVELS,
  recordLevelCompletion,
  shuffleList,
  totalStarsEarned,
  type PetualanganChallenge,
} from "./sim/petualangan";
import type { Quality } from "./sim/realms";
import { getWorldLayout, nearbyTargetForLevel } from "./sim/worldLayouts";
import type { Input } from "./sim/adventure";
import { AdventureAudio } from "./audio";
import { speakText, stopSpeak, updateProgress, useProgress } from "@/lib/progress";

type Modal = "home" | "gate" | "quiz" | "clear" | "certificate" | "map" | "settings" | "talk" | null;

type ActiveSession = {
  levelId: number;
  questions: PetualanganChallenge[];
  index: number;
  firstTryCorrect: number;
  wrongAttempts: number;
  sessionCoins: number;
  missedCurrent: boolean;
  startedAtIso: string;
  startedAtMs: number;
};

export function RealmGame() {
  const { save, update, ready, error } = usePetualangan();
  const { p } = useProgress();

  const [levelId, setLevelId] = useState(0);
  const [started, setStarted] = useState(false);
  const [modal, setModal] = useState<Modal>("home");
  const [near, setNear] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [running, setRunning] = useState(false);
  const [legacy, setLegacy] = useState(false);
  const [transition, setTransition] = useState(false);

  // Quiz & Animation mood state
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [feedback, setFeedback] = useState<"right" | "wrong" | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [mood, setMood] = useState<CharacterMood>("normal");
  const [lastSummary, setLastSummary] = useState<{
    levelId: number;
    score: number;
    stars: number;
    coinsEarned: number;
    correctCount: number;
    wrongCount: number;
    durationSeconds: number;
  } | null>(null);

  const input = useRef<Input>({ forward: 0, right: 0, run: false });
  const jumping = useRef(false);
  const handle = useRef<RealmHandle | null>(null);
  const audio = useRef<AdventureAudio | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const happyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const latest = useRef({ save, levelId });
  latest.current = { save, levelId };

  const autoGateGuardRef = useRef(false);

  const onNear = useCallback((n: number | null) => {
    setNear(n);
    if (n === null) {
      autoGateGuardRef.current = false;
    }
  }, []);

  const currentLevel = PETUALANGAN_LEVELS[levelId] ?? PETUALANGAN_LEVELS[0]!;
  const currentLayout = getWorldLayout(levelId);
  const levelDone = save.completedLevels.includes(levelId);
  const unlockedAccessories = useMemo(() => getUnlockedAccessories(save), [save]);
  const unlockedBadges = useMemo(() => getUnlockedBadges(save), [save]);
  const totalStars = useMemo(() => totalStarsEarned(save), [save]);
  const certificateReady = useMemo(() => allLevelsCompleted(save), [save]);

  const activeQuestion = session ? session.questions[session.index] ?? null : null;

  const orderChoices = useMemo(() => {
    if (!activeQuestion || activeQuestion.type !== "order" || !activeQuestion.items) return [];
    const shuffled = shuffleList(activeQuestion.items);
    if (shuffled.every((v, i) => v === activeQuestion.items?.[i]) && shuffled.length > 1) {
      return [...shuffled.slice(1), shuffled[0]!];
    }
    return shuffled;
  }, [activeQuestion]);

  useEffect(() => {
    audio.current = new AdventureAudio();
    return () => {
      audio.current?.dispose();
      stopSpeak();
      if (timerRef.current) clearTimeout(timerRef.current);
      if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    audio.current?.start(started && p.suara && !paused && !legacy && modal !== "talk", levelId);
  }, [started, p.suara, paused, legacy, modal, levelId]);

  // Keep character animation mood synced with modal state (thinking while answering, happy when right!)
  useEffect(() => {
    if (modal === "quiz") {
      if (feedback === "right") {
        setMood("happy");
      } else {
        setMood("thinking");
      }
    } else if (modal === "clear" || modal === "certificate") {
      setMood("happy");
    } else if (mood !== "happy") {
      setMood("normal");
    }
  }, [modal, feedback, mood]);

  const triggerHappyMoment = useCallback(() => {
    setMood("happy");
    if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    happyTimerRef.current = setTimeout(() => {
      setMood("normal");
    }, 2000);
  }, []);

  const beginLevelMission = useCallback(
    (targetLevelId: number) => {
      const drawn = drawLevelChallenges(targetLevelId);
      setSession({
        levelId: targetLevelId,
        questions: drawn,
        index: 0,
        firstTryCorrect: 0,
        wrongAttempts: 0,
        sessionCoins: 0,
        missedCurrent: false,
        startedAtIso: new Date().toISOString(),
        startedAtMs: Date.now(),
      });
      setFeedback(null);
      setSelectedOrder([]);
      setModal("quiz");
      setPaused(false);
    },
    [],
  );

  const enterLevel = useCallback(
    (index: number, openGateImmediately = false) => {
      if (!isLevelUnlocked(save, index)) return;
      autoGateGuardRef.current = false;
      setTransition(true);
      setLevelId(index);
      setNear(null);
      setPaused(false);
      setSession(null);
      setFeedback(null);
      setSelectedOrder([]);
      stopSpeak();
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setTransition(false), 550);
      setModal(openGateImmediately ? "gate" : null);
    },
    [save],
  );

  // Auto-open Gerbang Level challenge once the explorer walks to the mission pedestal (near === 1) or gate (near === 2)
  useEffect(() => {
    if (!started || modal !== null || paused || transition) return;
    if ((near === 1 || near === 2) && !autoGateGuardRef.current) {
      autoGateGuardRef.current = true;
      setModal("gate");
    }
  }, [started, modal, paused, transition, near]);

  const interact = useCallback(() => {
    if (!started || modal || paused || transition) return;
    const player = handle.current?.player;
    const i = player ? nearbyTargetForLevel(levelId, player) : null;
    if (i === 0) {
      setModal("talk");
      speakText(currentLevel.companionIntro);
    } else if (i === 1) {
      beginLevelMission(levelId);
    } else if (i === 2) {
      if (levelDone && levelId < PETUALANGAN_LEVELS.length - 1) {
        enterLevel(levelId + 1, false);
      } else {
        setModal("gate");
      }
    }
  }, [started, modal, paused, transition, currentLevel.companionIntro, beginLevelMission, levelId, levelDone, enterLevel]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === "KeyE" && !e.repeat) interact();
    };
    const hide = () => {
      if (document.hidden) {
        setPaused(true);
        jumping.current = false;
        input.current.forward = input.current.right = 0;
        stopSpeak();
      }
    };
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [interact]);

  useEffect(() => {
    if (!import.meta.env.DEV || legacy) return;
    const w = window as Window & { __game?: unknown };
    w.__game = {
      get state() {
        return { ...latest.current, player: handle.current?.player, stats: handle.current?.stats };
      },
      sim: (s: number) => handle.current?.sim(s),
      approach: (i: number) => handle.current?.approach(i),
    };
    return () => {
      delete w.__game;
    };
  }, [legacy]);

  if (legacy) {
    return (
      <>
        <div className="mx-auto max-w-7xl px-4 pt-3">
          <Button
            variant="outline"
            onClick={() => {
              setLegacy(false);
              setPaused(false);
            }}
          >
            <Compass /> Kembali ke Negeri Petualangan
          </Button>
        </div>
        <AdventureGame />
      </>
    );
  }

  const startAdventure = () => {
    const nextUnlocked = Math.min(save.completedLevels.length, PETUALANGAN_LEVELS.length - 1);
    setStarted(true);
    audio.current?.start(p.suara, nextUnlocked);
    enterLevel(nextUnlocked, false);
  };

  const handleSubmitResponse = (response: number | string[]) => {
    if (!session || !activeQuestion || feedback === "right") return;
    const ok = isChallengeCorrect(activeQuestion, response);

    if (ok) {
      const gainedCoins = COINS_PER_CORRECT;
      const nextFirstTry = session.missedCurrent ? session.firstTryCorrect : session.firstTryCorrect + 1;
      setSession({
        ...session,
        firstTryCorrect: nextFirstTry,
        sessionCoins: session.sessionCoins + gainedCoins,
      });
      setFeedback("right");
      audio.current?.celebrate();
      triggerHappyMoment();
    } else {
      setSession({
        ...session,
        wrongAttempts: session.wrongAttempts + 1,
        missedCurrent: true,
      });
      setFeedback("wrong");
      audio.current?.wrong();
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;
    stopSpeak();
    const isLast = session.index + 1 >= session.questions.length;
    if (!isLast) {
      setSession({
        ...session,
        index: session.index + 1,
        missedCurrent: false,
      });
      setFeedback(null);
      setSelectedOrder([]);
      return;
    }

    // Complete level and record genuine assessment result!
    const finishedAtIso = new Date().toISOString();
    const durationSeconds = Math.max(5, Math.round((Date.now() - session.startedAtMs) / 1000));
    const totalQ = session.questions.length;
    const finalScore = Math.round((session.firstTryCorrect / totalQ) * 100);
    const stars = finalScore >= 90 ? 3 : finalScore >= 70 ? 2 : 1;

    update((prev) =>
      recordLevelCompletion(prev, {
        levelId: session.levelId,
        totalQuestions: totalQ,
        correctCount: session.firstTryCorrect,
        wrongCount: session.wrongAttempts,
        coinsEarned: session.sessionCoins,
        startedAtIso: session.startedAtIso,
        finishedAtIso,
        durationSeconds,
      }),
    );

    setLastSummary({
      levelId: session.levelId,
      score: finalScore,
      stars,
      coinsEarned: session.sessionCoins,
      correctCount: session.firstTryCorrect,
      wrongCount: session.wrongAttempts,
      durationSeconds,
    });

    setSession(null);
    setFeedback(null);
    setSelectedOrder([]);
    setModal("clear");
    audio.current?.celebrate();
  };

  const closeToWorld = () => {
    stopSpeak();
    setModal(started ? null : "home");
  };

  return (
    <main className="mx-auto max-w-7xl pb-5">
      {/* Header Bar */}
      <header className="realm-header flex flex-wrap items-center justify-between gap-3 px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <Button asChild variant="outline" size="icon" className="h-11 w-11 shrink-0" title="Beranda">
            <Link to="/" aria-label="Beranda">
              <Home />
            </Link>
          </Button>
          <div className="min-w-0">
            <p className="text-xs font-bold text-primary">SHOLAT 3D · KELAS II FASE A</p>
            <h1 className="text-xl font-semibold sm:text-2xl">Negeri Petualangan Sahabat Sholat</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-gold/60 bg-accent px-3 py-1.5 text-sm font-bold text-gold-foreground">
            <Coins className="h-4 w-4 text-gold" />
            <span>{save.coins}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-sm font-bold text-primary">
            <Trophy className="h-4 w-4 text-gold" />
            <span>{save.totalScore}</span>
          </div>
          <Button variant="outline" size="icon" aria-label="Peta petualangan" title="Peta petualangan" onClick={() => setModal("map")}>
            <Map />
          </Button>
          <Button variant="outline" size="icon" aria-label="Pengaturan permainan" title="Pengaturan permainan" onClick={() => setModal("settings")}>
            <Settings2 />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={p.suara ? "Matikan musik" : "Nyalakan musik"}
            title="Musik"
            onClick={() => {
              updateProgress((x) => ({ ...x, suara: !x.suara }));
              if (p.suara) stopSpeak();
            }}
          >
            {p.suara ? <Volume2 /> : <VolumeX />}
          </Button>
        </div>
      </header>

      {error && (
        <p role="alert" className="px-4 pb-2 text-sm font-bold text-destructive">
          Progres permainan belum dapat disimpan di browser ini.
        </p>
      )}

      {/* 3D World Viewport + HUD + Interactive Modals */}
      <section className="adventure-world realm-world rounded-3xl border border-border shadow-soft mx-2 sm:mx-4">
        {ready && (
          <RealmScene
            realm={levelId}
            theme={currentLevel.theme}
            avatar={save.avatar}
            quality={save.quality}
            done={levelDone}
            input={input}
            jumping={jumping}
            paused={!started || paused || modal !== null || transition}
            mood={mood}
            accessories={unlockedAccessories}
            onNear={onNear}
            handle={handle}
          />
        )}

        {/* Top-Left & Top-Right HUD */}
        <div className="adventure-hud flex flex-wrap items-start justify-between gap-3">
          <div className="realm-location">
            <p className="text-xs font-bold text-primary">
              LEVEL {levelId + 1} / {PETUALANGAN_LEVELS.length} · {save.studentName}
            </p>
            <h2 className="text-lg font-semibold sm:text-xl">{currentLevel.name}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{currentLevel.subtitle}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold sm:text-sm">
              {levelDone ? <Check size={16} className="text-primary" /> : <Flag size={16} className="text-gold" />}
              {levelDone
                ? `Selesai (Nilai terbaik: ${save.levelResults[levelId]?.bestScore ?? 100}) · Gerbang terbuka!`
                : near === 0
                  ? "Dekat Sami — tekan E / Bicara Sami"
                  : near === 1 || near === 2
                    ? `${currentLayout.targets[near]?.name ?? "Pos Misi"} siap dibuka!`
                    : currentLayout.hudWalkHint}
            </p>
          </div>

          {started && !modal && (
            <div className="flex flex-col items-end gap-2">
              <Button
                className="h-11 rounded-xl bg-gold px-4 font-bold text-gold-foreground btn-chunky hover:bg-gold/90"
                onClick={() => (session ? setModal("quiz") : setModal("gate"))}
              >
                <Sparkles className="h-4 w-4" />
                {session ? `Lanjut Misi (${session.index + 1}/10)` : "Gerbang Level · Mulai Misi"}
              </Button>
            </div>
          )}
        </div>

        {/* On-Screen Exploration Controls */}
        {started && !modal && (
          <>
            <div className="absolute bottom-7 left-4 flex flex-col items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="h-11 w-11"
                aria-label={paused ? "Lanjutkan permainan" : "Jeda permainan"}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </Button>
              <Joystick input={input} />
            </div>

            <div className="realm-actions absolute bottom-7 right-4 flex flex-col items-end gap-3">
              <div className="flex gap-2">
                <Button
                  variant={running ? "default" : "outline"}
                  className="h-14 w-14"
                  aria-label={running ? "Berjalan" : "Berlari"}
                  title="Berlari"
                  aria-pressed={running}
                  onClick={() => {
                    setRunning(!running);
                    input.current.run = !running;
                  }}
                >
                  <Footprints />
                </Button>
                <Button
                  variant="outline"
                  className="h-14 w-14 touch-none"
                  aria-label="Lompat"
                  title="Lompat"
                  disabled={paused}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    jumping.current = true;
                  }}
                  onPointerUp={() => {
                    jumping.current = false;
                  }}
                  onPointerCancel={() => {
                    jumping.current = false;
                  }}
                  onLostPointerCapture={() => {
                    jumping.current = false;
                  }}
                >
                  <ArrowUp />
                </Button>
              </div>
              <Button
                className="h-14 min-w-36 whitespace-normal text-base"
                disabled={near === null || paused}
                onClick={interact}
              >
                {near === 0 ? <MessageCircle /> : near === 1 ? <Flag /> : <Sparkles />}
                {near === null
                  ? "Jelajahi"
                  : near === 0
                    ? "Bicara Sami"
                    : near === 1
                      ? "Mulai Misi"
                      : levelDone && levelId < 4
                        ? "Gerbang Berikutnya"
                        : "Gerbang Level"}
              </Button>
            </div>

            {paused && (
              <div role="status" className="realm-pause absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-5 py-3 font-bold shadow-soft">
                Permainan dijeda
              </div>
            )}
          </>
        )}

        {transition && (
          <div className="realm-transition absolute inset-0 z-20 grid place-items-center bg-card/95">
            <div className="text-center">
              <Compass className="mx-auto mb-3 h-10 w-10 text-primary" />
              <p className="text-xs font-bold text-primary">MEMASUKI WILAYAH</p>
              <h2 className="mt-1 text-2xl font-semibold">{currentLevel.name}</h2>
            </div>
          </div>
        )}

        {/* Interactive Modals */}
        {modal && (
          <div className="absolute inset-0 z-10 flex items-center justify-center overflow-y-auto bg-foreground/30 p-3 sm:p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Negeri Petualangan Sahabat Sholat"
              className="relative max-h-full w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7"
            >
              {modal !== "home" && modal !== "quiz" && (
                <Button variant="ghost" size="icon" className="absolute right-3 top-3" aria-label="Tutup" onClick={closeToWorld}>
                  <X />
                </Button>
              )}

              {/* 1. START SCREEN + 3D CHARACTER + WORLD MAP + STATS */}
              {modal === "home" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-primary">
                        Bismillah, Ayo Berpetualang!
                      </p>
                      <h2 className="text-2xl font-bold sm:text-3xl">Negeri Petualangan Sahabat Sholat</h2>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="rounded-full bg-accent px-3 py-1 text-gold-foreground">
                        ⭐ {totalStars}/15 Bintang
                      </span>
                      <span className="rounded-full bg-secondary px-3 py-1 text-primary">
                        🏅 {unlockedBadges.length}/5 Lencana
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-3">
                      <CharacterShowcaseCanvas avatar={save.avatar} accessories={unlockedAccessories} />
                      <div className="grid grid-cols-2 gap-2">
                        {(["L", "P"] as const).map((g) => (
                          <Button
                            key={g}
                            variant={save.avatar === g ? "default" : "outline"}
                            className="h-12 whitespace-normal text-sm"
                            aria-pressed={save.avatar === g}
                            onClick={() => update((prev) => ({ ...prev, avatar: g }))}
                          >
                            {g === "L" ? "👦 Anak Laki-laki" : "👧 Anak Perempuan"}
                          </Button>
                        ))}
                      </div>
                      <label className="block">
                        <span className="text-xs font-bold text-muted-foreground">Nama Siswa</span>
                        <input
                          type="text"
                          value={save.studentName}
                          maxLength={35}
                          onChange={(e) => update((prev) => ({ ...prev, studentName: e.target.value }))}
                          placeholder="Tulis namamu di sini..."
                          className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </label>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-bold text-primary">Peta Dunia 5 Wilayah</p>
                      <div className="space-y-2">
                        {PETUALANGAN_LEVELS.map((lvl) => {
                          const unlocked = isLevelUnlocked(save, lvl.id);
                          const completed = save.completedLevels.includes(lvl.id);
                          const res = save.levelResults[lvl.id];
                          return (
                            <button
                              key={lvl.id}
                              type="button"
                              disabled={!unlocked}
                              onClick={() => {
                                setStarted(true);
                                audio.current?.start(p.suara);
                                enterLevel(lvl.id, false);
                              }}
                              className={`flex w-full items-center justify-between gap-2 rounded-2xl border p-2.5 text-left transition ${
                                unlocked
                                  ? "border-border bg-background hover:bg-secondary/60"
                                  : "cursor-not-allowed border-border/50 bg-muted/60 opacity-60"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-sm font-bold ${
                                    completed
                                      ? "bg-primary text-primary-foreground"
                                      : unlocked
                                        ? "bg-gold text-gold-foreground"
                                        : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {completed ? <Check className="h-4 w-4" /> : unlocked ? lvl.id + 1 : <LockKeyhole className="h-4 w-4" />}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-bold">
                                    {lvl.id + 1}. {lvl.name}
                                  </p>
                                  <p className="truncate text-xs text-muted-foreground">{lvl.subtitle}</p>
                                </div>
                              </div>
                              <div className="shrink-0 text-right text-xs font-bold">
                                {res ? (
                                  <span className="text-gold-foreground">
                                    {"⭐".repeat(res.bestStars)} ({res.bestScore})
                                  </span>
                                ) : unlocked ? (
                                  <span className="text-primary">Siap!</span>
                                ) : (
                                  <span className="text-muted-foreground">Terkunci</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <Button className="h-14 flex-1 text-base font-bold btn-chunky" disabled={!ready} onClick={startAdventure}>
                      <Play className="h-5 w-5" />
                      {save.completedLevels.length > 0 ? "Lanjutkan Petualangan" : "Mulai Petualangan"}
                    </Button>
                    {certificateReady && (
                      <Button
                        variant="outline"
                        className="h-14 border-gold bg-accent font-bold text-gold-foreground"
                        onClick={() => setModal("certificate")}
                      >
                        <Award className="h-5 w-5" />
                        Sertifikat Sahabat Sholat
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                    <span>Progres & riwayat tersimpan otomatis di perangkat ini.</span>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                      onClick={() => setLegacy(true)}
                    >
                      <BookOpen className="h-3.5 w-3.5" /> Misi belajar terdahulu
                    </button>
                  </div>
                </div>
              )}

              {/* 2. GERBANG LEVEL (Immediate Entry Challenge Gate) */}
              {modal === "gate" && (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    LEVEL {levelId + 1} DARI 5
                  </div>
                  <h2 className="text-2xl font-bold sm:text-3xl">{currentLevel.gateTitle}</h2>
                  <p className="rounded-2xl border border-border bg-secondary/40 p-4 text-sm leading-relaxed sm:text-base">
                    “{currentLevel.companionIntro}”
                  </p>
                  <div className="rounded-2xl border border-border bg-background p-3.5 text-sm">
                    <p className="font-bold text-primary">Materi Tantangan:</p>
                    <p className="mt-1 text-muted-foreground">{currentLevel.topicSummary}</p>
                    <p className="mt-2 font-bold text-gold-foreground">
                      Hadiah: +10 Koin Bintang tiap jawaban benar · Lencana “{currentLevel.badge}”
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button
                      className="h-14 flex-1 text-base font-bold btn-chunky"
                      onClick={() => beginLevelMission(levelId)}
                    >
                      <Sparkles className="h-5 w-5" />
                      Mulai Misi (10 Soal)
                    </Button>
                    <Button variant="outline" className="h-14" onClick={closeToWorld}>
                      <Compass className="h-5 w-5" />
                      Jelajahi Dunia 3D
                    </Button>
                  </div>
                </div>
              )}

              {/* 3. INTERACTIVE QUIZ CHALLENGE MODAL (10 Non-Repeating Varied Questions) */}
              {modal === "quiz" && session && activeQuestion && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                        Soal {session.index + 1} / {session.questions.length}
                      </span>
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
                        {CHALLENGE_TYPE_LABEL[activeQuestion.type]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-bold text-gold-foreground">
                        <Coins className="h-3.5 w-3.5" /> +{session.sessionCoins} Koin
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          stopSpeak();
                          setModal(null);
                        }}
                      >
                        Kembali ke 3D
                      </Button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${((session.index + (feedback === "right" ? 1 : 0)) / session.questions.length) * 100}%` }}
                    />
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold leading-snug sm:text-xl">{activeQuestion.prompt}</h2>
                    <Button
                      variant="outline"
                      size="icon"
                      className="shrink-0"
                      aria-label="Dengarkan soal"
                      onClick={() => speakText(activeQuestion.prompt)}
                    >
                      <Volume2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Format-specific visual context */}
                  {activeQuestion.type === "match" && activeQuestion.posePreview && (
                    <PoseIllustration pose={activeQuestion.posePreview} />
                  )}

                  {activeQuestion.type === "bacaan" && (activeQuestion.arabicText || activeQuestion.latinText) && (
                    <div className="rounded-2xl border border-gold/50 bg-accent/50 p-4 text-center">
                      {activeQuestion.arabicText && (
                        <p className="arabic text-2xl font-bold text-foreground sm:text-3xl">{activeQuestion.arabicText}</p>
                      )}
                      {activeQuestion.latinText && (
                        <p className="mt-1 text-sm italic text-muted-foreground">{activeQuestion.latinText}</p>
                      )}
                    </div>
                  )}

                  {activeQuestion.type === "situation" && activeQuestion.situationNote && (
                    <div className="rounded-2xl border border-primary/30 bg-secondary/50 p-3.5 text-sm font-medium text-foreground">
                      📖 <span className="font-bold">Cerita Singkat:</span> {activeQuestion.situationNote}
                    </div>
                  )}

                  {/* Options for MC / TF / Match / Bacaan / Situation */}
                  {activeQuestion.type !== "order" && activeQuestion.options && (
                    <div className={`grid gap-2.5 ${activeQuestion.type === "tf" ? "grid-cols-2" : "grid-cols-1"}`}>
                      {activeQuestion.options.map((opt, idx) => (
                        <Button
                          key={opt}
                          variant="outline"
                          disabled={feedback === "right"}
                          className="h-auto min-h-14 justify-start whitespace-normal rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold hover:border-primary hover:bg-secondary/50"
                          onClick={() => handleSubmitResponse(idx)}
                        >
                          {activeQuestion.type !== "tf" && (
                            <span className="mr-2 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-secondary text-sm font-bold text-primary">
                              {String.fromCharCode(65 + idx)}
                            </span>
                          )}
                          <span>{opt}</span>
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Interactive Tap-to-Order UI */}
                  {activeQuestion.type === "order" && activeQuestion.items && (
                    <div className="space-y-3">
                      <div className="min-h-16 rounded-2xl border-2 border-dashed border-primary/40 bg-secondary/30 p-3">
                        <p className="mb-2 text-xs font-bold text-primary">Urutan Jawabanmu (Ketuk kartu di bawah):</p>
                        {selectedOrder.length === 0 ? (
                          <p className="text-sm text-muted-foreground">Belum ada urutan dipilih...</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {selectedOrder.map((item, idx) => (
                              <span
                                key={item}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground"
                              >
                                <span>{idx + 1}.</span>
                                <span>{item}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {orderChoices.map((item) => {
                          const picked = selectedOrder.includes(item);
                          return (
                            <Button
                              key={item}
                              variant={picked ? "secondary" : "outline"}
                              disabled={picked || feedback === "right"}
                              className="h-auto min-h-12 rounded-xl px-4 py-2 text-sm font-bold"
                              onClick={() => setSelectedOrder((prev) => [...prev, item])}
                            >
                              {item}
                            </Button>
                          );
                        })}
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          disabled={selectedOrder.length === 0 || feedback === "right"}
                          onClick={() => setSelectedOrder([])}
                        >
                          <RotateCcw className="h-4 w-4" /> Ulangi Urutan
                        </Button>
                        <Button
                          disabled={selectedOrder.length !== activeQuestion.items.length || feedback === "right"}
                          className="flex-1 font-bold"
                          onClick={() => handleSubmitResponse(selectedOrder)}
                        >
                          <Check className="h-4 w-4" /> Periksa Urutan
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Immediate Feedback Banner */}
                  {feedback && (
                    <div
                      role="status"
                      className={`animate-pop rounded-2xl border-2 p-4 ${
                        feedback === "right" ? "border-primary bg-secondary" : "border-gold bg-accent"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-base font-bold">
                          {feedback === "right"
                            ? "🎉 MasyaAllah, Hebat! Jawabanmu benar!"
                            : "💪 Semangat! Jawabanmu belum tepat, ayo coba lagi ya!"}
                        </p>
                        {feedback === "right" && (
                          <span className="rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-gold-foreground">
                            +10 Koin Bintang!
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed">{activeQuestion.explanation}</p>
                      {feedback === "right" ? (
                        <Button className="mt-3 h-12 w-full font-bold btn-chunky" onClick={handleNextQuestion}>
                          {session.index + 1 < session.questions.length ? "Soal Berikutnya" : "Selesaikan Level!"}
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      ) : (
                        <p className="mt-2 text-xs font-bold text-primary">
                          Pilih jawaban yang benar di atas untuk melanjutkan.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 4. LEVEL COMPLETE CELEBRATION */}
              {modal === "clear" && lastSummary && (
                <div className="space-y-4 text-center">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-3xl">🏆</div>
                  <div>
                    <p className="text-xs font-bold text-primary">
                      LEVEL {lastSummary.levelId + 1} SELESAI!
                    </p>
                    <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                      {PETUALANGAN_LEVELS[lastSummary.levelId]?.name}
                    </h2>
                  </div>

                  <div className="text-3xl tracking-widest">
                    {"⭐".repeat(lastSummary.stars)}
                    {"☆".repeat(3 - lastSummary.stars)}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-left text-sm sm:grid-cols-4">
                    <div className="rounded-2xl bg-secondary/50 p-3">
                      <p className="text-xs text-muted-foreground">Nilai Akhir</p>
                      <p className="text-xl font-bold text-primary">{lastSummary.score}</p>
                    </div>
                    <div className="rounded-2xl bg-accent/60 p-3">
                      <p className="text-xs text-muted-foreground">Koin Bintang</p>
                      <p className="text-xl font-bold text-gold-foreground">+{lastSummary.coinsEarned}</p>
                    </div>
                    <div className="rounded-2xl bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Benar / Salah</p>
                      <p className="text-lg font-bold">
                        {lastSummary.correctCount} / {lastSummary.wrongCount}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Waktu</p>
                      <p className="text-lg font-bold">{formatDurationId(lastSummary.durationSeconds)}</p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gold/60 bg-accent/40 p-3 text-sm">
                    <p className="font-bold text-gold-foreground">
                      🎖️ Lencana Diraih: {PETUALANGAN_LEVELS[lastSummary.levelId]?.badge}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Aksesori karakter terbuka: {PETUALANGAN_LEVELS[lastSummary.levelId]?.accessory}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    {lastSummary.levelId < PETUALANGAN_LEVELS.length - 1 ? (
                      <Button
                        className="h-13 flex-1 font-bold btn-chunky"
                        onClick={() => enterLevel(lastSummary.levelId + 1, false)}
                      >
                        Lanjut ke {PETUALANGAN_LEVELS[lastSummary.levelId + 1]?.name}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        className="h-13 flex-1 bg-gold font-bold text-gold-foreground btn-chunky hover:bg-gold/90"
                        onClick={() => setModal("certificate")}
                      >
                        <Award className="h-5 w-5" />
                        Buka Sertifikat Sahabat Sholat
                      </Button>
                    )}
                    <Button variant="outline" className="h-13" onClick={() => beginLevelMission(lastSummary.levelId)}>
                      Main Lagi
                    </Button>
                  </div>
                </div>
              )}

              {/* 5. SERTIFIKAT SAHABAT SHOLAT */}
              {modal === "certificate" && (
                <div className="space-y-4 rounded-2xl border-4 border-gold bg-gradient-to-b from-accent/60 via-card to-secondary/40 p-6 text-center">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-gold-foreground">
                    <Award className="h-9 w-9" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-primary">
                    Penghargaan Resmi Petualangan Belajar Sholat
                  </p>
                  <h2 className="text-2xl font-bold sm:text-3xl">Sertifikat Sahabat Sholat</h2>
                  <p className="text-sm text-muted-foreground">Diberikan dengan bangga kepada:</p>
                  <p className="font-display text-3xl font-bold text-primary">{save.studentName}</p>
                  <p className="mx-auto max-w-md text-sm leading-relaxed">
                    Telah menyelesaikan seluruh 5 wilayah di <strong>Negeri Petualangan Sahabat Sholat</strong> dengan semangat belajar sholat fardhu yang hebat!
                  </p>

                  <div className="mx-auto grid max-w-md grid-cols-3 gap-2 text-sm">
                    <div className="rounded-xl bg-card p-2.5 shadow-sm">
                      <p className="text-xs text-muted-foreground">Total Skor</p>
                      <p className="font-bold text-primary">{save.totalScore}</p>
                    </div>
                    <div className="rounded-xl bg-card p-2.5 shadow-sm">
                      <p className="text-xs text-muted-foreground">Koin Bintang</p>
                      <p className="font-bold text-gold-foreground">{save.coins}</p>
                    </div>
                    <div className="rounded-xl bg-card p-2.5 shadow-sm">
                      <p className="text-xs text-muted-foreground">Bintang</p>
                      <p className="font-bold">⭐ {totalStars}/15</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Button variant="outline" onClick={() => window.print()}>
                      <Printer className="h-4 w-4" /> Cetak Sertifikat
                    </Button>
                    <Button asChild>
                      <Link to="/progres">Lihat Rekap Nilai Guru</Link>
                    </Button>
                  </div>
                </div>
              )}

              {/* 6. PETA DUNIA 5 WILAYAH */}
              {modal === "map" && (
                <div className="space-y-4">
                  <p className="text-xs font-bold text-primary">PETA DUNIA SAHABAT SHOLAT</p>
                  <h2 className="text-2xl font-bold">Pilih Wilayah Petualangan</h2>
                  <div className="space-y-2.5">
                    {PETUALANGAN_LEVELS.map((lvl) => {
                      const unlocked = isLevelUnlocked(save, lvl.id);
                      const completed = save.completedLevels.includes(lvl.id);
                      const res = save.levelResults[lvl.id];
                      return (
                        <Button
                          key={lvl.id}
                          variant={lvl.id === levelId ? "default" : "outline"}
                          disabled={!unlocked}
                          className="h-auto min-h-16 w-full justify-between whitespace-normal rounded-2xl p-3.5 text-left"
                          onClick={() => {
                            setStarted(true);
                            enterLevel(lvl.id, false);
                          }}
                        >
                          <div className="flex items-center gap-3">
                            {completed ? <Check /> : unlocked ? <Compass /> : <LockKeyhole />}
                            <div>
                              <p className="font-bold">
                                {lvl.id + 1}. {lvl.name}
                              </p>
                              <p className="text-xs opacity-80">{lvl.subtitle}</p>
                            </div>
                          </div>
                          {res && (
                            <span className="text-xs font-bold">
                              {"⭐".repeat(res.bestStars)} {res.bestScore}
                            </span>
                          )}
                        </Button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
                    <span>
                      {save.completedLevels.length}/5 wilayah selesai · {save.coins} Koin Bintang
                    </span>
                    {certificateReady && (
                      <Button size="sm" variant="secondary" onClick={() => setModal("certificate")}>
                        <Award className="h-4 w-4" /> Sertifikat
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* 7. SAMI COMPANION DIALOG */}
              {modal === "talk" && (
                <div className="space-y-4">
                  <p className="text-xs font-bold text-primary">SAHABAT PENDAMPING</p>
                  <h2 className="text-2xl font-bold">Sami</h2>
                  <p className="text-base leading-relaxed">{currentLevel.companionIntro}</p>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="outline" onClick={() => speakText(currentLevel.companionIntro)}>
                      <Volume2 className="h-4 w-4" /> Dengarkan
                    </Button>
                    <Button onClick={() => beginLevelMission(levelId)}>
                      <Sparkles className="h-4 w-4" /> Mulai Misi Sekarang
                    </Button>
                    <Button variant="ghost" onClick={closeToWorld}>
                      Jelajahi Dulu
                    </Button>
                  </div>
                </div>
              )}

              {/* 8. SETTINGS */}
              {modal === "settings" && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold">Pengaturan Permainan</h2>
                  <div>
                    <h3 className="font-bold">Kualitas Grafis 3D</h3>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(["low", "medium", "high"] as Quality[]).map((q, i) => (
                        <Button
                          key={q}
                          variant={save.quality === q ? "default" : "outline"}
                          aria-pressed={save.quality === q}
                          onClick={() => update((prev) => ({ ...prev, quality: q }))}
                        >
                          {["Ringan", "Sedang", "Tinggi"][i]}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5 text-sm text-muted-foreground">
                    <p className="font-bold text-foreground">Kontrol Permainan:</p>
                    <p>HP / Layar Sentuh: Joystick kiri untuk berjalan, ↑ untuk melompat, tombol kanan untuk berbicara/memulai misi.</p>
                    <p>Laptop: W A S D / Panah untuk bergerak, Shift untuk berlari, Spasi untuk melompat, E untuk berinteraksi.</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button variant="outline" className="flex-1" onClick={() => setModal("home")}>
                      Menu Utama Petualangan
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setModal(null);
                        setLegacy(true);
                      }}
                    >
                      <BookOpen className="h-4 w-4" /> Misi Belajar Terdahulu
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Bottom Summary Strip */}
      <footer className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 text-sm">
        <div className="flex flex-wrap items-center gap-3 font-bold">
          <span>{save.completedLevels.length}/5 level selesai</span>
          <span className="text-gold-foreground">⭐ {totalStars}/15 bintang</span>
          <span className="text-primary">🪙 {save.coins} koin bintang</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="link" onClick={() => setModal("map")}>
            Peta Negeri <ArrowRight className="h-4 w-4" />
          </Button>
          <Button asChild variant="link">
            <Link to="/progres">
              Rekap Nilai <Star className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </footer>
    </main>
  );
}