import * as THREE from "three";
import type { PoseKey } from "@/lib/salat-data";
import { BONE_ORDER, type BoneName } from "./skinnedGeometry";

type Vec3Tuple = [number, number, number];

type BonePose = Partial<Record<BoneName, Vec3Tuple>> & {
  hipsPos: Vec3Tuple;
};

const STAND_POSE: BonePose = {
  hipsPos: [0, 0.532, 0],
  Hips: [0, 0, 0],
  Spine: [0.02, 0, 0],
  Chest: [-0.02, 0, 0],
  Neck: [0.05, 0, 0],
  Head: [0.06, 0, 0],
  UpperArmL: [0.05, 0, 0.07],
  ForeArmL: [-0.15, -0.06, 0],
  HandL: [0, 0, -0.06],
  UpperArmR: [0.05, 0, -0.07],
  ForeArmR: [-0.15, 0.06, 0],
  HandR: [0, 0, 0.06],
  IndexFingerR: [0.05, 0, 0],
  CurlFingersR: [0, 0, 0.22],
  ThighL: [0, 0, 0],
  ShinL: [0, 0, 0],
  FootL: [0, 0, 0],
  ThighR: [0, 0, 0],
  ShinR: [0, 0, 0],
  FootR: [0, 0, 0],
};

const TAKBIR_POSE: BonePose = {
  ...STAND_POSE,
  Neck: [0.03, 0, 0],
  Head: [0.04, 0, 0],
  UpperArmL: [-0.68, -0.15, 0.42],
  ForeArmL: [-1.72, 0.35, -0.06],
  HandL: [0.12, 1.05, 0],
  UpperArmR: [-0.68, 0.15, -0.42],
  ForeArmR: [-1.72, -0.35, 0.06],
  HandR: [0.12, -1.05, 0],
  CurlFingersR: [0, 0, 0.06],
  IndexFingerR: [0.02, 0, 0],
};

const SEDEKAP_POSE: BonePose = {
  ...STAND_POSE,
  Neck: [0.11, 0, 0],
  Head: [0.16, 0, 0],
  // Left hand beneath
  UpperArmL: [-0.34, -0.36, 0.22],
  ForeArmL: [-1.42, -0.52, -0.36],
  HandL: [-0.08, -0.25, 0.12],
  // Right hand placed gracefully over left wrist/hand
  UpperArmR: [-0.42, 0.4, -0.22],
  ForeArmR: [-1.48, 0.56, 0.38],
  HandR: [0.04, 0.25, -0.16],
  CurlFingersR: [0, 0, 0.32],
};

const RUKUK_POSE: BonePose = {
  hipsPos: [0, 0.515, -0.04],
  Hips: [0.85, 0, 0],
  Spine: [0.42, 0, 0],
  Chest: [0.28, 0, 0],
  Neck: [-0.16, 0, 0],
  Head: [-0.12, 0, 0],
  UpperArmL: [-1.62, 0, -0.12],
  ForeArmL: [-0.18, -0.4, 0.08],
  HandL: [0.18, -0.85, 0.05],
  UpperArmR: [-1.62, 0, 0.12],
  ForeArmR: [-0.18, 0.4, -0.08],
  HandR: [0.18, 0.85, -0.05],
  IndexFingerR: [-0.08, 0, 0.1],
  CurlFingersR: [0, 0, 0.35],
  // Counter-rotate thighs against Hips.x (+0.85) so legs stay vertical
  ThighL: [-0.8, 0, 0],
  ShinL: [0.04, 0, 0],
  FootL: [-0.08, 0, 0],
  ThighR: [-0.8, 0, 0],
  ShinR: [0.04, 0, 0],
  FootR: [-0.08, 0, 0],
};

const SUJUD_POSE: BonePose = {
  hipsPos: [0, 0.275, -0.22],
  Hips: [1.22, 0, 0],
  Spine: [0.36, 0, 0],
  Chest: [0.32, 0, 0],
  Neck: [-0.2, 0, 0],
  Head: [-0.2, 0, 0],
  UpperArmL: [-1.52, -0.15, 0.44],
  ForeArmL: [-1.18, -1.25, -0.34],
  HandL: [-0.72, 0, 0],
  UpperArmR: [-1.52, 0.15, -0.44],
  ForeArmR: [-1.18, 1.25, 0.34],
  HandR: [-0.72, 0, 0],
  IndexFingerR: [0.04, 0, 0],
  CurlFingersR: [0, 0, 0.06],
  ThighL: [-1.75, 0, 0.04],
  ShinL: [2.04, 0, 0],
  FootL: [-1.15, 0, 0],
  ThighR: [-1.75, 0, -0.04],
  ShinR: [2.04, 0, 0],
  FootR: [-1.15, 0, 0],
};

const DUDUK_POSE: BonePose = {
  hipsPos: [0, 0.148, -0.07],
  Hips: [0.04, 0, 0],
  Spine: [-0.02, 0, 0],
  Chest: [0, 0, 0],
  Neck: [0.08, 0, 0],
  Head: [0.12, 0, 0],
  UpperArmL: [-0.32, 0, 0.1],
  ForeArmL: [-0.94, -1.25, 0.04],
  HandL: [-0.22, 0, 0],
  UpperArmR: [-0.32, 0, -0.1],
  ForeArmR: [-0.94, 1.25, -0.04],
  HandR: [-0.22, 0, 0],
  IndexFingerR: [0.04, 0, 0.08],
  CurlFingersR: [0, 0, 0.18],
  ThighL: [-1.25, 0, 0.07],
  ShinL: [2.76, 0, 0],
  FootL: [0.95, 0, 0],
  ThighR: [-1.25, 0, -0.07],
  ShinR: [2.76, 0, 0],
  FootR: [0.95, 0, 0],
};

const TASYAHUD_POSE: BonePose = {
  ...DUDUK_POSE,
  ForeArmR: [-1.05, 1.05, -0.04],
  HandR: [-0.15, 0, 0],
  // Index extended forward/up, other fingers curled inward toward palm (+Z rotation)
  IndexFingerR: [0.14, 0, -0.1],
  CurlFingersR: [0, 0, 1.48],
};

const SALAM_R_POSE: BonePose = {
  ...DUDUK_POSE,
  Neck: [0.06, -0.38, 0],
  Head: [0.08, -0.62, 0],
};

const SALAM_L_POSE: BonePose = {
  ...DUDUK_POSE,
  Neck: [0.06, 0.38, 0],
  Head: [0.08, 0.62, 0],
};

export type ClipName =
  | "Berdiri"
  | "Takbir"
  | "Sedekap"
  | "Rukuk"
  | "Iktidal"
  | "Sujud"
  | "Duduk"
  | "Tasyahud"
  | "SalamKanan"
  | "SalamKiri";

const CLIP_POSE_MAP: Record<ClipName, BonePose> = {
  Berdiri: STAND_POSE,
  Takbir: TAKBIR_POSE,
  Sedekap: SEDEKAP_POSE,
  Rukuk: RUKUK_POSE,
  Iktidal: STAND_POSE,
  Sujud: SUJUD_POSE,
  Duduk: DUDUK_POSE,
  Tasyahud: TASYAHUD_POSE,
  SalamKanan: SALAM_R_POSE,
  SalamKiri: SALAM_L_POSE,
};

export function poseKeyToClipName(pose: PoseKey, pointing?: boolean): ClipName {
  if (pose === "duduk" && pointing) return "Tasyahud";
  switch (pose) {
    case "stand":
      return "Berdiri";
    case "takbir":
      return "Takbir";
    case "sedekap":
      return "Sedekap";
    case "rukuk":
      return "Rukuk";
    case "iktidal":
      return "Iktidal";
    case "sujud":
      return "Sujud";
    case "duduk":
      return "Duduk";
    case "salamR":
      return "SalamKanan";
    case "salamL":
      return "SalamKiri";
  }
}

function buildClip(name: ClipName, pose: BonePose): THREE.AnimationClip {
  const tracks: THREE.KeyframeTrack[] = [];
  const times = [0, 1];
  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();

  const [hx, hy, hz] = pose.hipsPos;
  tracks.push(new THREE.VectorKeyframeTrack("Hips.position", times, [hx, hy, hz, hx, hy, hz]));

  for (const boneName of BONE_ORDER) {
    const rot = pose[boneName] ?? [0, 0, 0];
    euler.set(rot[0], rot[1], rot[2], "XYZ");
    quat.setFromEuler(euler);
    const q = [quat.x, quat.y, quat.z, quat.w, quat.x, quat.y, quat.z, quat.w];
    tracks.push(new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, q));
  }

  return new THREE.AnimationClip(name, 1, tracks);
}

export function createPrayerAnimationClips(): Record<ClipName, THREE.AnimationClip> {
  const clips = {} as Record<ClipName, THREE.AnimationClip>;
  (Object.keys(CLIP_POSE_MAP) as ClipName[]).forEach((name) => {
    clips[name] = buildClip(name, CLIP_POSE_MAP[name]);
  });
  return clips;
}
