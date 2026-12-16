import type { PoseKey } from "@/lib/salat-data";

export type BodyLandmark = { x: number; y: number; z: number; visibility?: number | undefined };

export type PracticeMovement = {
  id: string;
  name: string;
  instruction: string;
  cameraHint: string;
  requiredLandmarks: number[];
  poseFrom: PoseKey;
  poseTo: PoseKey;
  poseAlt?: PoseKey | undefined;
  pointing?: boolean | undefined;
};

const fullBody = [11, 12, 23, 24, 25, 26, 27, 28];

export const CAMERA_MOVEMENTS: PracticeMovement[] = [
  {
    id: "berdiri",
    name: "Berdiri",
    instruction: "Berdiri tegak menghadap kiblat, pandangan ke tempat sujud, dan kedua kaki bertumpu dengan tenang.",
    cameraHint: "Hadapkan tubuh ke kamera. Pastikan kepala hingga kaki terlihat jelas.",
    requiredLandmarks: fullBody,
    poseFrom: "stand",
    poseTo: "stand",
  },
  {
    id: "takbir",
    name: "Takbiratul ihram",
    instruction: "Angkat kedua tangan sejajar bahu atau telinga saat mengucapkan takbir sesuai tuntunan gurumu.",
    cameraHint: "Pastikan kedua bahu, siku, dan pergelangan tangan terlihat jelas.",
    requiredLandmarks: [11, 12, 13, 14, 15, 16],
    poseFrom: "stand",
    poseTo: "takbir",
  },
  {
    id: "sedekap",
    name: "Bersedekap",
    instruction: "Letakkan tangan kanan di atas tangan kiri di depan dada atau perut atas sesuai tuntunan yang dipelajari.",
    cameraHint: "Hadapkan badan ke kamera; jangan menutupi kedua tangan dengan benda lain.",
    requiredLandmarks: [11, 12, 13, 14, 15, 16],
    poseFrom: "takbir",
    poseTo: "sedekap",
  },
  {
    id: "rukuk",
    name: "Rukuk",
    instruction: "Bungkukkan badan hingga punggung relatif rata, letakkan kedua tangan pada lutut, dan tenang sejenak.",
    cameraHint: "Posisikan kamera agak dari samping agar punggung, pinggul, tangan, dan lutut terlihat.",
    requiredLandmarks: fullBody,
    poseFrom: "sedekap",
    poseTo: "rukuk",
  },
  {
    id: "iktidal",
    name: "Iktidal",
    instruction: "Bangkit dari rukuk dan berdiri tegak kembali dengan tenang.",
    cameraHint: "Pastikan seluruh tubuh dari kepala sampai kaki berada dalam bingkai kamera.",
    requiredLandmarks: fullBody,
    poseFrom: "rukuk",
    poseTo: "iktidal",
  },
  {
    id: "sujud",
    name: "Sujud",
    instruction: "Turun untuk sujud dengan tenang; dahi, hidung, kedua telapak tangan, lutut, dan ujung kaki menyentuh sajadah.",
    cameraHint: "Letakkan kamera cukup rendah dari samping agar kepala, punggung, tangan, dan lutut tidak terpotong.",
    requiredLandmarks: [0, 11, 12, 15, 16, 23, 24, 25, 26],
    poseFrom: "iktidal",
    poseTo: "sujud",
  },
  {
    id: "duduk",
    name: "Duduk di antara dua sujud",
    instruction: "Duduk dengan tenang di antara dua sujud dan letakkan kedua tangan di atas paha.",
    cameraHint: "Arahkan kamera agak dari samping agar pinggul, tangan, dan lutut terlihat jelas.",
    requiredLandmarks: [11, 12, 23, 24, 25, 26, 27, 28],
    poseFrom: "sujud",
    poseTo: "duduk",
  },
  {
    id: "tahiyat-awal",
    name: "Tahiyat awal",
    instruction: "Duduk untuk tahiyat awal dengan tangan kiri di paha kiri dan tangan kanan di atas paha/lutut kanan sambil menunjuk jari telunjuk.",
    cameraHint: "Pastikan posisi duduk serta kedua lengan dan tangan terlihat jelas oleh kamera.",
    requiredLandmarks: [11, 12, 15, 16, 23, 24, 25, 26],
    poseFrom: "sujud",
    poseTo: "duduk",
    pointing: true,
  },
  {
    id: "tahiyat-akhir",
    name: "Tahiyat akhir",
    instruction: "Duduk tawarruk untuk tahiyat akhir dengan tenang sambil membaca tahiyat dan salawat.",
    cameraHint: "Posisikan kamera agak dari samping agar posisi duduk, pinggul, dan lutut terlihat jelas.",
    requiredLandmarks: [11, 12, 23, 24, 25, 26, 27, 28],
    poseFrom: "sujud",
    poseTo: "duduk",
    pointing: true,
  },
  {
    id: "salam",
    name: "Salam",
    instruction: "Duduk tenang lalu palingkan kepala ke kanan dan ke kiri sambil mengucapkan salam.",
    cameraHint: "Pastikan wajah, kedua telinga, dan bahu terlihat jelas di kamera.",
    requiredLandmarks: [0, 7, 8, 11, 12],
    poseFrom: "duduk",
    poseTo: "salamR",
    poseAlt: "salamL",
  },
];

export type TrackingEvaluation = {
  status: "searching" | "partial" | "ready";
  visibleCount: number;
  totalCount: number;
  missingLandmarks: number[];
  // Preserved for readiness-only callers/tests.
  movementVerdict: "not-assessed";
};

export function evaluateTracking(movement: PracticeMovement, landmarks: BodyLandmark[]): TrackingEvaluation {
  const visible = (p: BodyLandmark | undefined) =>
    Boolean(p && (p.visibility ?? 0) >= 0.5 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1);
  const missingLandmarks = movement.requiredLandmarks.filter((i) => !visible(landmarks[i]));
  return {
    status: landmarks.length === 0 ? "searching" : missingLandmarks.length ? "partial" : "ready",
    visibleCount: movement.requiredLandmarks.length - missingLandmarks.length,
    totalCount: movement.requiredLandmarks.length,
    missingLandmarks,
    movementVerdict: "not-assessed",
  };
}

export type PoseVerdict = "benar" | "perlu_diperbaiki" | "belum_terdeteksi";

export type PoseAssessment = {
  verdict: PoseVerdict;
  title: string;
  feedback: string[];
  outOfFrame: boolean;
  confidenceScore: number; // 0..100 based on landmark visibility & stability
  detectedFrames: number;
  issueLandmarks: number[];
  metricsSummary: string;
  salamTurns?: { right: boolean; left: boolean } | undefined;
};

export type PoseMetrics = {
  valid: boolean;
  outOfFrame: boolean;
  shoulderWidth: number;
  torsoLen: number;
  torsoTiltDeg: number;
  avgKneeAngle: number | null;
  leftElbowAngle: number | null;
  rightElbowAngle: number | null;
  shoulderMid: { x: number; y: number };
  hipMid: { x: number; y: number };
  kneeMid: { x: number; y: number } | null;
  nose: BodyLandmark | null;
  leftWrist: BodyLandmark | null;
  rightWrist: BodyLandmark | null;
  leftKnee: BodyLandmark | null;
  rightKnee: BodyLandmark | null;
  headTurn: "right" | "left" | "center" | null;
  wristSpreadRatio: number | null;
  handsRaisedToHeadOrShoulder: boolean;
  handsInChestArea: boolean;
  handsNearKnees: boolean;
  handsLowRelaxed: boolean;
  hipsNearKnees: boolean;
  shouldersLowNearHips: boolean;
  rightHandForwardOverKnee: boolean;
};

function isVisible(p: BodyLandmark | undefined, minVis = 0.45): p is BodyLandmark {
  return Boolean(
    p &&
      (p.visibility ?? 0) >= minVis &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      p.x >= -0.05 &&
      p.x <= 1.05 &&
      p.y >= -0.05 &&
      p.y <= 1.05,
  );
}

function inFrame(p: BodyLandmark | undefined): boolean {
  return Boolean(p && p.x >= 0.03 && p.x <= 0.97 && p.y >= 0.03 && p.y <= 0.97);
}

function dist2D(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function mid2D(a: { x: number; y: number }, b: { x: number; y: number }): { x: number; y: number } {
  return { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
}

export function jointAngleDeg(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number },
): number {
  const bax = a.x - b.x;
  const bay = a.y - b.y;
  const bcx = c.x - b.x;
  const bcy = c.y - b.y;
  const dot = bax * bcx + bay * bcy;
  const mag = (Math.hypot(bax, bay) * Math.hypot(bcx, bcy)) || 1e-6;
  const cos = Math.max(-1, Math.min(1, dot / mag));
  return (Math.acos(cos) * 180) / Math.PI;
}

/**
 * Angle (0..180 deg) between vector (bottom -> top) and straight up (0, -1).
 * 0 = upright standing/sitting, ~90 = flat horizontal rukuk, >95 = head lower than hips (sujud).
 */
export function verticalTiltDeg(top: { x: number; y: number }, bottom: { x: number; y: number }): number {
  const vx = top.x - bottom.x;
  const vy = top.y - bottom.y;
  const mag = Math.hypot(vx, vy) || 1e-6;
  // dot with (0, -1) is -vy
  const cos = Math.max(-1, Math.min(1, -vy / mag));
  return (Math.acos(cos) * 180) / Math.PI;
}

export function computePoseMetrics(landmarks: BodyLandmark[]): PoseMetrics {
  const lSh = landmarks[11];
  const rSh = landmarks[12];
  const lEl = landmarks[13];
  const rEl = landmarks[14];
  const lWr = landmarks[15];
  const rWr = landmarks[16];
  const lHp = landmarks[23];
  const rHp = landmarks[24];
  const lKn = landmarks[25];
  const rKn = landmarks[26];
  const lAn = landmarks[27];
  const rAn = landmarks[28];
  const nose = landmarks[0];
  const lEar = landmarks[7];
  const rEar = landmarks[8];

  const hasShoulders = isVisible(lSh) && isVisible(rSh);
  const hasHips = isVisible(lHp) && isVisible(rHp);

  if (!hasShoulders || !hasHips) {
    return {
      valid: false,
      outOfFrame: landmarks.length > 0 && (!inFrame(lSh) || !inFrame(rSh) || !inFrame(lHp) || !inFrame(rHp)),
      shoulderWidth: 0,
      torsoLen: 0,
      torsoTiltDeg: 0,
      avgKneeAngle: null,
      leftElbowAngle: null,
      rightElbowAngle: null,
      shoulderMid: { x: 0.5, y: 0.5 },
      hipMid: { x: 0.5, y: 0.5 },
      kneeMid: null,
      nose: isVisible(nose) ? nose : null,
      leftWrist: isVisible(lWr) ? lWr : null,
      rightWrist: isVisible(rWr) ? rWr : null,
      leftKnee: isVisible(lKn) ? lKn : null,
      rightKnee: isVisible(rKn) ? rKn : null,
      headTurn: null,
      wristSpreadRatio: null,
      handsRaisedToHeadOrShoulder: false,
      handsInChestArea: false,
      handsNearKnees: false,
      handsLowRelaxed: false,
      hipsNearKnees: false,
      shouldersLowNearHips: false,
      rightHandForwardOverKnee: false,
    };
  }

  const shoulderMid = mid2D(lSh, rSh);
  const hipMid = mid2D(lHp, rHp);
  const shoulderWidth = Math.max(0.06, dist2D(lSh, rSh));
  const torsoLen = Math.max(0.08, dist2D(shoulderMid, hipMid));
  const torsoTilt = verticalTiltDeg(shoulderMid, hipMid);

  const leftKneeValid = isVisible(lKn) && isVisible(lAn);
  const rightKneeValid = isVisible(rKn) && isVisible(rAn);
  let avgKneeAngle: number | null = null;
  if (leftKneeValid && rightKneeValid) {
    avgKneeAngle = (jointAngleDeg(lHp, lKn, lAn) + jointAngleDeg(rHp, rKn, rAn)) * 0.5;
  } else if (leftKneeValid) {
    avgKneeAngle = jointAngleDeg(lHp, lKn, lAn);
  } else if (rightKneeValid) {
    avgKneeAngle = jointAngleDeg(rHp, rKn, rAn);
  }

  const kneeMid =
    isVisible(lKn) && isVisible(rKn)
      ? mid2D(lKn, rKn)
      : isVisible(lKn)
        ? { x: lKn.x, y: lKn.y }
        : isVisible(rKn)
          ? { x: rKn.x, y: rKn.y }
          : null;

  const leftElbowAngle = isVisible(lEl) && isVisible(lWr) ? jointAngleDeg(lSh, lEl, lWr) : null;
  const rightElbowAngle = isVisible(rEl) && isVisible(rWr) ? jointAngleDeg(rSh, rEl, rWr) : null;

  const wrL = isVisible(lWr) ? lWr : null;
  const wrR = isVisible(rWr) ? rWr : null;
  const noseV = isVisible(nose) ? nose : null;

  const wristSpreadRatio = wrL && wrR ? dist2D(wrL, wrR) / shoulderWidth : null;

  const noseY = noseV ? noseV.y : shoulderMid.y - 0.35 * torsoLen;
  const handsRaisedToHeadOrShoulder = Boolean(
    wrL &&
      wrR &&
      wrL.y <= shoulderMid.y + 0.25 * torsoLen &&
      wrR.y <= shoulderMid.y + 0.25 * torsoLen &&
      wrL.y >= noseY - 0.5 * torsoLen &&
      wrR.y >= noseY - 0.5 * torsoLen,
  );

  const chestTop = shoulderMid.y + 0.1 * torsoLen;
  const chestBot = hipMid.y + 0.08 * torsoLen;
  const handsInChestArea = Boolean(
    wrL &&
      wrR &&
      wrL.y >= chestTop &&
      wrL.y <= chestBot &&
      wrR.y >= chestTop &&
      wrR.y <= chestBot &&
      Math.abs(wrL.x - shoulderMid.x) <= 0.85 * shoulderWidth &&
      Math.abs(wrR.x - shoulderMid.x) <= 0.85 * shoulderWidth &&
      (wristSpreadRatio ?? 99) <= 0.95,
  );

  const handsNearKnees = Boolean(
    (wrL && isVisible(lKn) && dist2D(wrL, lKn) <= 0.55 * torsoLen) ||
      (wrR && isVisible(rKn) && dist2D(wrR, rKn) <= 0.55 * torsoLen) ||
      (wrL && wrR && kneeMid && Math.abs((wrL.y + wrR.y) * 0.5 - kneeMid.y) <= 0.32 * torsoLen),
  );

  const handsLowRelaxed = Boolean(
    wrL &&
      wrR &&
      wrL.y >= hipMid.y - 0.15 * torsoLen &&
      wrR.y >= hipMid.y - 0.15 * torsoLen,
  );

  const hipsNearKnees = Boolean(
    (kneeMid && Math.abs(hipMid.y - kneeMid.y) <= 0.52 * torsoLen) ||
      (avgKneeAngle !== null && avgKneeAngle <= 122),
  );

  const shouldersLowNearHips = shoulderMid.y >= hipMid.y - 0.18 * torsoLen;

  const rightHandForwardOverKnee = Boolean(
    wrR &&
      ((isVisible(rKn) && dist2D(wrR, rKn) <= 0.68 * torsoLen) ||
        (wrL && wrR.y <= wrL.y + 0.08 * torsoLen && wrR.y >= shoulderMid.y + 0.3 * torsoLen)),
  );

  let headTurn: "right" | "left" | "center" | null = null;
  if (noseV) {
    if (isVisible(lEar) && isVisible(rEar)) {
      const earMidX = (lEar.x + rEar.x) * 0.5;
      const offset = (noseV.x - earMidX) / shoulderWidth;
      // In camera coords (subject facing camera): subject's right ear is smaller x, left ear is larger x
      // Turning to subject's RIGHT shifts nose toward right ear (negative offset or negative relative to mid)
      const rightEarSign = rEar.x < lEar.x ? -1 : 1;
      const signed = offset * rightEarSign;
      if (signed > 0.1) headTurn = "right";
      else if (signed < -0.1) headTurn = "left";
      else headTurn = "center";
    } else if (isVisible(rEar) && !isVisible(lEar)) {
      headTurn = "left";
    } else if (isVisible(lEar) && !isVisible(rEar)) {
      headTurn = "right";
    } else {
      headTurn = "center";
    }
  }

  const outOfFrame =
    !inFrame(lSh) ||
    !inFrame(rSh) ||
    !inFrame(lHp) ||
    !inFrame(rHp) ||
    (noseV !== null && !inFrame(noseV));

  return {
    valid: true,
    outOfFrame,
    shoulderWidth,
    torsoLen,
    torsoTiltDeg: Math.round(torsoTilt),
    avgKneeAngle: avgKneeAngle !== null ? Math.round(avgKneeAngle) : null,
    leftElbowAngle: leftElbowAngle !== null ? Math.round(leftElbowAngle) : null,
    rightElbowAngle: rightElbowAngle !== null ? Math.round(rightElbowAngle) : null,
    shoulderMid,
    hipMid,
    kneeMid,
    nose: noseV,
    leftWrist: wrL,
    rightWrist: wrR,
    leftKnee: isVisible(lKn) ? lKn : null,
    rightKnee: isVisible(rKn) ? rKn : null,
    headTurn,
    wristSpreadRatio,
    handsRaisedToHeadOrShoulder,
    handsInChestArea,
    handsNearKnees,
    handsLowRelaxed,
    hipsNearKnees,
    shouldersLowNearHips,
    rightHandForwardOverKnee,
  };
}

export type FrameHistoryEntry = {
  landmarks: BodyLandmark[];
  metrics: PoseMetrics;
};

export type SalamState = {
  turnedRight: boolean;
  turnedLeft: boolean;
};

const MIN_STABLE_FRAMES = 4;

export function assessPrayerMovement(
  movement: PracticeMovement,
  history: FrameHistoryEntry[],
  salamState: SalamState = { turnedRight: false, turnedLeft: false },
): PoseAssessment {
  const recent = history.slice(-10);
  const validEntries = recent.filter((e) => e.metrics.valid);
  const latest = validEntries[validEntries.length - 1] ?? recent[recent.length - 1];

  if (!latest) {
    return {
      verdict: "belum_terdeteksi",
      title: "Belum Terdeteksi",
      feedback: [
        "Arahkan kamera hingga tubuhmu terlihat jelas.",
        "Pastikan ruangan cukup terang dan jarak tidak terlalu dekat.",
      ],
      outOfFrame: false,
      confidenceScore: 0,
      detectedFrames: 0,
      issueLandmarks: movement.requiredLandmarks,
      metricsSummary: "Menunggu deteksi titik tubuh",
    };
  }

  const tracking = evaluateTracking(movement, latest.landmarks);
  const visibleRatio = tracking.totalCount > 0 ? tracking.visibleCount / tracking.totalCount : 0;

  if (latest.metrics.outOfFrame) {
    return {
      verdict: "belum_terdeteksi",
      title: "Perbaiki Posisi di Kamera",
      feedback: [
        "Sebagian tubuhmu keluar dari bingkai kamera.",
        "Mundurlah 1–2 langkah agar seluruh posisi gerakan terlihat jelas.",
      ],
      outOfFrame: true,
      confidenceScore: Math.round(visibleRatio * 60),
      detectedFrames: validEntries.length,
      issueLandmarks: tracking.missingLandmarks,
      metricsSummary: `${tracking.visibleCount}/${tracking.totalCount} titik terlihat`,
    };
  }

  // Require enough visible landmarks AND multiple valid frames (never grade on 1 noisy frame)
  const enoughLandmarks =
    movement.id === "sujud"
      ? tracking.visibleCount >= 5 && latest.metrics.valid
      : tracking.visibleCount >= Math.max(4, movement.requiredLandmarks.length - 2) && latest.metrics.valid;

  if (!enoughLandmarks || validEntries.length < MIN_STABLE_FRAMES) {
    return {
      verdict: "belum_terdeteksi",
      title: validEntries.length > 0 ? "Membaca Gerakan…" : "Belum Terdeteksi",
      feedback: [
        validEntries.length > 0
          ? "Tahan posisimu dengan tenang selama 1–2 detik agar AI membaca gerakan secara utuh."
          : "Sebagian titik tubuh utama belum terbaca kamera.",
        movement.cameraHint,
      ],
      outOfFrame: false,
      confidenceScore: Math.round(visibleRatio * 75),
      detectedFrames: validEntries.length,
      issueLandmarks: tracking.missingLandmarks,
      metricsSummary: `${tracking.visibleCount}/${tracking.totalCount} titik · ${validEntries.length} frame`,
    };
  }

  // Average numeric metrics over last 4 valid frames for stability
  const windowFrames = validEntries.slice(-MIN_STABLE_FRAMES);
  const avgTilt =
    windowFrames.reduce((s, e) => s + e.metrics.torsoTiltDeg, 0) / windowFrames.length;
  const kneeValues = windowFrames
    .map((e) => e.metrics.avgKneeAngle)
    .filter((v): v is number => v !== null);
  const avgKnee =
    kneeValues.length > 0 ? kneeValues.reduce((s, v) => s + v, 0) / kneeValues.length : null;

  const m = latest.metrics;
  const conf = Math.round(visibleRatio * 100);
  const baseSummary = `Kemiringan badan ${Math.round(avgTilt)}°${avgKnee !== null ? ` · Sudut lutut ${Math.round(avgKnee)}°` : ""}`;

  switch (movement.id) {
    case "berdiri": {
      const upright = avgTilt <= 18;
      const straightLegs = avgKnee === null || avgKnee >= 150;
      const relaxedArms = m.handsLowRelaxed && !m.handsRaisedToHeadOrShoulder;
      if (upright && straightLegs && relaxedArms) {
        return {
          verdict: "benar",
          title: "Bagus! Berdiri Tegak Sesuai",
          feedback: [
            "Bagus! Tubuhmu sudah berdiri tegak menghadap kiblat.",
            "Pertahankan pandangan ke tempat sujud dan tenang sejenak.",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: baseSummary,
        };
      }
      const fb: string[] = [];
      const issues: number[] = [];
      if (!upright) {
        fb.push("Tegakkan badan dan punggungmu agar lurus ke atas.");
        issues.push(11, 12, 23, 24);
      }
      if (!straightLegs) {
        fb.push("Luruskan kedua kaki agar berdiri tegak dengan mantap.");
        issues.push(25, 26, 27, 28);
      }
      if (!relaxedArms) {
        fb.push("Turunkan kedua tangan dengan tenang di sisi tubuh.");
        issues.push(15, 16);
      }
      return {
        verdict: "perlu_diperbaiki",
        title: "Perlu Diperbaiki",
        feedback: fb,
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: issues,
        metricsSummary: baseSummary,
      };
    }

    case "takbir": {
      const upright = avgTilt <= 20;
      const raisedCount = windowFrames.filter((e) => e.metrics.handsRaisedToHeadOrShoulder).length;
      const handsRaised = raisedCount >= 3;
      if (upright && handsRaised) {
        return {
          verdict: "benar",
          title: "Bagus! Takbiratul Ihram Sesuai",
          feedback: [
            "Bagus! Kedua tanganmu sudah terangkat sejajar bahu atau telinga.",
            "Lakukan dengan tenang sambil mengucapkan Allāhu akbar.",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: baseSummary,
        };
      }
      const fb: string[] = [];
      const issues: number[] = [];
      if (!upright) {
        fb.push("Pastikan badan berdiri tegak saat mengangkat tangan.");
        issues.push(11, 12, 23, 24);
      }
      if (!handsRaised) {
        fb.push("Angkat kedua tanganmu lebih tinggi sejajar telinga atau bahu.");
        issues.push(13, 14, 15, 16);
      }
      return {
        verdict: "perlu_diperbaiki",
        title: "Perlu Diperbaiki",
        feedback: fb,
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: issues,
        metricsSummary: baseSummary,
      };
    }

    case "sedekap": {
      const upright = avgTilt <= 20;
      const claspedCount = windowFrames.filter((e) => e.metrics.handsInChestArea).length;
      const inChest = claspedCount >= 3;
      if (upright && inChest) {
        return {
          verdict: "benar",
          title: "Bagus! Posisi Bersedekap Sesuai",
          feedback: [
            "Bagus! Kedua tanganmu sudah bersedekap di depan dada/perut atas.",
            "Jaga pandangan tetap tenang ke tempat sujud.",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: baseSummary,
        };
      }
      const fb = [
        upright ? "Badanmu sudah berdiri tegak dengan baik." : "Tegakkan kembali badanmu.",
        "Letakkan tangan kanan di atas tangan kiri di depan dada atau perut atas.",
      ];
      return {
        verdict: "perlu_diperbaiki",
        title: "Perlu Diperbaiki",
        feedback: fb,
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: [13, 14, 15, 16],
        metricsSummary: baseSummary,
      };
    }

    case "rukuk": {
      const bowedEnough = avgTilt >= 60 && avgTilt <= 115;
      const partiallyBowed = avgTilt >= 28 && avgTilt < 60;
      const straightLegs = avgKnee === null || avgKnee >= 142;
      const handsOk = windowFrames.some((e) => e.metrics.handsNearKnees);
      if (bowedEnough && straightLegs && handsOk) {
        return {
          verdict: "benar",
          title: "Bagus! Posisi Rukuk Sesuai",
          feedback: [
            "Bagus! Badanmu sudah membungkuk rata dan kedua tangan memegang lutut.",
            "Tenangkan posisi sejenak (tuma'ninah) sebelum bangkit iktidal.",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: baseSummary,
        };
      }
      const fb: string[] = [];
      const issues: number[] = [];
      if (partiallyBowed || bowedEnough) {
        fb.push("Bagus! Badanmu sudah membungkuk.");
      }
      if (!bowedEnough) {
        fb.push("Coba perhatikan posisi punggungmu, bungkukkan hingga punggung relatif rata.");
        issues.push(11, 12, 23, 24);
      }
      if (!handsOk) {
        fb.push("Pastikan kedua tangan berada di area lutut.");
        issues.push(15, 16, 25, 26);
      }
      if (!straightLegs) {
        fb.push("Jaga kedua lutut tetap lurus dan tidak terlalu ditekuk.");
        issues.push(25, 26, 27, 28);
      }
      return {
        verdict: "perlu_diperbaiki",
        title: "Perlu Diperbaiki",
        feedback: fb,
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: issues,
        metricsSummary: baseSummary,
      };
    }

    case "iktidal": {
      const upright = avgTilt <= 18;
      const straightLegs = avgKnee === null || avgKnee >= 150;
      const armsOk = !m.handsNearKnees && !m.shouldersLowNearHips;
      if (upright && straightLegs && armsOk) {
        return {
          verdict: "benar",
          title: "Bagus! Posisi Iktidal Sesuai",
          feedback: [
            "Bagus! Kamu sudah kembali berdiri tegak.",
            "Pertahankan posisi tubuhmu dengan tenang (tuma'ninah).",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: baseSummary,
        };
      }
      return {
        verdict: "perlu_diperbaiki",
        title: "Perlu Diperbaiki",
        feedback: [
          "Tegakkan kembali punggungmu setelah rukuk hingga lurus berdiri.",
          "Tenangkan kedua tangan di sisi badan atau sesuai tuntunan yang dipelajari.",
        ],
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: [11, 12, 23, 24],
        metricsSummary: baseSummary,
      };
    }

    case "sujud": {
      const lowTorso = windowFrames.filter((e) => e.metrics.shouldersLowNearHips || e.metrics.torsoTiltDeg >= 85).length >= 3;
      const kneeling = avgKnee === null || avgKnee <= 130;
      const handsDown = m.leftWrist !== null && m.rightWrist !== null && m.leftWrist.y >= m.shoulderMid.y - 0.2;
      if (lowTorso && kneeling && handsDown) {
        return {
          verdict: "benar",
          title: "Bagus! Posisi Sujud Terdeteksi",
          feedback: [
            "Posisi sujudmu sudah terdeteksi dengan baik.",
            "Pastikan gerakanmu tenang (tuma'ninah) dan sesuai contoh yang dipelajari.",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: baseSummary,
        };
      }
      const fb = [
        kneeling ? "Lututmu sudah berada pada posisi menekuk." : "Turunkan tubuh hingga kedua lutut bertumpu di sajadah.",
        "Pastikan kepala menunduk hingga dahi menyentuh sajadah dan telapak tangan berada di lantai.",
      ];
      return {
        verdict: "perlu_diperbaiki",
        title: "Perlu Diperbaiki",
        feedback: fb,
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: [0, 11, 12, 15, 16],
        metricsSummary: baseSummary,
      };
    }

    case "duduk": {
      const uprightSeated = avgTilt <= 24;
      const legsFolded = m.hipsNearKnees && (avgKnee === null || avgKnee <= 125);
      const handsCalmOnThighs = !m.handsRaisedToHeadOrShoulder && !m.handsInChestArea;
      if (uprightSeated && legsFolded && handsCalmOnThighs) {
        return {
          verdict: "benar",
          title: "Bagus! Duduk di Antara Dua Sujud Sesuai",
          feedback: [
            "Bagus! Kamu sudah duduk tegak dan tenang di antara dua sujud.",
            "Pastikan kedua tangan berada santai di atas paha.",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: baseSummary,
        };
      }
      const fb: string[] = [];
      if (!legsFolded) fb.push("Duduklah di atas kaki yang terlipat dengan tenang.");
      if (!uprightSeated) fb.push("Tegakkan badanmu agar duduk tidak membungkuk.");
      if (!handsCalmOnThighs) fb.push("Letakkan kedua tangan dengan santai di atas paha.");
      return {
        verdict: "perlu_diperbaiki",
        title: "Perlu Diperbaiki",
        feedback: fb,
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: [23, 24, 25, 26],
        metricsSummary: baseSummary,
      };
    }

    case "tahiyat-awal":
    case "tahiyat-akhir": {
      const isAkhir = movement.id === "tahiyat-akhir";
      const uprightSeated = avgTilt <= (isAkhir ? 28 : 24);
      const legsFolded = m.hipsNearKnees && (avgKnee === null || avgKnee <= 125);
      const handOk = !m.handsRaisedToHeadOrShoulder && (m.rightHandForwardOverKnee || m.handsLowRelaxed);
      if (uprightSeated && legsFolded && handOk) {
        return {
          verdict: "benar",
          title: isAkhir ? "Bagus! Posisi Tahiyat Akhir Sesuai" : "Bagus! Posisi Tahiyat Awal Sesuai",
          feedback: [
            isAkhir
              ? "Bagus! Posisi duduk tawarruk pada tahiyat akhir sudah terdeteksi dengan baik."
              : "Bagus! Posisi duduk tahiyat awal sudah sesuai dengan tangan di atas paha/lutut.",
            "Catatan: arah jari telunjuk diperiksa bersama guru atau orang tua.",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: baseSummary,
        };
      }
      const fb: string[] = [];
      if (!legsFolded) fb.push(isAkhir ? "Duduklah dengan posisi tawarruk dan kaki terlipat." : "Duduklah dengan tenang di atas lipatan kaki.");
      if (!uprightSeated) fb.push("Tegakkan punggung agar posisi duduk tampak rapi.");
      if (!handOk) fb.push("Letakkan tangan kiri di paha kiri dan tangan kanan di atas paha/lutut kanan.");
      return {
        verdict: "perlu_diperbaiki",
        title: "Perlu Diperbaiki",
        feedback: fb,
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: [15, 16, 23, 24, 25, 26],
        metricsSummary: baseSummary,
      };
    }

    case "salam": {
      const uprightSeated = avgTilt <= 26;
      const turnedRight = salamState.turnedRight || m.headTurn === "right";
      const turnedLeft = salamState.turnedLeft || m.headTurn === "left";
      if (uprightSeated && turnedRight && turnedLeft) {
        return {
          verdict: "benar",
          title: "Bagus! Salam Kanan & Kiri Sesuai",
          feedback: [
            "Bagus sekali! Kamu sudah menoleh ke kanan dan ke kiri dengan tenang saat salam.",
          ],
          outOfFrame: false,
          confidenceScore: conf,
          detectedFrames: validEntries.length,
          issueLandmarks: [],
          metricsSummary: "Menoleh kanan ✓ · Menoleh kiri ✓",
          salamTurns: { right: true, left: true },
        };
      }
      const fb: string[] = [];
      if (!uprightSeated) fb.push("Jaga badan tetap duduk tegak saat mengucapkan salam.");
      if (!turnedRight && !turnedLeft) {
        fb.push("Palingkan kepala dengan jelas ke kanan terlebih dahulu, lalu ke kiri.");
      } else if (turnedRight && !turnedLeft) {
        fb.push("Bagus! Kepala sudah menoleh ke kanan. Sekarang palingkan kepala ke kiri.");
      } else {
        fb.push("Bagus! Kepala sudah menoleh ke kiri. Pastikan juga menoleh ke kanan lebih dulu.");
      }
      return {
        verdict: "perlu_diperbaiki",
        title: turnedRight || turnedLeft ? "Lanjutkan Salam Sisi Berikutnya" : "Perlu Diperbaiki",
        feedback: fb,
        outOfFrame: false,
        confidenceScore: conf,
        detectedFrames: validEntries.length,
        issueLandmarks: [0, 7, 8],
        metricsSummary: `Kanan: ${turnedRight ? "✓" : "Belum"} · Kiri: ${turnedLeft ? "✓" : "Belum"}`,
        salamTurns: { right: turnedRight, left: turnedLeft },
      };
    }

    default:
      return {
        verdict: "belum_terdeteksi",
        title: "Belum Terdeteksi",
        feedback: ["Posisikan tubuh di depan kamera."],
        outOfFrame: false,
        confidenceScore: 0,
        detectedFrames: validEntries.length,
        issueLandmarks: [],
        metricsSummary: baseSummary,
      };
  }
}

export type MovementReportEntry = {
  id: string;
  name: string;
  verdict: PoseVerdict;
  feedback: string[];
};

export type CameraSessionReport = {
  studentName: string;
  dateIso: string;
  dateLabel: string;
  totalChecked: number;
  recognizedCount: number;
  correctCount: number;
  needsImprovementCount: number;
  undetectedCount: number;
  accuracyPercent: number; // % of correct among recognized (excludes undetected!)
  items: MovementReportEntry[];
};

export function buildCameraSessionReport(
  studentName: string,
  results: Record<string, { verdict: PoseVerdict; feedback: string[] }>,
  date: Date = new Date(),
): CameraSessionReport {
  const items: MovementReportEntry[] = CAMERA_MOVEMENTS.map((m) => {
    const r = results[m.id];
    return {
      id: m.id,
      name: m.name,
      verdict: r?.verdict ?? "belum_terdeteksi",
      feedback: r?.feedback ?? ["Gerakan belum diperiksa pada sesi ini."],
    };
  });

  const correctCount = items.filter((i) => i.verdict === "benar").length;
  const needsImprovementCount = items.filter((i) => i.verdict === "perlu_diperbaiki").length;
  const undetectedCount = items.filter((i) => i.verdict === "belum_terdeteksi").length;
  const recognizedCount = correctCount + needsImprovementCount;
  // Never count undetected movements as student errors
  const accuracyPercent =
    recognizedCount > 0 ? Math.round((correctCount / recognizedCount) * 100) : 0;

  return {
    studentName: studentName.trim() || "Siswa",
    dateIso: date.toISOString(),
    dateLabel: date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    totalChecked: CAMERA_MOVEMENTS.length,
    recognizedCount,
    correctCount,
    needsImprovementCount,
    undetectedCount,
    accuracyPercent,
    items,
  };
}

export function cameraErrorMessage(error: unknown): string {
  const name = error && typeof error === "object" && "name" in error ? String(error.name) : "";
  if (name === "IframePermissionError") {
    return "Kamera tidak dapat dibuka di dalam bingkai pratinjau. Buka halaman kamera langsung di tab browser baru (Chrome/Safari), lalu pilih Izinkan Kamera.";
  }
  if (name === "InAppBrowserError") {
    return "Link dibuka dari browser dalam aplikasi (seperti WhatsApp/Instagram) yang membatasi kamera. Ketuk menu titik tiga (⋮) atau ikon browser lalu pilih 'Buka di Chrome' atau 'Buka di Safari'.";
  }
  if (name === "CameraUnavailableError") {
    return "Browser atau perangkat ini belum mendukung akses kamera. Gunakan Google Chrome (Android) atau Safari (iPhone) versi terbaru.";
  }
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Izin kamera ditolak. Ketuk ikon gembok atau kamera di bilah alamat browser, pilih Izinkan Kamera, lalu tekan Coba Kembali.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "Kamera tidak ditemukan. Pastikan kamera perangkat aktif dan tidak diblokir, lalu coba kembali.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "Kamera sedang dipakai aplikasi lain atau butuh waktu sejenak untuk beralih. Tutup aplikasi kamera lain lalu tekan Coba Kembali.";
  }
  if (name === "OverconstrainedError") {
    return "Mode kamera yang dipilih tidak didukung perangkat ini. Coba ganti kamera depan/belakang atau ulangi.";
  }
  if (name === "SecurityError") {
    return "Kamera memerlukan halaman aman (HTTPS). Buka aplikasi melalui alamat HTTPS di Chrome/Safari dan coba kembali.";
  }
  return "Kamera atau deteksi tubuh belum dapat dijalankan. Periksa izin kamera dan koneksi internet untuk memuat model AI, lalu coba kembali.";
}