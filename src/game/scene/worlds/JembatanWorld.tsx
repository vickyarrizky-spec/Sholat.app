import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import { Instances, Instance } from "@react-three/drei";
import { Prop, type Palette } from "../AdventureScene";
import { FlowerBed, LanternPost, SteppingRing } from "./SharedWorldParts";
import tree from "@/assets/models/adventure-trees.glb.asset.json";

const FIVE_PRAYER_GATES = [
  { x: -4.2, color: "#6ec6ff", accent: "#fff3b0", label: "Subuh" },
  { x: -2.1, color: "#f5c443", accent: "#ffffff", label: "Zuhur" },
  { x: 0.0, color: "#f3924b", accent: "#ffe39f", label: "Asar" },
  { x: 2.1, color: "#e86862", accent: "#ffd28a", label: "Magrib" },
  { x: 4.2, color: "#4a6fa5", accent: "#f3d16b", label: "Isya" },
] as const;

export function JembatanWorld({ palette: p }: { palette: Palette }) {
  const riverRef = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!riverRef.current) return;
    riverRef.current.position.z = Math.sin(clock.getElapsedTime() * 0.9) * 0.15;
  });

  return (
    <group>
      {/* Wide North-South River running across x = -5.2 to 5.2 */}
      <mesh ref={riverRef} position={[0, 0.04, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[10.4, 34]} />
        <meshStandardMaterial color={p.water} metalness={0.28} roughness={0.18} />
      </mesh>
      {/* Riverbank stone edges */}
      {[-5.25, 5.25].map((x) => (
        <mesh key={x} position={[x, 0.08, 0]} receiveShadow>
          <boxGeometry args={[0.55, 0.16, 30]} />
          <meshStandardMaterial color={p.stone} roughness={0.88} />
        </mesh>
      ))}

      {/* West entrance trail from spawn (-9.8, 2.8) to bridge (-5.8, 0) */}
      <mesh position={[-8.2, 0.02, 1.4]} rotation-x={-Math.PI / 2} rotation-z={0.35} receiveShadow>
        <planeGeometry args={[5.8, 2.5]} />
        <meshStandardMaterial color={p.path} roughness={0.85} />
      </mesh>
      {/* East riverbank trail from bridge (5.8, 0) to portal (9.4, 0) */}
      <mesh position={[7.8, 0.02, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[5.2, 2.6]} />
        <meshStandardMaterial color={p.path} roughness={0.85} />
      </mesh>

      {/* Guiding stepping rings across the bridge */}
      {[-7.2, -3.1, -1.1, 1.1, 3.1, 7.2].map((x) => (
        <SteppingRing key={x} position={[x, 0.25, 0]} color={p.gold} />
      ))}

      {/* GRAND BRIDGE DECK (x = -5.8 .. 5.8, z = -1.55 .. 1.55) */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[11.8, 0.24, 3.25]} />
        <meshStandardMaterial color="#d4a36a" roughness={0.72} />
      </mesh>
      {/* Bridge Side Railings */}
      {[-1.52, 1.52].map((z) => (
        <mesh key={z} position={[0, 0.85, z]}>
          <boxGeometry args={[11.6, 0.12, 0.12]} />
          <meshStandardMaterial color={p.gold} metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
      <Instances limit={20} castShadow>
        <boxGeometry args={[0.14, 0.72, 0.14]} />
        <meshStandardMaterial color={p.teal} roughness={0.55} />
        {Array.from({ length: 16 }, (_, i) => {
          const x = -5.0 + Math.floor(i / 2) * 1.42;
          const z = i % 2 === 0 ? -1.52 : 1.52;
          return <Instance key={i} position={[x, 0.5, z]} />;
        })}
      </Instances>

      {/* FIVE PRAYER GATES ALONG THE GRAND BRIDGE */}
      {FIVE_PRAYER_GATES.map((g, idx) => (
        <group key={g.label} position={[g.x, 0.22, 0]}>
          {/* Left & Right Arch Posts */}
          {[-1.42, 1.42].map((z) => (
            <mesh key={z} position={[0, 1.35, z]} castShadow>
              <cylinderGeometry args={[0.12, 0.15, 2.7, 10]} />
              <meshStandardMaterial color={p.white} roughness={0.6} />
            </mesh>
          ))}
          {/* Colored Prayer Arch Top */}
          <mesh position={[0, 2.75, 0]} castShadow>
            <boxGeometry args={[0.38, 0.5, 3.15]} />
            <meshStandardMaterial color={g.color} roughness={0.42} />
          </mesh>
          {/* Decorative Crescent/Star Crown */}
          <mesh position={[0, 3.25, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color={g.accent} emissive={g.accent} emissiveIntensity={0.45} />
          </mesh>
          {/* Number / Time Marker Orb on side posts */}
          <mesh position={[0, 2.0 + (idx % 2) * 0.1, -1.42]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color={g.color} emissive={g.color} emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}

      {/* Riverbank Forest Trees & Rocks */}
      <Suspense fallback={null}>
        {[
          [-9.5, -7.5],
          [-8.5, 7.8],
          [-11.0, -2.5],
          [8.8, -7.2],
          [9.2, 7.2],
          [11.5, -3.5],
          [11.5, 4.0],
          [-7.5, -10.5],
          [7.5, -10.5],
        ].map(([x, z], i) => (
          <Prop key={i} url={tree.url} height={4.8} position={[x ?? 0, 0, z ?? 0]} />
        ))}
      </Suspense>

      {/* Riverbank boulders & flowers */}
      <Instances limit={8}>
        <dodecahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color={p.stone} flatShading roughness={0.9} />
        <Instance position={[-5.7, 0.35, -4.5]} scale={1.2} />
        <Instance position={[-5.8, 0.3, 4.2]} scale={0.9} />
        <Instance position={[5.8, 0.35, -5.0]} scale={1.1} />
        <Instance position={[5.7, 0.3, 5.2]} scale={1.3} />
      </Instances>

      <FlowerBed position={[-8.0, 0, 5.2]} color={p.coral} />
      <FlowerBed position={[-7.5, 0, -4.5]} color="#f3c14b" />
      <FlowerBed position={[7.4, 0, 4.2]} color="#e88db4" />
      <FlowerBed position={[7.4, 0, -4.2]} color={p.coral} />

      <LanternPost position={[-6.0, 0, -1.9]} palette={p} />
      <LanternPost position={[-6.0, 0, 1.9]} palette={p} />
      <LanternPost position={[6.0, 0, -1.9]} palette={p} />
      <LanternPost position={[6.0, 0, 1.9]} palette={p} />
    </group>
  );
}
