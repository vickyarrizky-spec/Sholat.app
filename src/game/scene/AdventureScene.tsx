import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Box3, CanvasTexture, Group, Mesh, SRGBColorSpace, Vector3 } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import treeAsset from "@/assets/models/adventure-trees.glb.asset.json";
import houseAsset from "@/assets/models/adventure-house.glb.asset.json";
import fountainAsset from "@/assets/models/adventure-fountain.glb.asset.json";
import coinAsset from "@/assets/models/adventure-coin.glb.asset.json";
import { AdventureChildCharacter } from "./AdventureChildCharacter";
import { keyboardInput, LOCATIONS, MISSION_POSITIONS, nearbyMission, stepPlayer, type Avatar, type Input, type Player } from "../sim/adventure";

export type Palette = Record<"sky" | "grass" | "path" | "teal" | "coral" | "gold" | "white" | "dark" | "water" | "stone" | "skin", string>;
export function getPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(["sky", "grass", "path", "teal", "coral", "gold", "white", "dark", "water", "stone", "skin"].map(k => [k, css.getPropertyValue(`--game-${k}`).trim()])) as Palette;
}
function normalized(scene: Group, height: number) {
  const object = clone(scene);
  const box = new Box3().setFromObject(object), size = box.getSize(new Vector3()), center = box.getCenter(new Vector3());
  const scale = height / (size.y || 1); object.scale.multiplyScalar(scale);
  object.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  object.traverse(node => { if (node instanceof Mesh) { node.castShadow = true; node.receiveShadow = true; } });
  return object;
}
export function Prop({ url, height, position }: { url: string; height: number; position: [number, number, number] }) {
  const { scene } = useGLTF(url); const object = useMemo(() => normalized(scene, height), [scene, height]);
  return <group position={position}><primitive object={object} /></group>;
}
export function Character({ player, avatar }: { player: RefObject<Player & { y?: number }>; avatar: Avatar; palette?: Palette }) {
  return <AdventureChildCharacter player={player} avatar={avatar} />;
}
function Architecture({ palace, palette }: { palace: boolean; palette: Palette }) {
  return <group position={[0, 0, -8]}>
    <mesh position={[0, 1.5, 0]} castShadow receiveShadow><boxGeometry args={[palace ? 7 : 5, 3, 3]} /><meshStandardMaterial color={palette.white} /></mesh>
    <mesh position={[0, 3.1, 0]} castShadow><sphereGeometry args={[1.6, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={palace ? palette.gold : palette.teal} /></mesh>
    <mesh position={[0, .95, 1.52]}><boxGeometry args={[1.2, 1.9, .08]} /><meshStandardMaterial color={palette.dark} /></mesh>
    {[-1, 1].map(sign => <group key={sign} position={[sign * (palace ? 4 : 3.3), 0, 0]}>
      <mesh position={[0, 2.1, 0]} castShadow><cylinderGeometry args={[.35, .45, 4.2, 12]} /><meshStandardMaterial color={palette.white} /></mesh>
      <mesh position={[0, 4.45, 0]} castShadow><coneGeometry args={[.55, .9, 12]} /><meshStandardMaterial color={palace ? palette.coral : palette.teal} /></mesh>
    </group>)}
    {[-1.65, 1.65].map(x => <mesh key={x} position={[x, 1.5, 1.53]}><boxGeometry args={[.75, 1.1, .07]} /><meshStandardMaterial color={palette.water} /></mesh>)}
  </group>;
}
function World({ location, completed, palette }: { location: number; completed: string[]; palette: Palette }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) { ctx.fillStyle = palette.grass; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = palette.teal; ctx.globalAlpha = .13; for (let i = 0; i < 700; i++) ctx.fillRect((i * 73) % 256, (i * 113) % 256, 2, 5); }
    const t = new CanvasTexture(canvas); t.colorSpace = SRGBColorSpace; return t;
  }, [palette]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[70, 70]} /><meshStandardMaterial map={texture} roughness={1} /></mesh>
    <mesh position={[0, .014, 1]} rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[6, 48]} /><meshStandardMaterial color={palette.path} /></mesh>
    <mesh position={[0, .02, -4]} rotation-x={-Math.PI / 2}><planeGeometry args={[2.4, 15]} /><meshStandardMaterial color={palette.path} /></mesh>
    <Suspense fallback={null}>
      {[[-9, -8], [8, -7], [-10, 4], [9, 6], [-7, 10], [7, 11], [-13, -1], [13, -1]].map(([x, z], i) => <Prop key={i} url={treeAsset.url} height={location === 3 ? 6 : 4} position={[x ?? 0, 0, z ?? 0]} />)}
      {location === 0 && <Prop url={fountainAsset.url} height={2.3} position={[0, 0, -8]} />}
      {location === 1 && [-6, 0, 6].map(x => <Prop key={x} url={houseAsset.url} height={3.8} position={[x, 0, -8]} />)}
      {(location === 2 || location === 4) && <Architecture palace={location === 4} palette={palette} />}
      {location === 3 && <Prop url={fountainAsset.url} height={2.4} position={[0, 0, -8]} />}
      {LOCATIONS[location]?.missions.map((q, i) => {
        const p = MISSION_POSITIONS[i]; if (!p) return null;
        return <group key={q.id} position={[p.x, 0, p.z]}>
          <mesh position={[0, .12, 0]} receiveShadow><cylinderGeometry args={[.85, 1, .24, 24]} /><meshStandardMaterial color={completed.includes(q.id) ? palette.teal : palette.coral} /></mesh>
          <Prop url={coinAsset.url} height={.8} position={[0, 1, 0]} />
          <mesh position={[0, .56, 0]}><cylinderGeometry args={[.07, .07, .85, 8]} /><meshStandardMaterial color={palette.gold} /></mesh>
        </group>;
      })}
    </Suspense>
  </>;
}
export type SceneHandle = { player: Player; sim: (seconds: number) => void; approach: (mission: number) => void };
function Stepper({ player, input, paused, location, onNear, wrapper, handle }: { player: RefObject<Player>; input: RefObject<Input>; paused: boolean; location: number; onNear: (n: number | null) => void; wrapper: RefObject<HTMLDivElement | null>; handle: RefObject<SceneHandle | null> }) {
  const keys = useRef(new Set<string>()); const lastNear = useRef<number | null>(null); const direction = useMemo(() => new Vector3(), []);
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault(); keys.current.add(e.code); };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const clear = () => { keys.current.clear(); input.current = { forward: 0, right: 0, run: false }; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", clear); document.addEventListener("visibilitychange", clear);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", clear); document.removeEventListener("visibilitychange", clear); };
  }, [input]);
  useFrame(({ camera }, delta) => {
    const apply = (dt: number) => {
      const k = keyboardInput(keys.current); camera.getWorldDirection(direction);
      stepPlayer(player.current, paused || document.hidden ? { forward: 0, right: 0, run: false } : { forward: Math.max(-1, Math.min(1, input.current.forward + k.forward)), right: Math.max(-1, Math.min(1, input.current.right + k.right)), run: input.current.run || k.run }, dt, direction);
    };
    apply(delta);
    const p = player.current; camera.position.lerp(new Vector3(p.x + 7, 9, p.z + 11), 1 - Math.exp(-4 * Math.min(delta, .05))); camera.lookAt(p.x, .7, p.z - 1);
    const n = nearbyMission(p, LOCATIONS[location]?.missions.length ?? 0);
    if (n !== lastNear.current) { lastNear.current = n; onNear(n); }
    handle.current = { player: p, sim: seconds => { for (let t = 0; t < Math.min(seconds, 60); t += 1 / 60) apply(1 / 60); }, approach: mission => { const target = MISSION_POSITIONS[mission]; if (target) { p.x = target.x; p.z = target.z + 1; } } };
  });
  return <Suspense fallback={null}><Ready wrapper={wrapper} /></Suspense>;
}
function Ready({ wrapper }: { wrapper: RefObject<HTMLDivElement | null> }) {
  useGLTF(treeAsset.url); useGLTF(coinAsset.url);
  useFrame(() => { if (wrapper.current) wrapper.current.dataset["sceneReady"] = "1"; }); return null;
}
export function AdventureScene({ location, avatar, completed, input, paused, onNear, handle }: { location: number; avatar: Avatar; completed: string[]; input: RefObject<Input>; paused: boolean; onNear: (n: number | null) => void; handle: RefObject<SceneHandle | null> }) {
  const palette = useMemo(getPalette, []); const player = useRef<Player>({ x: -3, z: 5, yaw: Math.PI, moving: false, running: false }); const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => { player.current.x = -3; player.current.z = 5; onNear(null); }, [location, onNear]);
  return <div ref={wrapper} className="absolute inset-0" aria-label="Dunia petualangan 3D">
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [4, 9, 16], fov: 48 }} gl={{ antialias: true }}>
      <color attach="background" args={[palette.sky]} /><fog attach="fog" args={[palette.sky, 28, 65]} />
      <hemisphereLight args={[palette.white, palette.teal, 1.8]} /><directionalLight position={[5, 12, 5]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-normalBias={.06} />
      <Environment resolution={64}><Lightformer intensity={1.5} position={[0, 8, 0]} scale={[20, 20, 1]} /><Lightformer intensity={1} color={palette.water} position={[-8, 3, 0]} rotation-y={Math.PI / 2} scale={[12, 12, 1]} /></Environment>
      <World location={location} completed={completed} palette={palette} />
      <Suspense fallback={null}><Character player={player} avatar={avatar} palette={palette} /></Suspense>
      <Stepper player={player} input={input} paused={paused} location={location} onNear={onNear} wrapper={wrapper} handle={handle} />
    </Canvas>
  </div>;
}