import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sun,
  SwitchCamera,
  TriangleAlert,
} from "lucide-react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { Button } from "@/components/ui/button";
import {
  assessPrayerMovement,
  buildCameraSessionReport,
  CAMERA_MOVEMENTS,
  cameraErrorMessage,
  computePoseMetrics,
  evaluateTracking,
  type BodyLandmark,
  type CameraSessionReport,
  type FrameHistoryEntry,
  type PoseAssessment,
  type PoseVerdict,
  type SalamState,
  type TrackingEvaluation,
} from "@/lib/camera-practice";
import { updateProgress, useProgress } from "@/lib/progress";

const Figure3D = lazy(() => import("@/components/Figure3D"));

type CameraState = "off" | "starting" | "active" | "paused" | "error";
type FacingMode = "user" | "environment";
type SessionResultsMap = Record<string, { verdict: PoseVerdict; feedback: string[] }>;

const CONNECTIONS = [
  [11, 12],
  [11, 13],
  [13, 15],
  [15, 17],
  [15, 19],
  [12, 14],
  [14, 16],
  [16, 18],
  [16, 20],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [27, 29],
  [29, 31],
  [24, 26],
  [26, 28],
  [28, 30],
  [30, 32],
  [0, 7],
  [0, 8],
];

function canRender3DPreview(): boolean {
  if (typeof window === "undefined" || typeof ResizeObserver === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

function isInAppWebView(): boolean {
  if (typeof navigator === "undefined") return false;
  return /FBAN|FBAV|Instagram|Line\/|WhatsApp|BytedanceWebview|TikTok|;\s*wv\)/i.test(navigator.userAgent);
}

function isPortraitViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerHeight > window.innerWidth;
}

function isEmbeddedIframe(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isIframeCameraBlockedByPolicy(): boolean {
  if (!isEmbeddedIframe() || typeof document === "undefined") return false;
  try {
    const doc = document as Document & {
      permissionsPolicy?: { allowsFeature?: (name: string) => boolean };
      featurePolicy?: { allowsFeature?: (name: string) => boolean };
    };
    const policy = doc.permissionsPolicy ?? doc.featurePolicy;
    return policy?.allowsFeature ? policy.allowsFeature("camera") === false : false;
  } catch {
    return false;
  }
}

export function CameraPractice() {
  const { p: savedProgress } = useProgress();
  const [state, setState] = useState<CameraState>("off");
  const [facingMode, setFacingMode] = useState<FacingMode>("user");
  const [error, setError] = useState("");
  const [stallWarning, setStallWarning] = useState(false);
  const [inAppBrowser, setInAppBrowser] = useState(false);
  const [inIframe, setInIframe] = useState(false);
  const [iframePolicyBlocked, setIframePolicyBlocked] = useState(false);
  const [permissionState, setPermissionState] = useState<"unknown" | "granted" | "denied" | "prompt">("unknown");
  const [index, setIndex] = useState(0);
  const [refReplay, setRefReplay] = useState(0);
  const [refView, setRefView] = useState<"depan" | "samping">("samping");
  const [studentName, setStudentName] = useState(() => savedProgress.namaSiswa || "Ahmad");
  const [sessionResults, setSessionResults] = useState<SessionResultsMap>({});
  const [report, setReport] = useState<CameraSessionReport | null>(null);

  const movement = CAMERA_MOVEMENTS[index] ?? CAMERA_MOVEMENTS[0]!;
  const [tracking, setTracking] = useState<TrackingEvaluation | null>(null);
  const [assessment, setAssessment] = useState<PoseAssessment | null>(null);

  const webglAvailable = useMemo(() => canRender3DPreview(), []);

  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const detector = useRef<PoseLandmarker | null>(null);
  const frame = useRef(0);
  const session = useRef(0);
  const active = useRef(false);
  const starting = useRef(false);
  const selected = useRef(movement);
  const points = useRef<BodyLandmark[]>([]);
  const frameHistory = useRef<FrameHistoryEntry[]>([]);
  const salamState = useRef<SalamState>({ turnedRight: false, turnedLeft: false });
  const latestAssessment = useRef<PoseAssessment | null>(null);
  const lastVideoTime = useRef(-1);
  const lastVideoProgressAt = useRef(0);
  const lastTimestampMs = useRef(0);
  const lastInference = useRef(0);
  const lastStatus = useRef(0);
  const stallWarningRef = useRef(false);

  useEffect(() => {
    setInAppBrowser(isInAppWebView());
    setInIframe(isEmbeddedIframe());
    setIframePolicyBlocked(isIframeCameraBlockedByPolicy());
  }, []);

  useEffect(() => {
    if (savedProgress.namaSiswa) setStudentName(savedProgress.namaSiswa);
  }, [savedProgress.namaSiswa]);

  // Query permission state safely where supported
  useEffect(() => {
    let mounted = true;
    if (typeof navigator !== "undefined" && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "camera" as PermissionName })
        .then((status) => {
          if (!mounted) return;
          setPermissionState(status.state);
          status.onchange = () => {
            if (mounted) setPermissionState(status.state);
          };
        })
        .catch(() => {
          // Safari and some browsers do not support querying camera permissions
        });
    }
    return () => {
      mounted = false;
    };
  }, []);

  function clearOverlay() {
    const overlay = canvas.current;
    if (overlay) overlay.getContext("2d")?.clearRect(0, 0, overlay.width, overlay.height);
  }

  function release() {
    session.current += 1;
    starting.current = false;
    active.current = false;
    cancelAnimationFrame(frame.current);
    stream.current?.getTracks().forEach((track) => {
      track.onended = null;
      track.stop();
    });
    stream.current = null;
    if (video.current) {
      video.current.pause();
      video.current.srcObject = null;
    }
    detector.current?.close();
    detector.current = null;
    points.current = [];
    frameHistory.current = [];
    latestAssessment.current = null;
    stallWarningRef.current = false;
    setStallWarning(false);
    clearOverlay();
  }

  function stop() {
    release();
    setState("off");
    setTracking(null);
    setAssessment(null);
    setError("");
  }

  function resetCurrentMovement() {
    frameHistory.current = [];
    salamState.current = { turnedRight: false, turnedLeft: false };
    latestAssessment.current = null;
    setAssessment(null);
    setRefReplay((r) => r + 1);
    setSessionResults((prev) => {
      const next = { ...prev };
      delete next[movement.id];
      return next;
    });
  }

  useEffect(() => {
    selected.current = movement;
    frameHistory.current = [];
    salamState.current = { turnedRight: false, turnedLeft: false };
    latestAssessment.current = null;
    setAssessment(null);
    setRefReplay((r) => r + 1);
    setTracking(points.current.length ? evaluateTracking(movement, points.current) : null);
  }, [movement]);

  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) stop();
    };
    const onPageHide = () => {
      stop();
    };
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onPageHide);
      release();
    };
    // Resource refs belong to this mounted camera session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function draw(landmarks: BodyLandmark[], currentAssessment: PoseAssessment | null) {
    const overlay = canvas.current;
    const feed = video.current;
    if (!overlay || !feed || feed.videoWidth <= 0 || feed.videoHeight <= 0) return;
    if (overlay.width !== feed.videoWidth || overlay.height !== feed.videoHeight) {
      overlay.width = feed.videoWidth;
      overlay.height = feed.videoHeight;
    }
    const ctx = overlay.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    if (landmarks.length === 0) return;

    const tokens = getComputedStyle(overlay);
    const primaryColor = tokens.getPropertyValue("--primary").trim() || "#1e7a53";
    const goldColor = tokens.getPropertyValue("--gold").trim() || "#e2b243";
    const issueSet = new Set(currentAssessment?.issueLandmarks ?? []);
    const isCorrect = currentAssessment?.verdict === "benar";

    ctx.strokeStyle = isCorrect ? "#16a34a" : primaryColor;
    ctx.lineWidth = Math.max(3, overlay.width / 190);
    const visible = (p: BodyLandmark | undefined): p is BodyLandmark =>
      Boolean(p && (p.visibility ?? 0) >= 0.45);

    for (const [a, b] of CONNECTIONS) {
      const p = landmarks[a ?? -1];
      const q = landmarks[b ?? -1];
      if (!visible(p) || !visible(q)) continue;
      ctx.beginPath();
      ctx.moveTo(p.x * overlay.width, p.y * overlay.height);
      ctx.lineTo(q.x * overlay.width, q.y * overlay.height);
      ctx.stroke();
    }

    const radius = Math.max(4, overlay.width / 135);
    for (let i = 0; i < landmarks.length; i++) {
      const p = landmarks[i];
      if (!visible(p)) continue;
      const isIssue = issueSet.has(i);
      ctx.fillStyle = isIssue ? "#f97316" : isCorrect ? "#22c55e" : goldColor;
      ctx.beginPath();
      ctx.arc(p.x * overlay.width, p.y * overlay.height, isIssue ? radius * 1.35 : radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function recordMovementResult(movId: string, evalResult: PoseAssessment) {
    if (evalResult.verdict === "belum_terdeteksi") return;
    setSessionResults((prev) => {
      const existing = prev[movId];
      // Preserve "benar" once achieved cleanly unless student clicks Ulangi
      if (existing?.verdict === "benar" && evalResult.verdict !== "benar") {
        return prev;
      }
      if (
        existing &&
        existing.verdict === evalResult.verdict &&
        existing.feedback[0] === evalResult.feedback[0]
      ) {
        return prev;
      }
      return {
        ...prev,
        [movId]: {
          verdict: evalResult.verdict,
          feedback: evalResult.feedback,
        },
      };
    });
  }

  function tick(now: number) {
    if (!active.current) return;
    const feed = video.current;

    if (feed && detector.current && feed.readyState >= 2 && feed.videoWidth > 0) {
      if (feed.currentTime !== lastVideoTime.current) {
        lastVideoTime.current = feed.currentTime;
        lastVideoProgressAt.current = now;
        if (stallWarningRef.current) {
          stallWarningRef.current = false;
          setStallWarning(false);
        }

        if (now - lastInference.current >= 80) {
          try {
            lastInference.current = now;
            // MediaPipe VIDEO mode requires strictly increasing integer ms timestamps
            const ts = Math.max(lastTimestampMs.current + 1, Math.round(now));
            lastTimestampMs.current = ts;

            const result = detector.current.detectForVideo(feed, ts);
            const lm = result.landmarks[0] ?? [];
            points.current = lm;

            if (lm.length > 0 && selected.current) {
              const metrics = computePoseMetrics(lm);
              if (metrics.headTurn === "right") salamState.current.turnedRight = true;
              if (metrics.headTurn === "left") salamState.current.turnedLeft = true;
              frameHistory.current = [...frameHistory.current.slice(-11), { landmarks: lm, metrics }];
            } else {
              frameHistory.current = frameHistory.current.slice(-6);
            }

            if (now - lastStatus.current >= 250 && selected.current) {
              lastStatus.current = now;
              setTracking(evaluateTracking(selected.current, lm));
              const evalResult = assessPrayerMovement(
                selected.current,
                frameHistory.current,
                salamState.current,
              );
              latestAssessment.current = evalResult;
              setAssessment(evalResult);
              recordMovementResult(selected.current.id, evalResult);
            }

            draw(lm, latestAssessment.current);
          } catch (cause) {
            release();
            setState("error");
            setTracking(null);
            setAssessment(null);
            setError(cameraErrorMessage(cause));
            return;
          }
        }
      } else if (lastVideoProgressAt.current > 0 && now - lastVideoProgressAt.current > 4500) {
        if (!stallWarningRef.current) {
          stallWarningRef.current = true;
          setStallWarning(true);
          feed.play().catch(() => {});
        }
      }
    }

    frame.current = requestAnimationFrame(tick);
  }

  async function openStreamWithMode(mode: FacingMode): Promise<MediaStream> {
    const portrait = isPortraitViewport();
    const candidates: MediaStreamConstraints[] = portrait
      ? [
          { audio: false, video: { facingMode: { ideal: mode }, width: { ideal: 480 }, height: { ideal: 640 } } },
          { audio: false, video: { facingMode: mode } },
          { audio: false, video: true },
        ]
      : [
          {
            audio: false,
            video:
              mode === "user"
                ? { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }
                : { facingMode: { ideal: "environment" }, width: { ideal: 640 }, height: { ideal: 480 } },
          },
          { audio: false, video: { facingMode: { ideal: mode } } },
          { audio: false, video: true },
        ];

    let lastError: unknown;
    for (let i = 0; i < candidates.length; i += 1) {
      try {
        return await navigator.mediaDevices.getUserMedia(candidates[i]!);
      } catch (err) {
        lastError = err;
        const name = err && typeof err === "object" && "name" in err ? String(err.name) : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
          throw err;
        }
      }
    }
    throw lastError;
  }

  async function start(overrideMode?: FacingMode) {
    const targetMode = overrideMode ?? facingMode;
    if (starting.current) return;
    if (stream.current && !overrideMode) return;
    const hadActiveStream = Boolean(stream.current);
    release();
    const id = session.current;
    starting.current = true;
    setState("starting");
    setError("");
    setTracking(null);
    setAssessment(null);
    stallWarningRef.current = false;
    setStallWarning(false);

    try {
      if (!window.isSecureContext) throw new DOMException("HTTPS required", "SecurityError");
      if (!navigator.mediaDevices?.getUserMedia) {
        const err = new Error("Camera unavailable");
        err.name = isInAppWebView() ? "InAppBrowserError" : "CameraUnavailableError";
        throw err;
      }

      // Mobile cameras need a short hardware settle window when toggling front/rear lens live.
      if (hadActiveStream) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        if (session.current !== id) return;
      }

      const media = await openStreamWithMode(targetMode);
      if (session.current !== id) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      setPermissionState("granted");
      stream.current = media;
      const feed = video.current;
      if (!feed) {
        release();
        return;
      }
      feed.srcObject = media;

      for (const track of media.getVideoTracks()) {
        track.onended = () => {
          if (session.current !== id) return;
          release();
          setState("error");
          setTracking(null);
          setAssessment(null);
          setError("Kamera terputus. Periksa kamera dan pilih Coba Kembali.");
        };
      }

      try {
        await feed.play();
      } catch (playErr) {
        const playName =
          playErr && typeof playErr === "object" && "name" in playErr ? String(playErr.name) : "";
        if (playName !== "AbortError") throw playErr;
      }
      if (session.current !== id) return;

      const { createPoseDetector } = await import("@/lib/pose-detector");
      if (session.current !== id) return;
      const model = await createPoseDetector();
      if (session.current !== id) {
        model.close();
        return;
      }

      detector.current = model;
      starting.current = false;
      lastVideoTime.current = -1;
      lastVideoProgressAt.current = performance.now();
      lastInference.current = 0;
      lastStatus.current = 0;
      active.current = true;
      setState("active");
      frame.current = requestAnimationFrame(tick);
    } catch (cause) {
      if (session.current !== id) return;
      const name = cause && typeof cause === "object" && "name" in cause ? String(cause.name) : "";
      let resolvedCause: unknown = cause;
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setPermissionState("denied");
        if (isEmbeddedIframe() && isIframeCameraBlockedByPolicy()) {
          const iframeErr = new Error("Iframe camera blocked");
          iframeErr.name = "IframePermissionError";
          resolvedCause = iframeErr;
        }
      }
      release();
      setState("error");
      setError(cameraErrorMessage(resolvedCause));
    }
  }

  function pause() {
    active.current = false;
    cancelAnimationFrame(frame.current);
    video.current?.pause();
    clearOverlay();
    setTracking(null);
    setState("paused");
  }

  async function resume() {
    const id = session.current;
    try {
      await video.current?.play();
      if (session.current !== id || !stream.current || !detector.current) return;
      lastVideoProgressAt.current = performance.now();
      setStallWarning(false);
      active.current = true;
      setState("active");
      frame.current = requestAnimationFrame(tick);
    } catch (cause) {
      if (session.current !== id) return;
      release();
      setState("error");
      setError(cameraErrorMessage(cause));
    }
  }

  function toggleFacingMode() {
    const nextMode: FacingMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextMode);
    if (state === "active" || state === "paused") {
      void start(nextMode);
    }
  }

  function finishAndSaveReport() {
    const built = buildCameraSessionReport(studentName, sessionResults);
    setReport(built);
    updateProgress((prev) => ({
      ...prev,
      namaSiswa: built.studentName,
      kameraLaporan: built,
    }));
  }

  const detectionLabel =
    state === "starting"
      ? "Menyiapkan kamera & AI pose…"
      : state === "paused"
        ? "Deteksi dijeda"
        : state !== "active"
          ? "Kamera belum aktif"
          : assessment?.outOfFrame
            ? "Tubuh keluar bingkai — mundurlah sedikit"
            : assessment?.verdict === "benar"
              ? "Gerakan sesuai ✓"
              : assessment?.verdict === "perlu_diperbaiki"
                ? "Terdeteksi — perlu penyesuaian posisi"
                : tracking?.status === "ready"
                  ? "Titik tubuh terbaca, menahan pose…"
                  : tracking?.status === "partial"
                    ? "Tubuh terlihat sebagian"
                    : "Mencari posisi tubuh…";

  const verdictStyle =
    assessment?.verdict === "benar"
      ? "border-emerald-300 bg-emerald-50 text-emerald-950"
      : assessment?.verdict === "perlu_diperbaiki"
        ? "border-orange-300 bg-orange-50 text-orange-950"
        : "border-border bg-card text-foreground";

  const mirrorClass = facingMode === "user" ? "[transform:scaleX(-1)]" : "";

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary sm:text-sm">
            Kamera Pintar Praktik Sholat
          </p>
          <h2 className="mt-0.5 text-2xl font-bold sm:mt-1 sm:text-4xl">Praktik Gerakan Sholat AI</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:mt-2 sm:text-base">
            Sandarkan HP atau letakkan laptop di tempat stabil dengan cahaya terang. Mundur 1,5–2 meter agar seluruh tubuh terlihat.
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3 py-2 sm:justify-start">
          <label htmlFor="student-name" className="text-xs font-bold text-muted-foreground">
            Nama Siswa:
          </label>
          <input
            id="student-name"
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Ahmad"
            className="w-36 rounded-lg border border-input bg-background px-2.5 py-1.5 text-sm font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:w-28"
          />
        </div>
      </div>

      {inAppBrowser && (
        <div
          role="note"
          className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950"
        >
          Kamu membuka lewat browser dalam aplikasi chat (WhatsApp/Instagram). Jika kamera tidak muncul, ketuk menu titik tiga (⋮) atau ikon kompas lalu pilih{" "}
          <strong>Buka di Chrome / Safari</strong>.
        </div>
      )}

      {iframePolicyBlocked && (
        <div
          role="note"
          className="flex flex-col gap-2 rounded-2xl border border-sky-300 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-950 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>
            Mode pratinjau membatasi akses kamera. Buka halaman kamera langsung di tab browser baru agar kamera bisa menyala.
          </span>
          <a
            href="/kamera"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground whitespace-nowrap"
          >
            <ExternalLink className="h-4 w-4" /> Buka di Tab Baru
          </a>
        </div>
      )}

      {/* Step selector strip across 10 movements */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CAMERA_MOVEMENTS.map((item, i) => {
          const res = sessionResults[item.id];
          const badge =
            res?.verdict === "benar"
              ? "✓"
              : res?.verdict === "perlu_diperbaiki"
                ? "!"
                : "";
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                i === index
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : res?.verdict === "benar"
                    ? "border border-emerald-300 bg-emerald-50 text-emerald-800"
                    : res?.verdict === "perlu_diperbaiki"
                      ? "border border-orange-300 bg-orange-50 text-orange-800"
                      : "border border-border bg-card text-foreground"
              }`}
            >
              {i + 1}. {item.name} {badge}
            </button>
          );
        })}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1.45fr_1fr]">
        {/* Kolom Kamera Langsung & Kerangka Tubuh */}
        <section aria-label="Kamera langsung" className="min-w-0">
          <div className="relative aspect-[3/4] max-h-[58dvh] w-full overflow-hidden rounded-3xl border-4 border-gold/50 bg-muted shadow-soft sm:aspect-[4/3] sm:max-h-none">
            <video
              ref={video}
              autoPlay
              muted
              playsInline
              aria-label="Video kamera langsung"
              className={`absolute inset-0 h-full w-full object-contain ${mirrorClass}`}
            />
            <canvas
              ref={canvas}
              aria-label="Kerangka tubuh"
              className={`pointer-events-none absolute inset-0 h-full w-full object-contain ${mirrorClass}`}
            />

            {state === "starting" && (
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-amber-600/95 px-3 py-1 text-xs font-bold text-white shadow-sm">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Kamera siap · Memuat AI…
              </span>
            )}

            {state === "active" && (
              <>
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600/95 px-3 py-1 text-xs font-bold text-white shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                  Aktif ({facingMode === "user" ? "Depan" : "Belakang"})
                </span>
                <button
                  type="button"
                  onClick={toggleFacingMode}
                  aria-label="Ganti kamera depan atau belakang"
                  className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-2xl bg-card/90 text-foreground shadow-sm backdrop-blur transition hover:bg-card"
                >
                  <SwitchCamera className="h-5 w-5" />
                </button>
              </>
            )}

            {(state === "off" || state === "error") && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
                <Camera className="h-14 w-14 text-primary sm:h-16 sm:w-16" />
                <p className="max-w-xs text-sm font-bold sm:text-base">
                  Kamera siap saat kamu memilih Mulai Kamera
                </p>
                {permissionState === "denied" && (
                  <p className="max-w-xs text-xs font-semibold text-destructive">
                    Izin kamera sedang diblokir di browser. Ketuk ikon gembok di bilah alamat untuk mengizinkan kamera, lalu coba lagi.
                  </p>
                )}
              </div>
            )}

            {state === "paused" && (
              <div className="absolute inset-0 grid place-items-center bg-background/70">
                <span className="flex items-center gap-2 font-bold">
                  <Pause /> Praktik dijeda
                </span>
              </div>
            )}
          </div>

          {/* Indikator status kamera & titik tubuh */}
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex min-h-12 items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold"
          >
            <ScanLine
              className={`h-5 w-5 shrink-0 ${
                assessment?.verdict === "benar"
                  ? "text-emerald-600"
                  : tracking?.status === "ready"
                    ? "text-primary"
                    : "text-muted-foreground"
              }`}
            />
            <span className="flex-1">{detectionLabel}</span>
            {state === "active" && tracking && (
              <span className="shrink-0 tabular-nums text-xs text-muted-foreground">
                {tracking.visibleCount}/{tracking.totalCount} titik
              </span>
            )}
          </div>

          {stallWarning && state === "active" && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-orange-300 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-900">
              <span>Aliran video tampak berhenti sejenak. Segarkan kamera bila gambar macet.</span>
              <Button size="sm" variant="outline" onClick={() => void start(facingMode)}>
                <RefreshCw className="mr-1 h-3.5 w-3.5" /> Segarkan
              </Button>
            </div>
          )}

          {/* Tombol Kontrol Kamera */}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:flex sm:flex-wrap">
            <Button
              className={`min-h-12 rounded-2xl px-4 font-bold whitespace-nowrap btn-chunky ${
                state === "off" || state === "error" ? "col-span-2 sm:col-span-1" : ""
              }`}
              disabled={state !== "off" && state !== "error"}
              onClick={() => void start()}
            >
              <Camera /> Mulai Kamera
            </Button>
            <Button
              variant="secondary"
              className="min-h-12 rounded-2xl px-4 font-bold whitespace-nowrap"
              disabled={state !== "active"}
              onClick={pause}
            >
              <Pause /> Jeda
            </Button>
            <Button
              variant="secondary"
              className="min-h-12 rounded-2xl px-4 font-bold whitespace-nowrap"
              disabled={state !== "paused"}
              onClick={() => void resume()}
            >
              <Play /> Lanjutkan
            </Button>
            <Button
              variant="outline"
              className="min-h-12 rounded-2xl px-4 font-bold whitespace-nowrap"
              disabled={state === "off" || state === "error"}
              onClick={stop}
              aria-label="Matikan Kamera"
            >
              <CameraOff /> Hentikan Kamera
            </Button>
            <Button
              variant="outline"
              className="min-h-12 rounded-2xl px-4 font-bold whitespace-nowrap"
              onClick={resetCurrentMovement}
            >
              <RotateCcw /> Ulangi
            </Button>
            <Button
              variant="outline"
              className="min-h-12 rounded-2xl px-4 font-bold whitespace-nowrap"
              disabled={state === "starting"}
              onClick={toggleFacingMode}
            >
              <SwitchCamera /> {facingMode === "user" ? "Kamera Depan" : "Kamera Belakang"}
            </Button>
          </div>

          {state === "starting" && (
            <p className="mt-3 text-sm text-muted-foreground">
              Menyiapkan kamera dan memuat model AI pose di perangkat…
            </p>
          )}
          {state === "paused" && (
            <p className="mt-3 text-sm text-muted-foreground">
              Kamera masih terhubung selama jeda. Pilih Hentikan Kamera untuk memutus akses kamera sepenuhnya.
            </p>
          )}
          {error && (
            <div role="alert" className="mt-4 rounded-2xl border border-destructive/30 bg-card p-4">
              <p className="flex items-start gap-2 text-sm font-semibold text-destructive sm:text-base">
                <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{error}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" className="min-h-11" onClick={() => void start()}>
                  <RefreshCw /> Coba Kembali
                </Button>
                <Button
                  variant="ghost"
                  className="min-h-11"
                  onClick={toggleFacingMode}
                >
                  <SwitchCamera /> Coba {facingMode === "user" ? "Kamera Belakang" : "Kamera Depan"}
                </Button>
                {inIframe && (
                  <a
                    href="/kamera"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground whitespace-nowrap"
                  >
                    <ExternalLink className="h-4 w-4" /> Buka di Tab Baru
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Kotak Hasil Penilaian Real-time */}
          <div className={`mt-4 rounded-3xl border-2 p-4 shadow-soft ${verdictStyle}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide">
                Penilaian Gerakan AI
              </span>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold">
                {assessment
                  ? assessment.verdict === "benar"
                    ? "BENAR"
                    : assessment.verdict === "perlu_diperbaiki"
                      ? "PERLU DIPERBAIKI"
                      : "BELUM TERDETEKSI"
                  : "SIAP MENILAI"}
              </span>
            </div>
            <h3 className="mt-1 text-lg font-bold">
              {assessment?.title ?? `Gerakan ${movement.name}`}
            </h3>
            {assessment ? (
              <>
                <ul className="mt-2 space-y-1 text-sm font-medium">
                  {assessment.feedback.map((msg) => (
                    <li key={msg} className="flex items-start gap-2">
                      <span>•</span>
                      <span>{msg}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs opacity-75">{assessment.metricsSummary}</p>
              </>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                Nyalakan kamera dan lakukan gerakan <strong>{movement.name}</strong> di depan layar. Penilaian dihitung dari beberapa frame tubuh yang terlihat jelas.
              </p>
            )}
          </div>
        </section>

        {/* Kolom Referensi 3D Anak Muslim & Panduan Gerakan */}
        <section aria-label="Petunjuk gerakan" className="min-w-0 space-y-4">
          <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-primary">Contoh Gerakan 3D Benar</span>
              <div className="flex gap-1">
                {(["depan", "samping"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setRefView(v)}
                    className={`rounded-lg px-2 py-1 text-xs font-bold capitalize ${
                      refView === v ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative h-56 overflow-hidden rounded-2xl border-2 border-gold/40 bg-muted/40">
              {webglAvailable ? (
                <Suspense fallback={<div className="grid h-full place-items-center text-xs text-muted-foreground">Memuat karakter 3D…</div>}>
                  <Figure3D
                    from={movement.poseFrom}
                    to={movement.poseTo}
                    alt={movement.poseAlt}
                    playing
                    replayKey={refReplay}
                    view={refView}
                    pointing={movement.pointing}
                    gender="L"
                  />
                </Suspense>
              ) : (
                <div className="grid h-full place-items-center p-4 text-center text-sm font-semibold text-muted-foreground">
                  Referensi Karakter 3D: {movement.name} (Peci hitam, baju koko putih, sarung hijau kotak-kotak)
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="camera-movement" className="mb-2 block text-sm font-bold">
              Pilih gerakan (10 Posisi)
            </label>
            <select
              id="camera-movement"
              className="min-h-12 w-full rounded-xl border border-input bg-card px-3 font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              value={index}
              onChange={(event) => setIndex(Number(event.target.value))}
            >
              {CAMERA_MOVEMENTS.map((item, i) => (
                <option key={item.id} value={i}>
                  {i + 1}. {item.name}
                </option>
              ))}
            </select>
            <div className="mt-2 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 rounded-xl"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft className="h-4 w-4" /> Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 rounded-xl"
                disabled={index === CAMERA_MOVEMENTS.length - 1}
                onClick={() => setIndex((i) => Math.min(CAMERA_MOVEMENTS.length - 1, i + 1))}
              >
                Berikutnya <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="border-l-4 border-primary pl-4">
            <p className="text-sm font-bold text-primary">Gerakan {index + 1} dari 10</p>
            <h3 className="mt-1 text-2xl font-bold">{movement.name}</h3>
            <p className="mt-2 leading-relaxed">{movement.instruction}</p>
          </div>

          <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-3.5 text-sm">
            <h4 className="flex items-center gap-2 font-bold text-sky-900">
              <Sun className="h-4 w-4 text-orange-500" /> Panduan Pencahayaan & Jarak
            </h4>
            <p className="mt-1 text-sky-900/85">{movement.cameraHint}</p>
            <p className="mt-1 text-xs text-sky-900/75">
              Hindari membelakangi jendela/lampu yang terlalu silau dan beri jarak 1,5–2 m dari kamera.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-3.5 text-sm">
            <p className="flex items-center gap-2 font-bold text-primary">
              <ShieldCheck className="h-5 w-5" /> Privasi Terjaga
            </p>
            <p className="mt-1 text-muted-foreground">
              Deteksi pose diproses lokal di perangkat. Video tidak direkam, disimpan, atau diunggah otomatis. AI tidak menilai bagian tubuh yang tertutup atau di luar kamera.
            </p>
          </div>

          <Button
            className="w-full min-h-12 rounded-2xl bg-gold font-bold text-gold-foreground btn-chunky"
            onClick={finishAndSaveReport}
          >
            <ClipboardCheck /> Selesaikan Latihan & Simpan Laporan
          </Button>
        </section>
      </div>

      {/* Laporan Akhir Latihan */}
      {report && (
        <section
          aria-label="Laporan akhir latihan"
          className="rounded-3xl border-2 border-emerald-300 bg-card p-5 shadow-soft"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <h3 className="flex items-center gap-2 text-2xl font-bold text-primary">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                Latihan Gerakan Sholat {report.studentName}
              </h3>
              <p className="text-sm text-muted-foreground">Tanggal latihan: {report.dateLabel}</p>
            </div>
            <span className="rounded-2xl bg-emerald-100 px-4 py-2 text-lg font-extrabold text-emerald-900">
              {report.accuracyPercent}% Sesuai
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-2xl bg-muted/60 p-3 text-center">
              <p className="text-xs font-bold text-muted-foreground">Total diperiksa</p>
              <p className="text-2xl font-extrabold">{report.totalChecked}</p>
            </div>
            <div className="rounded-2xl bg-sky-50 p-3 text-center">
              <p className="text-xs font-bold text-sky-800">Berhasil dikenali</p>
              <p className="text-2xl font-extrabold text-sky-900">{report.recognizedCount}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-3 text-center">
              <p className="text-xs font-bold text-emerald-800">Sudah sesuai</p>
              <p className="text-2xl font-extrabold text-emerald-900">{report.correctCount}</p>
            </div>
            <div className="rounded-2xl bg-orange-50 p-3 text-center">
              <p className="text-xs font-bold text-orange-800">Perlu diperbaiki</p>
              <p className="text-2xl font-extrabold text-orange-900">{report.needsImprovementCount}</p>
            </div>
            <div className="rounded-2xl bg-muted p-3 text-center">
              <p className="text-xs font-bold text-muted-foreground">Belum terdeteksi</p>
              <p className="text-2xl font-extrabold">{report.undetectedCount}</p>
            </div>
          </div>

          <p className="mt-3 rounded-2xl bg-emerald-50/70 px-4 py-2.5 text-sm font-bold text-emerald-900">
            Hasil latihan: {report.accuracyPercent}% gerakan sesuai dari {report.recognizedCount} gerakan yang berhasil dinilai. (Gerakan yang belum terdeteksi tidak dihitung sebagai kesalahan.)
          </p>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {report.items.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2 rounded-2xl border border-border p-3 text-sm"
              >
                <div>
                  <p className="font-bold">
                    {idx + 1}. {item.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.feedback[0]}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    item.verdict === "benar"
                      ? "bg-emerald-100 text-emerald-800"
                      : item.verdict === "perlu_diperbaiki"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {item.verdict === "benar"
                    ? "Benar"
                    : item.verdict === "perlu_diperbaiki"
                      ? "Perbaiki"
                      : "Belum Terdeteksi"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}