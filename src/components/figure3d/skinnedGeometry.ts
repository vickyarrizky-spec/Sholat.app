import * as THREE from "three";

export type BoneName =
  | "Hips"
  | "Spine"
  | "Chest"
  | "Neck"
  | "Head"
  | "UpperArmL"
  | "ForeArmL"
  | "HandL"
  | "UpperArmR"
  | "ForeArmR"
  | "HandR"
  | "IndexFingerR"
  | "CurlFingersR"
  | "ThighL"
  | "ShinL"
  | "FootL"
  | "ThighR"
  | "ShinR"
  | "FootR";

export const BONE_ORDER: BoneName[] = [
  "Hips",
  "Spine",
  "Chest",
  "Neck",
  "Head",
  "UpperArmL",
  "ForeArmL",
  "HandL",
  "UpperArmR",
  "ForeArmR",
  "HandR",
  "IndexFingerR",
  "CurlFingersR",
  "ThighL",
  "ShinL",
  "FootL",
  "ThighR",
  "ShinR",
  "FootR",
];

const BONE_INDEX: Record<BoneName, number> = BONE_ORDER.reduce(
  (acc, name, idx) => {
    acc[name] = idx;
    return acc;
  },
  {} as Record<BoneName, number>,
);

export type SkeletonRig = {
  rootBone: THREE.Bone;
  bones: Record<BoneName, THREE.Bone>;
  boneList: THREE.Bone[];
  skeleton: THREE.Skeleton;
};

export function createCharacterSkeleton(): SkeletonRig {
  const mk = (name: BoneName, parent: THREE.Bone | null, pos: [number, number, number]): THREE.Bone => {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(pos[0], pos[1], pos[2]);
    if (parent) parent.add(b);
    return b;
  };

  // Standing bind pose for an ~8-year-old child (~1.28m tall) with soles at y = 0, facing +Z
  const Hips = mk("Hips", null, [0, 0.52, 0]);
  const Spine = mk("Spine", Hips, [0, 0.11, 0]);
  const Chest = mk("Chest", Spine, [0, 0.145, 0]);
  const Neck = mk("Neck", Chest, [0, 0.15, 0]);
  const Head = mk("Head", Neck, [0, 0.065, 0]);

  const UpperArmL = mk("UpperArmL", Chest, [0.152, 0.105, 0]);
  const ForeArmL = mk("ForeArmL", UpperArmL, [0, -0.2, 0]);
  const HandL = mk("HandL", ForeArmL, [0, -0.18, 0]);

  const UpperArmR = mk("UpperArmR", Chest, [-0.152, 0.105, 0]);
  const ForeArmR = mk("ForeArmR", UpperArmR, [0, -0.2, 0]);
  const HandR = mk("HandR", ForeArmR, [0, -0.18, 0]);
  const IndexFingerR = mk("IndexFingerR", HandR, [0, -0.056, 0.017]);
  const CurlFingersR = mk("CurlFingersR", HandR, [0, -0.056, -0.004]);

  const ThighL = mk("ThighL", Hips, [0.072, -0.02, 0]);
  const ShinL = mk("ShinL", ThighL, [0, -0.23, 0]);
  const FootL = mk("FootL", ShinL, [0, -0.23, 0]);

  const ThighR = mk("ThighR", Hips, [-0.072, -0.02, 0]);
  const ShinR = mk("ShinR", ThighR, [0, -0.23, 0]);
  const FootR = mk("FootR", ShinR, [0, -0.23, 0]);

  const bones: Record<BoneName, THREE.Bone> = {
    Hips,
    Spine,
    Chest,
    Neck,
    Head,
    UpperArmL,
    ForeArmL,
    HandL,
    UpperArmR,
    ForeArmR,
    HandR,
    IndexFingerR,
    CurlFingersR,
    ThighL,
    ShinL,
    FootL,
    ThighR,
    ShinR,
    FootR,
  };

  Hips.updateMatrixWorld(true);
  const boneList = BONE_ORDER.map((n) => bones[n]);
  const skeleton = new THREE.Skeleton(boneList);

  return { rootBone: Hips, bones, boneList, skeleton };
}

export type WeightPair = [BoneName, number];

type RingDef = {
  cx: number;
  cy: number;
  cz: number;
  rx: number;
  rz: number;
  v: number;
  weights: WeightPair[] | ((theta: number, x: number, z: number) => WeightPair[]);
  radialMod?: ((theta: number) => number) | undefined;
  groupIndex?: number | undefined;
};

function normalizeWeights(pairs: WeightPair[]): { indices: [number, number, number, number]; weights: [number, number, number, number] } {
  const sorted = [...pairs].filter((p) => p[1] > 0.0001).sort((a, b) => b[1] - a[1]).slice(0, 4);
  let sum = sorted.reduce((s, p) => s + p[1], 0);
  if (sum <= 0) sum = 1;
  const indices: [number, number, number, number] = [0, 0, 0, 0];
  const weights: [number, number, number, number] = [0, 0, 0, 0];
  for (let i = 0; i < sorted.length; i++) {
    const entry = sorted[i];
    if (!entry) continue;
    indices[i] = BONE_INDEX[entry[0]];
    weights[i] = entry[1] / sum;
  }
  return { indices, weights };
}

/**
 * Lofts a closed tube along bottom-to-top rings with per-vertex bone skinning and optional material groups.
 */
function loftSkinnedRings(rings: RingDef[], radialSegments = 32, capBottom = false, capTop = false): THREE.BufferGeometry {
  const cols = radialSegments + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r]!;
    for (let s = 0; s <= radialSegments; s++) {
      const u = s / radialSegments;
      const theta = u * Math.PI * 2;
      const mod = ring.radialMod ? ring.radialMod(theta) : 1;
      const x = ring.cx + Math.sin(theta) * ring.rx * mod;
      const z = ring.cz - Math.cos(theta) * ring.rz * mod;
      positions.push(x, ring.cy, z);
      uvs.push(u, ring.v);

      const wRaw = typeof ring.weights === "function" ? ring.weights(theta, x, z) : ring.weights;
      const nw = normalizeWeights(wRaw);
      skinIndices.push(nw.indices[0], nw.indices[1], nw.indices[2], nw.indices[3]);
      skinWeights.push(nw.weights[0], nw.weights[1], nw.weights[2], nw.weights[3]);
    }
  }

  const geo = new THREE.BufferGeometry();

  let currentGroup = rings[0]?.groupIndex ?? 0;
  let groupStart = 0;

  for (let r = 0; r < rings.length - 1; r++) {
    const grp = rings[r]?.groupIndex ?? 0;
    if (grp !== currentGroup) {
      geo.addGroup(groupStart, indices.length - groupStart, currentGroup);
      currentGroup = grp;
      groupStart = indices.length;
    }
    const row0 = r * cols;
    const row1 = (r + 1) * cols;
    for (let s = 0; s < radialSegments; s++) {
      const a = row0 + s;
      const b = row0 + s + 1;
      const c = row1 + s + 1;
      const d = row1 + s;
      indices.push(a, d, c, a, c, b);
    }
  }
  geo.addGroup(groupStart, indices.length - groupStart, currentGroup);

  if (capBottom && rings.length > 0) {
    const ring0 = rings[0]!;
    const centerIdx = positions.length / 3;
    positions.push(ring0.cx, ring0.cy, ring0.cz);
    uvs.push(0.5, ring0.v);
    const wRaw = typeof ring0.weights === "function" ? ring0.weights(0, ring0.cx, ring0.cz) : ring0.weights;
    const nw = normalizeWeights(wRaw);
    skinIndices.push(...nw.indices);
    skinWeights.push(...nw.weights);
    const capStart = indices.length;
    for (let s = 0; s < radialSegments; s++) {
      indices.push(centerIdx, s, s + 1);
    }
    geo.addGroup(capStart, indices.length - capStart, ring0.groupIndex ?? 0);
  }

  if (capTop && rings.length > 0) {
    const last = rings[rings.length - 1]!;
    const row = (rings.length - 1) * cols;
    const centerIdx = positions.length / 3;
    positions.push(last.cx, last.cy, last.cz);
    uvs.push(0.5, last.v);
    const wRaw = typeof last.weights === "function" ? last.weights(0, last.cx, last.cz) : last.weights;
    const nw = normalizeWeights(wRaw);
    skinIndices.push(...nw.indices);
    skinWeights.push(...nw.weights);
    const capStart = indices.length;
    for (let s = 0; s < radialSegments; s++) {
      indices.push(centerIdx, row + s + 1, row + s);
    }
    geo.addGroup(capStart, indices.length - capStart, last.groupIndex ?? 0);
  }

  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createBoyTorsoGeometry(): THREE.BufferGeometry {
  // Tailored 8-year-old Indonesian child baju koko: natural shoulder taper, organic fabric pleats, clean clearance over sarung
  const rings: RingDef[] = [
    {
      cx: 0,
      cy: 0.422,
      cz: 0,
      rx: 0.166,
      rz: 0.125,
      v: 0.145,
      weights: [["Hips", 0.92], ["Spine", 0.08]],
      radialMod: (t) => 1 + 0.018 * Math.sin(t * 7) + 0.008 * Math.cos(t * 3),
    },
    {
      cx: 0,
      cy: 0.468,
      cz: 0,
      rx: 0.158,
      rz: 0.12,
      v: 0.24,
      weights: [["Hips", 0.72], ["Spine", 0.28]],
      radialMod: (t) => 1 + 0.012 * Math.sin(t * 7),
    },
    { cx: 0, cy: 0.525, cz: 0, rx: 0.148, rz: 0.114, v: 0.35, weights: [["Hips", 0.42], ["Spine", 0.58]] },
    { cx: 0, cy: 0.59, cz: 0.002, rx: 0.142, rz: 0.11, v: 0.47, weights: [["Hips", 0.12], ["Spine", 0.72], ["Chest", 0.16]] },
    { cx: 0, cy: 0.67, cz: 0.004, rx: 0.147, rz: 0.113, v: 0.6, weights: [["Spine", 0.38], ["Chest", 0.62]] },
    { cx: 0, cy: 0.76, cz: 0.006, rx: 0.155, rz: 0.115, v: 0.73, weights: [["Spine", 0.12], ["Chest", 0.88]] },
    { cx: 0, cy: 0.84, cz: 0.005, rx: 0.16, rz: 0.112, v: 0.83, weights: [["Chest", 1.0]] },
    { cx: 0, cy: 0.892, cz: 0.003, rx: 0.145, rz: 0.098, v: 0.89, weights: [["Chest", 1.0]] },
    { cx: 0, cy: 0.916, cz: 0.002, rx: 0.075, rz: 0.072, v: 0.92, weights: [["Chest", 0.85], ["Neck", 0.15]] },
    // Crisp Mandarin stand collar
    { cx: 0, cy: 0.924, cz: 0.002, rx: 0.062, rz: 0.062, v: 0.94, weights: [["Chest", 0.7], ["Neck", 0.3]] },
    { cx: 0, cy: 0.958, cz: 0.002, rx: 0.058, rz: 0.058, v: 0.97, weights: [["Chest", 0.45], ["Neck", 0.55]] },
  ];
  return loftSkinnedRings(rings, 36, true, true);
}

export function createBoyArmGeometry(side: 1 | -1): THREE.BufferGeometry {
  // Long-sleeve baju koko: side = +1 Left (+X), side = -1 Right (-X)
  // groupIndex 1 = bare wrist skin, groupIndex 2 = embroidered wrist cuff, groupIndex 0 = long white cotton sleeve
  const sx = side * 0.152;
  const upper: BoneName = side === 1 ? "UpperArmL" : "UpperArmR";
  const fore: BoneName = side === 1 ? "ForeArmL" : "ForeArmR";
  const hand: BoneName = side === 1 ? "HandL" : "HandR";

  const rings: RingDef[] = [
    // Subtle bare wrist peeking beneath sleeve cuff (groupIndex 1 -> skinMat)
    { cx: sx, cy: 0.488, cz: 0, rx: 0.021, rz: 0.02, v: 0.1, weights: [[fore, 0.25], [hand, 0.75]], groupIndex: 1 },
    // Cuff bottom inner edge -> embroidered cuff (groupIndex 2 -> cuffMat)
    { cx: sx, cy: 0.504, cz: 0, rx: 0.023, rz: 0.021, v: 0.01, weights: [[fore, 0.72], [hand, 0.28]], groupIndex: 2 },
    { cx: sx, cy: 0.505, cz: 0, rx: 0.033, rz: 0.031, v: 0.04, weights: [[fore, 0.82], [hand, 0.18]], groupIndex: 2 },
    { cx: sx, cy: 0.534, cz: 0, rx: 0.035, rz: 0.033, v: 0.96, weights: [[fore, 0.92], [hand, 0.08]], groupIndex: 0 },
    // Tailored long cotton sleeve along forearm, elbow crease & upper arm (groupIndex 0 -> bajuPlainMat)
    {
      cx: sx,
      cy: 0.58,
      cz: 0,
      rx: 0.038,
      rz: 0.036,
      v: 0.2,
      weights: [[fore, 0.96], [hand, 0.04]],
      radialMod: (t) => 1 + 0.03 * Math.sin(t * 5),
      groupIndex: 0,
    },
    {
      cx: sx,
      cy: 0.635,
      cz: 0,
      rx: 0.042,
      rz: 0.04,
      v: 0.38,
      weights: [[upper, 0.18], [fore, 0.82]],
      radialMod: (t) => 1 + 0.025 * Math.cos(t * 4),
      groupIndex: 0,
    },
    {
      cx: sx,
      cy: 0.682,
      cz: -0.002,
      rx: 0.044,
      rz: 0.042,
      v: 0.52,
      weights: [[upper, 0.5], [fore, 0.5]],
      groupIndex: 0,
    },
    {
      cx: sx,
      cy: 0.73,
      cz: 0,
      rx: 0.046,
      rz: 0.044,
      v: 0.65,
      weights: [[upper, 0.85], [fore, 0.15]],
      radialMod: (t) => 1 + 0.022 * Math.sin(t * 5),
      groupIndex: 0,
    },
    { cx: sx, cy: 0.795, cz: 0, rx: 0.049, rz: 0.047, v: 0.8, weights: [[upper, 0.94], ["Chest", 0.06]], groupIndex: 0 },
    { cx: sx * 0.95, cy: 0.858, cz: 0, rx: 0.051, rz: 0.049, v: 0.91, weights: [[upper, 0.65], ["Chest", 0.35]], groupIndex: 0 },
    { cx: sx * 0.84, cy: 0.896, cz: 0, rx: 0.046, rz: 0.045, v: 0.97, weights: [["Chest", 0.85], [upper, 0.15]], groupIndex: 0 },
    { cx: sx * 0.72, cy: 0.908, cz: 0, rx: 0.036, rz: 0.036, v: 1.0, weights: [["Chest", 0.96], [upper, 0.04]], groupIndex: 0 },
  ];
  return loftSkinnedRings(rings, 24, true, true);
}

export function createGirlArmGeometry(side: 1 | -1): THREE.BufferGeometry {
  const sx = side * 0.152;
  const upper: BoneName = side === 1 ? "UpperArmL" : "UpperArmR";
  const fore: BoneName = side === 1 ? "ForeArmL" : "ForeArmR";
  const hand: BoneName = side === 1 ? "HandL" : "HandR";

  const rings: RingDef[] = [
    { cx: sx, cy: 0.49, cz: 0, rx: 0.036, rz: 0.035, v: 0.12, weights: [[fore, 0.4], [hand, 0.6]], groupIndex: 0 },
    { cx: sx, cy: 0.56, cz: 0, rx: 0.047, rz: 0.046, v: 0.32, weights: [[fore, 0.9], [hand, 0.1]], groupIndex: 0 },
    { cx: sx, cy: 0.65, cz: 0, rx: 0.055, rz: 0.053, v: 0.54, weights: [[upper, 0.25], [fore, 0.75]], groupIndex: 0 },
    { cx: sx, cy: 0.76, cz: 0, rx: 0.059, rz: 0.057, v: 0.74, weights: [[upper, 0.85], [fore, 0.15]], groupIndex: 0 },
    { cx: sx * 0.92, cy: 0.87, cz: 0, rx: 0.062, rz: 0.06, v: 0.9, weights: [[upper, 0.45], ["Chest", 0.55]], groupIndex: 0 },
    { cx: sx * 0.76, cy: 0.905, cz: 0, rx: 0.05, rz: 0.048, v: 0.96, weights: [["Chest", 0.9], [upper, 0.1]], groupIndex: 0 },
  ];
  return loftSkinnedRings(rings, 24, true, true);
}

export function createSarungGeometry(): THREE.BufferGeometry {
  // Continuous skinned wrap sarung from ankles (y=0.105) up to tucked waist well INSIDE baju koko hem (y=0.44..0.50).
  const blendLegWeights = (thighMix: number, shinMix: number, hipsMix: number) => (_theta: number, x: number): WeightPair[] => {
    const t = THREE.MathUtils.clamp((x + 0.058) / 0.116, 0, 1);
    const lMix = t * t * (3 - 2 * t);
    const rMix = 1 - lMix;
    const out: WeightPair[] = [];
    if (hipsMix > 0) out.push(["Hips", hipsMix]);
    if (thighMix > 0) {
      out.push(["ThighL", thighMix * lMix], ["ThighR", thighMix * rMix]);
    }
    if (shinMix > 0) {
      out.push(["ShinL", shinMix * lMix], ["ShinR", shinMix * rMix]);
    }
    return out;
  };

  const rings: RingDef[] = [
    {
      cx: 0,
      cy: 0.105,
      cz: 0,
      rx: 0.15,
      rz: 0.114,
      v: 0.02,
      weights: blendLegWeights(0.08, 0.92, 0),
      radialMod: (t) => 1 + 0.024 * Math.sin(t * 7),
    },
    {
      cx: 0,
      cy: 0.185,
      cz: 0,
      rx: 0.148,
      rz: 0.113,
      v: 0.24,
      weights: blendLegWeights(0.2, 0.8, 0),
      radialMod: (t) => 1 + 0.02 * Math.sin(t * 7),
    },
    {
      cx: 0,
      cy: 0.27,
      cz: 0.003,
      rx: 0.15,
      rz: 0.116,
      v: 0.44,
      weights: blendLegWeights(0.5, 0.5, 0),
      radialMod: (t) => 1 + 0.016 * Math.sin(t * 5),
    },
    { cx: 0, cy: 0.355, cz: 0.002, rx: 0.148, rz: 0.114, v: 0.65, weights: blendLegWeights(0.85, 0.15, 0) },
    { cx: 0, cy: 0.415, cz: 0, rx: 0.144, rz: 0.11, v: 0.8, weights: blendLegWeights(0.45, 0, 0.55) },
    // Tucked well inside the lower shirt hem (shirt rx=0.166, rz=0.125 at y=0.422) so zero clipping occurs in any pose
    { cx: 0, cy: 0.445, cz: 0, rx: 0.128, rz: 0.095, v: 0.89, weights: [["Hips", 1]] },
    { cx: 0, cy: 0.50, cz: 0, rx: 0.118, rz: 0.086, v: 0.98, weights: [["Hips", 1]] },
  ];

  return loftSkinnedRings(rings, 36, false, true);
}

export function createSkinnedNeckGeometry(): THREE.BufferGeometry {
  const rings: RingDef[] = [
    { cx: 0, cy: 0.91, cz: 0.002, rx: 0.044, rz: 0.044, v: 0.1, weights: [["Chest", 0.72], ["Neck", 0.28]] },
    { cx: 0, cy: 0.955, cz: 0.004, rx: 0.041, rz: 0.042, v: 0.5, weights: [["Neck", 0.75], ["Chest", 0.15], ["Head", 0.1]] },
    { cx: 0, cy: 1.002, cz: 0.008, rx: 0.043, rz: 0.045, v: 0.9, weights: [["Head", 0.8], ["Neck", 0.2]] },
  ];
  return loftSkinnedRings(rings, 24, true, true);
}

export function createBareLegAndAnkleGeometry(side: 1 | -1): THREE.BufferGeometry {
  const sx = side * 0.072;
  const thigh: BoneName = side === 1 ? "ThighL" : "ThighR";
  const shin: BoneName = side === 1 ? "ShinL" : "ShinR";
  const foot: BoneName = side === 1 ? "FootL" : "FootR";

  const rings: RingDef[] = [
    { cx: sx, cy: 0.036, cz: 0.0, rx: 0.027, rz: 0.029, v: 0.08, weights: [[foot, 0.65], [shin, 0.35]] },
    { cx: sx, cy: 0.085, cz: 0.0, rx: 0.029, rz: 0.031, v: 0.25, weights: [[shin, 0.9], [foot, 0.1]] },
    { cx: sx, cy: 0.155, cz: -0.002, rx: 0.036, rz: 0.039, v: 0.45, weights: [[shin, 1]] },
    { cx: sx, cy: 0.255, cz: 0.0, rx: 0.041, rz: 0.043, v: 0.7, weights: [[thigh, 0.35], [shin, 0.65]] },
    { cx: sx, cy: 0.35, cz: 0.0, rx: 0.049, rz: 0.051, v: 0.9, weights: [[thigh, 1]] },
  ];
  return loftSkinnedRings(rings, 20, true, true);
}

export function createMukenaTopGeometry(): THREE.BufferGeometry {
  const rings: RingDef[] = [
    { cx: 0, cy: 0.37, cz: -0.008, rx: 0.245, rz: 0.21, v: 0.1, weights: [["Hips", 0.72], ["Spine", 0.28]], radialMod: (t) => 1 + 0.035 * Math.sin(t * 7) },
    { cx: 0, cy: 0.49, cz: -0.005, rx: 0.225, rz: 0.19, v: 0.35, weights: [["Hips", 0.35], ["Spine", 0.65]], radialMod: (t) => 1 + 0.025 * Math.sin(t * 6) },
    { cx: 0, cy: 0.63, cz: 0, rx: 0.205, rz: 0.17, v: 0.6, weights: [["Spine", 0.35], ["Chest", 0.65]] },
    { cx: 0, cy: 0.77, cz: 0.002, rx: 0.182, rz: 0.145, v: 0.8, weights: [["Chest", 0.95], ["Neck", 0.05]] },
    { cx: 0, cy: 0.905, cz: 0.005, rx: 0.125, rz: 0.115, v: 0.95, weights: [["Chest", 0.55], ["Neck", 0.45]] },
  ];
  return loftSkinnedRings(rings, 32, false, true);
}

export function createMukenaSkirtGeometry(): THREE.BufferGeometry {
  const blendLegWeights = (thighMix: number, shinMix: number, hipsMix: number) => (_theta: number, x: number): WeightPair[] => {
    const t = THREE.MathUtils.clamp((x + 0.058) / 0.116, 0, 1);
    const lMix = t * t * (3 - 2 * t);
    const rMix = 1 - lMix;
    const out: WeightPair[] = [];
    if (hipsMix > 0) out.push(["Hips", hipsMix]);
    if (thighMix > 0) out.push(["ThighL", thighMix * lMix], ["ThighR", thighMix * rMix]);
    if (shinMix > 0) out.push(["ShinL", shinMix * lMix], ["ShinR", shinMix * rMix]);
    return out;
  };
  const rings: RingDef[] = [
    { cx: 0, cy: 0.02, cz: 0, rx: 0.23, rz: 0.19, v: 0.04, weights: blendLegWeights(0.05, 0.95, 0), radialMod: (t) => 1 + 0.032 * Math.sin(t * 8) },
    { cx: 0, cy: 0.16, cz: 0, rx: 0.205, rz: 0.165, v: 0.32, weights: blendLegWeights(0.25, 0.75, 0), radialMod: (t) => 1 + 0.025 * Math.sin(t * 7) },
    { cx: 0, cy: 0.31, cz: 0, rx: 0.185, rz: 0.145, v: 0.62, weights: blendLegWeights(0.75, 0.25, 0) },
    { cx: 0, cy: 0.48, cz: 0, rx: 0.165, rz: 0.13, v: 0.9, weights: blendLegWeights(0.25, 0, 0.75) },
  ];
  return loftSkinnedRings(rings, 32, false, true);
}
