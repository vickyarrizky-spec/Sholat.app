import { Suspense } from "react";
import { Prop, type Palette } from "../AdventureScene";
import { FlowerBed, LanternPost, SteppingRing } from "./SharedWorldParts";
import tree from "@/assets/models/adventure-trees.glb.asset.json";
import house from "@/assets/models/adventure-house.glb.asset.json";
import tower from "@/assets/models/realm-tower.glb.asset.json";

export function DesaWorld({ palette: p }: { palette: Palette }) {
  return (
    <group>
      {/* Main village path running from south entrance to mosque plaza */}
      <mesh position={[0, 0.02, 1.2]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[2.8, 19.5]} />
        <meshStandardMaterial color={p.path} roughness={0.85} />
      </mesh>
      {/* Village side lane connecting houses & mission pedestal */}
      <mesh position={[0, 0.022, 1.8]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[12.4, 2.2]} />
        <meshStandardMaterial color={p.path} roughness={0.85} />
      </mesh>

      {/* Morning stepping rings guiding from spawn toward mosque courtyard */}
      {[8.0, 5.2, 2.4, -2.5, -5.0].map((z) => (
        <SteppingRing key={z} position={[0, 0.035, z]} color={p.gold} />
      ))}

      {/* Small Village Mosque Landmark behind the exit gate */}
      <group position={[0, 0, -12.8]}>
        <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 3.8, 3.6]} />
          <meshStandardMaterial color={p.white} roughness={0.78} />
        </mesh>
        {/* Teal Dome */}
        <mesh position={[0, 4.0, 0]} castShadow>
          <sphereGeometry args={[1.85, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={p.teal} roughness={0.38} metalness={0.22} />
        </mesh>
        {/* Golden Crescent Finial */}
        <mesh position={[0, 6.05, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 0.65, 8]} />
          <meshStandardMaterial color={p.gold} metalness={0.65} roughness={0.25} />
        </mesh>
        <mesh position={[0, 6.45, 0]}>
          <torusGeometry args={[0.2, 0.045, 8, 16, Math.PI * 1.4]} />
          <meshStandardMaterial color={p.gold} metalness={0.7} roughness={0.22} />
        </mesh>
        {/* Mosque Windows & Porch */}
        {[-2.2, 2.2].map((x) => (
          <mesh key={x} position={[x, 2.0, 1.82]}>
            <boxGeometry args={[0.85, 1.45, 0.08]} />
            <meshStandardMaterial color={p.water} roughness={0.25} />
          </mesh>
        ))}
        <mesh position={[0, 0.04, 3.2]} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[6.2, 3.6]} />
          <meshStandardMaterial color="#e8decb" roughness={0.8} />
        </mesh>
        {/* Courtyard Side Walls */}
        {[-4.2, 4.2].map((x) => (
          <mesh key={x} position={[x, 0.7, 3.2]} castShadow>
            <boxGeometry args={[3.4, 1.4, 0.45]} />
            <meshStandardMaterial color={p.white} roughness={0.75} />
          </mesh>
        ))}
        <Suspense fallback={null}>
          <Prop url={tower.url} height={6.6} position={[-4.1, 0, 0.5]} />
          <Prop url={tower.url} height={6.6} position={[4.1, 0, 0.5]} />
        </Suspense>
      </group>

      {/* Village Houses & Shady Trees */}
      <Suspense fallback={null}>
        <Prop url={house.url} height={4.4} position={[-7.2, 0, 2.5]} />
        <Prop url={house.url} height={4.3} position={[7.2, 0, -2.8]} />
        <Prop url={house.url} height={4.0} position={[7.2, 0, 5.2]} />

        {[
          [-9.5, -5.5],
          [9.5, -6.5],
          [-9.2, 8.2],
          [9.2, 9.2],
          [-5.5, -10.5],
          [5.5, -10.5],
          [-12.5, 0],
          [12.5, 1.2],
        ].map(([x, z], idx) => (
          <Prop key={idx} url={tree.url} height={4.5} position={[x ?? 0, 0, z ?? 0]} />
        ))}
      </Suspense>

      {/* Morning Garden Beds & Warm Lanterns */}
      <FlowerBed position={[-3.2, 0, 8.4]} color={p.coral} />
      <FlowerBed position={[3.2, 0, 8.4]} color="#e88db4" />
      <FlowerBed position={[-3.5, 0, -4.6]} color={p.coral} />
      <FlowerBed position={[3.5, 0, -4.6]} color="#e88db4" />

      <LanternPost position={[-1.9, 0, 8.2]} palette={p} />
      <LanternPost position={[1.9, 0, 8.2]} palette={p} />
      <LanternPost position={[-2.2, 0, -6.2]} palette={p} />
      <LanternPost position={[2.2, 0, -6.2]} palette={p} />
    </group>
  );
}
