/**
 * Deterministic, shared PBR materials. The colour, roughness and relief maps
 * are generated together so the grain stays aligned at close range.
 */

import * as THREE from "three";
import { brand } from "../content";

function randomSequence(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function surface(width: number, height = width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  return { canvas, ctx };
}

function texture(canvas: HTMLCanvasElement, colour = false) {
  const map = new THREE.CanvasTexture(canvas);
  if (colour) map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function normalMap(ctx: CanvasRenderingContext2D, strength: number, tile = false) {
  const { width, height } = ctx.canvas;
  const source = ctx.getImageData(0, 0, width, height).data;
  const output = surface(width, height);
  const pixels = output.ctx.createImageData(width, height);

  const sample = (x: number, y: number) => {
    const u = (x + width) % width;
    const v = tile ? (y + height) % height : Math.min(height - 1, Math.max(0, y));
    return source[(v * width + u) * 4] ?? 128;
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength / 255;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength / 255;
      const length = Math.hypot(dx, dy, 1);
      const offset = (y * width + x) * 4;
      pixels.data[offset] = (1 - dx / length) * 127.5;
      pixels.data[offset + 1] = (1 + dy / length) * 127.5;
      pixels.data[offset + 2] = 255 / length;
      pixels.data[offset + 3] = 255;
    }
  }
  output.ctx.putImageData(pixels, 0, 0);
  return texture(output.canvas);
}

function grainPath(ctx: CanvasRenderingContext2D, u: number, bias: number, phase: number) {
  const height = ctx.canvas.height;
  const width = ctx.canvas.width;
  ctx.beginPath();
  for (let y = 0; y <= height; y += 8) {
    const t = y / height;
    const bent = u + t * bias + (Math.sin(t * 3.1 + phase) * 0.003) + Math.sin(t * 10.4 + phase) * 0.0014;
    if (y === 0) ctx.moveTo(bent * width, y);
    else ctx.lineTo(bent * width, y);
  }
  ctx.stroke();
}

function buildWillowMaps() {
  const random = randomSequence(0x57110a);
  const colour = surface(640, 1024);
  const relief = surface(320, 512);
  const rough = surface(320, 512);
  const width = colour.canvas.width;
  const height = colour.canvas.height;

  const base = colour.ctx.createLinearGradient(0, 0, width, 0);
  base.addColorStop(0, "#b58c59");
  base.addColorStop(0.18, "#d4ad79");
  base.addColorStop(0.44, "#e1c499");
  base.addColorStop(0.63, "#dfc294");
  base.addColorStop(0.89, "#cba976");
  base.addColorStop(1, "#af8657");
  colour.ctx.fillStyle = base;
  colour.ctx.fillRect(0, 0, width, height);
  relief.ctx.fillStyle = "#8a8a8a";
  relief.ctx.fillRect(0, 0, 320, 512);
  rough.ctx.fillStyle = "#adadad";
  rough.ctx.fillRect(0, 0, 320, 512);

  for (let i = 0; i < 16; i++) {
    const u = (i + random() * 0.68) / 16;
    const drift = (random() - 0.43) * 0.027;
    const phase = random() * Math.PI * 2;
    const colourWidth = 0.8 + random() * 2.1;

    colour.ctx.lineWidth = 6 + random() * 10;
    colour.ctx.strokeStyle = `rgba(115, 75, 38, ${0.025 + random() * 0.08})`;
    grainPath(colour.ctx, u, drift, phase);
    colour.ctx.lineWidth = colourWidth;
    colour.ctx.strokeStyle = `rgba(122, 78, 36, ${0.15 + random() * 0.33})`;
    grainPath(colour.ctx, u, drift, phase);
    colour.ctx.lineWidth = colourWidth * 1.4;
    colour.ctx.strokeStyle = "rgba(255, 238, 203, 0.26)";
    grainPath(colour.ctx, u + 0.004, drift, phase);

    relief.ctx.lineWidth = colourWidth * 0.64;
    relief.ctx.strokeStyle = "rgba(72, 72, 72, 0.56)";
    grainPath(relief.ctx, u, drift, phase);
    rough.ctx.lineWidth = colourWidth * 1.2;
    rough.ctx.strokeStyle = "rgba(91, 91, 91, 0.37)";
    grainPath(rough.ctx, u, drift, phase);
  }

  // Short, tight pores break up the finish without competing with the growth rings.
  for (let i = 0; i < 5700; i++) {
    const x = random() * width;
    const y = random() * height;
    const w = 0.35 + random() * 0.65;
    const h = 2 + random() ** 2 * 29;
    colour.ctx.fillStyle = random() < 0.57 ? "rgba(113, 73, 43, 0.12)" : "rgba(250, 232, 194, 0.17)";
    colour.ctx.fillRect(x, y, w, h);
    if (i % 2 === 0) {
      relief.ctx.fillStyle = "rgba(89, 89, 89, 0.20)";
      relief.ctx.fillRect(x / 2, y / 2, w / 2, h / 2);
    }
  }

  return {
    map: texture(colour.canvas, true),
    normalMap: normalMap(relief.ctx, 2.3),
    roughnessMap: texture(rough.canvas),
  };
}

function buildLeatherMaps() {
  const size = 768;
  const random = randomSequence(0xba11a);
  const colour = surface(size);
  const relief = surface(384);
  const rough = surface(256);
  colour.ctx.fillStyle = "#781f21";
  colour.ctx.fillRect(0, 0, size, size);
  relief.ctx.fillStyle = "#888";
  relief.ctx.fillRect(0, 0, 384, 384);
  rough.ctx.fillStyle = "#929292";
  rough.ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 155; i++) {
    const x = random() * size;
    const y = random() * size;
    const radius = 12 + random() * 74;
    const tone = colour.ctx.createRadialGradient(x, y, 0, x, y, radius);
    tone.addColorStop(0, random() > 0.53 ? "rgba(201, 71, 53, 0.21)" : "rgba(53, 11, 15, 0.25)");
    tone.addColorStop(1, "rgba(0, 0, 0, 0)");
    colour.ctx.fillStyle = tone;
    colour.ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  for (let i = 0; i < 9200; i++) {
    const x = random() * 384;
    const y = random() * 384;
    const radius = 0.38 + random() * 1.45;
    const pore = relief.ctx.createRadialGradient(x, y, 0, x, y, radius);
    pore.addColorStop(0, i % 4 === 0 ? "rgba(92, 92, 92, 0.51)" : "rgba(237, 237, 237, 0.34)");
    pore.addColorStop(1, "rgba(0, 0, 0, 0)");
    relief.ctx.fillStyle = pore;
    relief.ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    if (i % 3 === 0) {
      colour.ctx.fillStyle = "rgba(28, 12, 12, 0.12)";
      colour.ctx.fillRect(x * 2, y * 2, radius * 1.2, radius);
    }
    if (i % 9 === 0) {
      rough.ctx.fillStyle = "rgba(201, 201, 201, 0.24)";
      rough.ctx.fillRect(x / 1.5, y / 1.5, radius, radius);
    }
  }

  // Each hemisphere has a pressed join between its two leather quarters.
  for (const u of [0.025, 0.525]) {
    colour.ctx.fillStyle = "rgba(43, 7, 12, 0.55)";
    colour.ctx.fillRect(size * u, 0, 2.2, size);
    colour.ctx.fillStyle = "rgba(223, 114, 89, 0.26)";
    colour.ctx.fillRect(size * u + 2.2, 0, 1.6, size);
    relief.ctx.fillStyle = "#5c5c5c";
    relief.ctx.fillRect(384 * u, 0, 1.35, 384);
  }

  colour.ctx.save();
  colour.ctx.translate(size * 0.253, size * 0.331);
  colour.ctx.rotate(-0.065);
  colour.ctx.textAlign = "center";
  colour.ctx.textBaseline = "middle";
  colour.ctx.font = "italic 900 23px Arial, sans-serif";
  colour.ctx.fillStyle = "#a68258";
  colour.ctx.fillText(brand.name, 0, 0);
  colour.ctx.restore();

  return {
    map: texture(colour.canvas, true),
    normalMap: normalMap(relief.ctx, 1.85),
    roughnessMap: texture(rough.canvas),
  };
}

function buildSeamMap() {
  const { canvas, ctx } = surface(384, 72);
  const roll = ctx.createLinearGradient(0, 0, 0, canvas.height);
  roll.addColorStop(0, "#711e21");
  roll.addColorStop(0.19, "#7d2728");
  roll.addColorStop(0.43, "#7d2525");
  roll.addColorStop(0.495, "#421015");
  roll.addColorStop(0.505, "#421015");
  roll.addColorStop(0.57, "#7d2525");
  roll.addColorStop(0.81, "#7d2728");
  roll.addColorStop(1, "#711e21");
  ctx.fillStyle = roll;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const random = randomSequence(0x5ea4);
  for (let i = 0; i < 720; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(19, 7, 7, 0.18)" : "rgba(216, 94, 82, 0.17)";
    ctx.fillRect(random() * canvas.width, random() * canvas.height, 0.8 + random() * 1.3, 1);
  }

  return texture(canvas, true);
}

function buildGripMap() {
  const { ctx } = surface(96);
  ctx.fillStyle = "#777";
  ctx.fillRect(0, 0, 96, 96);
  for (let y = -12; y < 112; y += 12) {
    for (let x = -12; x < 112; x += 12) {
      const centre = x + ((y / 12) % 2) * 6;
      ctx.beginPath();
      ctx.fillStyle = "#b4b4b4";
      ctx.moveTo(centre, y - 3.5);
      ctx.lineTo(centre + 4.5, y);
      ctx.lineTo(centre, y + 3.5);
      ctx.lineTo(centre - 4.5, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  const map = normalMap(ctx, 1.7, true);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 12);
  return map;
}

function buildBrandingTexture() {
  const { canvas, ctx } = surface(512, 1392);
  const ink = ctx.createLinearGradient(35, 0, 477, 0);
  ink.addColorStop(0, "#121314");
  ink.addColorStop(0.55, "#2a2b28");
  ink.addColorStop(1, "#141513");

  ctx.beginPath();
  ctx.moveTo(148, 0);
  ctx.lineTo(364, 0);
  ctx.lineTo(493, 174);
  ctx.lineTo(474, 966);
  ctx.lineTo(402, 1123);
  ctx.lineTo(258, 1344);
  ctx.lineTo(45, 1106);
  ctx.lineTo(21, 205);
  ctx.closePath();
  ctx.fillStyle = ink;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(229, 231, 215, 0.35)";
  ctx.stroke();

  ctx.fillStyle = "#c0ed61";
  ctx.beginPath();
  ctx.moveTo(58, 222);
  ctx.lineTo(149, 99);
  ctx.lineTo(356, 99);
  ctx.lineTo(409, 164);
  ctx.lineTo(177, 164);
  ctx.lineTo(58, 319);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(433, 732);
  ctx.lineTo(417, 983);
  ctx.lineTo(284, 1180);
  ctx.lineTo(128, 1029);
  ctx.lineTo(259, 1095);
  ctx.lineTo(395, 912);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(281, 618);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 900 126px 'Arial Narrow', Arial, sans-serif";
  ctx.fillStyle = "#f3efdd";
  ctx.fillText(brand.name, 0, 0, 640);
  ctx.restore();

  return texture(canvas, true);
}

const materialCache: {
  bat?: ReturnType<typeof createBatMaterials>;
  ball?: ReturnType<typeof createBallMaterials>;
} = {};

function createBatMaterials() {
  return {
    blade: new THREE.MeshPhysicalMaterial({
      ...buildWillowMaps(),
      roughness: 0.94,
      normalScale: new THREE.Vector2(0.58, 0.58),
      clearcoat: 0.19,
      clearcoatRoughness: 0.52,
    }),
    handle: new THREE.MeshStandardMaterial({
      color: "#ad8e63",
      roughness: 0.84,
    }),
    collar: new THREE.MeshStandardMaterial({
      color: "#252722",
      roughness: 0.74,
    }),
    grip: new THREE.MeshStandardMaterial({
      color: "#222421",
      roughness: 0.70,
      normalMap: buildGripMap(),
      normalScale: new THREE.Vector2(0.29, 0.30),
    }),
    gripAccent: new THREE.MeshStandardMaterial({
      color: "#a8c75a",
      roughness: 0.64,
    }),
    branding: new THREE.MeshStandardMaterial({
      map: buildBrandingTexture(),
      alphaTest: 0.36,
      roughness: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  };
}

function createBallMaterials() {
  return {
    leather: new THREE.MeshPhysicalMaterial({
      ...buildLeatherMaps(),
      roughness: 0.8,
      normalScale: new THREE.Vector2(0.57, 0.57),
      clearcoat: 0.24,
      clearcoatRoughness: 0.39,
    }),
    seam: new THREE.MeshStandardMaterial({
      map: buildSeamMap(),
      roughness: 0.49,
    }),
    thread: new THREE.MeshStandardMaterial({
      color: "#d6c3a0",
      roughness: 0.90,
    }),
  };
}

export function getBatMaterials() {
  return materialCache.bat ??= createBatMaterials();
}

export function getBallMaterials() {
  return materialCache.ball ??= createBallMaterials();
}
