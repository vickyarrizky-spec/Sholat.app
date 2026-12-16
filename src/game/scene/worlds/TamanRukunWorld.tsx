import { Suspense } from "react";
import { Prop, type Palette } from "../AdventureScene";
import { FlowerBed, LanternPost, SteppingRing } from "./SharedWorldParts";
import tree from "@/assets/models/adventure-trees.glb.asset.json";
import fountain from "@/assets/models/adventure-fountain.glb.asset.json";

export function TamanRukunWorld({ palette: p }: { palette: Palette }) {
  return (
    <group>
      {/* Diagonal stone garden promenade from SE (8.8, 8.8) to NW (-8.6, -8.6) */}
      <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2} rotation-z={Math.PI / 4} receiveShadow>
        <planeGeometry args={[2.9, 28]} />
        <meshStandardMaterial color={p.path} roughness={0.84} />
      </mesh>
      {/* Circular central garden plaza */}
      <mesh position={[-0.2, 0.024, -1.6]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[5.8, 36]} />
        <meshStandardMaterial color="#e6dcc8" roughness={0.8} />
      </mesh>

      {/* Guiding golden rings along diagonal route */}
      {[
        [7.0, 7.0],
        [4.2, 4.2],
        [-4.2, -4.2],
        [-6.6, -6.6],
      ].map(([x, z], idx) => (
        <SteppingRing key={idx} position={[x ?? 0, 0.035, z ?? 0]} color={p.gold} />
      ))}

      {/* Central Grand Fountain at (1.6, -1.6) */}
      <group position={[1.6, 0, -1.6]}>
        <mesh position={[0, 0.18, 0]} receiveShadow>
          <cylinderGeometry args={[1.9, 2.05, 0.36, 24]} />
          <meshStandardMaterial color={p.white} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.37, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.65, 24]} />
          <meshStandardMaterial color={p.water} roughness={0.18} metalness={0.2} />
        </mesh>
        <Suspense fallback={null}>
          <Prop url={fountain.url} height={2.8} position={[0, 0.25, 0]} />
        </Suspense>
      </group>

      {/* 5 Rukun Sholat Ornamental Pillars curving around the mission pedestal (-2.0, -1.6) */}
      {[-2.4, -1.2, 0, 1.2, 2.4].map((offset, idx) => {
        const angle = -Math.PI * 0.75 + (idx - 2) * 0.38;
        const px = -2.0 + Math.cos(angle) * 2.55;
        const pz = -1.6 + Math.sin(angle) * 2.55;
        return (
          <group key={offset} position={[px, 0, pz]}>
            <mesh position={[0, 1.15, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.26, 2.3, 12]} />
              <meshStandardMaterial color={p.white} roughness={0.55} />
            </mesh>
            <mesh position={[0, 2.45, 0]} castShadow>
              <sphereGeometry args={[0.26, 10, 10]} />
              <meshStandardMaterial color={idx % 2 === 0 ? p.gold : p.teal} metalness={0.35} roughness={0.35} />
            </mesh>
          </group>
        );
      })}

      {/* Rich Flower Beds framing the garden */}
      <FlowerBed position={[7.4, 0, 5.0]} color={p.coral} />
      <FlowerBed position={[4.8, 0, 7.6]} color="#e88db4" />
      <FlowerBed position={[3.2, 0, 1.8]} color={p.gold} />
      <FlowerBed position={[-5.2, 0, 2.2]} color={p.coral} />
      <FlowerBed position={[2.2, 0, -5.6]} color="#e88db4" />
      <FlowerBed position={[-6.0, 0, -5.2]} color={p.coral} />
      <FlowerBed position={[-5.0, 0, -9.2]} color="#f3c14b" />
      <FlowerBed position={[-9.2, 0, -5.0]} color="#e88db4" />

      {/* Garden Lanterns & Shade Trees */}
      <LanternPost position={[6.8, 0, 6.8]} palette={p} />
      <LanternPost position={[-4.5, 0, -1.6]} palette={p} />
      <LanternPost position={[-6.8, 0, -6.8]} palette={p} />

      <Suspense fallback={null}>
        {[
          [9.5, -4.5],
          [9.5, 2.5],
          [2.5, 9.5],
          [-4.5, 9.2],
          [-9.6, 3.5],
          [-9.8, -1.5],
          [-2.0, -9.8],
          [4.5, -9.6],
        ].map(([x, z], idx) => (
          <Prop key={idx} url={tree.url} height={4.9} position={[x ?? 0, 0, z ?? 0]} />
        ))}
      </Suspense>
    </group>
  );
}
