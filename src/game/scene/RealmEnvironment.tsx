import type { Palette } from "./AdventureScene";
import type { PetualanganTheme } from "../sim/petualangan";
import { PETUALANGAN_LEVELS } from "../sim/petualangan";
import { getWorldLayout } from "../sim/worldLayouts";
import { AnimatedExitGate, GroundPlane, HorizonHills, MissionPedestal } from "./worlds/SharedWorldParts";
import { DesaWorld } from "./worlds/DesaWorld";
import { JembatanWorld } from "./worlds/JembatanWorld";
import { TamanRukunWorld } from "./worlds/TamanRukunWorld";
import { HutanSunnahWorld } from "./worlds/HutanSunnahWorld";
import { IstanaWorld } from "./worlds/IstanaWorld";

const PORTAL_ROTATION: Record<number, number> = {
  0: 0,
  1: -Math.PI / 2,
  2: -Math.PI / 4,
  3: Math.PI,
  4: 0,
};

export function RealmEnvironment({
  realm,
  theme,
  palette: p,
  done,
}: {
  realm: number;
  theme?: PetualanganTheme;
  palette: Palette;
  done: boolean;
}) {
  const layout = getWorldLayout(realm);
  const activeTheme: PetualanganTheme = theme ?? PETUALANGAN_LEVELS[realm]?.theme ?? "village";
  const pedestal = layout.targets[1];
  const portal = layout.targets[2];

  return (
    <group>
      <GroundPlane atmosphere={layout.atmosphere} />
      <HorizonHills color={layout.atmosphere.hillColor} />

      {activeTheme === "village" && <DesaWorld palette={p} />}
      {activeTheme === "bridge" && <JembatanWorld palette={p} />}
      {activeTheme === "garden" && <TamanRukunWorld palette={p} />}
      {activeTheme === "forest" && <HutanSunnahWorld palette={p} />}
      {activeTheme === "palace" && <IstanaWorld palette={p} />}

      <MissionPedestal position={[pedestal.x, 0, pedestal.z]} palette={p} done={done} />
      <AnimatedExitGate
        position={[portal.x, 0, portal.z]}
        rotationY={PORTAL_ROTATION[realm] ?? 0}
        palette={p}
        done={done}
      />
    </group>
  );
}