import { describe, expect, it } from "vitest";
import { blockedForLevel, getWorldLayout, nearbyTargetForLevel, WORLD_LAYOUTS } from "./worldLayouts";

describe("Five Distinct 3D World Layouts (Negeri Petualangan Sahabat Sholat)", () => {
  it("gives each of the 5 levels a unique spawn point, camera angle, sky atmosphere, and target layout", () => {
    expect(WORLD_LAYOUTS).toHaveLength(5);

    const spawns = new Set(WORLD_LAYOUTS.map((w) => `${w.spawn.x},${w.spawn.z},${w.spawn.yaw.toFixed(2)}`));
    const cameras = new Set(WORLD_LAYOUTS.map((w) => w.cameraOffset.join(",")));
    const skies = new Set(WORLD_LAYOUTS.map((w) => w.atmosphere.skyColor));
    const portals = new Set(WORLD_LAYOUTS.map((w) => `${w.targets[2].x},${w.targets[2].z}`));

    expect(spawns.size).toBe(5);
    expect(cameras.size).toBe(5);
    expect(skies.size).toBe(5);
    expect(portals.size).toBe(5);
  });

  it("ensures spawn points and all target approach points are unblocked and reachable in every level", () => {
    for (const layout of WORLD_LAYOUTS) {
      expect(blockedForLevel(layout.id, layout.spawn.x, layout.spawn.z)).toBe(false);

      layout.targets.forEach((target, idx) => {
        const ax = target.x + target.approachOffset.dx;
        const az = target.z + target.approachOffset.dz;
        expect(blockedForLevel(layout.id, ax, az)).toBe(false);
        expect(nearbyTargetForLevel(layout.id, { x: ax, z: az })).toBe(idx);
      });
    }
  });

  it("enforces world-specific boundaries (river bridges, village houses, fountain, waterfall)", () => {
    // Level 1 (Desa): village house blocks at (-7.2, 2.5), main plaza open
    expect(blockedForLevel(0, -7.2, 2.5)).toBe(true);
    expect(blockedForLevel(0, 0, 5)).toBe(false);

    // Level 2 (Jembatan Lima Waktu): river blocks off-bridge banks, bridge center is open
    expect(blockedForLevel(1, 0, 4.0)).toBe(true);
    expect(blockedForLevel(1, 0, 0)).toBe(false);

    // Level 3 (Taman Rukun Sholat): central fountain basin blocked, diagonal path open
    expect(blockedForLevel(2, 1.6, -1.6)).toBe(true);
    expect(blockedForLevel(2, -2.0, -1.6)).toBe(false);

    // Level 4 (Hutan Sunnah): waterfall plunge pool & stream blocked, wooden bridge x=1.5 open
    expect(blockedForLevel(3, -7.0, 0)).toBe(true);
    expect(blockedForLevel(3, -3.0, 0.5)).toBe(true);
    expect(blockedForLevel(3, 1.5, 0.5)).toBe(false);

    // Level 5 (Istana Sahabat Sholat): twin courtyard fountains blocked, royal carpet center open
    expect(blockedForLevel(4, -5.8, -1.5)).toBe(true);
    expect(blockedForLevel(4, 0, -1.4)).toBe(false);

    // Helper fallback stays safe for out-of-range index
    expect(getWorldLayout(99).id).toBe(0);
  });
});
