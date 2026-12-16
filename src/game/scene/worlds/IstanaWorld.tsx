import { Suspense } from "react";
import { Prop, type Palette } from "../AdventureScene";
import { FlowerBed, LanternPost, SteppingRing } from "./SharedWorldParts";
import tree from "@/assets/models/adventure-trees.glb.asset.json";
import fountain from "@/assets/models/adventure-fountain.glb.asset.json";
import tower from "@/assets/models/realm-tower.glb.asset.json";

export function IstanaWorld({ palette: p }: { palette: Palette }) {
  return (
    <group>
      {/* Royal Marble Promenade & Carpet Runner */}
      <mesh position={[0, 0.02, 1.2]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[5.4, 21.5]} />
        <meshStandardMaterial color="#ede2cf" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.028, 1.2]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[2.1, 20.5]} />
        <meshStandardMaterial color="#c95b4b" roughness={0.78} />
      </mesh>

      {/* Grand 8-Pointed Star Medallion Inlay around Center Mission Pedestal (0, -1.4) */}
      <group position={[0, 0.032, -1.4]}>
        <mesh rotation-x={-Math.PI / 2}>
          <circleGeometry args={[3.4, 32]} />
          <meshStandardMaterial color="#f5ebd8" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.004, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[4.4, 4.4]} />
          <meshStandardMaterial color={p.gold} metalness={0.35} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.006, 0]} rotation-x={-Math.PI / 2} rotation-z={Math.PI / 4}>
          <planeGeometry args={[4.4, 4.4]} />
          <meshStandardMaterial color={p.teal} roughness={0.45} />
        </mesh>
      </group>

      {/* Guiding golden rings */}
      {[8.6, 5.2, 2.2, -4.8].map((z) => (
        <SteppingRing key={z} position={[0, 0.042, z]} color={p.gold} />
      ))}

      {/* ROYAL ENTRY GATEHOUSE at z = 7.4 (Player starts at z = 10.2 and walks through it!) */}
      <group position={[0, 0, 7.4]}>
        {[-3.0, 3.0].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 2.1, 0]} castShadow>
              <boxGeometry args={[1.3, 4.2, 1.1]} />
              <meshStandardMaterial color={p.white} roughness={0.65} />
            </mesh>
            <mesh position={[0, 4.45, 0]} castShadow>
              <sphereGeometry args={[0.68, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={p.gold} metalness={0.5} roughness={0.3} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 3.85, 0]} castShadow>
          <boxGeometry args={[6.6, 0.72, 1.0]} />
          <meshStandardMaterial color={p.gold} metalness={0.45} roughness={0.32} />
        </mesh>
      </group>

      {/* Twin Royal Courtyard Fountains at (±5.8, -1.5) */}
      <Suspense fallback={null}>
        {[-5.8, 5.8].map((x) => (
          <Prop key={x} url={fountain.url} height={2.8} position={[x, 0, -1.5]} />
        ))}
      </Suspense>

      {/* GRAND PALACE LANDMARK behind Exit Gate */}
      <group position={[0, 0, -13.5]}>
        <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.2, 5.6, 4.0]} />
          <meshStandardMaterial color={p.white} roughness={0.7} />
        </mesh>
        {/* Central Golden Palace Dome */}
        <mesh position={[0, 5.85, 0]} castShadow>
          <sphereGeometry args={[2.6, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={p.gold} metalness={0.55} roughness={0.26} />
        </mesh>
        {/* Finial Crescent */}
        <mesh position={[0, 8.65, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.9, 8]} />
          <meshStandardMaterial color={p.gold} metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh position={[0, 9.2, 0]}>
          <torusGeometry args={[0.28, 0.055, 8, 18, Math.PI * 1.4]} />
          <meshStandardMaterial color={p.gold} metalness={0.75} roughness={0.2} />
        </mesh>
        {/* Side Domes */}
        {[-3.9, 3.9].map((x) => (
          <mesh key={x} position={[x, 5.65, 0]} castShadow>
            <sphereGeometry args={[1.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={p.teal} roughness={0.4} />
          </mesh>
        ))}
        {/* Palace Windows */}
        {[-3.8, -2.0, 2.0, 3.8].map((x) => (
          <mesh key={x} position={[x, 2.9, 2.03]}>
            <boxGeometry args={[0.8, 1.85, 0.08]} />
            <meshStandardMaterial color={p.water} emissive={p.gold} emissiveIntensity={0.18} roughness={0.2} />
          </mesh>
        ))}
        {/* Palace Courtyard Walls */}
        {[-4.4, 4.4].map((x) => (
          <mesh key={x} position={[x, 0.95, 4.4]} castShadow>
            <boxGeometry args={[4.2, 1.9, 0.55]} />
            <meshStandardMaterial color={p.white} roughness={0.7} />
          </mesh>
        ))}
        <Suspense fallback={null}>
          <Prop url={tower.url} height={9.0} position={[-6.2, 0, 0.4]} />
          <Prop url={tower.url} height={9.0} position={[6.2, 0, 0.4]} />
        </Suspense>
      </group>

      {/* Royal Courtyard Lanterns, Flowers & Framing Trees */}
      <LanternPost position={[-2.9, 0, 4.4]} palette={p} glowColor="#ffe28a" />
      <LanternPost position={[2.9, 0, 4.4]} palette={p} glowColor="#ffe28a" />
      <LanternPost position={[-3.2, 0, -5.6]} palette={p} glowColor="#ffe28a" />
      <LanternPost position={[3.2, 0, -5.6]} palette={p} glowColor="#ffe28a" />

      <FlowerBed position={[-5.2, 0, 4.8]} color={p.coral} />
      <FlowerBed position={[5.2, 0, 4.8]} color="#f3c14b" />
      <FlowerBed position={[-5.4, 0, -5.4]} color="#e88db4" />
      <FlowerBed position={[5.4, 0, -5.4]} color={p.coral} />

      <Suspense fallback={null}>
        {[
          [-9.6, 8.8],
          [9.6, 8.8],
          [-9.6, 2.0],
          [9.6, 2.0],
          [-9.6, -5.5],
          [9.6, -5.5],
        ].map(([x, z], idx) => (
          <Prop key={idx} url={tree.url} height={4.6} position={[x ?? 0, 0, z ?? 0]} />
        ))}
      </Suspense>
    </group>
  );
}
