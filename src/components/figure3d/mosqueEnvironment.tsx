import { Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createMarbleFloorPBR, createMosqueTilePBR, createSajadahPBR, type PBRMapSet } from "./pbrTextures";

const PILLAR_ANGLES = [
  -Math.PI * 0.85,
  -Math.PI * 0.62,
  -Math.PI * 0.38,
  -Math.PI * 0.15,
  Math.PI * 0.15,
  Math.PI * 0.38,
  Math.PI * 0.62,
  Math.PI * 0.85,
];

const WINDOW_ANGLES = [
  -Math.PI * 0.73,
  -Math.PI * 0.5,
  -Math.PI * 0.27,
  0,
  Math.PI * 0.27,
  Math.PI * 0.5,
  Math.PI * 0.73,
];

const PLANTER_POSITIONS: [number, number, number][] = [
  [-4.1, 0, -4.5],
  [4.1, 0, -4.5],
  [-5.2, 0, -1.2],
  [5.2, 0, -1.2],
];

function createLightShaftTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(255, 249, 232, 0.85)");
  grad.addColorStop(0.55, "rgba(246, 252, 248, 0.35)");
  grad.addColorStop(1, "rgba(240, 250, 248, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  // Soft horizontal falloff so edges vanish smoothly
  ctx.globalCompositeOperation = "destination-in";
  const sideGrad = ctx.createLinearGradient(0, 0, 128, 0);
  sideGrad.addColorStop(0, "rgba(0,0,0,0)");
  sideGrad.addColorStop(0.25, "rgba(0,0,0,1)");
  sideGrad.addColorStop(0.75, "rgba(0,0,0,1)");
  sideGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function MosquePillar({
  angle,
  radius,
  tilePBR,
}: {
  angle: number;
  radius: number;
  tilePBR: PBRMapSet;
}) {
  const x = Math.sin(angle) * radius;
  const z = -Math.cos(angle) * radius;
  return (
    <group position={[x, 0, z]} rotation={[0, -angle, 0]}>
      {/* Stepped octagonal marble plinth */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.46, 0.5, 0.16, 8]} />
        <meshStandardMaterial color="#e7e4dc" roughness={0.3} metalness={0.05} />
      </mesh>
      {/* Turquoise-emerald zellige inlaid pedestal */}
      <mesh position={[0, 0.44, 0]} receiveShadow>
        <boxGeometry args={[0.7, 0.56, 0.7]} />
        <meshStandardMaterial
          map={tilePBR.map}
          normalMap={tilePBR.normalMap}
          roughnessMap={tilePBR.roughnessMap}
          roughness={0.42}
          metalness={0.06}
        />
      </mesh>
      {/* Pearl-white pedestal cornice + gold trim */}
      <mesh position={[0, 0.76, 0]} receiveShadow>
        <boxGeometry args={[0.78, 0.1, 0.78]} />
        <meshStandardMaterial color="#f2efe7" roughness={0.28} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.83, 0]}>
        <cylinderGeometry args={[0.31, 0.34, 0.06, 20]} />
        <meshStandardMaterial color="#d3b260" roughness={0.3} metalness={0.78} />
      </mesh>

      {/* Tall fluted/octagonal pearl-white marble column shaft */}
      <mesh position={[0, 2.65, 0]} receiveShadow>
        <cylinderGeometry args={[0.25, 0.29, 3.6, 16]} />
        <meshPhysicalMaterial
          color="#f7f5ef"
          roughness={0.22}
          metalness={0.03}
          clearcoat={0.22}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* Brushed gold astragal necking ring */}
      <mesh position={[0, 4.46, 0]}>
        <cylinderGeometry args={[0.28, 0.27, 0.07, 20]} />
        <meshStandardMaterial color="#d4b362" roughness={0.28} metalness={0.8} />
      </mesh>

      {/* Layered Islamic muqarnas-inspired emerald/gold capital */}
      <mesh position={[0, 4.65, 0]}>
        <cylinderGeometry args={[0.38, 0.26, 0.32, 8]} />
        <meshStandardMaterial color="#186b53" roughness={0.45} metalness={0.12} />
      </mesh>
      <mesh position={[0, 4.86, 0]}>
        <boxGeometry args={[0.84, 0.12, 0.84]} />
        <meshStandardMaterial color="#efeae0" roughness={0.32} metalness={0.06} />
      </mesh>
    </group>
  );
}

function ArchedWindowWall({
  angle,
  radius,
  tilePBR,
  shaftTex,
  showShaft,
}: {
  angle: number;
  radius: number;
  tilePBR: PBRMapSet;
  shaftTex: THREE.Texture;
  showShaft: boolean;
}) {
  const x = Math.sin(angle) * radius;
  const z = -Math.cos(angle) * radius;
  return (
    <group position={[x, 0, z]} rotation={[0, -angle, 0]}>
      {/* Pearl-white stucco wall flanking arched window */}
      <mesh position={[-1.08, 2.55, 0]}>
        <boxGeometry args={[0.88, 5.1, 0.24]} />
        <meshStandardMaterial color="#f5f3ec" roughness={0.72} />
      </mesh>
      <mesh position={[1.08, 2.55, 0]}>
        <boxGeometry args={[0.88, 5.1, 0.24]} />
        <meshStandardMaterial color="#f5f3ec" roughness={0.72} />
      </mesh>
      <mesh position={[0, 4.45, 0]}>
        <boxGeometry args={[3.04, 1.3, 0.24]} />
        <meshStandardMaterial color="#f5f3ec" roughness={0.72} />
      </mesh>

      {/* Turquoise-emerald Islamic zellige dado wainscot along lower wall */}
      <mesh position={[-1.08, 0.62, 0.125]}>
        <boxGeometry args={[0.86, 1.24, 0.03]} />
        <meshStandardMaterial
          map={tilePBR.map}
          normalMap={tilePBR.normalMap}
          roughnessMap={tilePBR.roughnessMap}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[1.08, 0.62, 0.125]}>
        <boxGeometry args={[0.86, 1.24, 0.03]} />
        <meshStandardMaterial
          map={tilePBR.map}
          normalMap={tilePBR.normalMap}
          roughnessMap={tilePBR.roughnessMap}
          roughness={0.38}
        />
      </mesh>
      {/* Soft gold trim rail above dado */}
      <mesh position={[-1.08, 1.26, 0.135]}>
        <boxGeometry args={[0.88, 0.05, 0.04]} />
        <meshStandardMaterial color="#d4b362" roughness={0.32} metalness={0.75} />
      </mesh>
      <mesh position={[1.08, 1.26, 0.135]}>
        <boxGeometry args={[0.88, 0.05, 0.04]} />
        <meshStandardMaterial color="#d4b362" roughness={0.32} metalness={0.75} />
      </mesh>

      {/* Luminous warm morning sky window pane */}
      <mesh position={[0, 2.08, 0.04]}>
        <planeGeometry args={[1.38, 3.55]} />
        <meshBasicMaterial color="#fdfcf5" />
      </mesh>
      {/* Arched Islamic transom */}
      <mesh position={[0, 3.65, 0.04]}>
        <circleGeometry args={[0.7, 28, 0, Math.PI]} />
        <meshBasicMaterial color="#fdfcf5" />
      </mesh>
      {/* Turquoise-gold arched frame accent */}
      <mesh position={[0, 3.65, 0.07]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.7, 0.04, 8, 28, Math.PI]} />
        <meshStandardMaterial color="#1f7b6d" roughness={0.45} metalness={0.18} />
      </mesh>

      {/* Mashrabiya latticework mullions */}
      {[-0.36, 0, 0.36].map((mx) => (
        <mesh key={mx} position={[mx, 2.1, 0.075]}>
          <boxGeometry args={[0.032, 3.55, 0.035]} />
          <meshStandardMaterial color="#ddd5c2" roughness={0.55} />
        </mesh>
      ))}
      {[0.95, 1.75, 2.55, 3.35].map((my) => (
        <mesh key={my} position={[0, my, 0.075]}>
          <boxGeometry args={[1.4, 0.032, 0.035]} />
          <meshStandardMaterial color="#ddd5c2" roughness={0.55} />
        </mesh>
      ))}

      {/* Soft atmospheric morning light shaft slanting gently from arched window */}
      {showShaft && (
        <mesh position={[0, 2.15, 2.35]} rotation={[-0.78, 0, 0]}>
          <planeGeometry args={[1.45, 5.2]} />
          <meshBasicMaterial
            map={shaftTex}
            transparent
            opacity={0.055}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Emerald-glazed planter pot */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.18, 0.48, 18]} />
        <meshStandardMaterial color="#1b5443" roughness={0.42} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.04, 18]} />
        <meshStandardMaterial color="#d2b262" roughness={0.35} metalness={0.72} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.47, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.03, 14]} />
        <meshStandardMaterial color="#382c23" roughness={0.95} />
      </mesh>
      {/* Lush palm/ficus fronds */}
      {[-0.36, -0.12, 0.14, 0.36, 0.0].map((rot, idx) => (
        <group key={idx} position={[0, 0.48, 0]} rotation={[rot * 0.5, idx * 1.25, rot]}>
          <mesh position={[0, 0.36 + (idx % 2) * 0.12, 0]} scale={[0.42, 1.35, 0.14]} castShadow>
            <sphereGeometry args={[0.22, 10, 8]} />
            <meshStandardMaterial color={idx % 2 === 0 ? "#2e6d47" : "#3d7f55"} roughness={0.62} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function MosqueLightingAndEnvironment({ softWebGL }: { softWebGL: boolean }) {
  return (
    <>
      <color attach="background" args={["#edf3f0"]} />
      <fog attach="fog" args={["#edf3f0", 8.2, 17.5]} />

      {/* Warm morning sun key light + cool turquoise-pearl GI bounce */}
      <hemisphereLight args={["#fffdf7", "#bfe0d8", 0.92]} />
      <directionalLight
        position={[3.4, 5.8, 3.6]}
        intensity={1.78}
        color="#fff6e6"
        castShadow={!softWebGL}
        shadow-mapSize={[softWebGL ? 512 : 1024, softWebGL ? 512 : 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-2.2}
        shadow-camera-right={2.2}
        shadow-camera-top={2.4}
        shadow-camera-bottom={-2.2}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      {/* Cool turquoise daylight rim from arched windows */}
      <directionalLight position={[-3.2, 3.2, -3.5]} intensity={0.7} color="#d4f2ec" />
      {/* Subtle warm separation rim from opposite side */}
      <directionalLight position={[2.8, 2.4, -2.8]} intensity={0.38} color="#ffefd5" />

      <Environment resolution={softWebGL ? 32 : 64}>
        {/* Mosque dome ceiling skylight */}
        <Lightformer form="rect" intensity={1.85} color="#fffdf6" position={[0, 6.2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 12, 1]} />
        {/* Warm right arched daylight window */}
        <Lightformer form="rect" intensity={1.65} color="#fff2d8" position={[6, 2.5, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 4.5, 1]} />
        {/* Cool turquoise left arched window */}
        <Lightformer form="rect" intensity={1.45} color="#d6f4ee" position={[-6, 2.5, -1]} rotation={[0, Math.PI / 2, 0]} scale={[8, 4.5, 1]} />
        {/* Soft floor marble bounce */}
        <Lightformer form="circle" intensity={0.55} color="#e7efe9" position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[10, 10, 1]} />
      </Environment>
    </>
  );
}

export function MosqueRoom() {
  const { gl } = useThree();
  const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());

  const marblePBR = useMemo(() => createMarbleFloorPBR(maxAniso), [maxAniso]);
  const sajadahPBR = useMemo(() => createSajadahPBR(maxAniso), [maxAniso]);
  const tilePBR = useMemo(() => createMosqueTilePBR(maxAniso, 2, 2), [maxAniso]);
  const shaftTex = useMemo(() => createLightShaftTexture(), []);

  useEffect(() => {
    return () => {
      marblePBR.dispose();
      sajadahPBR.dispose();
      tilePBR.dispose();
      shaftTex.dispose();
    };
  }, [marblePBR, sajadahPBR, tilePBR, shaftTex]);

  const fringeOffsets = useMemo(() => {
    const arr: number[] = [];
    for (let x = -0.355; x <= 0.356; x += 0.036) {
      arr.push(x);
    }
    return arr;
  }, []);

  return (
    <group>
      {/* Glossy pearl-cream marble mosque floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[11, 64]} />
        <meshPhysicalMaterial
          map={marblePBR.map}
          normalMap={marblePBR.normalMap}
          normalScale={new THREE.Vector2(0.28, 0.28)}
          roughnessMap={marblePBR.roughnessMap}
          roughness={0.28}
          metalness={0.04}
          clearcoat={0.35}
          clearcoatRoughness={0.2}
          envMapIntensity={0.95}
        />
      </mesh>

      {/* Concentric emerald-turquoise & gold marble sanctuary inlay rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0.05]}>
        <ringGeometry args={[2.08, 2.15, 64]} />
        <meshStandardMaterial color="#1a7462" roughness={0.28} metalness={0.14} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0012, 0.05]}>
        <ringGeometry args={[2.16, 2.19, 64]} />
        <meshStandardMaterial color="#d3b260" roughness={0.32} metalness={0.75} />
      </mesh>

      {/* Emerald-gold woven sajadah with plush carpet thickness */}
      <group position={[0, 0.006, 0.1]}>
        <mesh rotation={[0, Math.PI, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.8, 0.012, 1.52]} />
          <meshPhysicalMaterial
            map={sajadahPBR.map}
            normalMap={sajadahPBR.normalMap}
            normalScale={new THREE.Vector2(0.6, 0.6)}
            roughnessMap={sajadahPBR.roughnessMap}
            roughness={0.9}
            metalness={0.06}
            sheen={0.45}
            sheenRoughness={0.78}
            sheenColor={new THREE.Color("#2b6f50")}
          />
        </mesh>
        {/* Cream woven carpet tassels at front & back edges */}
        {[-0.78, 0.78].map((zEdge) =>
          fringeOffsets.map((xPos, i) => (
            <mesh key={`${zEdge}-${i}`} position={[xPos, -0.003, zEdge]} receiveShadow>
              <boxGeometry args={[0.014, 0.005, 0.045]} />
              <meshStandardMaterial color="#e8dfc4" roughness={0.92} />
            </mesh>
          )),
        )}
      </group>

      {/* Grand mosque marble pillars with turquoise-emerald bases & gold capitals */}
      {PILLAR_ANGLES.map((angle, i) => (
        <MosquePillar key={`p-${i}`} angle={angle} radius={6.2} tilePBR={tilePBR} />
      ))}

      {/* Arched Islamic mashrabiya windows with turquoise dado wainscot & gentle sunbeams */}
      {WINDOW_ANGLES.map((angle, i) => (
        <ArchedWindowWall
          key={`w-${i}`}
          angle={angle}
          radius={7.5}
          tilePBR={tilePBR}
          shaftTex={shaftTex}
          showShaft={i === 1 || i === 3 || i === 5}
        />
      ))}

      {/* Indoor emerald-pot mosque foliage */}
      {PLANTER_POSITIONS.map((pos, idx) => (
        <PottedPlant key={`plant-${idx}`} position={pos} />
      ))}
    </group>
  );
}
