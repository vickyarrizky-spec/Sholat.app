import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import { Instances, Instance } from "@react-three/drei";
import { Prop, type Palette } from "../AdventureScene";
import { FlowerBed, LanternPost, SteppingRing } from "./SharedWorldParts";
import tree from "@/assets/models/adventure-trees.glb.asset.json";

export function HutanSunnahWorld({ palette: p }: { palette: Palette }) {
  const cascadeRef = useRef<Mesh>(null);
  const foamRef = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cascadeRef.current) {
      cascadeRef.current.position.y = 2.1 + Math.sin(t * 7) * 0.06;
    }
    if (foamRef.current) {
      const s = 1 + Math.sin(t * 4) * 0.14;
      foamRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      {/* Winding forest trails: North spawn (0, -9.6) -> wooden bridge (1.5, 0.45) -> gazebo (-3.0, 4.2) -> South portal (0, 9.4) */}
      <mesh position={[0.75, 0.02, -4.6]} rotation-x={-Math.PI / 2} rotation-z={0.16} receiveShadow>
        <planeGeometry args={[2.4, 10.6]} />
        <meshStandardMaterial color="#b99a74" roughness={0.92} />
      </mesh>
      <mesh position={[-0.75, 0.02, 2.8]} rotation-x={-Math.PI / 2} rotation-z={-0.68} receiveShadow>
        <planeGeometry args={[2.3, 6.8]} />
        <meshStandardMaterial color="#b99a74" roughness={0.92} />
      </mesh>
      <mesh position={[-1.5, 0.02, 6.8]} rotation-x={-Math.PI / 2} rotation-z={0.5} receiveShadow>
        <planeGeometry args={[2.4, 6.4]} />
        <meshStandardMaterial color="#b99a74" roughness={0.92} />
      </mesh>

      {/* Guiding rings */}
      {[
        [0.4, -7.2],
        [1.1, -3.5],
        [1.5, 0.45],
        [-0.8, 2.8],
        [-1.6, 6.8],
      ].map(([x, z], idx) => (
        <SteppingRing key={idx} position={[x ?? 0, 0.04, z ?? 0]} color={p.gold} />
      ))}

      {/* CLIFF & ANIMATED WATERFALL ON WEST BANK (-8.4, 0) */}
      <group position={[-8.2, 0, 0]}>
        {/* Layered cliff boulders */}
        <mesh position={[-0.6, 2.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.8, 4.8, 6.2]} />
          <meshStandardMaterial color="#6e7c7b" flatShading roughness={0.92} />
        </mesh>
        <mesh position={[-1.4, 4.6, -1.2]} castShadow>
          <dodecahedronGeometry args={[1.6, 0]} />
          <meshStandardMaterial color="#5c6c6b" flatShading roughness={0.9} />
        </mesh>
        <mesh position={[-1.2, 4.4, 1.5]} castShadow>
          <dodecahedronGeometry args={[1.45, 0]} />
          <meshStandardMaterial color="#657574" flatShading roughness={0.9} />
        </mesh>
        {/* Top river lip */}
        <mesh position={[0.4, 4.3, 0]}>
          <boxGeometry args={[2.0, 0.22, 2.3]} />
          <meshStandardMaterial color="#58b9e6" roughness={0.2} />
        </mesh>
        {/* Animated cascading waterfall sheet */}
        <mesh ref={cascadeRef} position={[1.38, 2.1, 0]}>
          <boxGeometry args={[0.28, 4.3, 2.05]} />
          <meshStandardMaterial color="#87d8f7" emissive="#4eb5e0" emissiveIntensity={0.22} transparent opacity={0.86} roughness={0.18} />
        </mesh>
        {/* Splash plunge pool */}
        <mesh position={[2.2, 0.055, 0.2]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[2.7, 24]} />
          <meshStandardMaterial color={p.water} roughness={0.18} metalness={0.22} />
        </mesh>
        {/* Animated white foam ring at base of waterfall */}
        <mesh ref={foamRef} position={[1.8, 0.075, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.55, 1.15, 20]} />
          <meshStandardMaterial color="#eefaff" transparent opacity={0.78} />
        </mesh>
      </group>

      {/* FOREST STREAM flowing east from the plunge pool */}
      <mesh position={[2.2, 0.04, 0.45]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[22, 2.35]} />
        <meshStandardMaterial color={p.water} metalness={0.22} roughness={0.2} />
      </mesh>

      {/* WOODEN BRIDGE crossing the stream at x = 1.5, z = 0.45 */}
      <group position={[1.5, 0, 0.45]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.9, 0.24, 3.1]} />
          <meshStandardMaterial color="#8b5a34" roughness={0.85} />
        </mesh>
        {/* Bridge Wooden Handrails */}
        {[-1.35, 1.35].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 0.85, 0]}>
              <boxGeometry args={[0.14, 0.12, 3.1]} />
              <meshStandardMaterial color="#a67247" roughness={0.8} />
            </mesh>
            {[-1.25, 0, 1.25].map((z) => (
              <mesh key={z} position={[0, 0.5, z]} castShadow>
                <cylinderGeometry args={[0.08, 0.09, 0.8, 8]} />
                <meshStandardMaterial color="#6e4425" roughness={0.85} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Sunnah Gazebo Canopy behind checkpoint (-3.0, 4.2) */}
      <group position={[-3.0, 0, 4.2]}>
        {[
          [-1.4, -1.4],
          [1.4, -1.4],
          [-1.4, 1.4],
          [1.4, 1.4],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px ?? 0, 1.35, pz ?? 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 2.7, 8]} />
            <meshStandardMaterial color="#7d502d" roughness={0.85} />
          </mesh>
        ))}
        <mesh position={[0, 2.95, 0]} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[2.35, 1.15, 4]} />
          <meshStandardMaterial color={p.teal} roughness={0.65} />
        </mesh>
      </group>

      {/* Dense Layered Forest Trees */}
      <Suspense fallback={null}>
        {[
          [-7.5, -8.5],
          [-4.2, -9.2],
          [5.2, -9.0],
          [8.8, -6.5],
          [8.5, -2.5],
          [8.8, 3.8],
          [8.2, 8.2],
          [-7.8, 7.2],
          [-4.8, 9.5],
          [4.8, 9.5],
          [-11.5, -5.0],
          [-11.2, 5.2],
        ].map(([x, z], idx) => (
          <Prop key={idx} url={tree.url} height={5.4 + (idx % 3) * 0.45} position={[x ?? 0, 0, z ?? 0]} />
        ))}
      </Suspense>

      {/* Forest Rocks & Flowers */}
      <Instances limit={8}>
        <dodecahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial color={p.stone} flatShading roughness={0.9} />
        <Instance position={[-5.2, 0.25, -2.5]} />
        <Instance position={[-4.5, 0.25, 2.2]} />
        <Instance position={[4.4, 0.25, -1.2]} />
        <Instance position={[4.8, 0.25, 1.9]} />
      </Instances>

      <FlowerBed position={[-2.2, 0, -6.5]} color="#f3c14b" />
      <FlowerBed position={[4.4, 0, -4.4]} color={p.coral} />
      <FlowerBed position={[-5.4, 0, 4.6]} color="#e88db4" />

      <LanternPost position={[-0.2, 0, -1.4]} palette={p} glowColor="#a8f5e0" />
      <LanternPost position={[3.2, 0, 2.3]} palette={p} glowColor="#a8f5e0" />
    </group>
  );
}
