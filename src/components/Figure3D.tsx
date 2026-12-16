import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { type ComponentRef, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { PoseKey } from "@/lib/salat-data";
import { MosqueLightingAndEnvironment, MosqueRoom } from "./figure3d/mosqueEnvironment";
import { type Gender, RiggedCharacter } from "./figure3d/RiggedCharacter";

export type { Gender };

type Props = {
  from: PoseKey;
  to: PoseKey;
  alt?: PoseKey | undefined;
  playing: boolean;
  replayKey: number;
  view: "depan" | "samping" | "atas";
  pointing?: boolean | undefined;
  gender?: Gender | undefined;
  modelUrl?: string | undefined;
};

function detectSoftwareWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (!dbg) return false;
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? "");
    return /SwiftShader|llvmpipe|WARP|Software/i.test(renderer);
  } catch {
    return false;
  }
}

function CameraRig({
  view,
  controlsRef,
}: {
  view: Props["view"];
  controlsRef: React.RefObject<ComponentRef<typeof OrbitControls> | null>;
}) {
  const { camera } = useThree();
  useEffect(() => {
    const pos: Record<Props["view"], [number, number, number]> = {
      depan: [0, 1.04, 2.32],
      samping: [2.32, 0.98, 0.28],
      atas: [1.45, 2.35, 1.55],
    };
    const [x, y, z] = pos[view];
    camera.position.set(x, y, z);
    camera.lookAt(0, 0.58, 0);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0.58, 0);
      controlsRef.current.update();
    }
  }, [view, camera, controlsRef]);
  return null;
}

export default function Figure3D(props: Props) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null);
  const softWebGL = useMemo(() => detectSoftwareWebGL(), []);

  return (
    <Canvas
      shadows
      dpr={softWebGL ? 1 : [1, 2]}
      gl={{
        antialias: !softWebGL,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      camera={{ position: [2.32, 0.98, 0.28], fov: 42 }}
    >
      <MosqueLightingAndEnvironment softWebGL={softWebGL} />
      <CameraRig view={props.view} controlsRef={controlsRef} />
      <MosqueRoom />
      <Suspense fallback={null}>
        <RiggedCharacter
          from={props.from}
          to={props.to}
          alt={props.alt}
          playing={props.playing}
          replayKey={props.replayKey}
          pointing={props.pointing}
          gender={props.gender}
          modelUrl={props.modelUrl}
        />
      </Suspense>
      {!softWebGL && (
        <ContactShadows position={[0, 0.013, 0.06]} opacity={0.34} scale={3.6} blur={2.4} far={1.8} />
      )}
      <OrbitControls
        ref={controlsRef}
        target={[0, 0.58, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={1.45}
        maxDistance={4.8}
        maxPolarAngle={Math.PI / 2.04}
      />
    </Canvas>
  );
}
