import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, Group, MathUtils, RepeatWrapping, SRGBColorSpace } from "three";
import { Instances, Instance } from "@react-three/drei";
import type { Palette } from "../AdventureScene";
import type { WorldAtmosphere } from "../../sim/worldLayouts";

export function GroundPlane({ atmosphere }: { atmosphere: WorldAtmosphere }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = atmosphere.groundBase;
      ctx.fillRect(0, 0, 128, 128);
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = atmosphere.groundAccent;
      for (let i = 0; i < 420; i++) {
        ctx.fillRect((i * 31) % 128, (i * 57) % 128, 2, 3);
      }
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(14, 14);
    return t;
  }, [atmosphere.groundBase, atmosphere.groundAccent]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[110, 110]} />
      <meshStandardMaterial map={texture} roughness={0.95} />
    </mesh>
  );
}

export function HorizonHills({ color }: { color: string }) {
  return (
    <Instances limit={12}>
      <coneGeometry args={[5.5, 11, 6]} />
      <meshStandardMaterial color={color} flatShading roughness={0.9} />
      {Array.from({ length: 12 }, (_, i) => (
        <Instance
          key={i}
          position={[-34 + i * 6.5, 3.8, -32 - (i % 3) * 5]}
          scale={1 + (i % 3) * 0.25}
        />
      ))}
    </Instances>
  );
}

export function FlowerBed({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[0.75, 0.85, 0.12, 16]} />
        <meshStandardMaterial color="#5d8c4c" roughness={0.9} />
      </mesh>
      {[
        [-0.25, 0.2],
        [0.22, -0.18],
        [0.05, 0.28],
        [-0.28, -0.22],
        [0.28, 0.15],
      ].map(([fx, fz], idx) => (
        <mesh key={idx} position={[fx ?? 0, 0.2, fz ?? 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color={idx % 2 === 0 ? color : "#efc552"} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

export function LanternPost({
  position,
  palette: p,
  glowColor = "#ffe28a",
}: {
  position: [number, number, number];
  palette: Palette;
  glowColor?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 1.8, 8]} />
        <meshStandardMaterial color={p.dark} roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.88, 0]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={0.65} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.08, 0]}>
        <coneGeometry args={[0.2, 0.16, 6]} />
        <meshStandardMaterial color={p.gold} metalness={0.45} roughness={0.35} />
      </mesh>
    </group>
  );
}

export function SteppingRing({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <mesh position={position} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.18, 0.3, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} />
    </mesh>
  );
}

export function MissionPedestal({
  position,
  palette: p,
  done,
}: {
  position: [number, number, number];
  palette: Palette;
  done: boolean;
}) {
  const starRef = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!starRef.current) return;
    const t = clock.getElapsedTime();
    starRef.current.rotation.y = t * 1.65;
    starRef.current.position.y = 1.65 + Math.sin(t * 2.5) * 0.14;
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[1.5, 1.7, 0.28, 24]} />
        <meshStandardMaterial color={done ? p.teal : p.gold} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.32, 0]} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[1.12, 0.09, 8, 24]} />
        <meshStandardMaterial color={p.white} />
      </mesh>
      <group ref={starRef} position={[0, 1.65, 0]}>
        <mesh castShadow>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color={done ? p.teal : p.gold}
            emissive={done ? p.teal : p.gold}
            emissiveIntensity={0.38}
            metalness={0.55}
            roughness={0.24}
          />
        </mesh>
      </group>
      <mesh position={[1.3, 1.1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 2, 8]} />
        <meshStandardMaterial color={p.dark} />
      </mesh>
      <mesh position={[1.65, 1.9, 0]}>
        <boxGeometry args={[0.68, 0.42, 0.05]} />
        <meshStandardMaterial color={done ? p.teal : p.coral} />
      </mesh>
    </group>
  );
}

export function AnimatedExitGate({
  position,
  rotationY = 0,
  palette: p,
  done,
  archColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  palette: Palette;
  done: boolean;
  archColor?: string;
}) {
  const leftDoorRef = useRef<Group>(null);
  const rightDoorRef = useRef<Group>(null);
  const starsRef = useRef<Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetAngle = done ? Math.PI * 0.48 : 0;
    if (leftDoorRef.current) {
      leftDoorRef.current.rotation.y = MathUtils.damp(leftDoorRef.current.rotation.y, -targetAngle, 5, dt);
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.rotation.y = MathUtils.damp(rightDoorRef.current.rotation.y, targetAngle, 5, dt);
    }
    if (starsRef.current && done) {
      const t = clock.getElapsedTime();
      starsRef.current.children.forEach((child, idx) => {
        const phase = (t * 0.7 + idx * 0.21) % 1;
        child.position.y = 0.6 + phase * 3.4;
        child.rotation.y = t * 2 + idx;
        const s = Math.sin(phase * Math.PI) * 0.9;
        child.scale.setScalar(Math.max(0.05, s));
      });
    }
  });

  const frameColor = archColor ?? p.gold;

  return (
    <group position={position} rotation-y={rotationY}>
      {/* Left and Right Pillars */}
      {[-1.9, 1.9].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 1.85, 0]} castShadow>
            <boxGeometry args={[0.7, 3.7, 0.85]} />
            <meshStandardMaterial color={p.white} roughness={0.65} />
          </mesh>
          <mesh position={[0, 3.9, 0]} castShadow>
            <sphereGeometry args={[0.36, 12, 10]} />
            <meshStandardMaterial color={frameColor} metalness={0.35} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Top Arch Beam */}
      <mesh position={[0, 3.65, 0]} castShadow>
        <boxGeometry args={[4.8, 0.82, 0.92]} />
        <meshStandardMaterial color={frameColor} metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, 4.3, 0]}>
        <octahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial
          color={done ? p.teal : p.gold}
          emissive={done ? p.teal : p.gold}
          emissiveIntensity={done ? 0.55 : 0.25}
          metalness={0.5}
          roughness={0.25}
        />
      </mesh>

      {/* Left Hinged Door Leaf */}
      <group ref={leftDoorRef} position={[-1.52, 0, 0]}>
        <mesh position={[0.74, 1.55, 0]} castShadow>
          <boxGeometry args={[1.44, 3.0, 0.14]} />
          <meshStandardMaterial color={done ? p.teal : "#9c6f44"} roughness={0.65} />
        </mesh>
      </group>

      {/* Right Hinged Door Leaf */}
      <group ref={rightDoorRef} position={[1.52, 0, 0]}>
        <mesh position={[-0.74, 1.55, 0]} castShadow>
          <boxGeometry args={[1.44, 3.0, 0.14]} />
          <meshStandardMaterial color={done ? p.teal : "#9c6f44"} roughness={0.65} />
        </mesh>
      </group>

      {/* Portal Energy Veil */}
      <mesh position={[0, 1.65, -0.05]}>
        <planeGeometry args={[3.0, 3.0]} />
        <meshStandardMaterial
          color={done ? p.water : p.teal}
          emissive={done ? p.water : p.teal}
          emissiveIntensity={done ? 0.45 : 0.12}
          transparent
          opacity={done ? 0.38 : 0.18}
        />
      </mesh>

      {/* Celebration Rising Golden Stars when gate is unlocked */}
      {done && (
        <group ref={starsRef}>
          {[
            [-1.3, 0.4],
            [-0.5, 0.7],
            [0.4, 0.6],
            [1.2, 0.4],
            [0, -0.5],
          ].map(([sx, sz], i) => (
            <mesh key={i} position={[sx ?? 0, 1, sz ?? 0]}>
              <octahedronGeometry args={[0.19, 0]} />
              <meshStandardMaterial color={p.gold} emissive={p.gold} emissiveIntensity={0.65} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
