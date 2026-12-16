import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { PoseKey } from "@/lib/salat-data";
import {
  createBajuCuffPBR,
  createBajuKokoPBR,
  createFaceSkinPBR,
  createIrisPBR,
  createMukenaPBR,
  createPeciVelvetPBR,
  createPlainWhiteCottonPBR,
  createSarungPlaidPBR,
  createSkinPBR,
} from "./pbrTextures";
import { type ClipName, createPrayerAnimationClips, poseKeyToClipName } from "./prayerClips";
import {
  createBareLegAndAnkleGeometry,
  createBoyArmGeometry,
  createBoyTorsoGeometry,
  createCharacterSkeleton,
  createGirlArmGeometry,
  createMukenaSkirtGeometry,
  createMukenaTopGeometry,
  createSarungGeometry,
  createSkinnedNeckGeometry,
} from "./skinnedGeometry";

export type Gender = "L" | "P";

type CharacterProps = {
  from: PoseKey;
  to: PoseKey;
  alt?: PoseKey | undefined;
  playing: boolean;
  replayKey: number;
  pointing?: boolean | undefined;
  gender?: Gender | undefined;
};

/**
 * Continuous sculpted ~8-year-old Indonesian child head BufferGeometry with organic cranium,
 * brow ridge, recessed orbital sockets, cheekbones, sculpted nose bridge/nostrils, philtrum/lips,
 * and tapered jawline aligned to UV (u=0.5 front center, v=0 neck/chin -> v=1 crown).
 */
function buildSculptedChildHeadGeometry(): THREE.BufferGeometry {
  const radialSegs = 56;
  const heightSegs = 40;
  const cols = radialSegs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const gaussian2D = (du: number, dv: number, su: number, sv: number) =>
    Math.exp(-(du * du) / (2 * su * su) - (dv * dv) / (2 * sv * sv));

  const centerY = 0.112;
  const rxBase = 0.092;
  const ryBase = 0.112;
  const rzBase = 0.098;

  for (let r = 0; r <= heightSegs; r++) {
    const v = 1 - r / heightSegs; // 1 = crown, 0 = neck/under-chin
    const phi = (1 - v) * Math.PI; // 0 .. PI
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let s = 0; s <= radialSegs; s++) {
      const u = s / radialSegs; // 0..1, 0.5 = front +Z
      const theta = (u - 0.5) * Math.PI * 2;
      const sinTheta = Math.sin(theta);
      const cosTheta = Math.cos(theta);

      let x = sinPhi * sinTheta * rxBase;
      let y = centerY + cosPhi * ryBase;
      let z = sinPhi * cosTheta * rzBase;

      // Subtle elongated child occiput in back & fuller forehead upper curve
      if (cosTheta < 0 && v > 0.35 && v < 0.85) {
        z *= 1.05;
      }
      if (cosTheta > 0 && v > 0.62 && v < 0.84) {
        z += 0.004 * cosTheta;
      }

      // Taper jaw & lower cheeks softly into a proportional child chin
      if (v < 0.45) {
        const jawT = THREE.MathUtils.clamp((0.45 - v) / 0.36, 0, 1);
        const widthTaper = 1 - 0.3 * jawT * jawT;
        x *= widthTaper;
        if (cosTheta > 0) {
          z += 0.005 * Math.sin(jawT * Math.PI) * cosTheta;
        }
      }

      // Smooth inward blend under chin toward neck cylinder
      if (v < 0.16) {
        const chinT = THREE.MathUtils.clamp((0.16 - v) / 0.16, 0, 1);
        x *= 1 - 0.32 * chinT;
        z = THREE.MathUtils.lerp(z, z * 0.62 - 0.006, chinT * 0.75);
      }

      // Subtle brow fullness & zygomatic cheekbones (no cartoon cheek balls)
      const frontMask = Math.max(0, cosTheta);
      if (frontMask > 0.1) {
        const brow = gaussian2D(u - 0.5, v - 0.585, 0.09, 0.032);
        z += 0.0042 * brow;

        for (const side of [-1, 1]) {
          // Recessed eye sockets so eyes nestle anatomically under the brow
          const socket = gaussian2D(u - (0.5 + side * 0.068), v - 0.51, 0.032, 0.034);
          z -= 0.0095 * socket;

          // Youthful cheek fullness
          const cheek = gaussian2D(u - (0.5 + side * 0.095), v - 0.415, 0.052, 0.055);
          z += 0.0058 * cheek;
          x += side * 0.0032 * cheek;

          // Subtle nostril alar wing
          const wing = gaussian2D(u - (0.5 + side * 0.022), v - 0.382, 0.014, 0.014);
          z += 0.0055 * wing;
          x += side * 0.002 * wing;
        }

        // Sculpted nasal bridge & rounded child nose tip
        const noseBridge = gaussian2D(u - 0.5, v - 0.47, 0.016, 0.058);
        const noseTip = gaussian2D(u - 0.5, v - 0.398, 0.02, 0.024);
        z += 0.0105 * noseBridge + 0.0145 * noseTip;
        y -= 0.0018 * noseTip;

        // Subtle philtrum & serene natural child lips
        const upperLip = gaussian2D(u - 0.5, v - 0.304, 0.036, 0.013);
        const lipPart = gaussian2D(u - 0.5, v - 0.289, 0.038, 0.007);
        const lowerLip = gaussian2D(u - 0.5, v - 0.273, 0.032, 0.014);
        z += 0.0052 * upperLip - 0.0048 * lipPart + 0.0046 * lowerLip;
      }

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < heightSegs; r++) {
    const row0 = r * cols;
    const row1 = (r + 1) * cols;
    for (let s = 0; s < radialSegs; s++) {
      const a = row0 + s;
      const b = row0 + s + 1;
      const c = row1 + s + 1;
      const d = row1 + s;
      indices.push(a, d, c, a, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted anatomical child palm tapering smoothly from knuckles to wrist with thenar thumb pad.
 */
function buildSculptedPalmGeometry(side: 1 | -1): THREE.BufferGeometry {
  const radialSegs = 18;
  const rings = [
    { y: -0.002, rx: 0.0095, rz: 0.0185, cz: 0 }, // wrist
    { y: -0.022, rx: 0.0105, rz: 0.0225, cz: 0.001 }, // mid-palm / thenar pad
    { y: -0.044, rx: 0.009, rz: 0.0245, cz: 0 }, // knuckle bridge
    { y: -0.052, rx: 0.0068, rz: 0.022, cz: 0 }, // finger base transition
  ];

  const cols = radialSegs + 1;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r]!;
    const v = r / (rings.length - 1);
    for (let s = 0; s <= radialSegs; s++) {
      const u = s / radialSegs;
      const t = u * Math.PI * 2;
      // Subtle palm hollow on inner side (-side) and slightly convex dorsal back (+side)
      const palmHollow = -side * Math.sin(t) > 0 ? 0.88 : 1.05;
      const x = Math.sin(t) * ring.rx * palmHollow;
      const z = ring.cz - Math.cos(t) * ring.rz;
      pos.push(x, ring.y, z);
      uv.push(u, v);
    }
  }

  for (let r = 0; r < rings.length - 1; r++) {
    const r0 = r * cols;
    const r1 = (r + 1) * cols;
    for (let s = 0; s < radialSegs; s++) {
      idx.push(r0 + s, r0 + s + 1, r1 + s + 1, r0 + s, r1 + s + 1, r1 + s);
    }
  }

  // Cap top & bottom
  const botCenter = pos.length / 3;
  pos.push(0, -0.002, 0);
  uv.push(0.5, 0);
  for (let s = 0; s < radialSegs; s++) idx.push(botCenter, s + 1, s);

  const topCenter = pos.length / 3;
  const lastRow = (rings.length - 1) * cols;
  pos.push(0, -0.052, 0);
  uv.push(0.5, 1);
  for (let s = 0; s < radialSegs; s++) idx.push(topCenter, lastRow + s, lastRow + s + 1);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted anatomical barefoot geometry with rounded heel, medial plantar arch, sloped instep, and flat contact sole at y = -0.040.
 */
function buildSculptedFootGeometry(side: 1 | -1): THREE.BufferGeometry {
  const radialSegs = 20;
  // Lofted back-to-front along Z: sole rests cleanly at y = -0.040
  const slices = [
    { z: -0.03, cx: 0, cy: -0.024, rx: 0.021, ry: 0.014 }, // back heel curve
    { z: -0.012, cx: 0, cy: -0.02, rx: 0.026, ry: 0.02 }, // heel pad & ankle base
    { z: 0.015, cx: 0, cy: -0.013, rx: 0.027, ry: 0.026 }, // sloped instep + medial arch
    { z: 0.044, cx: 0, cy: -0.02, rx: 0.0285, ry: 0.019 }, // midfoot arch
    { z: 0.072, cx: 0, cy: -0.026, rx: 0.031, ry: 0.014 }, // metatarsal ball of foot
    { z: 0.088, cx: 0, cy: -0.029, rx: 0.029, ry: 0.011 }, // toe base ridge
  ];

  const cols = radialSegs + 1;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let r = 0; r < slices.length; r++) {
    const sl = slices[r]!;
    const v = r / (slices.length - 1);
    for (let s = 0; s <= radialSegs; s++) {
      const u = s / radialSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      let x = sl.cx + cosT * sl.rx;
      let y = sl.cy + sinT * sl.ry;

      // Flatten sole smoothly at y = -0.040, raising subtle plantar arch under inner midfoot
      if (sinT < 0) {
        const isMedial = -side * cosT > 0;
        const archLift = r >= 2 && r <= 3 && isMedial ? 0.0055 : 0;
        y = Math.max(-0.04 + archLift, y);
      } else {
        // Gentle lateral taper on dorsal instep
        x *= 0.96;
      }

      pos.push(x, y, sl.z);
      uv.push(u, v);
    }
  }

  for (let r = 0; r < slices.length - 1; r++) {
    const r0 = r * cols;
    const r1 = (r + 1) * cols;
    for (let s = 0; s < radialSegs; s++) {
      idx.push(r0 + s, r1 + s, r1 + s + 1, r0 + s, r1 + s + 1, r0 + s + 1);
    }
  }

  // Cap heel back & toe-base front
  const backCenter = pos.length / 3;
  pos.push(0, -0.024, -0.035);
  uv.push(0.5, 0);
  for (let s = 0; s < radialSegs; s++) idx.push(backCenter, s, s + 1);

  const frontCenter = pos.length / 3;
  const lastRow = (slices.length - 1) * cols;
  pos.push(0, -0.029, 0.092);
  uv.push(0.5, 1);
  for (let s = 0; s < radialSegs; s++) idx.push(frontCenter, lastRow + s + 1, lastRow + s);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function attachDetailedHead(
  headBone: THREE.Bone,
  mats: {
    face: THREE.Material;
    skin: THREE.Material;
    peci: THREE.Material;
    hair: THREE.Material;
    sclera: THREE.Material;
    iris: THREE.Material;
    cornea: THREE.Material;
    lip: THREE.Material;
    mukena: THREE.Material;
    mukenaTrim: THREE.Material;
  },
  female: boolean,
): { cleanup: () => void; eyelids: THREE.Mesh[] } {
  const headGroup = new THREE.Group();
  headGroup.name = "SculptedHeadGroup";
  const geos: THREE.BufferGeometry[] = [];
  const eyelids: THREE.Mesh[] = [];

  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  // Sculpted continuous anatomical child head (replaces stacked primitives & toy cheek spheres)
  const headGeo = track(buildSculptedChildHeadGeometry());
  const headMesh = new THREE.Mesh(headGeo, mats.face);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Subtle sculpted upper & lower inner lip accent matching serene child mouth contour
  const lipGeo = track(new THREE.CapsuleGeometry(0.0028, 0.02, 5, 10));
  const lip = new THREE.Mesh(lipGeo, mats.lip);
  lip.position.set(0, 0.056, 0.093);
  lip.rotation.z = Math.PI / 2;
  lip.scale.set(0.8, 1.0, 0.6);
  headGroup.add(lip);

  // Living eyes nestled into sculpted orbital sockets: sclera + textured dark-brown iris + glossy cornea + blinking eyelid
  const scleraGeo = track(new THREE.SphereGeometry(0.0155, 18, 14));
  const irisGeo = track(new THREE.CircleGeometry(0.0088, 22));
  const corneaGeo = track(new THREE.SphereGeometry(0.0158, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48));
  const lidGeo = track(new THREE.SphereGeometry(0.0168, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));
  const lashGeo = track(new THREE.TorusGeometry(0.0154, 0.0012, 6, 18, Math.PI * 0.86));
  const browGeo = track(new THREE.CapsuleGeometry(0.0028, 0.025, 4, 8));

  for (const s of [1, -1]) {
    const ex = s * 0.036;
    const ey = 0.114;
    const ez = 0.084;

    const eyeAnchor = new THREE.Group();
    eyeAnchor.position.set(ex, ey, ez);
    eyeAnchor.rotation.y = s * 0.13;

    const sclera = new THREE.Mesh(scleraGeo, mats.sclera);
    sclera.scale.set(1.06, 0.88, 0.72);
    eyeAnchor.add(sclera);

    const iris = new THREE.Mesh(irisGeo, mats.iris);
    iris.position.set(0, 0, 0.0112);
    eyeAnchor.add(iris);

    const cornea = new THREE.Mesh(corneaGeo, mats.cornea);
    cornea.rotation.x = Math.PI / 2;
    cornea.scale.set(1.02, 0.74, 0.88);
    eyeAnchor.add(cornea);

    const lid = new THREE.Mesh(lidGeo, mats.skin);
    lid.scale.set(1.08, 0.94, 0.78);
    lid.rotation.x = -0.44;
    eyelids.push(lid);
    eyeAnchor.add(lid);

    // Subtle upper lash edge along eyelid
    const lash = new THREE.Mesh(lashGeo, mats.hair);
    lash.position.set(0, 0.0055, 0.006);
    lash.rotation.set(0.32, 0, Math.PI * 0.07);
    eyeAnchor.add(lash);

    headGroup.add(eyeAnchor);

    // Natural contoured child eyebrow
    const brow = new THREE.Mesh(browGeo, mats.hair);
    brow.position.set(ex, ey + 0.023, ez + 0.007);
    brow.rotation.z = Math.PI / 2 - s * 0.09;
    brow.rotation.y = s * 0.16;
    brow.scale.set(0.75, 1, 0.65);
    headGroup.add(brow);
  }

  if (!female) {
    // Anatomically detailed left & right ears (outer helix rim + inner concha + soft earlobe)
    const helixGeo = track(new THREE.TorusGeometry(0.016, 0.0055, 8, 18, Math.PI * 1.48));
    const conchaGeo = track(new THREE.SphereGeometry(0.013, 12, 10));
    const lobeGeo = track(new THREE.SphereGeometry(0.0065, 10, 8));
    for (const s of [1, -1]) {
      const earGroup = new THREE.Group();
      earGroup.position.set(s * 0.091, 0.104, -0.003);
      earGroup.rotation.y = s * (Math.PI / 2 - 0.22);

      const helix = new THREE.Mesh(helixGeo, mats.skin);
      helix.rotation.z = s * 0.22;
      helix.castShadow = true;
      earGroup.add(helix);

      const concha = new THREE.Mesh(conchaGeo, mats.skin);
      concha.position.set(0, 0, -0.003);
      concha.scale.set(0.9, 1.15, 0.45);
      earGroup.add(concha);

      const lobe = new THREE.Mesh(lobeGeo, mats.skin);
      lobe.position.set(0, -0.016, 0.001);
      lobe.scale.set(0.85, 1.0, 0.72);
      earGroup.add(lobe);

      headGroup.add(earGroup);
    }

    // Neatly trimmed natural dark-brown hair cap + soft forehead temple wisps & nape taper
    const hairCapGeo = track(new THREE.SphereGeometry(0.099, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56));
    const hairCap = new THREE.Mesh(hairCapGeo, mats.hair);
    hairCap.position.set(0, 0.122, -0.002);
    hairCap.rotation.x = -0.18;
    hairCap.scale.set(0.96, 1.04, 1.03);
    headGroup.add(hairCap);

    // Subtle soft forehead fringe locks peeking cleanly under the peci brim
    const fringeGeo = track(new THREE.CapsuleGeometry(0.0085, 0.022, 4, 8));
    for (const dx of [-0.056, -0.028, 0, 0.028, 0.056]) {
      const lock = new THREE.Mesh(fringeGeo, mats.hair);
      lock.position.set(dx, 0.172, 0.078 - Math.abs(dx) * 0.32);
      lock.rotation.set(0.32, 0, dx * 1.4);
      lock.scale.set(1.2, 0.85, 0.55);
      headGroup.add(lock);
    }

    // Back/nape hair taper
    const napeGeo = track(new THREE.CylinderGeometry(0.094, 0.084, 0.062, 24, 1, false, Math.PI * 0.62, Math.PI * 0.76));
    const nape = new THREE.Mesh(napeGeo, mats.hair);
    nape.position.set(0, 0.098, -0.008);
    headGroup.add(nape);

    // Natural sideburns cleanly framing upper ear
    const sbGeo = track(new THREE.CapsuleGeometry(0.007, 0.024, 4, 8));
    for (const s of [1, -1]) {
      const sb = new THREE.Mesh(sbGeo, mats.hair);
      sb.position.set(s * 0.089, 0.124, 0.024);
      sb.scale.set(0.6, 1, 0.85);
      headGroup.add(sb);
    }

    // Tailored Indonesian black velvet peci / kopiah seated neatly on the head
    const peciBodyGeo = track(new THREE.CylinderGeometry(0.096, 0.106, 0.106, 36));
    const peci = new THREE.Mesh(peciBodyGeo, mats.peci);
    peci.position.set(0, 0.214, -0.002);
    peci.scale.set(0.96, 1, 1.07);
    peci.castShadow = true;
    peci.receiveShadow = true;
    headGroup.add(peci);

    const peciRimGeo = track(new THREE.TorusGeometry(0.096, 0.0055, 10, 36));
    const peciRim = new THREE.Mesh(peciRimGeo, mats.peci);
    peciRim.position.set(0, 0.266, -0.002);
    peciRim.rotation.x = Math.PI / 2;
    peciRim.scale.set(0.96, 1.07, 1);
    headGroup.add(peciRim);
  } else {
    // Draped mukena hood framing the girl's sculpted child face cleanly
    const hoodGeo = track(new THREE.SphereGeometry(0.114, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.78));
    const hood = new THREE.Mesh(hoodGeo, mats.mukena);
    hood.position.set(0, 0.116, -0.014);
    hood.rotation.x = -0.34;
    hood.scale.set(1.04, 1.08, 1.06);
    hood.castShadow = true;
    headGroup.add(hood);

    const chinStrapGeo = track(new THREE.TorusGeometry(0.095, 0.013, 10, 28, Math.PI * 1.45));
    const chinStrap = new THREE.Mesh(chinStrapGeo, mats.mukenaTrim);
    chinStrap.position.set(0, 0.102, 0.068);
    chinStrap.rotation.z = -Math.PI * 0.22;
    headGroup.add(chinStrap);
  }

  headBone.add(headGroup);

  return {
    eyelids,
    cleanup: () => {
      headBone.remove(headGroup);
      geos.forEach((g) => g.dispose());
    },
  };
}

function createArticulatedFinger(
  length: number,
  radius: number,
  skinMat: THREE.Material,
  nailMat: THREE.Material,
  side: 1 | -1,
  track: <T extends THREE.BufferGeometry>(g: T) => T,
): THREE.Group {
  const grp = new THREE.Group();
  const seg1Len = length * 0.56;
  const seg2Len = length * 0.44;

  const proxGeo = track(new THREE.CapsuleGeometry(radius, seg1Len, 5, 10));
  const prox = new THREE.Mesh(proxGeo, skinMat);
  prox.position.set(0, -seg1Len * 0.52, 0);
  prox.castShadow = true;
  grp.add(prox);

  const distGroup = new THREE.Group();
  distGroup.position.set(0, -seg1Len * 0.95, 0);
  // Natural slight relaxed inward finger curve toward palm (-side)
  distGroup.rotation.z = -side * 0.16;

  const distGeo = track(new THREE.CapsuleGeometry(radius * 0.86, seg2Len, 5, 10));
  const dist = new THREE.Mesh(distGeo, skinMat);
  dist.position.set(0, -seg2Len * 0.5, 0);
  dist.castShadow = true;
  distGroup.add(dist);

  // Subtle dorsal fingernail near tip (+side is outer back of hand)
  const nailGeo = track(new THREE.BoxGeometry(radius * 0.35, seg2Len * 0.48, radius * 1.15));
  const nail = new THREE.Mesh(nailGeo, nailMat);
  nail.position.set(side * radius * 0.72, -seg2Len * 0.72, 0);
  distGroup.add(nail);

  grp.add(distGroup);
  return grp;
}

function attachHandAndFingers(
  handBone: THREE.Bone,
  side: 1 | -1,
  skinMat: THREE.Material,
  nailMat: THREE.Material,
  indexBone?: THREE.Bone,
  curlBone?: THREE.Bone,
): () => void {
  const geos: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  const palmGroup = new THREE.Group();
  palmGroup.name = side === 1 ? "LeftHandGroup" : "RightHandGroup";

  // Sculpted organic child palm (wider knuckles, slender wrist, hollowed palm center)
  const palmGeo = track(buildSculptedPalmGeometry(side));
  const palm = new THREE.Mesh(palmGeo, skinMat);
  palm.castShadow = true;
  palm.receiveShadow = true;
  palmGroup.add(palm);

  // Articulated 2-segment thumb angled forward-down (+Z)
  const thumbAnchor = new THREE.Group();
  thumbAnchor.position.set(-side * 0.002, -0.018, 0.02);
  thumbAnchor.rotation.set(-0.56, 0, -side * 0.18);
  thumbAnchor.add(createArticulatedFinger(0.028, 0.0056, skinMat, nailMat, side, track));
  palmGroup.add(thumbAnchor);

  handBone.add(palmGroup);

  if (side === -1 && indexBone && curlBone) {
    // Articulated right index finger (extends straight for Tasyahud pointing)
    const idxFinger = createArticulatedFinger(0.036, 0.0046, skinMat, nailMat, side, track);
    idxFinger.position.set(0, -0.002, 0);
    indexBone.add(idxFinger);

    // Clearly separated Middle, Ring, and Pinky fingers bound to CurlFingersR bone
    const curlSpecs: [number, number, number][] = [
      [0.0095, 0.04, 0.0047], // middle
      [-0.0025, 0.036, 0.0044], // ring
      [-0.0145, 0.028, 0.0039], // pinky
    ];
    const curlMeshes: THREE.Group[] = [];
    for (const [zOff, len, rad] of curlSpecs) {
      const f = createArticulatedFinger(len, rad, skinMat, nailMat, side, track);
      f.position.set(0, -0.001, zOff);
      curlBone.add(f);
      curlMeshes.push(f);
    }

    return () => {
      handBone.remove(palmGroup);
      indexBone.remove(idxFinger);
      curlMeshes.forEach((m) => curlBone.remove(m));
      geos.forEach((g) => g.dispose());
    };
  }

  // Left hand: 4 clearly separated 2-segment fingers (Index, Middle, Ring, Pinky)
  const leftSpecs: [number, number, number][] = [
    [0.017, 0.036, 0.0046],
    [0.006, 0.04, 0.0047],
    [-0.0055, 0.036, 0.0044],
    [-0.0165, 0.028, 0.0039],
  ];
  for (const [zOff, len, rad] of leftSpecs) {
    const f = createArticulatedFinger(len, rad, skinMat, nailMat, side, track);
    f.position.set(0, -0.052, zOff);
    palmGroup.add(f);
  }

  return () => {
    handBone.remove(palmGroup);
    geos.forEach((g) => g.dispose());
  };
}

function attachBareFoot(
  footBone: THREE.Bone,
  side: 1 | -1,
  skinMat: THREE.Material,
  nailMat: THREE.Material,
): () => void {
  const geos: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  const footGroup = new THREE.Group();
  footGroup.name = side === 1 ? "LeftFootGroup" : "RightFootGroup";

  // Sculpted barefoot (rounded heel, plantar arch, sloped instep, sole resting cleanly at local y = -0.040)
  const mainGeo = track(buildSculptedFootGeometry(side));
  const main = new THREE.Mesh(mainGeo, skinMat);
  main.castShadow = true;
  main.receiveShadow = true;
  footGroup.add(main);

  // Subtle ankle malleolus contour
  const ankleGeo = track(new THREE.SphereGeometry(0.012, 10, 8));
  for (const ms of [-1, 1]) {
    const mal = new THREE.Mesh(ankleGeo, skinMat);
    mal.position.set(ms * 0.022, 0.002 + (ms === -side ? 0.004 : 0), -0.004);
    mal.scale.set(0.45, 0.9, 0.85);
    footGroup.add(mal);
  }

  // 5 distinct sculpted toes (big toe inward at -side, pinky toe outward at +side)
  const toeConfigs: [number, number, number, number][] = [
    [-side * 0.0195, 0.097, 0.0086, 0.015], // big toe
    [-side * 0.0075, 0.099, 0.0062, 0.013], // 2nd toe
    [side * 0.0035, 0.096, 0.0058, 0.011], // 3rd toe
    [side * 0.0135, 0.091, 0.0053, 0.0095], // 4th toe
    [side * 0.0225, 0.084, 0.0047, 0.008], // pinky toe
  ];

  for (const [xPos, zBase, rad, len] of toeConfigs) {
    const toeGeo = track(new THREE.CapsuleGeometry(rad, len, 5, 10));
    const toe = new THREE.Mesh(toeGeo, skinMat);
    toe.position.set(xPos, -0.032, zBase);
    toe.rotation.x = Math.PI / 2;
    toe.scale.set(0.95, 1, 0.82);
    toe.castShadow = true;
    footGroup.add(toe);

    // Subtle toenail on dorsal toe tip
    const nailGeo = track(new THREE.BoxGeometry(rad * 1.15, rad * 0.32, len * 0.58));
    const nail = new THREE.Mesh(nailGeo, nailMat);
    nail.position.set(xPos, -0.025, zBase + len * 0.46);
    footGroup.add(nail);
  }

  footBone.add(footGroup);
  return () => {
    footBone.remove(footGroup);
    geos.forEach((g) => g.dispose());
  };
}

export function ProceduralRiggedCharacter({
  from,
  to,
  alt,
  playing,
  replayKey,
  pointing,
  gender = "L",
}: CharacterProps) {
  const { gl } = useThree();
  const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const female = gender === "P";

  const resources = useMemo(() => {
    const skinPBR = createSkinPBR(maxAniso);
    const facePBR = createFaceSkinPBR(maxAniso);
    const irisPBR = createIrisPBR(maxAniso);
    const bajuPBR = createBajuKokoPBR(maxAniso, true);
    const bajuPlainPBR = createPlainWhiteCottonPBR(maxAniso);
    const cuffPBR = createBajuCuffPBR(maxAniso);
    const peciPBR = createPeciVelvetPBR(maxAniso);
    const sarungPBR = createSarungPlaidPBR(maxAniso);
    const mukenaPBR = createMukenaPBR(maxAniso);

    // Realistic matte-warm human skin (NO plastic clearcoat)
    const faceMat = new THREE.MeshPhysicalMaterial({
      map: facePBR.map,
      normalMap: facePBR.normalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: facePBR.roughnessMap,
      roughness: 0.58,
      sheen: 0.16,
      sheenRoughness: 0.74,
      sheenColor: new THREE.Color("#f4c9ac"),
    });

    const skinMat = new THREE.MeshPhysicalMaterial({
      map: skinPBR.map,
      normalMap: skinPBR.normalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: skinPBR.roughnessMap,
      roughness: 0.58,
      sheen: 0.16,
      sheenRoughness: 0.74,
      sheenColor: new THREE.Color("#f4c9ac"),
    });

    const nailMat = new THREE.MeshStandardMaterial({
      color: "#ebd2c2",
      roughness: 0.42,
    });

    const bajuMat = new THREE.MeshPhysicalMaterial({
      map: bajuPBR.map,
      normalMap: bajuPBR.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: bajuPBR.roughnessMap,
      roughness: 0.88,
      sheen: 0.48,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color("#ffffff"),
    });

    const bajuPlainMat = new THREE.MeshPhysicalMaterial({
      map: bajuPlainPBR.map,
      normalMap: bajuPlainPBR.normalMap,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughnessMap: bajuPlainPBR.roughnessMap,
      roughness: 0.88,
      sheen: 0.45,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color("#ffffff"),
    });

    const cuffMat = new THREE.MeshPhysicalMaterial({
      map: cuffPBR.map,
      normalMap: cuffPBR.normalMap,
      normalScale: new THREE.Vector2(0.52, 0.52),
      roughnessMap: cuffPBR.roughnessMap,
      roughness: 0.86,
      sheen: 0.44,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color("#ffffff"),
    });

    const peciMat = new THREE.MeshPhysicalMaterial({
      map: peciPBR.map,
      normalMap: peciPBR.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: peciPBR.roughnessMap,
      roughness: 0.92,
      sheen: 0.85,
      sheenRoughness: 0.44,
      sheenColor: new THREE.Color("#32373f"),
    });

    const sarungMat = new THREE.MeshPhysicalMaterial({
      map: sarungPBR.map,
      normalMap: sarungPBR.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: sarungPBR.roughnessMap,
      roughness: 0.86,
      sheen: 0.38,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color("#78aa90"),
    });

    const mukenaMat = new THREE.MeshPhysicalMaterial({
      map: mukenaPBR.map,
      normalMap: mukenaPBR.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: mukenaPBR.roughnessMap,
      roughness: 0.88,
      sheen: 0.5,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color("#fbf5ff"),
    });

    const mukenaTrimMat = new THREE.MeshStandardMaterial({
      color: "#c99fd6",
      roughness: 0.6,
    });

    const hairMat = new THREE.MeshStandardMaterial({ color: "#191310", roughness: 0.78 });
    const scleraMat = new THREE.MeshStandardMaterial({ color: "#f8f6f1", roughness: 0.18 });
    const irisMat = new THREE.MeshStandardMaterial({ map: irisPBR.map, roughness: 0.16 });
    const corneaMat = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.16,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
    });
    const lipMat = new THREE.MeshStandardMaterial({ color: "#c97d72", roughness: 0.52 });

    const rig = createCharacterSkeleton();
    const container = new THREE.Group();
    container.name = "PrayerCharacterRoot";
    container.add(rig.rootBone);

    const geometries: THREE.BufferGeometry[] = [];
    const bindSkinned = (geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[]) => {
      geometries.push(geo);
      const mesh = new THREE.SkinnedMesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.bind(rig.skeleton);
      container.add(mesh);
      return mesh;
    };

    if (female) {
      bindSkinned(createMukenaTopGeometry(), mukenaMat);
      bindSkinned(createMukenaSkirtGeometry(), mukenaMat);
      bindSkinned(createGirlArmGeometry(1), mukenaMat);
      bindSkinned(createGirlArmGeometry(-1), mukenaMat);
      bindSkinned(createSkinnedNeckGeometry(), mukenaMat);
    } else {
      bindSkinned(createBoyTorsoGeometry(), bajuMat);
      bindSkinned(createSarungGeometry(), sarungMat);
      bindSkinned(createBoyArmGeometry(1), [bajuPlainMat, skinMat, cuffMat]);
      bindSkinned(createBoyArmGeometry(-1), [bajuPlainMat, skinMat, cuffMat]);
      bindSkinned(createSkinnedNeckGeometry(), skinMat);
      bindSkinned(createBareLegAndAnkleGeometry(1), skinMat);
      bindSkinned(createBareLegAndAnkleGeometry(-1), skinMat);
    }

    const headAttach = attachDetailedHead(
      rig.bones.Head,
      {
        face: faceMat,
        skin: skinMat,
        peci: peciMat,
        hair: hairMat,
        sclera: scleraMat,
        iris: irisMat,
        cornea: corneaMat,
        lip: lipMat,
        mukena: mukenaMat,
        mukenaTrim: mukenaTrimMat,
      },
      female,
    );

    const cleanupLeftHand = attachHandAndFingers(rig.bones.HandL, 1, skinMat, nailMat);
    const cleanupRightHand = attachHandAndFingers(
      rig.bones.HandR,
      -1,
      skinMat,
      nailMat,
      rig.bones.IndexFingerR,
      rig.bones.CurlFingersR,
    );
    const cleanupLeftFoot = attachBareFoot(rig.bones.FootL, 1, skinMat, nailMat);
    const cleanupRightFoot = attachBareFoot(rig.bones.FootR, -1, skinMat, nailMat);

    const mixer = new THREE.AnimationMixer(container);
    const clipMap = createPrayerAnimationClips();
    const actions = {} as Record<ClipName, THREE.AnimationAction>;
    (Object.keys(clipMap) as ClipName[]).forEach((name) => {
      const action = mixer.clipAction(clipMap[name]);
      action.setLoop(THREE.LoopRepeat, Infinity);
      actions[name] = action;
    });

    const dispose = () => {
      mixer.stopAllAction();
      headAttach.cleanup();
      cleanupLeftHand();
      cleanupRightHand();
      cleanupLeftFoot();
      cleanupRightFoot();
      geometries.forEach((g) => g.dispose());
      skinPBR.dispose();
      facePBR.dispose();
      irisPBR.dispose();
      bajuPBR.dispose();
      bajuPlainPBR.dispose();
      cuffPBR.dispose();
      peciPBR.dispose();
      sarungPBR.dispose();
      mukenaPBR.dispose();
      [
        faceMat,
        skinMat,
        nailMat,
        bajuMat,
        bajuPlainMat,
        cuffMat,
        peciMat,
        sarungMat,
        mukenaMat,
        mukenaTrimMat,
        hairMat,
        scleraMat,
        irisMat,
        corneaMat,
        lipMat,
      ].forEach((m) => m.dispose());
    };

    return { container, rig, mixer, actions, eyelids: headAttach.eyelids, dispose };
  }, [maxAniso, female]);

  useEffect(() => {
    return () => {
      resources.dispose();
    };
  }, [resources]);

  const phaseRef = useRef<{
    elapsed: number;
    crossedToTarget: boolean;
    crossedToAlt: boolean;
    blinkTimer: number;
  }>({
    elapsed: 0,
    crossedToTarget: false,
    crossedToAlt: false,
    blinkTimer: 0,
  });

  useEffect(() => {
    const { mixer, actions } = resources;
    mixer.stopAllAction();

    const startClip = poseKeyToClipName(from, pointing);
    const endClip = poseKeyToClipName(to, pointing);

    const startAct = actions[startClip];
    startAct.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    mixer.update(0.001);

    phaseRef.current = {
      elapsed: 0,
      crossedToTarget: startClip === endClip,
      crossedToAlt: false,
      blinkTimer: 0,
    };

    if (startClip !== endClip) {
      const endAct = actions[endClip];
      endAct.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      startAct.crossFadeTo(endAct, 1.05, true);
      phaseRef.current.crossedToTarget = true;
    }
  }, [resources, from, to, alt, pointing, replayKey]);

  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    const st = phaseRef.current;

    if (playing) {
      st.elapsed += dt;
      if (alt && !st.crossedToAlt && st.elapsed > 1.75) {
        const endAct = resources.actions[poseKeyToClipName(to, pointing)];
        const altAct = resources.actions[poseKeyToClipName(alt, pointing)];
        altAct.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
        endAct.crossFadeTo(altAct, 1.1, true);
        st.crossedToAlt = true;
      }
      resources.mixer.update(dt);
    }

    // Subtle living eyelid blink every ~3.8s
    st.blinkTimer += dt;
    const cycle = st.blinkTimer % 3.8;
    const blinkAmount = cycle < 0.14 ? Math.sin((cycle / 0.14) * Math.PI) : 0;
    const lidPitch = -0.44 + blinkAmount * 0.72;
    for (const lid of resources.eyelids) {
      lid.rotation.x = lidPitch;
    }
  });

  return <primitive object={resources.container} />;
}

/**
 * Optional external Blender .glb character loader using useGLTF + useAnimations + crossFadeTo.
 * Only mounted when a non-empty `modelUrl` prop is explicitly provided.
 */
function GltfPrayerModel({
  modelUrl,
  from,
  to,
  alt,
  playing,
  replayKey,
  pointing,
}: CharacterProps & { modelUrl: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(modelUrl);
  const { actions, mixer } = useAnimations(animations, groupRef);

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    const pick = (key: PoseKey): THREE.AnimationAction | undefined => {
      const targetName = poseKeyToClipName(key, pointing);
      const exact = actions[targetName];
      if (exact) return exact;
      const lower = targetName.toLowerCase();
      const matchedKey = Object.keys(actions).find((k) => k.toLowerCase().includes(lower));
      return matchedKey ? (actions[matchedKey] ?? undefined) : undefined;
    };

    mixer.stopAllAction();
    const startAct = pick(from);
    const endAct = pick(to);
    if (startAct) {
      startAct.reset().setEffectiveWeight(1).play();
      if (endAct && endAct !== startAct) {
        endAct.reset().setEffectiveWeight(1).play();
        startAct.crossFadeTo(endAct, 1.0, true);
      }
    } else if (endAct) {
      endAct.reset().setEffectiveWeight(1).play();
    }
  }, [actions, mixer, from, to, alt, pointing, replayKey]);

  useFrame((_, raw) => {
    if (playing) {
      mixer.update(Math.min(raw, 0.05));
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
}

class ModelErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }> {
  override state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  override render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export function RiggedCharacter(props: CharacterProps & { modelUrl?: string | undefined }) {
  if (props.modelUrl) {
    return (
      <ModelErrorBoundary fallback={<ProceduralRiggedCharacter {...props} />}>
        <GltfPrayerModel {...props} modelUrl={props.modelUrl} />
      </ModelErrorBoundary>
    );
  }
  return <ProceduralRiggedCharacter {...props} />;
}
