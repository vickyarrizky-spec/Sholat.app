import { describe, expect, it } from "vitest";
import {
  assessPrayerMovement,
  buildCameraSessionReport,
  CAMERA_MOVEMENTS,
  cameraErrorMessage,
  computePoseMetrics,
  evaluateTracking,
  type BodyLandmark,
  type FrameHistoryEntry,
} from "./camera-practice";

function makeBlankPose(x = 0.5, y = 0.5, visibility = 1): BodyLandmark[] {
  return Array.from({ length: 33 }, () => ({ x, y, z: 0, visibility }));
}

function makeStandingPose(): BodyLandmark[] {
  const lm = makeBlankPose();
  lm[0] = { x: 0.5, y: 0.16, z: 0, visibility: 1 };
  lm[7] = { x: 0.53, y: 0.16, z: 0, visibility: 1 };
  lm[8] = { x: 0.47, y: 0.16, z: 0, visibility: 1 };
  lm[11] = { x: 0.56, y: 0.28, z: 0, visibility: 1 };
  lm[12] = { x: 0.44, y: 0.28, z: 0, visibility: 1 };
  lm[13] = { x: 0.58, y: 0.4, z: 0, visibility: 1 };
  lm[14] = { x: 0.42, y: 0.4, z: 0, visibility: 1 };
  lm[15] = { x: 0.58, y: 0.52, z: 0, visibility: 1 };
  lm[16] = { x: 0.42, y: 0.52, z: 0, visibility: 1 };
  lm[23] = { x: 0.54, y: 0.52, z: 0, visibility: 1 };
  lm[24] = { x: 0.46, y: 0.52, z: 0, visibility: 1 };
  lm[25] = { x: 0.54, y: 0.72, z: 0, visibility: 1 };
  lm[26] = { x: 0.46, y: 0.72, z: 0, visibility: 1 };
  lm[27] = { x: 0.54, y: 0.9, z: 0, visibility: 1 };
  lm[28] = { x: 0.46, y: 0.9, z: 0, visibility: 1 };
  return lm;
}

function makeTakbirPose(): BodyLandmark[] {
  const lm = makeStandingPose();
  lm[13] = { x: 0.62, y: 0.31, z: 0, visibility: 1 };
  lm[14] = { x: 0.38, y: 0.31, z: 0, visibility: 1 };
  lm[15] = { x: 0.58, y: 0.19, z: 0, visibility: 1 };
  lm[16] = { x: 0.42, y: 0.19, z: 0, visibility: 1 };
  return lm;
}

function makeSedekapPose(): BodyLandmark[] {
  const lm = makeStandingPose();
  lm[13] = { x: 0.59, y: 0.38, z: 0, visibility: 1 };
  lm[14] = { x: 0.41, y: 0.38, z: 0, visibility: 1 };
  lm[15] = { x: 0.51, y: 0.39, z: 0, visibility: 1 };
  lm[16] = { x: 0.49, y: 0.38, z: 0, visibility: 1 };
  return lm;
}

function makeRukukPose(): BodyLandmark[] {
  const lm = makeStandingPose();
  // Side view facing left: head & shoulders level horizontally with hips, legs vertical, hands on knees
  lm[0] = { x: 0.25, y: 0.5, z: 0, visibility: 1 };
  lm[11] = { x: 0.34, y: 0.5, z: 0, visibility: 1 };
  lm[12] = { x: 0.34, y: 0.51, z: 0, visibility: 1 };
  lm[23] = { x: 0.58, y: 0.51, z: 0, visibility: 1 };
  lm[24] = { x: 0.58, y: 0.51, z: 0, visibility: 1 };
  lm[25] = { x: 0.56, y: 0.72, z: 0, visibility: 1 };
  lm[26] = { x: 0.56, y: 0.72, z: 0, visibility: 1 };
  lm[27] = { x: 0.56, y: 0.91, z: 0, visibility: 1 };
  lm[28] = { x: 0.56, y: 0.91, z: 0, visibility: 1 };
  lm[13] = { x: 0.4, y: 0.61, z: 0, visibility: 1 };
  lm[14] = { x: 0.4, y: 0.61, z: 0, visibility: 1 };
  lm[15] = { x: 0.53, y: 0.71, z: 0, visibility: 1 };
  lm[16] = { x: 0.53, y: 0.71, z: 0, visibility: 1 };
  return lm;
}

function makeSujudPose(): BodyLandmark[] {
  const lm = makeStandingPose();
  lm[0] = { x: 0.26, y: 0.85, z: 0, visibility: 1 };
  lm[11] = { x: 0.35, y: 0.78, z: 0, visibility: 1 };
  lm[12] = { x: 0.35, y: 0.79, z: 0, visibility: 1 };
  lm[15] = { x: 0.28, y: 0.88, z: 0, visibility: 1 };
  lm[16] = { x: 0.28, y: 0.88, z: 0, visibility: 1 };
  lm[23] = { x: 0.58, y: 0.64, z: 0, visibility: 1 };
  lm[24] = { x: 0.58, y: 0.65, z: 0, visibility: 1 };
  lm[25] = { x: 0.54, y: 0.86, z: 0, visibility: 1 };
  lm[26] = { x: 0.54, y: 0.86, z: 0, visibility: 1 };
  lm[27] = { x: 0.74, y: 0.86, z: 0, visibility: 1 };
  lm[28] = { x: 0.74, y: 0.86, z: 0, visibility: 1 };
  return lm;
}

function makeSeatedPose(rightPointing = false): BodyLandmark[] {
  const lm = makeStandingPose();
  lm[0] = { x: 0.5, y: 0.38, z: 0, visibility: 1 };
  lm[7] = { x: 0.54, y: 0.38, z: 0, visibility: 1 };
  lm[8] = { x: 0.46, y: 0.38, z: 0, visibility: 1 };
  lm[11] = { x: 0.57, y: 0.49, z: 0, visibility: 1 };
  lm[12] = { x: 0.43, y: 0.49, z: 0, visibility: 1 };
  lm[23] = { x: 0.55, y: 0.73, z: 0, visibility: 1 };
  lm[24] = { x: 0.45, y: 0.73, z: 0, visibility: 1 };
  lm[25] = { x: 0.56, y: 0.82, z: 0, visibility: 1 };
  lm[26] = { x: 0.44, y: 0.82, z: 0, visibility: 1 };
  lm[27] = { x: 0.68, y: 0.84, z: 0, visibility: 1 };
  lm[28] = { x: 0.32, y: 0.84, z: 0, visibility: 1 };
  lm[15] = { x: 0.56, y: 0.76, z: 0, visibility: 1 };
  lm[16] = rightPointing
    ? { x: 0.44, y: 0.74, z: 0, visibility: 1 }
    : { x: 0.44, y: 0.76, z: 0, visibility: 1 };
  return lm;
}

function repeatFrames(lm: BodyLandmark[], count = 5): FrameHistoryEntry[] {
  const metrics = computePoseMetrics(lm);
  return Array.from({ length: count }, () => ({ landmarks: lm, metrics }));
}

const byId = (id: string) => {
  const m = CAMERA_MOVEMENTS.find((x) => x.id === id);
  if (!m) throw new Error(`Missing movement ${id}`);
  return m;
};

describe("camera practice evaluation", () => {
  it("includes the ten requested movements", () => {
    expect(CAMERA_MOVEMENTS.map((m) => m.id)).toEqual([
      "berdiri",
      "takbir",
      "sedekap",
      "rukuk",
      "iktidal",
      "sujud",
      "duduk",
      "tahiyat-awal",
      "tahiyat-akhir",
      "salam",
    ]);
  });

  it("does not grade prayer correctness in readiness-only evaluateTracking", () => {
    const movement = CAMERA_MOVEMENTS[0]!;
    const points = makeBlankPose();
    expect(evaluateTracking(movement, points)).toMatchObject({
      status: "ready",
      visibleCount: 8,
      totalCount: 8,
      movementVerdict: "not-assessed",
    });
    points[27] = { x: 0.5, y: 1.2, z: 0, visibility: 1 };
    expect(evaluateTracking(movement, points)).toMatchObject({
      status: "partial",
      visibleCount: 7,
      missingLandmarks: [27],
    });
    expect(evaluateTracking(movement, [])).toMatchObject({ status: "searching", visibleCount: 0 });
  });

  it("never grades BENAR when fewer than 4 stable frames or landmarks are out of frame", () => {
    const berdiri = byId("berdiri");
    expect(assessPrayerMovement(berdiri, []).verdict).toBe("belum_terdeteksi");
    expect(assessPrayerMovement(berdiri, repeatFrames(makeStandingPose(), 2)).verdict).toBe(
      "belum_terdeteksi",
    );

    const clipped = makeStandingPose();
    clipped[0] = { x: 0.5, y: 0.01, z: 0, visibility: 1 };
    const res = assessPrayerMovement(berdiri, repeatFrames(clipped, 5));
    expect(res.verdict).toBe("belum_terdeteksi");
    expect(res.outOfFrame).toBe(true);
  });

  it("correctly evaluates standing, takbir, sedekap, rukuk, iktidal, and sujud", () => {
    expect(assessPrayerMovement(byId("berdiri"), repeatFrames(makeStandingPose())).verdict).toBe("benar");
    expect(assessPrayerMovement(byId("takbir"), repeatFrames(makeTakbirPose())).verdict).toBe("benar");
    expect(assessPrayerMovement(byId("takbir"), repeatFrames(makeStandingPose())).verdict).toBe(
      "perlu_diperbaiki",
    );
    expect(assessPrayerMovement(byId("sedekap"), repeatFrames(makeSedekapPose())).verdict).toBe("benar");
    expect(assessPrayerMovement(byId("rukuk"), repeatFrames(makeRukukPose())).verdict).toBe("benar");
    expect(assessPrayerMovement(byId("iktidal"), repeatFrames(makeStandingPose())).verdict).toBe("benar");
    expect(assessPrayerMovement(byId("sujud"), repeatFrames(makeSujudPose())).verdict).toBe("benar");
  });

  it("distinguishes seated poses from standing and verifies salam right + left turns", () => {
    expect(assessPrayerMovement(byId("duduk"), repeatFrames(makeStandingPose())).verdict).toBe(
      "perlu_diperbaiki",
    );
    expect(assessPrayerMovement(byId("duduk"), repeatFrames(makeSeatedPose())).verdict).toBe("benar");
    expect(assessPrayerMovement(byId("tahiyat-awal"), repeatFrames(makeSeatedPose(true))).verdict).toBe(
      "benar",
    );
    expect(assessPrayerMovement(byId("tahiyat-akhir"), repeatFrames(makeSeatedPose(true))).verdict).toBe(
      "benar",
    );

    const salamFrames = repeatFrames(makeSeatedPose());
    expect(
      assessPrayerMovement(byId("salam"), salamFrames, { turnedRight: true, turnedLeft: false }).verdict,
    ).toBe("perlu_diperbaiki");
    expect(
      assessPrayerMovement(byId("salam"), salamFrames, { turnedRight: true, turnedLeft: true }).verdict,
    ).toBe("benar");
  });

  it("builds honest session report excluding undetected movements from error rate", () => {
    const report = buildCameraSessionReport("Ahmad", {
      berdiri: { verdict: "benar", feedback: ["Bagus"] },
      takbir: { verdict: "benar", feedback: ["Bagus"] },
      sedekap: { verdict: "benar", feedback: ["Bagus"] },
      rukuk: { verdict: "benar", feedback: ["Bagus"] },
      iktidal: { verdict: "perlu_diperbaiki", feedback: ["Perbaiki"] },
    });
    expect(report.studentName).toBe("Ahmad");
    expect(report.totalChecked).toBe(10);
    expect(report.recognizedCount).toBe(5);
    expect(report.correctCount).toBe(4);
    expect(report.needsImprovementCount).toBe(1);
    expect(report.undetectedCount).toBe(5);
    expect(report.accuracyPercent).toBe(80);
  });

  it("provides a retry explanation for denied camera permission", () => {
    expect(cameraErrorMessage({ name: "NotAllowedError" })).toContain("Izin kamera ditolak");
    expect(cameraErrorMessage({ name: "NotAllowedError" })).toContain("Coba Kembali");
  });
});