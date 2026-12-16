export type WorldTargetType = "companion" | "checkpoint" | "portal";

export type WorldTarget = {
  x: number;
  z: number;
  name: string;
  type: WorldTargetType;
  approachOffset: { dx: number; dz: number };
};

export type WorldAtmosphere = {
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  sunColor: string;
  sunPosition: [number, number, number];
  sunIntensity: number;
  groundBase: string;
  groundAccent: string;
  hillColor: string;
  particleColor: string;
};

export type WorldLayout = {
  id: number;
  spawn: { x: number; z: number; yaw: number };
  companion: { x: number; z: number; yaw: number };
  cameraOffset: [number, number, number];
  lookAhead: [number, number, number];
  targets: readonly [WorldTarget, WorldTarget, WorldTarget];
  hudWalkHint: string;
  atmosphere: WorldAtmosphere;
  blocked: (x: number, z: number) => boolean;
};

function insideCircle(x: number, z: number, cx: number, cz: number, r: number): boolean {
  return Math.hypot(x - cx, z - cz) < r;
}

export const WORLD_LAYOUTS: readonly WorldLayout[] = [
  // LEVEL 1 (id: 0) — DESA SAHABAT SHOLAT (Utara-Selatan melalui jalan desa menuju halaman masjid)
  {
    id: 0,
    spawn: { x: 0, z: 9.6, yaw: Math.PI },
    companion: { x: -2.4, z: 5.8, yaw: 0.45 },
    cameraOffset: [-3.8, 4.9, 7.6],
    lookAhead: [0.5, 1.15, -2.0],
    targets: [
      { x: -2.4, z: 5.8, name: "Sami", type: "companion", approachOffset: { dx: 0.9, dz: 0.8 } },
      { x: 2.2, z: 0.4, name: "Pos Misi Desa", type: "checkpoint", approachOffset: { dx: -0.9, dz: 0.8 } },
      { x: 0, z: -7.5, name: "Gerbang Masjid Desa", type: "portal", approachOffset: { dx: 0, dz: 1.1 } },
    ],
    hudWalkHint: "Susuri jalan desa yang cerah menuju halaman masjid untuk memulai misi!",
    atmosphere: {
      skyColor: "#bde9f7",
      fogColor: "#ceeffa",
      fogNear: 34,
      fogFar: 74,
      hemiSky: "#ffffff",
      hemiGround: "#6bb57e",
      hemiIntensity: 1.85,
      sunColor: "#fff4d6",
      sunPosition: [10, 15, 7],
      sunIntensity: 2.25,
      groundBase: "#88c969",
      groundAccent: "#65a852",
      hillColor: "#8ec4a3",
      particleColor: "#f3c14b",
    },
    blocked: (x, z) => {
      if (Math.abs(x) > 11.2 || z < -10.4 || z > 11.2) return true;
      // Village houses on left and right side streets
      if (insideCircle(x, z, -7.2, 2.5, 2.15)) return true;
      if (insideCircle(x, z, 7.2, -2.8, 2.15)) return true;
      if (insideCircle(x, z, 7.2, 5.2, 2.0)) return true;
      // Mosque side courtyard wings framing the exit gate
      if (z < -8.2 && Math.abs(x) > 2.2) return true;
      return false;
    },
  },

  // LEVEL 2 (id: 1) — JEMBATAN LIMA WAKTU (Rute Barat -> Timur melintasi sungai & 5 gerbang sholat)
  {
    id: 1,
    spawn: { x: -9.8, z: 2.8, yaw: Math.PI / 2 },
    companion: { x: -7.4, z: -1.4, yaw: 0.6 },
    cameraOffset: [-6.8, 5.3, 5.8],
    lookAhead: [2.4, 1.25, -0.4],
    targets: [
      { x: -7.4, z: -1.4, name: "Sami", type: "companion", approachOffset: { dx: -0.8, dz: 0.9 } },
      { x: 0, z: 0, name: "Pos Misi Lima Waktu", type: "checkpoint", approachOffset: { dx: -1.0, dz: 0 } },
      { x: 9.4, z: 0, name: "Gerbang Seberang", type: "portal", approachOffset: { dx: -1.1, dz: 0 } },
    ],
    hudWalkHint: "Seberangi Jembatan Lima Waktu yang memiliki 5 gerbang waktu sholat!",
    atmosphere: {
      skyColor: "#a8e0f5",
      fogColor: "#c2ebf8",
      fogNear: 32,
      fogFar: 72,
      hemiSky: "#f4fbff",
      hemiGround: "#59a8b8",
      hemiIntensity: 1.8,
      sunColor: "#fff7e2",
      sunPosition: [6, 16, -6],
      sunIntensity: 2.2,
      groundBase: "#76bd72",
      groundAccent: "#529b5a",
      hillColor: "#7bb5a2",
      particleColor: "#ffd966",
    },
    blocked: (x, z) => {
      if (Math.abs(x) > 11.3 || Math.abs(z) > 10.8) return true;
      // North-south river valley blocks off-bridge banks (bridge spans z in [-1.55, 1.55])
      if (x > -5.2 && x < 5.2 && Math.abs(z) > 1.55) return true;
      return false;
    },
  },

  // LEVEL 3 (id: 2) — TAMAN RUKUN SHOLAT (Rute Diagonal Tenggara -> Barat Laut mengitari air mancur)
  {
    id: 2,
    spawn: { x: 8.8, z: 8.8, yaw: -Math.PI * 0.75 },
    companion: { x: 5.5, z: 4.8, yaw: -Math.PI * 0.65 },
    cameraOffset: [5.8, 6.2, 6.4],
    lookAhead: [-2.0, 1.15, -2.0],
    targets: [
      { x: 5.5, z: 4.8, name: "Sami", type: "companion", approachOffset: { dx: 0.8, dz: 0.8 } },
      { x: -2.0, z: -1.6, name: "Plaza Pilar Rukun", type: "checkpoint", approachOffset: { dx: 1.0, dz: 1.0 } },
      { x: -8.6, z: -8.6, name: "Gerbang Taman", type: "portal", approachOffset: { dx: 0.9, dz: 0.9 } },
    ],
    hudWalkHint: "Jelajahi taman bunga menuju Plaza Pilar Rukun di dekat air mancur!",
    atmosphere: {
      skyColor: "#c8eef2",
      fogColor: "#d9f3f5",
      fogNear: 34,
      fogFar: 75,
      hemiSky: "#fffef5",
      hemiGround: "#70ba6b",
      hemiIntensity: 1.85,
      sunColor: "#ffe9b8",
      sunPosition: [-9, 14, 8],
      sunIntensity: 2.15,
      groundBase: "#88cc68",
      groundAccent: "#5da951",
      hillColor: "#92c490",
      particleColor: "#f7b267",
    },
    blocked: (x, z) => {
      if (Math.abs(x) > 11.3 || Math.abs(z) > 11.3) return true;
      // Central fountain basin near (1.6, -1.6)
      if (insideCircle(x, z, 1.6, -1.6, 2.05)) return true;
      return false;
    },
  },

  // LEVEL 4 (id: 3) — HUTAN SUNNAH (Rute Utara -> Selatan melewati jembatan kayu & air terjun)
  {
    id: 3,
    spawn: { x: 0, z: -9.6, yaw: 0 },
    companion: { x: 2.8, z: -5.6, yaw: -0.55 },
    cameraOffset: [5.0, 5.0, -7.2],
    lookAhead: [-1.0, 1.15, 2.2],
    targets: [
      { x: 2.8, z: -5.6, name: "Sami", type: "companion", approachOffset: { dx: -0.9, dz: -0.8 } },
      { x: -3.0, z: 4.2, name: "Gazebo Hutan Sunnah", type: "checkpoint", approachOffset: { dx: 0.9, dz: -0.8 } },
      { x: 0, z: 9.4, name: "Gerbang Hutan", type: "portal", approachOffset: { dx: 0, dz: -1.1 } },
    ],
    hudWalkHint: "Seberangi jembatan kayu di dekat air terjun menuju Gazebo Hutan Sunnah!",
    atmosphere: {
      skyColor: "#a6dfd8",
      fogColor: "#bce6df",
      fogNear: 28,
      fogFar: 64,
      hemiSky: "#e6fff8",
      hemiGround: "#3b7d5b",
      hemiIntensity: 1.75,
      sunColor: "#fff2cf",
      sunPosition: [-8, 15, -7],
      sunIntensity: 2.05,
      groundBase: "#5ca15c",
      groundAccent: "#3b7d48",
      hillColor: "#5c9979",
      particleColor: "#b8f2e6",
    },
    blocked: (x, z) => {
      if (Math.abs(x) > 11.2 || Math.abs(z) > 11.2) return true;
      // Waterfall cliff & plunge pool on the west side
      if (x < -5.6 && z > -4.2 && z < 3.6) return true;
      // Forest stream flows east at z in [-0.75, 1.65]; wooden bridge crosses at x in [0, 3.0]
      if (z > -0.75 && z < 1.65 && (x < 0 || x > 3.0)) return true;
      return false;
    },
  },

  // LEVEL 5 (id: 4) — ISTANA SAHABAT SHOLAT (Gerbang masuk -> halaman bintang -> gerbang utama istana)
  {
    id: 4,
    spawn: { x: 0, z: 10.2, yaw: Math.PI },
    companion: { x: -3.2, z: 5.0, yaw: 0.55 },
    cameraOffset: [3.4, 4.4, 7.6],
    lookAhead: [0, 1.5, -2.8],
    targets: [
      { x: -3.2, z: 5.0, name: "Sami", type: "companion", approachOffset: { dx: 0.9, dz: 0.8 } },
      { x: 0, z: -1.4, name: "Bintang Kehormatan", type: "checkpoint", approachOffset: { dx: 0, dz: 1.2 } },
      { x: 0, z: -8.2, name: "Gerbang Istana", type: "portal", approachOffset: { dx: 0, dz: 1.2 } },
    ],
    hudWalkHint: "Masuki halaman Istana Sahabat Sholat dan raih Bintang Kehormatan!",
    atmosphere: {
      skyColor: "#f7d9b0",
      fogColor: "#f7e0be",
      fogNear: 34,
      fogFar: 76,
      hemiSky: "#fff3db",
      hemiGround: "#c79b63",
      hemiIntensity: 1.9,
      sunColor: "#ffdca0",
      sunPosition: [12, 11, -10],
      sunIntensity: 2.35,
      groundBase: "#85be70",
      groundAccent: "#d4b068",
      hillColor: "#c5ab8e",
      particleColor: "#ffe066",
    },
    blocked: (x, z) => {
      if (Math.abs(x) > 11.3 || z < -10.5 || z > 11.4) return true;
      // Twin courtyard fountains
      if (insideCircle(x, z, -5.8, -1.5, 1.45)) return true;
      if (insideCircle(x, z, 5.8, -1.5, 1.45)) return true;
      // Royal entry arch pillars around z = 7.4
      if (z > 6.7 && z < 8.1 && Math.abs(x) > 2.1 && Math.abs(x) < 4.2) return true;
      // Palace side walls framing the grand exit gate
      if (z < -9.0 && Math.abs(x) > 2.3) return true;
      return false;
    },
  },
] as const;

export function getWorldLayout(levelId: number): WorldLayout {
  return WORLD_LAYOUTS[levelId] ?? WORLD_LAYOUTS[0]!;
}

export function blockedForLevel(levelId: number, x: number, z: number): boolean {
  return getWorldLayout(levelId).blocked(x, z);
}

export function nearbyTargetForLevel(levelId: number, p: { x: number; z: number }): number | null {
  const layout = getWorldLayout(levelId);
  const idx = layout.targets.findIndex((t) => Math.hypot(p.x - t.x, p.z - t.z) < 2.25);
  return idx < 0 ? null : idx;
}
