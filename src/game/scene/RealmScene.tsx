import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { BufferGeometry, Float32BufferAttribute, Group, Vector3 } from "three";
import { getPalette } from "./AdventureScene";
import { AdventureChildCharacter, type CharacterMood } from "./AdventureChildCharacter";
import { RealmEnvironment } from "./RealmEnvironment";
import { keyboardInput, stepPlayer, type Input, type Player } from "../sim/adventure";
import { QUALITY, stepJump, type Quality, type JumpState } from "../sim/realms";
import { PETUALANGAN_LEVELS, type AvatarGender, type PetualanganTheme } from "../sim/petualangan";
import { blockedForLevel, getWorldLayout, nearbyTargetForLevel, type WorldLayout } from "../sim/worldLayouts";
import tree from "@/assets/models/adventure-trees.glb.asset.json";

export type RealmHandle = {
  player: Player & JumpState;
  sim: (s: number) => void;
  approach: (i: number) => void;
  stats: { calls: number; triangles: number };
};

function Effects({
  count,
  color,
  moving,
}: {
  count: number;
  color: string;
  moving: boolean;
}) {
  const group = useRef<Group>(null);
  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute(
      "position",
      new Float32BufferAttribute(
        Array.from({ length: count }, (_, i) => [
          Math.sin(i * 17) * 9.5,
          1 + (i % 5) * 0.55,
          Math.cos(i * 13) * 9.5,
        ]).flat(),
        3,
      ),
    );
    return g;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, dt) => {
    if (moving && group.current) {
      group.current.rotation.y += Math.min(dt, 0.05) * 0.06;
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry}>
        <pointsMaterial color={color} size={0.1} transparent opacity={0.78} />
      </points>
    </group>
  );
}

function CelebrationBurst({
  player,
  active,
  color,
}: {
  player: RefObject<Player & JumpState>;
  active: boolean;
  color: string;
}) {
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!group.current || !active) return;
    const t = clock.getElapsedTime();
    const p = player.current;
    group.current.position.set(p.x, p.y, p.z);
    group.current.children.forEach((child, idx) => {
      const phase = (t * 0.85 + idx * 0.16) % 1;
      const angle = idx * ((Math.PI * 2) / 6) + t * 1.4;
      const radius = 0.75 + Math.sin(phase * Math.PI) * 0.75;
      child.position.set(Math.cos(angle) * radius, 0.4 + phase * 2.2, Math.sin(angle) * radius);
      child.rotation.y = t * 3 + idx;
      child.scale.setScalar(Math.max(0.05, Math.sin(phase * Math.PI) * 0.9));
    });
  });

  if (!active) return null;

  return (
    <group ref={group}>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} />
        </mesh>
      ))}
    </group>
  );
}

function Stepper({
  realm,
  layout,
  player,
  input,
  jumping,
  paused,
  snapCameraRef,
  onNear,
  handle,
  wrapper,
}: {
  realm: number;
  layout: WorldLayout;
  player: RefObject<Player & JumpState>;
  input: RefObject<Input>;
  jumping: RefObject<boolean>;
  paused: boolean;
  snapCameraRef: RefObject<boolean>;
  onNear: (n: number | null) => void;
  handle: RefObject<RealmHandle | null>;
  wrapper: RefObject<HTMLDivElement | null>;
}) {
  const keys = useRef(new Set<string>());
  const last = useRef<number | null>(null);
  const forward = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);
  const lookVec = useMemo(() => new Vector3(), []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      keys.current.add(e.code);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const clear = () => {
      keys.current.clear();
      input.current.forward = input.current.right = 0;
      jumping.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [input, jumping]);

  useFrame(({ camera, gl }, delta) => {
    const advance = (dt: number) => {
      const p = player.current;
      const k = keyboardInput(keys.current);
      camera.getWorldDirection(forward);
      const stopped = paused || document.hidden;
      const x = p.x;
      const z = p.z;
      stepPlayer(
        p,
        stopped
          ? { forward: 0, right: 0, run: false }
          : {
              forward: Math.max(-1, Math.min(1, k.forward + input.current.forward)),
              right: Math.max(-1, Math.min(1, k.right + input.current.right)),
              run: k.run || input.current.run,
            },
        dt,
        forward,
      );
      if (blockedForLevel(realm, p.x, z)) p.x = x;
      if (blockedForLevel(realm, p.x, p.z)) p.z = z;
      if (!stopped) stepJump(p, jumping.current || keys.current.has("Space"), dt);
    };

    advance(delta);
    const p = player.current;
    const [cx, cy, cz] = layout.cameraOffset;
    const [lx, ly, lz] = layout.lookAhead;

    target.set(p.x + cx, cy + p.y * 0.3, p.z + cz);
    lookVec.set(p.x + lx, ly + p.y * 0.3, p.z + lz);

    if (snapCameraRef.current) {
      camera.position.copy(target);
      snapCameraRef.current = false;
    } else {
      camera.position.lerp(target, 1 - Math.exp(-5 * Math.min(delta, 0.05)));
    }
    camera.lookAt(lookVec);

    const n = nearbyTargetForLevel(realm, p);
    if (n !== last.current) {
      last.current = n;
      onNear(n);
    }

    handle.current = {
      player: p,
      sim: (seconds) => {
        for (let t = 0; t < Math.min(seconds, 60); t += 1 / 60) advance(1 / 60);
      },
      approach: (i) => {
        const t = layout.targets[i];
        if (t) {
          p.x = t.x + t.approachOffset.dx;
          p.z = t.z + t.approachOffset.dz;
        }
      },
      stats: { calls: gl.info.render.calls, triangles: gl.info.render.triangles },
    };
  }, -1);

  return (
    <Suspense fallback={null}>
      <Ready wrapper={wrapper} />
    </Suspense>
  );
}

function Ready({ wrapper }: { wrapper: RefObject<HTMLDivElement | null> }) {
  useGLTF(tree.url);
  useFrame(() => {
    if (wrapper.current) wrapper.current.dataset["sceneReady"] = "1";
  });
  return null;
}

export function RealmScene({
  realm,
  theme,
  avatar: gender,
  quality,
  done,
  input,
  jumping,
  paused,
  mood = "normal",
  accessories = [],
  onNear,
  handle,
}: {
  realm: number;
  theme?: PetualanganTheme;
  avatar: AvatarGender;
  quality: Quality;
  done: boolean;
  input: RefObject<Input>;
  jumping: RefObject<boolean>;
  paused: boolean;
  mood?: CharacterMood;
  accessories?: readonly string[];
  onNear: (n: number | null) => void;
  handle: RefObject<RealmHandle | null>;
}) {
  const palette = useMemo(getPalette, []);
  const layout = getWorldLayout(realm);
  const wrapper = useRef<HTMLDivElement>(null);
  const snapCameraRef = useRef(true);

  const player = useRef<Player & JumpState>({
    x: layout.spawn.x,
    z: layout.spawn.z,
    y: 0,
    vy: 0,
    held: false,
    yaw: layout.spawn.yaw,
    moving: false,
    running: false,
  });
  const companion = useRef<Player>({
    x: layout.companion.x,
    z: layout.companion.z,
    yaw: layout.companion.yaw,
    moving: false,
    running: false,
  });
  const moodRef = useRef<CharacterMood>(mood);
  moodRef.current = mood;

  const q = QUALITY[quality];
  const activeTheme = theme ?? PETUALANGAN_LEVELS[realm]?.theme ?? "village";
  const atmo = layout.atmosphere;

  useEffect(() => {
    const next = getWorldLayout(realm);
    Object.assign(player.current, {
      x: next.spawn.x,
      z: next.spawn.z,
      y: 0,
      vy: 0,
      yaw: next.spawn.yaw,
      moving: false,
      running: false,
    });
    Object.assign(companion.current, {
      x: next.companion.x,
      z: next.companion.z,
      yaw: next.companion.yaw,
      moving: false,
      running: false,
    });
    snapCameraRef.current = true;
    input.current.forward = input.current.right = 0;
    onNear(null);
  }, [realm, input, onNear]);

  const canRender = typeof window !== "undefined" && typeof ResizeObserver !== "undefined";
  if (!canRender) {
    return (
      <div ref={wrapper} className="grid h-full w-full place-items-center bg-secondary/40 text-sm font-bold text-primary">
        Dunia 3D Negeri Petualangan Sahabat Sholat
      </div>
    );
  }

  return (
    <div ref={wrapper} className="absolute inset-0" aria-label="Negeri petualangan 3D">
      <Canvas
        shadows={q.shadows}
        dpr={q.dpr}
        camera={{
          position: [
            layout.spawn.x + layout.cameraOffset[0],
            layout.cameraOffset[1],
            layout.spawn.z + layout.cameraOffset[2],
          ],
          fov: 50,
        }}
        gl={{ antialias: quality !== "low" }}
      >
        <color attach="background" args={[atmo.skyColor]} />
        <fog attach="fog" args={[atmo.fogColor, atmo.fogNear, atmo.fogFar]} />
        <hemisphereLight args={[atmo.hemiSky, atmo.hemiGround, atmo.hemiIntensity]} />
        <directionalLight
          color={atmo.sunColor}
          position={atmo.sunPosition}
          intensity={atmo.sunIntensity}
          castShadow={q.shadows}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
          shadow-normalBias={0.05}
        />
        <Environment resolution={32}>
          <Lightformer intensity={1.4} position={[0, 8, 0]} scale={[20, 20, 1]} />
          <Lightformer color={atmo.skyColor} intensity={1} position={[-8, 3, 0]} rotation-y={Math.PI / 2} scale={[12, 12, 1]} />
        </Environment>
        <RealmEnvironment realm={realm} theme={activeTheme} palette={palette} done={done} />
        <AdventureChildCharacter player={player} avatar={gender} moodRef={moodRef} accessories={accessories} />
        <AdventureChildCharacter player={companion} avatar="L" />
        <CelebrationBurst player={player} active={done || mood === "happy"} color={palette.gold} />
        <Effects count={q.particles} color={atmo.particleColor} moving={!paused} />
        <Stepper
          realm={realm}
          layout={layout}
          player={player}
          input={input}
          jumping={jumping}
          paused={paused}
          snapCameraRef={snapCameraRef}
          onNear={onNear}
          handle={handle}
          wrapper={wrapper}
        />
      </Canvas>
    </div>
  );
}