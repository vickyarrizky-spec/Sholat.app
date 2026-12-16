import * as THREE from "three";

export type PBRMapSet = {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  colorSpace: THREE.ColorSpace,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, Math.min(anisotropy, 8));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a tangent-space normal map from a grayscale height canvas using a 3x3 Sobel filter.
 */
function heightToNormalCanvas(heightCanvas: HTMLCanvasElement, strength: number): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext("2d")!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;
  const [outCanvas, outCtx] = makeCanvas(w, h);
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return (srcData[(wy * w + wx) * 4] ?? 128) / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

function deterministicNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function drawWeaveHeight(w: number, h: number, pitch: number, contrast: number, seed: number): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const rand = deterministicNoise(seed);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wx = Math.sin((x / pitch) * Math.PI * 2);
      const wy = Math.sin((y / pitch) * Math.PI * 2);
      const checker = ((Math.floor(x / pitch) + Math.floor(y / pitch)) & 1) === 0 ? wx : wy;
      const grain = (rand() - 0.5) * 0.22;
      const v = Math.max(0, Math.min(255, Math.round((0.5 + checker * contrast + grain * contrast) * 255)));
      const idx = (y * w + x) * 4;
      d[idx] = v;
      d[idx + 1] = v;
      d[idx + 2] = v;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function makeUniformRoughnessCanvas(w: number, h: number, base: number, jitter: number, seed: number): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const rand = deterministicNoise(seed);
  for (let i = 0; i < w * h; i++) {
    const v = Math.max(0, Math.min(255, Math.round((base + (rand() - 0.5) * jitter) * 255)));
    const idx = i * 4;
    d[idx] = v;
    d[idx + 1] = v;
    d[idx + 2] = v;
    d[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Natural Indonesian child skin PBR (hands, neck, ankles, bare feet) with micro-pores and warm organic tonal variation.
 */
export function createSkinPBR(anisotropy: number): PBRMapSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);

  // Warm natural light-tan / golden-olive Indonesian child skin tone (not doll pink or plastic)
  aCtx.fillStyle = "#e4b28f";
  aCtx.fillRect(0, 0, size, size);

  const rand = deterministicNoise(101);
  // Subtle organic skin tone mottling & subsurface warmth
  for (let i = 0; i < 1400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 5 + rand() * 20;
    const grad = aCtx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rand();
    if (tone < 0.38) {
      grad.addColorStop(0, "rgba(218, 158, 124, 0.048)");
    } else if (tone < 0.72) {
      grad.addColorStop(0, "rgba(242, 200, 170, 0.05)");
    } else {
      grad.addColorStop(0, "rgba(222, 168, 138, 0.04)");
    }
    grad.addColorStop(1, "rgba(228, 178, 143, 0)");
    aCtx.fillStyle = grad;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Ultra-fine skin pore height map (subtle organic texture, never bumpy)
  const heightC = makeUniformRoughnessCanvas(size, size, 0.5, 0.09, 102);
  const normalC = heightToNormalCanvas(heightC, 0.45);
  const roughC = makeUniformRoughnessCanvas(size, size, 0.56, 0.07, 103);

  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Dedicated UV-mapped face skin PBR matching the sculpted head mesh (u=0.5 front center, v=0 chin -> v=1 crown).
 * Bakes soft natural cheekbone warmth, subtle eye-socket/under-nose/jaw shading, and natural lip warmth cleanly into skin.
 */
export function createFaceSkinPBR(anisotropy: number): PBRMapSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [heightC, hCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  aCtx.fillStyle = "#e4b28f";
  aCtx.fillRect(0, 0, size, size);

  hCtx.drawImage(makeUniformRoughnessCanvas(size, size, 0.5, 0.08, 111), 0, 0);
  rCtx.drawImage(makeUniformRoughnessCanvas(size, size, 0.56, 0.06, 112), 0, 0);

  const rand = deterministicNoise(115);
  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 16;
    const grad = aCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, rand() > 0.5 ? "rgba(218, 160, 126, 0.04)" : "rgba(241, 200, 170, 0.045)");
    grad.addColorStop(1, "rgba(228, 178, 143, 0)");
    aCtx.fillStyle = grad;
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Note: Canvas y = 0 corresponds to top of head (v = 1) in Three.js Texture flipY = true
  const cx = size * 0.5;

  // Forehead slight warm daylight highlight
  const fhGrad = aCtx.createRadialGradient(cx, size * 0.34, 6, cx, size * 0.34, 64);
  fhGrad.addColorStop(0, "rgba(244, 208, 180, 0.22)");
  fhGrad.addColorStop(1, "rgba(244, 208, 180, 0)");
  aCtx.fillStyle = fhGrad;
  aCtx.beginPath();
  aCtx.arc(cx, size * 0.34, 64, 0, Math.PI * 2);
  aCtx.fill();

  // Gentle soft healthy cheek warmth (very subtle, natural blood-flow gradient — NO toy circle)
  for (const dir of [-1, 1]) {
    const chX = cx + dir * 48;
    const chY = size * 0.58;
    const chGrad = aCtx.createRadialGradient(chX, chY, 2, chX, chY, 38);
    chGrad.addColorStop(0, "rgba(216, 134, 114, 0.2)");
    chGrad.addColorStop(0.55, "rgba(222, 148, 124, 0.09)");
    chGrad.addColorStop(1, "rgba(228, 178, 143, 0)");
    aCtx.fillStyle = chGrad;
    aCtx.beginPath();
    aCtx.ellipse(chX, chY, 38, 28, dir * 0.15, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Subtle orbital / eyelid crease depth around left & right eyes
  for (const dir of [-1, 1]) {
    const ex = cx + dir * 34;
    const ey = size * 0.49;
    const sockGrad = aCtx.createRadialGradient(ex, ey, 4, ex, ey, 26);
    sockGrad.addColorStop(0, "rgba(180, 122, 95, 0.22)");
    sockGrad.addColorStop(1, "rgba(228, 178, 143, 0)");
    aCtx.fillStyle = sockGrad;
    aCtx.beginPath();
    aCtx.ellipse(ex, ey, 26, 18, 0, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Subtle nose bridge highlight & under-nose soft occlusion
  const nbGrad = aCtx.createLinearGradient(cx, size * 0.48, cx, size * 0.61);
  nbGrad.addColorStop(0, "rgba(246, 212, 186, 0.16)");
  nbGrad.addColorStop(0.8, "rgba(246, 212, 186, 0.2)");
  nbGrad.addColorStop(1, "rgba(182, 124, 96, 0.16)");
  aCtx.fillStyle = nbGrad;
  aCtx.fillRect(cx - 8, size * 0.48, 16, size * 0.13);

  // Subtle nostril creases & philtrum dimple
  aCtx.fillStyle = "rgba(164, 106, 82, 0.22)";
  for (const dir of [-1, 1]) {
    aCtx.beginPath();
    aCtx.ellipse(cx + dir * 7, size * 0.625, 3.5, 2.2, 0, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Soft natural child lip blend on mesh area around mouth (v ~ 0.27 -> canvas y ~ 0.72)
  const lipGrad = aCtx.createRadialGradient(cx, size * 0.715, 3, cx, size * 0.715, 24);
  lipGrad.addColorStop(0, "rgba(196, 114, 102, 0.36)");
  lipGrad.addColorStop(0.55, "rgba(205, 130, 114, 0.18)");
  lipGrad.addColorStop(1, "rgba(228, 178, 143, 0)");
  aCtx.fillStyle = lipGrad;
  aCtx.beginPath();
  aCtx.ellipse(cx, size * 0.715, 22, 11, 0, 0, Math.PI * 2);
  aCtx.fill();

  // Soft under-chin / neck transition occlusion
  const chinGrad = aCtx.createLinearGradient(0, size * 0.84, 0, size);
  chinGrad.addColorStop(0, "rgba(186, 130, 102, 0)");
  chinGrad.addColorStop(0.65, "rgba(180, 124, 96, 0.18)");
  chinGrad.addColorStop(1, "rgba(170, 116, 88, 0.26)");
  aCtx.fillStyle = chinGrad;
  aCtx.fillRect(0, size * 0.84, size, size * 0.16);

  // Slightly lower roughness on nose bridge, cheeks & lips for natural human T-zone sheen
  const tZoneGrad = aCtx.createRadialGradient(cx, size * 0.56, 8, cx, size * 0.56, 75);
  tZoneGrad.addColorStop(0, "rgba(118, 118, 118, 0.35)");
  tZoneGrad.addColorStop(1, "rgba(145, 145, 145, 0)");
  rCtx.fillStyle = tZoneGrad;
  rCtx.fillRect(cx - 80, size * 0.35, 160, size * 0.42);

  const normalC = heightToNormalCanvas(heightC, 0.45);
  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Detailed Indonesian dark-brown iris + crisp pupil texture for realistic living child eyes.
 */
export function createIrisPBR(anisotropy: number): { map: THREE.CanvasTexture; dispose: () => void } {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;
  const rOuter = size * 0.48;

  // Background deep limbal ring
  ctx.fillStyle = "#160d08";
  ctx.fillRect(0, 0, size, size);

  // Rich chestnut-umber iris radial base
  const baseGrad = ctx.createRadialGradient(c, c, rOuter * 0.25, c, c, rOuter);
  baseGrad.addColorStop(0, "#4e2d1a");
  baseGrad.addColorStop(0.55, "#361c0f");
  baseGrad.addColorStop(0.86, "#221008");
  baseGrad.addColorStop(1, "#120906");
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.arc(c, c, rOuter, 0, Math.PI * 2);
  ctx.fill();

  // Radial iris collagen fibers
  const rand = deterministicNoise(188);
  for (let i = 0; i < 160; i++) {
    const angle = (i / 160) * Math.PI * 2 + (rand() - 0.5) * 0.03;
    const inner = rOuter * (0.34 + rand() * 0.08);
    const outer = rOuter * (0.82 + rand() * 0.12);
    ctx.strokeStyle = rand() > 0.4 ? "rgba(116, 70, 42, 0.35)" : "rgba(38, 20, 12, 0.38)";
    ctx.lineWidth = 1 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(angle) * inner, c + Math.sin(angle) * inner);
    ctx.lineTo(c + Math.cos(angle) * outer, c + Math.sin(angle) * outer);
    ctx.stroke();
  }

  // Deep velvety black pupil
  ctx.fillStyle = "#070505";
  ctx.beginPath();
  ctx.arc(c, c, rOuter * 0.39, 0, Math.PI * 2);
  ctx.fill();

  // Subtle natural upper-left catchlight reflection hint in iris
  const specGrad = ctx.createRadialGradient(c - 18, c - 18, 1, c - 18, c - 18, 14);
  specGrad.addColorStop(0, "rgba(255, 252, 246, 0.85)");
  specGrad.addColorStop(0.45, "rgba(255, 250, 240, 0.35)");
  specGrad.addColorStop(1, "rgba(255, 250, 240, 0)");
  ctx.fillStyle = specGrad;
  ctx.beginPath();
  ctx.arc(c - 18, c - 18, 14, 0, Math.PI * 2);
  ctx.fill();

  const map = finalizeTexture(canvas, THREE.SRGBColorSpace, anisotropy);
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  return {
    map,
    dispose: () => map.dispose(),
  };
}

export function createBajuKokoPBR(anisotropy: number, includePocket = true): PBRMapSet {
  const w = 1024;
  const h = 1024;
  const [albedoC, aCtx] = makeCanvas(w, h);
  const [heightC, hCtx] = makeCanvas(w, h);
  const [roughC, rCtx] = makeCanvas(w, h);

  // Tailored pearl-white breathable cotton base
  aCtx.fillStyle = "#f7f8fb";
  aCtx.fillRect(0, 0, w, h);

  const weave = drawWeaveHeight(w, h, 4, 0.15, 201);
  hCtx.drawImage(weave, 0, 0);

  rCtx.fillStyle = "rgb(218, 218, 218)";
  rCtx.fillRect(0, 0, w, h);

  // Soft natural vertical fabric drape shading & side seams
  for (let i = 0; i < 10; i++) {
    const x = (i / 10) * w;
    const g = aCtx.createLinearGradient(x, 0, x + 52, 0);
    g.addColorStop(0, "rgba(214, 222, 234, 0)");
    g.addColorStop(0.5, "rgba(214, 222, 234, 0.16)");
    g.addColorStop(1, "rgba(214, 222, 234, 0)");
    aCtx.fillStyle = g;
    aCtx.fillRect(x, 0, 52, h);
  }

  // Subtle horizontal lower hem fold seam & crease
  const hemY = h * 0.855;
  aCtx.strokeStyle = "rgba(182, 190, 204, 0.65)";
  aCtx.setLineDash([6, 4]);
  aCtx.lineWidth = 2;
  aCtx.beginPath();
  aCtx.moveTo(0, hemY - 12);
  aCtx.lineTo(w, hemY - 12);
  aCtx.stroke();
  aCtx.setLineDash([]);

  // Front center UV region (u = 0.5)
  const cx = w * 0.5;
  const topY = h * 0.045;
  const chestEmbBotY = h * 0.455;

  // Mandarin collar band with tailored piping & fine topstitching
  aCtx.fillStyle = "#eff2f7";
  aCtx.fillRect(0, topY - 22, w, 44);
  aCtx.strokeStyle = "#bcc5d2";
  aCtx.lineWidth = 2.5;
  aCtx.beginPath();
  aCtx.moveTo(0, topY + 22);
  aCtx.lineTo(w, topY + 22);
  aCtx.stroke();

  // Collar subtle embroidery diamonds
  for (let dx = -152; dx <= 152; dx += 26) {
    if (Math.abs(dx) < 26) continue;
    const mx = cx + dx;
    const my = topY + 42;
    aCtx.strokeStyle = "#b4bdcc";
    aCtx.lineWidth = 2.2;
    aCtx.beginPath();
    aCtx.moveTo(mx, my - 9);
    aCtx.lineTo(mx + 9, my);
    aCtx.lineTo(mx, my + 9);
    aCtx.lineTo(mx - 9, my);
    aCtx.closePath();
    aCtx.stroke();
  }

  // Full-length tailored vertical center placket
  aCtx.fillStyle = "#eef1f7";
  aCtx.fillRect(cx - 18, topY, 36, hemY - topY);
  aCtx.strokeStyle = "#c0c8d6";
  aCtx.lineWidth = 2.6;
  aCtx.strokeRect(cx - 18, topY, 36, hemY - topY);

  hCtx.fillStyle = "rgb(192,192,192)";
  hCtx.fillRect(cx - 18, topY, 36, hemY - topY);

  // Inner placket topstitching & diamond chain
  aCtx.strokeStyle = "#adb6c6";
  aCtx.lineWidth = 2;
  for (let y = topY + 34; y < hemY - 16; y += 30) {
    aCtx.beginPath();
    aCtx.moveTo(cx, y - 9);
    aCtx.lineTo(cx + 9, y);
    aCtx.lineTo(cx, y + 9);
    aCtx.lineTo(cx - 9, y);
    aCtx.closePath();
    aCtx.stroke();
  }

  // Twin flanking silver-grey geometric koko embroidery panels
  const drawEmbroideryCol = (ex: number) => {
    aCtx.strokeStyle = "#aab3c3";
    aCtx.fillStyle = "#c7cfdc";
    aCtx.lineWidth = 2.6;
    aCtx.strokeRect(ex - 20, topY + 30, 40, chestEmbBotY - topY - 40);

    hCtx.fillStyle = "rgb(218,218,218)";
    rCtx.fillStyle = "rgb(154,154,154)";
    for (let y = topY + 50; y < chestEmbBotY - 22; y += 30) {
      aCtx.beginPath();
      aCtx.moveTo(ex, y - 10);
      aCtx.lineTo(ex + 12, y);
      aCtx.lineTo(ex, y + 10);
      aCtx.lineTo(ex - 12, y);
      aCtx.closePath();
      aCtx.fill();
      aCtx.stroke();

      hCtx.beginPath();
      hCtx.moveTo(ex, y - 10);
      hCtx.lineTo(ex + 12, y);
      hCtx.lineTo(ex, y + 10);
      hCtx.lineTo(ex - 12, y);
      hCtx.closePath();
      hCtx.fill();

      rCtx.fillRect(ex - 11, y - 9, 22, 18);
    }
  };
  drawEmbroideryCol(cx - 52);
  drawEmbroideryCol(cx + 52);

  // Pearlescent buttons with slight sheen & buttonhole stitching
  for (let y = topY + 48; y < chestEmbBotY; y += 64) {
    aCtx.fillStyle = "#e7ebf3";
    aCtx.beginPath();
    aCtx.arc(cx, y, 6.2, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.strokeStyle = "#aeb7c6";
    aCtx.lineWidth = 1.6;
    aCtx.stroke();

    // Specular smoothness on pearl button
    rCtx.fillStyle = "rgb(72,72,72)";
    rCtx.beginPath();
    rCtx.arc(cx, y, 6.2, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Left chest pocket (on RiggedCharacter lofted UV, u < 0.5 corresponds to +X / left chest)
  if (includePocket) {
    const px = cx - 166;
    const py = topY + 144;
    aCtx.fillStyle = "#f4f6fa";
    aCtx.fillRect(px, py, 68, 76);
    aCtx.strokeStyle = "#c0c8d6";
    aCtx.lineWidth = 3;
    aCtx.strokeRect(px, py, 68, 76);
    aCtx.fillStyle = "#e5e9f1";
    aCtx.fillRect(px, py, 68, 14);
    aCtx.strokeRect(px, py, 68, 14);
  }

  const normalC = heightToNormalCanvas(heightC, 1.35);

  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Silver-grey geometric diamond embroidery wrist cuff band for long-sleeve baju koko cuffs.
 */
export function createBajuCuffPBR(anisotropy: number): PBRMapSet {
  const w = 512;
  const h = 128;
  const [albedoC, aCtx] = makeCanvas(w, h);
  const [heightC, hCtx] = makeCanvas(w, h);
  const [roughC, rCtx] = makeCanvas(w, h);

  aCtx.fillStyle = "#f7f8fb";
  aCtx.fillRect(0, 0, w, h);

  const weave = drawWeaveHeight(w, h, 4, 0.14, 211);
  hCtx.drawImage(weave, 0, 0);

  rCtx.fillStyle = "rgb(218, 218, 218)";
  rCtx.fillRect(0, 0, w, h);

  // Subtle folded wrist seam lines
  aCtx.strokeStyle = "#b5bdcb";
  aCtx.lineWidth = 3;
  aCtx.beginPath();
  aCtx.moveTo(0, 22);
  aCtx.lineTo(w, 22);
  aCtx.moveTo(0, h - 18);
  aCtx.lineTo(w, h - 18);
  aCtx.stroke();

  const midY = (22 + h - 18) * 0.5;
  hCtx.fillStyle = "rgb(218, 218, 218)";
  rCtx.fillStyle = "rgb(155, 155, 155)";
  aCtx.strokeStyle = "#a5aebd";
  aCtx.fillStyle = "#c8cfdb";
  aCtx.lineWidth = 2.4;
  for (let x = 24; x < w; x += 48) {
    aCtx.beginPath();
    aCtx.moveTo(x, midY - 20);
    aCtx.lineTo(x + 16, midY);
    aCtx.lineTo(x, midY + 20);
    aCtx.lineTo(x - 16, midY);
    aCtx.closePath();
    aCtx.fill();
    aCtx.stroke();

    aCtx.fillStyle = "#f7f8fb";
    aCtx.beginPath();
    aCtx.arc(x, midY, 4.2, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.fillStyle = "#c8cfdb";

    hCtx.beginPath();
    hCtx.moveTo(x, midY - 20);
    hCtx.lineTo(x + 16, midY);
    hCtx.lineTo(x, midY + 20);
    hCtx.lineTo(x - 16, midY);
    hCtx.closePath();
    hCtx.fill();
    rCtx.fillRect(x - 15, midY - 18, 30, 36);
  }

  const normalC = heightToNormalCanvas(heightC, 1.4);
  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy, 1, 1);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy, 1, 1);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy, 1, 1);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Crisp breathable white cotton with subtle elbow & sleeve fold creases for realistic long sleeves.
 */
export function createPlainWhiteCottonPBR(anisotropy: number): PBRMapSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);
  aCtx.fillStyle = "#f7f8fb";
  aCtx.fillRect(0, 0, size, size);

  // Subtle vertical cotton fold shading along sleeve length
  for (let i = 0; i < 6; i++) {
    const x = (i / 6) * size;
    const g = aCtx.createLinearGradient(x, 0, x + 42, 0);
    g.addColorStop(0, "rgba(216, 222, 232, 0)");
    g.addColorStop(0.5, "rgba(216, 222, 232, 0.14)");
    g.addColorStop(1, "rgba(216, 222, 232, 0)");
    aCtx.fillStyle = g;
    aCtx.fillRect(x, 0, 42, size);
  }

  // Subtle horizontal crease shadow near mid-sleeve elbow area
  const elbowG = aCtx.createLinearGradient(0, size * 0.44, 0, size * 0.56);
  elbowG.addColorStop(0, "rgba(208, 216, 228, 0)");
  elbowG.addColorStop(0.5, "rgba(208, 216, 228, 0.16)");
  elbowG.addColorStop(1, "rgba(208, 216, 228, 0)");
  aCtx.fillStyle = elbowG;
  aCtx.fillRect(0, size * 0.44, size, size * 0.12);

  const heightC = drawWeaveHeight(size, size, 4, 0.16, 221);
  const normalC = heightToNormalCanvas(heightC, 1.3);
  const roughC = makeUniformRoughnessCanvas(size, size, 0.86, 0.05, 222);

  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createPeciVelvetPBR(anisotropy: number): PBRMapSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);
  aCtx.fillStyle = "#101216";
  aCtx.fillRect(0, 0, size, size);

  const rand = deterministicNoise(301);
  for (let i = 0; i < 8500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const lum = 11 + Math.floor(rand() * 14);
    aCtx.fillStyle = `rgb(${lum},${lum + 1},${lum + 2})`;
    aCtx.fillRect(x, y, 2, 3);
  }

  // Subtle stitched piping border near top crown edge
  aCtx.strokeStyle = "rgba(42, 46, 52, 0.7)";
  aCtx.lineWidth = 3;
  aCtx.beginPath();
  aCtx.moveTo(0, 26);
  aCtx.lineTo(size, 26);
  aCtx.stroke();

  const heightC = drawWeaveHeight(size, size, 3, 0.25, 302);
  const normalC = heightToNormalCanvas(heightC, 1.55);
  const roughC = makeUniformRoughnessCanvas(size, size, 0.88, 0.1, 303);

  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy, 2, 1);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy, 2, 1);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy, 2, 1);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createSarungPlaidPBR(anisotropy: number): PBRMapSet {
  const size = 1024;
  const [albedoC, aCtx] = makeCanvas(size, size);

  // Rich forest-emerald Indonesian sarung weave base
  aCtx.fillStyle = "#0e4935";
  aCtx.fillRect(0, 0, size, size);

  const drawStripe = (pos: number, width: number, color: string, horizontal: boolean) => {
    aCtx.fillStyle = color;
    if (horizontal) {
      aCtx.fillRect(0, pos, size, width);
    } else {
      aCtx.fillRect(pos, 0, width, size);
    }
  };

  // Vertical woven tartan bands
  const vStep = 256;
  for (let i = 0; i < size; i += vStep) {
    drawStripe(i, 72, "rgba(6, 34, 24, 0.74)", false);
    drawStripe(i + 28, 10, "rgba(232, 218, 178, 0.78)", false);
    drawStripe(i + 48, 6, "rgba(232, 218, 178, 0.56)", false);
    drawStripe(i + 96, 76, "rgba(44, 114, 78, 0.48)", false);
    drawStripe(i + 128, 14, "rgba(232, 218, 178, 0.76)", false);
    drawStripe(i + 192, 24, "rgba(9, 42, 30, 0.78)", false);
    drawStripe(i + 228, 6, "rgba(166, 190, 148, 0.56)", false);
  }

  // Horizontal woven tartan bands
  const drawHCluster = (yStart: number) => {
    drawStripe(yStart, 44, "rgba(7, 36, 26, 0.6)", true);
    drawStripe(yStart + 44, 32, "rgba(232, 218, 178, 0.76)", true);
    drawStripe(yStart + 84, 12, "rgba(232, 218, 178, 0.66)", true);
    drawStripe(yStart + 104, 48, "rgba(56, 126, 84, 0.46)", true);
    drawStripe(yStart + 160, 28, "rgba(232, 218, 178, 0.64)", true);
    drawStripe(yStart + 200, 20, "rgba(8, 38, 27, 0.74)", true);
  };
  drawHCluster(144);
  drawHCluster(584);
  drawStripe(48, 20, "rgba(11, 46, 33, 0.62)", true);
  drawStripe(420, 28, "rgba(38, 104, 68, 0.46)", true);
  drawStripe(892, 28, "rgba(8, 36, 26, 0.66)", true);

  // Subtle vertical cloth pleat shading across sarung width
  for (let i = 0; i < 8; i++) {
    const px = (i / 8) * size;
    const g = aCtx.createLinearGradient(px, 0, px + 60, 0);
    g.addColorStop(0, "rgba(4, 20, 14, 0)");
    g.addColorStop(0.5, "rgba(4, 20, 14, 0.14)");
    g.addColorStop(1, "rgba(4, 20, 14, 0)");
    aCtx.fillStyle = g;
    aCtx.fillRect(px, 0, 60, size);
  }

  // Crisp woven cotton/linen thread grain
  const rand = deterministicNoise(401);
  for (let y = 0; y < size; y += 2) {
    if (rand() > 0.45) {
      aCtx.fillStyle = "rgba(255,255,255,0.036)";
      aCtx.fillRect(0, y, size, 1);
    }
  }
  for (let x = 0; x < size; x += 2) {
    if (rand() > 0.55) {
      aCtx.fillStyle = "rgba(0,0,0,0.032)";
      aCtx.fillRect(x, 0, 1, size);
    }
  }

  const heightC = drawWeaveHeight(size, size, 4, 0.22, 402);
  const normalC = heightToNormalCanvas(heightC, 1.5);
  const roughC = makeUniformRoughnessCanvas(size, size, 0.84, 0.08, 403);

  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy, 2, 1);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy, 2, 1);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy, 2, 1);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createMukenaPBR(anisotropy: number): PBRMapSet {
  const size = 256;
  const [albedoC, aCtx] = makeCanvas(size, size);
  aCtx.fillStyle = "#f7f1fb";
  aCtx.fillRect(0, 0, size, size);

  aCtx.fillStyle = "rgba(204, 170, 220, 0.25)";
  for (let y = 16; y < size; y += 32) {
    for (let x = 16; x < size; x += 32) {
      aCtx.beginPath();
      aCtx.arc(x, y, 2.2, 0, Math.PI * 2);
      aCtx.fill();
    }
  }

  const heightC = drawWeaveHeight(size, size, 4, 0.16, 501);
  const normalC = heightToNormalCanvas(heightC, 1.15);
  const roughC = makeUniformRoughnessCanvas(size, size, 0.85, 0.06, 502);

  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy, 2, 2);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy, 2, 2);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy, 2, 2);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * High-resolution 1024x2048 emerald-green & ornate gold woven Islamic geometric sajadah PBR set.
 */
export function createSajadahPBR(anisotropy: number): PBRMapSet {
  const w = 1024;
  const h = 2048;
  const [albedoC, aCtx] = makeCanvas(w, h);
  const [heightC, hCtx] = makeCanvas(w, h);
  const [roughC, rCtx] = makeCanvas(w, h);

  // Rich emerald carpet base
  aCtx.fillStyle = "#145239";
  aCtx.fillRect(0, 0, w, h);

  // Plush woven carpet pile fiber grain
  const carpetWeave = drawWeaveHeight(w, h, 4, 0.3, 601);
  hCtx.drawImage(carpetWeave, 0, 0);

  rCtx.fillStyle = "rgb(232,232,232)";
  rCtx.fillRect(0, 0, w, h);

  // Outer & inner ornate gold woven border
  aCtx.strokeStyle = "#d9b55c";
  aCtx.lineWidth = 34;
  aCtx.strokeRect(42, 42, w - 84, h - 84);
  aCtx.strokeStyle = "#f2da8c";
  aCtx.lineWidth = 9;
  aCtx.strokeRect(82, 82, w - 164, h - 164);

  // Raised gold embroidery relief & silk-gold luster in roughness
  hCtx.strokeStyle = "rgb(228,228,228)";
  hCtx.lineWidth = 34;
  hCtx.strokeRect(42, 42, w - 84, h - 84);
  rCtx.strokeStyle = "rgb(108,108,108)";
  rCtx.lineWidth = 34;
  rCtx.strokeRect(42, 42, w - 84, h - 84);

  // Border repeating 8-point Islamic geometric diamonds along perimeter
  aCtx.fillStyle = "#edd07d";
  for (let y = 110; y < h - 100; y += 68) {
    for (const x of [62, w - 62]) {
      aCtx.beginPath();
      aCtx.moveTo(x, y - 12);
      aCtx.lineTo(x + 12, y);
      aCtx.lineTo(x, y + 12);
      aCtx.lineTo(x - 12, y);
      aCtx.closePath();
      aCtx.fill();
    }
  }
  for (let x = 110; x < w - 100; x += 68) {
    for (const y of [62, h - 62]) {
      aCtx.beginPath();
      aCtx.moveTo(x, y - 12);
      aCtx.lineTo(x + 12, y);
      aCtx.lineTo(x, y + 12);
      aCtx.lineTo(x - 12, y);
      aCtx.closePath();
      aCtx.fill();
    }
  }

  // Deep inner emerald field with subtle pile sheen gradient
  const fieldGrad = aCtx.createLinearGradient(0, 120, 0, h - 120);
  fieldGrad.addColorStop(0, "#10412d");
  fieldGrad.addColorStop(0.5, "#134c35");
  fieldGrad.addColorStop(1, "#0f3d2a");
  aCtx.fillStyle = fieldGrad;
  aCtx.fillRect(118, 118, w - 236, h - 236);

  // Subtle woven thread fibers across emerald field
  const rand = deterministicNoise(608);
  for (let i = 0; i < 9000; i++) {
    const x = 118 + rand() * (w - 236);
    const y = 118 + rand() * (h - 236);
    aCtx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(4,24,16,0.05)";
    aCtx.fillRect(x, y, 2, 4);
  }

  // Ornate Mihrab pointed arch facing kiblat
  aCtx.strokeStyle = "#e3c46b";
  aCtx.lineWidth = 16;
  aCtx.beginPath();
  aCtx.moveTo(188, 920);
  aCtx.lineTo(188, 450);
  aCtx.quadraticCurveTo(188, 250, w / 2, 162);
  aCtx.quadraticCurveTo(w - 188, 250, w - 188, 450);
  aCtx.lineTo(w - 188, 920);
  aCtx.stroke();

  // Inner arch trim & gold silk roughness highlight
  aCtx.strokeStyle = "#c09b42";
  aCtx.lineWidth = 7;
  aCtx.beginPath();
  aCtx.moveTo(226, 900);
  aCtx.lineTo(226, 464);
  aCtx.quadraticCurveTo(226, 294, w / 2, 214);
  aCtx.quadraticCurveTo(w - 226, 294, w - 226, 464);
  aCtx.lineTo(w - 226, 900);
  aCtx.stroke();

  rCtx.strokeStyle = "rgb(112,112,112)";
  rCtx.lineWidth = 18;
  rCtx.beginPath();
  rCtx.moveTo(188, 920);
  rCtx.lineTo(188, 450);
  rCtx.quadraticCurveTo(188, 250, w / 2, 162);
  rCtx.quadraticCurveTo(w - 188, 250, w - 188, 450);
  rCtx.lineTo(w - 188, 920);
  rCtx.stroke();

  // Hanging lantern medallion inside mihrab
  aCtx.strokeStyle = "#ecd07b";
  aCtx.lineWidth = 6;
  aCtx.beginPath();
  aCtx.moveTo(w / 2, 214);
  aCtx.lineTo(w / 2, 396);
  aCtx.stroke();

  const lanternGrad = aCtx.createRadialGradient(w / 2 - 12, 452, 6, w / 2, 462, 64);
  lanternGrad.addColorStop(0, "#fae69e");
  lanternGrad.addColorStop(1, "#c89f3f");
  aCtx.fillStyle = lanternGrad;
  aCtx.beginPath();
  aCtx.ellipse(w / 2, 462, 44, 64, 0, 0, Math.PI * 2);
  aCtx.fill();

  // Islamic geometric octagram lattice across lower field
  aCtx.strokeStyle = "rgba(232, 202, 114, 0.34)";
  aCtx.lineWidth = 3.5;
  for (let y = 980; y < h - 180; y += 96) {
    for (let x = 204; x < w - 204; x += 96) {
      aCtx.beginPath();
      aCtx.moveTo(x, y - 26);
      aCtx.lineTo(x + 26, y);
      aCtx.lineTo(x, y + 26);
      aCtx.lineTo(x - 26, y);
      aCtx.closePath();
      aCtx.stroke();

      aCtx.strokeRect(x - 18, y - 18, 36, 36);
    }
  }

  const normalC = heightToNormalCanvas(heightC, 1.9);

  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Polished pearl/cream-white mosque marble floor with organic branching mineral veins & subtle grout.
 */
export function createMarbleFloorPBR(anisotropy: number): PBRMapSet {
  const size = 1024;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [heightC, hCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  aCtx.fillStyle = "#f4f1ea";
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = "rgb(205,205,205)";
  hCtx.fillRect(0, 0, size, size);

  // Polished reflective marble (~0.18 roughness)
  rCtx.fillStyle = "rgb(48,48,48)";
  rCtx.fillRect(0, 0, size, size);

  const rand = deterministicNoise(701);

  // Subtle luminous mineral clouds
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 60 + rand() * 190;
    const g = aCtx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, rand() > 0.5 ? "rgba(226, 224, 214, 0.24)" : "rgba(255, 255, 252, 0.36)");
    g.addColorStop(1, "rgba(244, 241, 234, 0)");
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Delicate organic warm grey-turquoise marble veins
  for (let v = 0; v < 22; v++) {
    aCtx.strokeStyle =
      v % 4 === 0 ? `rgba(148, 178, 172, ${0.13 + rand() * 0.1})` : `rgba(182, 176, 162, ${0.18 + rand() * 0.16})`;
    aCtx.lineWidth = 1.2 + rand() * 2.6;
    aCtx.beginPath();
    let vx = rand() * size;
    let vy = rand() * size;
    aCtx.moveTo(vx, vy);
    for (let s = 0; s < 9; s++) {
      vx += (rand() - 0.3) * 110;
      vy += (rand() - 0.3) * 110;
      aCtx.lineTo(vx, vy);
    }
    aCtx.stroke();
  }

  // Tile grout lines (2x2 large marble slabs per repeat)
  const tile = size / 2;
  aCtx.strokeStyle = "rgba(176, 172, 160, 0.45)";
  aCtx.lineWidth = 4;
  hCtx.strokeStyle = "rgb(108,108,108)";
  hCtx.lineWidth = 4;
  rCtx.strokeStyle = "rgb(190,190,190)";
  rCtx.lineWidth = 4;
  for (let p = 0; p < size; p += tile) {
    for (const ctx of [aCtx, hCtx, rCtx]) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }

  const normalC = heightToNormalCanvas(heightC, 1.15);

  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy, 5, 5);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy, 5, 5);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy, 5, 5);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Harmonious turquoise, emerald green, pearl white & soft gold Islamic geometric zellige wainscot tile PBR.
 */
export function createMosqueTilePBR(anisotropy: number, repeatX = 4, repeatY = 2): PBRMapSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [heightC, hCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  // Pearl white glazed ceramic grout base
  aCtx.fillStyle = "#f2f5f3";
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = "rgb(138,138,138)";
  hCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = "rgb(165,165,165)";
  rCtx.fillRect(0, 0, size, size);

  const step = 128;
  for (let gy = 0; gy < size; gy += step) {
    for (let gx = 0; gx < size; gx += step) {
      const cx = gx + step / 2;
      const cy = gy + step / 2;

      // 8-pointed Islamic star (alternating turquoise & emerald)
      const isEmerald = ((gx / step + gy / step) & 1) === 0;
      aCtx.fillStyle = isEmerald ? "#176e55" : "#228b88";
      aCtx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const rad = i % 2 === 0 ? 48 : 26;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) aCtx.moveTo(px, py);
        else aCtx.lineTo(px, py);
      }
      aCtx.closePath();
      aCtx.fill();

      // Raised glossy ceramic tile relief
      hCtx.fillStyle = "rgb(218,218,218)";
      hCtx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const rad = i % 2 === 0 ? 48 : 26;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) hCtx.moveTo(px, py);
        else hCtx.lineTo(px, py);
      }
      hCtx.closePath();
      hCtx.fill();

      rCtx.fillStyle = "rgb(72,72,72)";
      rCtx.beginPath();
      rCtx.arc(cx, cy, 46, 0, Math.PI * 2);
      rCtx.fill();

      // Soft gold inner rosette
      aCtx.fillStyle = "#d9bb6a";
      aCtx.beginPath();
      aCtx.arc(cx, cy, 11, 0, Math.PI * 2);
      aCtx.fill();

      // Corner pearl-turquoise cross diamonds
      aCtx.strokeStyle = "#9ad0c6";
      aCtx.lineWidth = 3;
      aCtx.strokeRect(gx + 6, gy + 6, step - 12, step - 12);
    }
  }

  const normalC = heightToNormalCanvas(heightC, 1.45);
  const map = finalizeTexture(albedoC, THREE.SRGBColorSpace, anisotropy, repeatX, repeatY);
  const normalMap = finalizeTexture(normalC, THREE.NoColorSpace, anisotropy, repeatX, repeatY);
  const roughnessMap = finalizeTexture(roughC, THREE.NoColorSpace, anisotropy, repeatX, repeatY);

  return {
    map,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}
