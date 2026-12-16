import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  createBajuCuffPBR,
  createBajuKokoPBR,
  createMukenaPBR,
  createPeciVelvetPBR,
  createPlainWhiteCottonPBR,
  createSarungPlaidPBR,
  createSkinPBR,
} from "@/components/figure3d/pbrTextures";
import type { AvatarGender } from "../sim/petualangan";
import type { JumpState } from "../sim/realms";
import type { Player } from "../sim/adventure";

export type CharacterMood = "normal" | "happy" | "thinking";

type RigJoints = {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  eyelids: THREE.Mesh[];
  shadowBlob: THREE.Mesh;
};

function buildChildMeshRig(
  gender: AvatarGender,
  maxAnisotropy: number,
  accessories: readonly string[],
): { joints: RigJoints; dispose: () => void } {
  const female = gender === "P";
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const skinPBR = createSkinPBR(maxAnisotropy);
  const bajuPBR = createBajuKokoPBR(maxAnisotropy, false);
  const bajuPlainPBR = createPlainWhiteCottonPBR(maxAnisotropy);
  const cuffPBR = createBajuCuffPBR(maxAnisotropy);
  const peciPBR = createPeciVelvetPBR(maxAnisotropy);
  const sarungPBR = createSarungPlaidPBR(maxAnisotropy);
  const mukenaPBR = createMukenaPBR(maxAnisotropy);

  const skinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: skinPBR.map,
      normalMap: skinPBR.normalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: skinPBR.roughnessMap,
      roughness: 0.58,
      sheen: 0.2,
      sheenColor: new THREE.Color("#fad8c2"),
    }),
  );

  const bajuMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: bajuPBR.map,
      normalMap: bajuPBR.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: bajuPBR.roughnessMap,
      roughness: 0.85,
      sheen: 0.38,
      sheenColor: new THREE.Color("#ffffff"),
    }),
  );

  const bajuPlainMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: bajuPlainPBR.map,
      normalMap: bajuPlainPBR.normalMap,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughnessMap: bajuPlainPBR.roughnessMap,
      roughness: 0.85,
      sheen: 0.36,
      sheenColor: new THREE.Color("#ffffff"),
    }),
  );

  const cuffMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: cuffPBR.map,
      normalMap: cuffPBR.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: cuffPBR.roughnessMap,
      roughness: 0.84,
      sheen: 0.38,
      sheenColor: new THREE.Color("#ffffff"),
    }),
  );

  const peciMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: peciPBR.map,
      normalMap: peciPBR.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: peciPBR.roughnessMap,
      roughness: 0.92,
      sheen: 0.72,
      sheenColor: new THREE.Color("#2e3238"),
    }),
  );

  const sarungMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: sarungPBR.map,
      normalMap: sarungPBR.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: sarungPBR.roughnessMap,
      roughness: 0.84,
      sheen: 0.32,
      sheenColor: new THREE.Color("#7ba88f"),
    }),
  );

  const mukenaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: mukenaPBR.map,
      normalMap: mukenaPBR.normalMap,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughnessMap: mukenaPBR.roughnessMap,
      roughness: 0.84,
      sheen: 0.45,
      sheenColor: new THREE.Color("#fbf5ff"),
    }),
  );

  const sleeveClothMat = female ? mukenaMat : bajuPlainMat;
  const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: "#1c1512", roughness: 0.78 }));
  const scleraMat = trackMat(new THREE.MeshStandardMaterial({ color: "#fbfaf7", roughness: 0.24 }));
  const irisMat = trackMat(new THREE.MeshStandardMaterial({ color: "#362015", roughness: 0.16 }));
  const pupilMat = trackMat(new THREE.MeshStandardMaterial({ color: "#0b0807", roughness: 0.12 }));
  const lipMat = trackMat(new THREE.MeshStandardMaterial({ color: "#d7847b", roughness: 0.48 }));
  const cheekMat = trackMat(new THREE.MeshStandardMaterial({ color: "#f3b3a0", roughness: 0.78 }));
  const pocketTrimMat = trackMat(new THREE.MeshStandardMaterial({ color: "#bcc4d2", roughness: 0.7 }));
  const sandalMat = trackMat(new THREE.MeshStandardMaterial({ color: "#17191d", roughness: 0.62 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: "#efc552", metalness: 0.65, roughness: 0.28 }));
  const scarfMat = trackMat(new THREE.MeshStandardMaterial({ color: "#2d8c78", roughness: 0.82 }));
  const bagMat = trackMat(new THREE.MeshStandardMaterial({ color: "#d69e36", roughness: 0.65 }));
  const mukenaTrimMat = trackMat(new THREE.MeshStandardMaterial({ color: "#c99fd6", roughness: 0.58 }));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({ color: "#1d352e", transparent: true, opacity: 0.24, depthWrite: false }),
  );

  const root = new THREE.Group();
  root.name = "AdventureChildRoot";

  // Ground contact shadow blob
  const shadowBlob = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.32, 20)), shadowMat);
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.015;
  root.add(shadowBlob);

  // Hips root (natural child waist height ~0.56m; total height ~1.45m)
  const hips = new THREE.Group();
  hips.position.set(0, 0.56, 0);
  root.add(hips);

  // Pelvis / Sarung upper wrap
  const pelvis = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.145, 0.175, 0.22, 20)),
    female ? mukenaMat : sarungMat,
  );
  pelvis.position.set(0, -0.02, 0);
  pelvis.scale.set(1.08, 1, 0.82);
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  hips.add(pelvis);

  // Draped sarung skirt (ankle-length emerald-cream plaid for boy, mukena for girl)
  const sarungSkirt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.172, 0.196, female ? 0.34 : 0.36, 22)),
    female ? mukenaMat : sarungMat,
  );
  sarungSkirt.position.set(0, female ? -0.22 : -0.23, 0);
  sarungSkirt.scale.set(1.08, 1, 0.84);
  sarungSkirt.castShadow = true;
  sarungSkirt.receiveShadow = true;
  hips.add(sarungSkirt);

  // Torso group
  const torso = new THREE.Group();
  torso.position.set(0, 0.08, 0);
  hips.add(torso);

  // Sculpted child chest & baju koko body (rotate +PI on Y so u=0.5 front placket faces +Z!)
  const chest = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.148, 0.145, 0.34, 24)),
    female ? mukenaMat : bajuMat,
  );
  chest.position.set(0, 0.17, 0);
  if (!female) {
    chest.rotation.y = Math.PI;
  }
  chest.scale.set(1.1, 1, 0.76);
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // Rounded shoulder cap
  const shoulderCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.148, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)),
    female ? mukenaMat : bajuPlainMat,
  );
  shoulderCap.position.set(0, 0.32, 0);
  shoulderCap.scale.set(1.12, 0.45, 0.76);
  shoulderCap.castShadow = true;
  torso.add(shoulderCap);

  if (!female) {
    // Flared lower hem of baju koko falling crisply over the green plaid sarung
    const shirtHem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.147, 0.166, 0.115, 24)),
      bajuMat,
    );
    shirtHem.position.set(0, -0.028, 0);
    shirtHem.rotation.y = Math.PI;
    shirtHem.scale.set(1.1, 1, 0.79);
    shirtHem.castShadow = true;
    shirtHem.receiveShadow = true;
    torso.add(shirtHem);

    // Mandarin stand collar with subtle silver-grey neckline trim
    const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.075, 0.044, 20)), bajuPlainMat);
    collar.position.set(0, 0.368, 0.006);
    collar.castShadow = true;
    torso.add(collar);

    const collarTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.069, 0.004, 8, 24)), pocketTrimMat);
    collarTrim.position.set(0, 0.349, 0.006);
    collarTrim.rotation.x = Math.PI / 2;
    torso.add(collarTrim);

    // Left chest pocket (character's left = +X = viewer's right when facing front)
    const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.056, 0.01)), bajuPlainMat);
    pocket.position.set(0.076, 0.205, 0.109);
    pocket.rotation.y = 0.22;
    torso.add(pocket);

    const pocketWelt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.053, 0.01, 0.012)), pocketTrimMat);
    pocketWelt.position.set(0.076, 0.23, 0.109);
    pocketWelt.rotation.y = 0.22;
    torso.add(pocketWelt);
  }

  // Optional unlocked accessories
  if (accessories.includes("Syal Hijau")) {
    const scarfRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.082, 0.022, 10, 24)), scarfMat);
    scarfRing.position.set(0, 0.355, 0.01);
    scarfRing.rotation.x = Math.PI / 2;
    torso.add(scarfRing);

    const scarfTail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.16, 0.018)), scarfMat);
    scarfTail.position.set(0.055, 0.25, 0.1);
    scarfTail.rotation.z = -0.18;
    torso.add(scarfTail);
  }

  if (accessories.includes("Pin Bintang Emas")) {
    const pin = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.028, 0)), goldMat);
    pin.position.set(0.075, 0.265, 0.116);
    pin.scale.set(1, 1, 0.35);
    torso.add(pin);
  }

  if (accessories.includes("Tas Sajadah")) {
    const bag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.19, 0.055)), bagMat);
    bag.position.set(0, 0.18, -0.13);
    bag.castShadow = true;
    torso.add(bag);
  }

  // Neck
  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.046, 0.054, 0.08, 14)), skinMat);
  neck.position.set(0, 0.4, 0.005);
  neck.castShadow = true;
  torso.add(neck);

  // Head pivot
  const head = new THREE.Group();
  head.position.set(0, 0.43, 0.006);
  torso.add(head);

  // Expressive warm child head matching reference artwork
  const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 24, 18)), skinMat);
  cranium.position.set(0, 0.135, 0.008);
  cranium.scale.set(0.99, 1.02, 0.96);
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  head.add(cranium);

  const chin = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.082, 14, 12)), skinMat);
  chin.position.set(0, 0.054, 0.052);
  chin.scale.set(1.06, 0.78, 0.85);
  head.add(chin);

  // Soft natural warm cheeks
  const cheekGeo = trackGeo(new THREE.SphereGeometry(0.033, 10, 8));
  for (const s of [1, -1]) {
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.position.set(s * 0.076, 0.104, 0.112);
    cheek.scale.set(1.12, 0.75, 0.45);
    head.add(cheek);
  }

  // Cute sculpted nose
  const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.0155, 10, 8)), skinMat);
  nose.position.set(0, 0.11, 0.147);
  nose.scale.set(1.08, 0.88, 0.92);
  head.add(nose);

  // Soft warm child smile
  const smile = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.022, 0.0048, 8, 16, Math.PI * 0.72)),
    lipMat,
  );
  smile.position.set(0, 0.076, 0.138);
  smile.rotation.set(Math.PI * 0.88, 0, Math.PI * 0.14);
  head.add(smile);

  // Friendly expressive dark eyes + eyebrows + blinking eyelids
  const eyelids: THREE.Mesh[] = [];
  const scleraGeo = trackGeo(new THREE.SphereGeometry(0.024, 14, 10));
  const irisGeo = trackGeo(new THREE.SphereGeometry(0.0158, 12, 8));
  const pupilGeo = trackGeo(new THREE.SphereGeometry(0.0092, 10, 8));
  const catchGeo = trackGeo(new THREE.SphereGeometry(0.0042, 6, 6));
  const lidGeo = trackGeo(new THREE.SphereGeometry(0.026, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52));
  const browGeo = trackGeo(new THREE.CapsuleGeometry(0.0048, 0.032, 4, 8));

  for (const s of [1, -1]) {
    const eyePivot = new THREE.Group();
    eyePivot.position.set(s * 0.052, 0.14, 0.125);
    eyePivot.rotation.y = s * 0.14;

    const sclera = new THREE.Mesh(scleraGeo, scleraMat);
    sclera.scale.set(1.05, 0.95, 0.65);
    eyePivot.add(sclera);

    const iris = new THREE.Mesh(irisGeo, irisMat);
    iris.position.set(0, 0, 0.011);
    iris.scale.set(1, 1, 0.55);
    eyePivot.add(iris);

    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(0, 0, 0.0145);
    pupil.scale.set(1, 1, 0.5);
    eyePivot.add(pupil);

    const catchlight = new THREE.Mesh(catchGeo, scleraMat);
    catchlight.position.set(0.0052, 0.0052, 0.0175);
    eyePivot.add(catchlight);

    const lid = new THREE.Mesh(lidGeo, skinMat);
    lid.scale.set(1.06, 0.96, 0.72);
    lid.rotation.x = -0.45;
    eyelids.push(lid);
    eyePivot.add(lid);

    head.add(eyePivot);

    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(s * 0.052, 0.175, 0.13);
    brow.rotation.z = Math.PI / 2 - s * 0.1;
    brow.rotation.y = s * 0.16;
    head.add(brow);
  }

  if (!female) {
    // Detailed left & right child ears
    const earGeo = trackGeo(new THREE.TorusGeometry(0.022, 0.009, 8, 16, Math.PI * 1.45));
    const earInnerGeo = trackGeo(new THREE.SphereGeometry(0.019, 10, 8));
    for (const s of [1, -1]) {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.position.set(s * 0.142, 0.122, 0.002);
      ear.rotation.y = s * (Math.PI / 2 - 0.18);
      ear.rotation.z = s * 0.25;
      ear.castShadow = true;
      head.add(ear);

      const earBack = new THREE.Mesh(earInnerGeo, skinMat);
      earBack.position.set(s * 0.139, 0.122, -0.003);
      earBack.scale.set(0.45, 1.15, 0.85);
      head.add(earBack);
    }

    // Neatly trimmed dark-brown hair cap, nape & temple sideburns under peci
    const hair = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.147, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hairMat,
    );
    hair.position.set(0, 0.14, 0.004);
    hair.rotation.x = -0.18;
    head.add(hair);

    const nape = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.139, 0.131, 0.078, 20, 1, false, Math.PI * 0.58, Math.PI * 0.84)),
      hairMat,
    );
    nape.position.set(0, 0.118, -0.008);
    head.add(nape);

    const sideburnGeo = trackGeo(new THREE.BoxGeometry(0.019, 0.044, 0.026));
    for (const s of [1, -1]) {
      const sb = new THREE.Mesh(sideburnGeo, hairMat);
      sb.position.set(s * 0.132, 0.15, 0.032);
      head.add(sb);
    }

    // Tall flat-top trapezoidal black velvet peci matching reference photo
    const peci = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.135, 0.149, 0.136, 32)), peciMat);
    peci.position.set(0, 0.268, 0.005);
    peci.scale.set(0.95, 1, 1.07);
    peci.castShadow = true;
    head.add(peci);

    const peciRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.135, 0.008, 8, 32)), peciMat);
    peciRim.position.set(0, 0.334, 0.005);
    peciRim.rotation.x = Math.PI / 2;
    peciRim.scale.set(0.95, 1.07, 1);
    head.add(peciRim);
  } else {
    // Draped mukena hood framing friendly girl face
    const hood = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.162, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.78)),
      mukenaMat,
    );
    hood.position.set(0, 0.145, -0.015);
    hood.rotation.x = -0.36;
    hood.scale.set(1.06, 1.1, 1.08);
    hood.castShadow = true;
    head.add(hood);

    const hoodCollar = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.132, 0.018, 8, 24, Math.PI * 1.45)),
      mukenaTrimMat,
    );
    hoodCollar.position.set(0, 0.13, 0.092);
    hoodCollar.rotation.z = -Math.PI * 0.22;
    head.add(hoodCollar);
  }

  if (accessories.includes("Mahkota Bintang")) {
    const star = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.036, 0)), goldMat);
    star.position.set(0, 0.34, 0.125);
    star.scale.set(1, 1.15, 0.45);
    head.add(star);
  }

  // Helper to build articulated arm (Shoulder -> Short sleeve w/ embroidered cuff -> Elbow -> Forearm -> Palm)
  const buildArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.185, 0.31, 0);
    torso.add(shoulder);

    const shoulderSphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.046, 12, 10)), sleeveClothMat);
    shoulderSphere.castShadow = true;
    shoulder.add(shoulderSphere);

    const upperArm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.043, female ? 0.04 : 0.052, female ? 0.165 : 0.135, 14)),
      sleeveClothMat,
    );
    upperArm.position.set(0, female ? -0.088 : -0.072, 0);
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    if (!female) {
      // Crisp silver-grey diamond embroidered cuff band around short sleeve opening
      const cuffBand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.055, 0.044, 18)), cuffMat);
      cuffBand.position.set(0, -0.146, 0);
      cuffBand.castShadow = true;
      shoulder.add(cuffBand);
    }

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.17, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.034, 10, 8)), female ? mukenaMat : skinMat);
    elbow.add(elbowCap);

    const forearm = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.034, 0.027, 0.16, 12)),
      female ? mukenaMat : skinMat,
    );
    forearm.position.set(0, -0.082, 0);
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 10, 10)), skinMat);
    hand.position.set(0, -0.175, 0.004);
    hand.scale.set(0.8, 1.15, 0.95);
    hand.castShadow = true;
    elbow.add(hand);

    const thumb = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.008, 0.022, 4, 6)), skinMat);
    thumb.position.set(-side * 0.015, -0.172, 0.025);
    thumb.rotation.x = -0.45;
    elbow.add(thumb);

    return { shoulder, elbow };
  };

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // Articulated legs + black two-strap sandals for boy / bare feet for girl
  const buildLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.072, -0.06, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.052, 0.045, 0.22, 12)),
      female ? mukenaMat : sarungMat,
    );
    thigh.position.set(0, -0.12, 0);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.23, 0);
    hip.add(knee);

    const calf = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.032, 0.22, 12)), skinMat);
    calf.position.set(0, -0.11, 0);
    calf.castShadow = true;
    knee.add(calf);

    if (female) {
      const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.072, 0.045, 0.14)), skinMat);
      foot.position.set(0, -0.235, 0.036);
      foot.castShadow = true;
      foot.receiveShadow = true;
      knee.add(foot);
    } else {
      // Bare foot & visible rounded toes resting on black two-strap sandal
      const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.068, 0.036, 0.132)), skinMat);
      foot.position.set(0, -0.23, 0.034);
      foot.castShadow = true;
      foot.receiveShadow = true;
      knee.add(foot);

      const toeGeo = trackGeo(new THREE.SphereGeometry(0.011, 8, 8));
      for (let i = 0; i < 4; i++) {
        const t = i / 3;
        const toe = new THREE.Mesh(toeGeo, skinMat);
        toe.position.set(-side * (0.02 - t * 0.04), -0.236, 0.102 - t * 0.008);
        toe.scale.set(0.9, 0.72, 1.15);
        knee.add(toe);
      }

      // Black molded sandal sole
      const sole = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.018, 0.156)), sandalMat);
      sole.position.set(0, -0.251, 0.036);
      sole.castShadow = true;
      sole.receiveShadow = true;
      knee.add(sole);

      const soleFront = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.018, 14)), sandalMat);
      soleFront.position.set(0, -0.251, 0.105);
      soleFront.scale.set(1, 1, 0.6);
      knee.add(soleFront);

      // Two black leather/EVA instep straps across forefoot & midfoot
      const strapGeo = trackGeo(new THREE.TorusGeometry(0.039, 0.009, 8, 14, Math.PI));
      for (const zStrap of [0.064, 0.022]) {
        const strap = new THREE.Mesh(strapGeo, sandalMat);
        strap.position.set(0, -0.232, zStrap);
        strap.scale.set(1.04, 0.72, 1.35);
        strap.castShadow = true;
        knee.add(strap);
      }
    }

    return { hip, knee };
  };

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    skinPBR.dispose();
    bajuPBR.dispose();
    bajuPlainPBR.dispose();
    cuffPBR.dispose();
    peciPBR.dispose();
    sarungPBR.dispose();
    mukenaPBR.dispose();
  };

  return {
    joints: {
      root,
      hips,
      torso,
      head,
      leftShoulder: leftArm.shoulder,
      leftElbow: leftArm.elbow,
      rightShoulder: rightArm.shoulder,
      rightElbow: rightArm.elbow,
      leftHip: leftLeg.hip,
      leftKnee: leftLeg.knee,
      rightHip: rightLeg.hip,
      rightKnee: rightLeg.knee,
      eyelids,
      shadowBlob,
    },
    dispose,
  };
}

function animateJoints(
  joints: RigJoints,
  t: number,
  dt: number,
  opts: {
    moving: boolean;
    running: boolean;
    airY: number;
    mood: CharacterMood;
  },
) {
  const { moving, running, airY, mood } = opts;
  const speed = running ? 11.5 : 7.2;
  const amp = running ? 0.82 : 0.5;
  const damp = (cur: number, target: number, lambda = 12) => THREE.MathUtils.damp(cur, target, lambda, dt);

  let hipY = 0.56;
  let torsoPitch = 0;
  let torsoRoll = 0;
  let headPitch = 0;
  let headYaw = 0;
  let headRoll = 0;
  let lShX = 0;
  let lShZ = 0.08;
  let lElX = -0.15;
  let rShX = 0;
  let rShZ = -0.08;
  let rElX = -0.15;
  let lHipX = 0;
  let lKneeX = 0;
  let rHipX = 0;
  let rKneeX = 0;

  if (mood === "happy") {
    const hop = Math.abs(Math.sin(t * 7.5));
    hipY = 0.56 + hop * 0.24;
    torsoPitch = -0.08;
    torsoRoll = Math.sin(t * 6) * 0.07;
    headPitch = -0.12 + Math.sin(t * 8) * 0.08;
    // Cheerful waving arms high!
    lShX = -2.45 + Math.sin(t * 10) * 0.22;
    lShZ = 0.45 + Math.sin(t * 10) * 0.18;
    lElX = -0.4;
    rShX = -2.45 + Math.cos(t * 10) * 0.22;
    rShZ = -0.45 - Math.cos(t * 10) * 0.18;
    rElX = -0.4;
    lHipX = -hop * 0.25;
    lKneeX = hop * 0.45;
    rHipX = -hop * 0.25;
    rKneeX = hop * 0.45;
  } else if (mood === "thinking") {
    hipY = 0.56 + Math.sin(t * 2) * 0.008;
    torsoPitch = 0.05;
    headRoll = 0.14 + Math.sin(t * 1.8) * 0.05;
    headYaw = -0.12;
    headPitch = 0.06;
    // Left arm relaxes slightly behind/at hip, right hand raised toward chin
    lShX = 0.08;
    lShZ = 0.14;
    lElX = -0.45;
    rShX = -0.82;
    rShZ = 0.28;
    rElX = -1.78 + Math.sin(t * 2.2) * 0.06;
  } else if (airY > 0.06) {
    // Jumping mid-air
    torsoPitch = 0.1;
    lShX = -1.1;
    lShZ = 0.45;
    lElX = -0.5;
    rShX = -1.1;
    rShZ = -0.45;
    rElX = -0.5;
    lHipX = -0.52;
    lKneeX = 0.95;
    rHipX = -0.25;
    rKneeX = 0.65;
  } else if (moving) {
    const s = Math.sin(t * speed);
    const c = Math.cos(t * speed);
    hipY = 0.56 + Math.abs(c) * (running ? 0.055 : 0.028);
    torsoPitch = running ? 0.16 : 0.06;
    torsoRoll = s * 0.05;
    headPitch = running ? -0.08 : 0;

    lHipX = s * amp;
    rHipX = -s * amp;
    lKneeX = Math.max(0, -c * (running ? 0.95 : 0.55));
    rKneeX = Math.max(0, c * (running ? 0.95 : 0.55));

    lShX = -s * amp * 0.85;
    rShX = s * amp * 0.85;
    lElX = running ? -0.95 : -0.35;
    rElX = running ? -0.95 : -0.35;
  } else {
    // Gentle cheerful breathing idle
    hipY = 0.56 + Math.sin(t * 2.4) * 0.008;
    torsoPitch = Math.sin(t * 2.4) * 0.015;
    headYaw = Math.sin(t * 0.9) * 0.07;
    lShX = Math.sin(t * 2.4) * 0.03;
    rShX = -Math.sin(t * 2.4) * 0.03;
    lElX = -0.2;
    rElX = -0.2;
  }

  joints.hips.position.y = damp(joints.hips.position.y, hipY);
  joints.torso.rotation.x = damp(joints.torso.rotation.x, torsoPitch);
  joints.torso.rotation.z = damp(joints.torso.rotation.z, torsoRoll);
  joints.head.rotation.x = damp(joints.head.rotation.x, headPitch);
  joints.head.rotation.y = damp(joints.head.rotation.y, headYaw);
  joints.head.rotation.z = damp(joints.head.rotation.z, headRoll);

  joints.leftShoulder.rotation.x = damp(joints.leftShoulder.rotation.x, lShX);
  joints.leftShoulder.rotation.z = damp(joints.leftShoulder.rotation.z, lShZ);
  joints.leftElbow.rotation.x = damp(joints.leftElbow.rotation.x, lElX);

  joints.rightShoulder.rotation.x = damp(joints.rightShoulder.rotation.x, rShX);
  joints.rightShoulder.rotation.z = damp(joints.rightShoulder.rotation.z, rShZ);
  joints.rightElbow.rotation.x = damp(joints.rightElbow.rotation.x, rElX);

  joints.leftHip.rotation.x = damp(joints.leftHip.rotation.x, lHipX);
  joints.leftKnee.rotation.x = damp(joints.leftKnee.rotation.x, lKneeX);
  joints.rightHip.rotation.x = damp(joints.rightHip.rotation.x, rHipX);
  joints.rightKnee.rotation.x = damp(joints.rightKnee.rotation.x, rKneeX);

  // Subtle living blink every ~3.4s
  const blinkCycle = t % 3.4;
  const blink = blinkCycle < 0.13 ? Math.sin((blinkCycle / 0.13) * Math.PI) : 0;
  const lidPitch = -0.45 + blink * 0.72;
  for (const lid of joints.eyelids) {
    lid.rotation.x = lidPitch;
  }

  // Contact shadow shrinks softly when jumping high
  const blobScale = Math.max(0.45, 1 - airY * 0.35);
  joints.shadowBlob.scale.setScalar(blobScale);
  joints.shadowBlob.position.y = 0.015 - airY;
}

export function AdventureChildCharacter({
  player,
  avatar,
  moodRef,
  accessories = [],
}: {
  player: RefObject<Player & Partial<JumpState>>;
  avatar: AvatarGender;
  moodRef?: RefObject<CharacterMood>;
  accessories?: readonly string[];
}) {
  const { gl } = useThree();
  const maxAniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const accKey = accessories.join("|");

  const built = useMemo(
    () => buildChildMeshRig(avatar, maxAniso, accessories),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [avatar, maxAniso, accKey],
  );

  useEffect(() => () => built.dispose(), [built]);

  const timeRef = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    timeRef.current += dt;
    const p = player.current;
    built.joints.root.position.set(p.x, p.y ?? 0, p.z);
    built.joints.root.rotation.y = p.yaw;

    animateJoints(built.joints, timeRef.current, dt, {
      moving: p.moving,
      running: p.running,
      airY: p.y ?? 0,
      mood: moodRef?.current ?? "normal",
    });
  });

  return <primitive object={built.joints.root} />;
}

function ShowcaseRig({ avatar, accessories }: { avatar: AvatarGender; accessories: readonly string[] }) {
  const playerRef = useRef<Player & JumpState>({
    x: 0,
    z: 0,
    y: 0,
    vy: 0,
    held: false,
    yaw: 0.25,
    moving: false,
    running: false,
  });
  const moodRef = useRef<CharacterMood>("happy");
  const timer = useRef(0);

  useFrame((_, rawDelta) => {
    timer.current += Math.min(rawDelta, 0.05);
    // Gentle cheerful idle + occasional wave on title showcase
    moodRef.current = timer.current % 6 < 2.2 ? "happy" : "normal";
    playerRef.current.yaw = Math.sin(timer.current * 0.7) * 0.35;
  });

  return <AdventureChildCharacter player={playerRef} avatar={avatar} moodRef={moodRef} accessories={accessories} />;
}

/** Live 3D semi-realistic child character preview for the Title / Map screen. */
export function CharacterShowcaseCanvas({
  avatar,
  accessories = [],
}: {
  avatar: AvatarGender;
  accessories?: readonly string[];
}) {
  const canRenderCanvas =
    typeof window !== "undefined" && typeof ResizeObserver !== "undefined";

  if (!canRenderCanvas) {
    return (
      <div className="grid h-52 w-full place-items-center rounded-2xl bg-secondary text-sm font-bold text-primary">
        Karakter Sahabat Sholat ({avatar === "L" ? "Anak Laki-laki" : "Anak Perempuan"})
      </div>
    );
  }

  return (
    <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-[#d8f3f7] via-[#eef9f5] to-[#e4f0d5]">
      <Canvas shadows={false} dpr={[1, 1.5]} camera={{ position: [0, 1.05, 2.55], fov: 38 }}>
        <hemisphereLight args={["#fffdf7", "#79b99e", 1.85]} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.7} color="#fff7e6" />
        <mesh position={[0, -0.02, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.15, 28]} />
          <meshStandardMaterial color="#b4dba0" roughness={0.9} />
        </mesh>
        <ShowcaseRig avatar={avatar} accessories={accessories} />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center">
        <span className="inline-block rounded-full bg-card/90 px-3 py-0.5 text-xs font-bold text-primary shadow-sm">
          {avatar === "L" ? "Peci Hitam · Baju Koko Bordir · Sarung Hijau" : "Mukena Putih · Rapi & Sopan"}
        </span>
      </div>
    </div>
  );
}
