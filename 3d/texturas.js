/* =========================================================
   TEXTURAS GENERADAS EN CANVAS
   Todo se dibuja en el navegador (sin imágenes externas):
   madera, ladrillo pintado, tarima, punto de algodón, etiquetas…
   ========================================================= */
import * as THREE from 'three';

export const LOW = matchMedia('(max-width: 640px), (hover: none)').matches;

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function toTexture(c, { srgb = true, repeat = null, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

// Números aleatorios con semilla (siempre salen iguales)
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Ruido suave (value noise) y su versión por capas (fbm)
export function makeNoise(seed) {
  const r = rng(seed), P = new Float32Array(65536);
  for (let i = 0; i < P.length; i++) P[i] = r();
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const i0 = (yi & 255) << 8, i1 = ((yi + 1) & 255) << 8, x0 = xi & 255, x1 = (xi + 1) & 255;
    const a = P[i0 | x0], b = P[i0 | x1], c = P[i1 | x0], d = P[i1 | x1];
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
export function fbm(n, x, y, oct = 4) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); a *= 0.5; f *= 2; }
  return s;
}

const hexRgb = (hex) => { const v = parseInt(hex.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
export const shadeHex = (hex, f) => { const [r, g, b] = hexRgb(hex); const m = (x) => Math.round(clamp255(f > 0 ? x + (255 - x) * f : x * (1 + f))); return `rgb(${m(r)},${m(g)},${m(b)})`; };
const clamp255 = (v) => Math.max(0, Math.min(255, v));

// Mapa de alturas (gris) → mapa de normales (relieve que reacciona a la luz)
export function heightToNormal(hc, strength = 2) {
  const w = hc.width, h = hc.height;
  const rd = canvas(w, h).getContext('2d', { willReadFrequently: true });
  rd.drawImage(hc, 0, 0);
  const src = rd.getImageData(0, 0, w, h).data;
  const out = canvas(w, h), ctx = out.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
  const H = (x, y) => src[((((y + h) % h) * w) + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (H(x + 1, y) - H(x - 1, y)) * strength;
      const dy = (H(x, y + 1) - H(x, y - 1)) * strength;
      let nx = -dx, ny = dy, nz = 1;
      const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const i = (y * w + x) * 4;
      d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

function heightCanvas(w, h, fn) {
  const c = canvas(w, h), ctx = c.getContext('2d', { willReadFrequently: true }), img = ctx.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = clamp255(fn(x, y) * 255), i = (y * w + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

/* ---------- Tejidos ---------- */

// Punto de camiseta (jersey): columnas de pequeñas uves
export const jerseyNormal = () => once('jersey', () => {
  const n = makeNoise(7);
  const hc = heightCanvas(256, 256, (x, y) => {
    const cw = 8, ch = 8, lx = (x % cw) / cw, ly = (y % ch) / ch;
    const t = lx < 0.5 ? lx * 2 - 0.5 + (ly - 0.5) * 0.7 : (lx - 0.5) * 2 - 0.5 - (ly - 0.5) * 0.7;
    return 0.25 + 0.6 * Math.exp(-t * t * 7) * Math.sin(Math.PI * ly) ** 0.6 + (n(x * 0.3, y * 0.3) - 0.5) * 0.25;
  });
  return toTexture(heightToNormal(hc, 1.6), { srgb: false });
});

// Felpa de sudadera: punto más grueso y algo de pelusa
export const fleeceNormal = () => once('fleece', () => {
  const n = makeNoise(11);
  const hc = heightCanvas(256, 256, (x, y) => {
    const cw = 10, ch = 9, lx = (x % cw) / cw, ly = (y % ch) / ch;
    const t = lx < 0.5 ? lx * 2 - 0.5 + (ly - 0.5) * 0.6 : (lx - 0.5) * 2 - 0.5 - (ly - 0.5) * 0.6;
    return 0.3 + 0.45 * Math.exp(-t * t * 5) * Math.sin(Math.PI * ly) ** 0.5 + (fbm(n, x * 0.12, y * 0.12, 3) - 0.5) * 0.5;
  });
  return toTexture(heightToNormal(hc, 1.4), { srgb: false });
});

// Punto de bufanda: canalé grueso (columnas en relieve con uves grandes)
export const knitNormal = () => once('knit', () => {
  const n = makeNoise(5);
  const hc = heightCanvas(256, 256, (x, y) => {
    const cw = 32, ch = 22, lx = (x % cw) / cw, ly = (y % ch) / ch;
    const t = lx < 0.5 ? lx * 2 - 0.5 + (ly - 0.5) * 0.9 : (lx - 0.5) * 2 - 0.5 - (ly - 0.5) * 0.9;
    const v = Math.exp(-t * t * 4.5) * Math.sin(Math.PI * ly) ** 0.45;
    return 0.12 + 0.8 * v + (n(x * 0.25, y * 0.25) - 0.5) * 0.18;
  });
  return toTexture(heightToNormal(hc, 3.2), { srgb: false });
});

// Ruido fino para dar irregularidad al color del tejido
export const speckle = (seed = 3, amount = 1) => once(`speck${seed}`, () => {
  const r = rng(seed), n = makeNoise(seed);
  const c = canvas(256, 256), ctx = c.getContext('2d'), img = ctx.createImageData(256, 256), d = img.data;
  for (let i = 0; i < 65536; i++) {
    const x = i & 255, y = i >> 8;
    const v = 128 + (r() - 0.5) * 70 * amount + (fbm(n, x * 0.05, y * 0.05, 3) - 0.5) * 60;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = clamp255(v); d[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
});

/* ---------- Madera ---------- */

export function woodCanvas(w, h, { light = [196, 141, 94], dark = [116, 71, 42], seed = 1, scale = 1 } = {}) {
  const n = makeNoise(seed), r = rng(seed + 9);
  const c = canvas(w, h), ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
  const off = r() * 100;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const warp = fbm(n, x * 0.004 / scale + off, y * 0.03 / scale, 4) * 5;
      let ring = 0.5 + 0.5 * Math.sin((y * 0.045 / scale + warp) * Math.PI * 2);
      ring = ring ** 3;
      const streak = fbm(n, x * 0.0025 / scale, y * 0.5 / scale + off, 2);
      const pores = n(x * 0.9, y * 0.35) > 0.86 ? 0.25 : 0;
      const t = Math.min(1, ring * 0.5 + streak * 0.35 + pores);
      const i = (y * w + x) * 4;
      d[i] = light[0] + (dark[0] - light[0]) * t;
      d[i + 1] = light[1] + (dark[1] - light[1]) * t;
      d[i + 2] = light[2] + (dark[2] - light[2]) * t;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export const woodTex = (kind = 'oak') => once(`wood-${kind}`, () => {
  const P = {
    oak:    { light: [204, 152, 104], dark: [128, 80, 46], seed: 4 },   // mueble y perchas
    dark:   { light: [92, 60, 38],    dark: [40, 25, 15],  seed: 8 },   // interior de la taquilla
    walnut: { light: [150, 98, 62],   dark: [72, 42, 24],  seed: 12 },  // baldas
  }[kind];
  const c = woodCanvas(512, 512, P);
  const map = toTexture(c, { repeat: [1, 1] });
  const nrm = toTexture(heightToNormal(c, 0.8), { srgb: false, repeat: [1, 1] });
  return { map, nrm };
});

/* ---------- Pared de ladrillo pintado ---------- */

export const brickWall = () => once('brick', () => {
  const W = 1024, H = 1024, bw = 170, bh = 64, m = 7;
  const r = rng(21), n = makeNoise(22);
  const col = canvas(W, H), cx = col.getContext('2d', { willReadFrequently: true });
  const hgt = canvas(W, H), hx = hgt.getContext('2d', { willReadFrequently: true });
  cx.fillStyle = '#a99f8e'; cx.fillRect(0, 0, W, H);
  hx.fillStyle = '#222'; hx.fillRect(0, 0, W, H);
  for (let row = 0; row * bh < H; row++) {
    const shift = (row % 2) * bw / 2;
    for (let k = -1; k * bw < W + bw; k++) {
      const x = k * bw + shift, y = row * bh;
      const tone = 214 + (r() - 0.5) * 22;
      cx.fillStyle = `rgb(${tone},${tone - 6},${tone - 16})`;
      cx.beginPath(); cx.roundRect(x + m / 2, y + m / 2, bw - m, bh - m, 5); cx.fill();
      const g = 170 + r() * 50;
      hx.fillStyle = `rgb(${g},${g},${g})`;
      hx.beginPath(); hx.roundRect(x + m / 2 + 1, y + m / 2 + 1, bw - m - 2, bh - m - 2, 7); hx.fill();
    }
  }
  // Desconchones y textura de pintura sobre ladrillo
  const ci = cx.getImageData(0, 0, W, H), hi = hx.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, v = fbm(n, x * 0.02, y * 0.02, 4) - 0.5, fine = n(x * 0.6, y * 0.6) - 0.5;
    ci.data[i] = clamp255(ci.data[i] + v * 26 + fine * 10);
    ci.data[i + 1] = clamp255(ci.data[i + 1] + v * 24 + fine * 10);
    ci.data[i + 2] = clamp255(ci.data[i + 2] + v * 22 + fine * 10);
    hi.data[i] = hi.data[i + 1] = hi.data[i + 2] = clamp255(hi.data[i] + v * 90 + fine * 40);
  }
  cx.putImageData(ci, 0, 0); hx.putImageData(hi, 0, 0);
  return {
    map: toTexture(col, { repeat: [1, 1] }),
    nrm: toTexture(heightToNormal(hgt, 3), { srgb: false, repeat: [1, 1] }),
  };
});

/* ---------- Tarima de roble ---------- */

export const parquet = () => once('parquet', () => {
  const W = 1024, H = 1024, ph = 96;
  const r = rng(31);
  const wood = woodCanvas(1024, 256, { light: [178, 128, 84], dark: [104, 66, 38], seed: 33, scale: 0.8 });
  const col = canvas(W, H), cx = col.getContext('2d');
  const hgt = canvas(W, H), hx = hgt.getContext('2d');
  hx.fillStyle = '#ddd'; hx.fillRect(0, 0, W, H);
  for (let row = 0; row * ph < H; row++) {
    let x = -r() * 400;
    while (x < W) {
      const len = 380 + r() * 420, y = row * ph;
      cx.save();
      cx.beginPath(); cx.rect(x, y, len, ph); cx.clip();
      cx.drawImage(wood, -r() * 400 + x, y - r() * 150, 1400, 260);
      cx.fillStyle = `rgba(${r() < 0.5 ? '40,20,5' : '255,230,200'},${r() * 0.12})`;
      cx.fillRect(x, y, len, ph);
      cx.restore();
      cx.fillStyle = 'rgba(30,16,6,.55)';
      cx.fillRect(x, y, 2, ph); cx.fillRect(x, y, len, 2);
      hx.fillStyle = '#333'; hx.fillRect(x, y, 3, ph); hx.fillRect(x, y, len, 3);
      x += len;
    }
  }
  return {
    map: toTexture(col, { repeat: [1, 1] }),
    nrm: toTexture(heightToNormal(hgt, 2), { srgb: false, repeat: [1, 1] }),
  };
});

/* ---------- Pintura y metal ---------- */

// Pintura en polvo de las puertas: piel de naranja muy suave
export const paintNormal = () => once('paint', () => {
  const n = makeNoise(41);
  const hc = heightCanvas(256, 256, (x, y) => fbm(n, x * 0.08, y * 0.08, 3));
  return toTexture(heightToNormal(hc, 0.9), { srgb: false, repeat: [2, 2] });
});

// Metal cepillado (barra, soportes)
export const brushedNormal = () => once('brushed', () => {
  const r = rng(51);
  const rows = Array.from({ length: 256 }, () => r());
  const hc = heightCanvas(256, 256, (x, y) => 0.4 + rows[y] * 0.3 + rows[(y + x) % 256] * 0.05);
  return toTexture(heightToNormal(hc, 1.2), { srgb: false, repeat: [4, 1] });
});

/* ---------- Vapor ---------- */

export const steamTex = () => once('steam', () => {
  const c = canvas(128, 128), ctx = c.getContext('2d'), n = makeNoise(61);
  const img = ctx.createImageData(128, 128), d = img.data;
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const dx = (x - 64) / 64, dy = (y - 64) / 64, r = Math.hypot(dx, dy);
    const a = Math.max(0, 1 - r) ** 1.6 * (0.55 + 0.45 * fbm(n, x * 0.06, y * 0.06, 3));
    const i = (y * 128 + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255;
  }
  ctx.putImageData(img, 0, 0);
  return toTexture(c);
});

/* ---------- Textos (etiquetas, placas) ---------- */

export function fitText(ctx, text, maxW, size, font = 'Anton') {
  let s = size;
  ctx.font = `${s}px ${font}, Impact, sans-serif`;
  while (s > 6 && ctx.measureText(text).width > maxW) { s -= 1; ctx.font = `${s}px ${font}, Impact, sans-serif`; }
  return s;
}

// Etiqueta de cartón kraft con agujero, precio y nombre
export function tagTexture(name, price) {
  const c = canvas(256, 384), ctx = c.getContext('2d'), r = rng(hashStr(name));
  ctx.fillStyle = '#c9a77a'; ctx.fillRect(0, 0, 256, 384);
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '250,230,200'},${r() * 0.18})`;
    ctx.fillRect(r() * 256, r() * 384, 1 + r() * 2, 1 + r() * 2);
  }
  ctx.strokeStyle = 'rgba(60,40,20,.35)'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
  ctx.strokeRect(14, 14, 228, 356); ctx.setLineDash([]);
  // Refuerzo del agujero
  ctx.fillStyle = '#e8dcc6'; ctx.beginPath(); ctx.arc(128, 48, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(128, 48, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1d10'; ctx.textAlign = 'center';
  ctx.font = '600 20px Inter, sans-serif'; ctx.fillText('VESTUARIO', 128, 108);
  ctx.fillStyle = '#1f5f3f'; fitText(ctx, price, 210, 86); ctx.fillText(price, 128, 210);
  ctx.fillStyle = '#2b1d10';
  const words = name.toUpperCase().split(' ');
  const lines = []; let cur = '';
  for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (t.length > 14 && cur) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur);
  lines.slice(0, 3).forEach((l, i) => { fitText(ctx, l, 210, 30); ctx.fillText(l, 128, 262 + i * 34); });
  // Código de barras
  ctx.fillStyle = '#1d1309';
  let x = 52;
  while (x < 204) { const w = 1 + Math.floor(r() * 4); ctx.fillRect(x, 352 - 18 - 14, w, 18); x += w + 1 + Math.floor(r() * 3); }
  return toTexture(c);
}

// Placa de esmalte blanca con el nombre de la categoría
export function plateTexture(title, sub) {
  const c = canvas(512, 200), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 200);
  g.addColorStop(0, '#fbf7ee'); g.addColorStop(1, '#e6dfd0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 200);
  ctx.strokeStyle = '#1f5f3f'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, 484, 172);
  ctx.fillStyle = '#1c1c1a'; ctx.textAlign = 'center';
  fitText(ctx, title.toUpperCase(), 400, 92); ctx.fillText(title.toUpperCase(), 256, 120);
  ctx.fillStyle = '#6b665c'; ctx.font = '600 30px Inter, sans-serif'; ctx.fillText(sub, 256, 166);
  return toTexture(c);
}

// Latón grabado (número de taquilla, cartel del mueble)
export function brassTexture(text, w = 256, h = 128, size = 84) {
  const c = canvas(w, h), ctx = c.getContext('2d'), r = rng(hashStr(text));
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f0d28f'); g.addColorStop(0.5, '#c9a45c'); g.addColorStop(1, '#9c7a3a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < h; i++) { ctx.fillStyle = `rgba(255,255,255,${r() * 0.08})`; ctx.fillRect(0, i, w, 1); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  fitText(ctx, text, w * 0.86, size);
  ctx.fillStyle = 'rgba(255,240,200,.6)'; ctx.fillText(text, w / 2 + 1.5, h / 2 + 3);
  ctx.fillStyle = '#3b2514'; ctx.fillText(text, w / 2, h / 2 + 1);
  return toTexture(c);
}

/* ---------- Otras paredes para cada rincón de la tienda ---------- */

function wallFrom(key, W, H, paint) {
  return once(key, () => {
    const col = canvas(W, H), cx = col.getContext('2d', { willReadFrequently: true });
    const hgt = canvas(W, H), hx = hgt.getContext('2d', { willReadFrequently: true });
    paint(cx, hx, W, H);
    return { map: toTexture(col, { repeat: [1, 1] }), nrm: toTexture(heightToNormal(hgt, 2.4), { srgb: false, repeat: [1, 1] }) };
  });
}
function noiseOver(cx, hx, W, H, seed, amt, hAmt, sc = 0.02) {
  const n = makeNoise(seed), ci = cx.getImageData(0, 0, W, H), hi = hx.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, v = fbm(n, x * sc, y * sc, 4) - 0.5, f = n(x * 0.7, y * 0.7) - 0.5;
    for (let k = 0; k < 3; k++) ci.data[i + k] = clamp255(ci.data[i + k] + v * amt + f * amt * 0.3);
    hi.data[i] = hi.data[i + 1] = hi.data[i + 2] = clamp255(hi.data[i] + v * hAmt + f * hAmt * 0.5);
  }
  cx.putImageData(ci, 0, 0); hx.putImageData(hi, 0, 0);
}

// Friso de madera machihembrada pintada de verde
export const panelWall = () => wallFrom('panel', 1024, 1024, (cx, hx, W, H) => {
  const r = rng(71), bw = 85;
  cx.fillStyle = '#2d5a43'; cx.fillRect(0, 0, W, H);
  hx.fillStyle = '#bbb'; hx.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += bw) {
    const t = r() * 14 - 7;
    cx.fillStyle = `rgb(${45 + t},${90 + t},${67 + t})`; cx.fillRect(x + 3, 0, bw - 6, H);
    cx.fillStyle = 'rgba(0,0,0,.45)'; cx.fillRect(x, 0, 3, H);
    cx.fillStyle = 'rgba(255,255,255,.12)'; cx.fillRect(x + 3, 0, 2, H);
    hx.fillStyle = '#222'; hx.fillRect(x, 0, 4, H);
    const g = hx.createLinearGradient(x + 4, 0, x + bw, 0);
    g.addColorStop(0, '#999'); g.addColorStop(0.1, '#ccc'); g.addColorStop(1, '#bbb');
    hx.fillStyle = g; hx.fillRect(x + 4, 0, bw - 4, H);
  }
  noiseOver(cx, hx, W, H, 72, 14, 30, 0.01);
});

// Listones de nogal oscuro con huecos (vitrina de las camisetas retro)
export const slatWall = () => wallFrom('slats', 1024, 1024, (cx, hx, W, H) => {
  const wood = woodCanvas(256, 1024, { light: [110, 70, 42], dark: [52, 30, 17], seed: 81, scale: 0.7 });
  cx.fillStyle = '#120b07'; cx.fillRect(0, 0, W, H);
  hx.fillStyle = '#000'; hx.fillRect(0, 0, W, H);
  const r = rng(82), sw = 64;
  for (let x = 0; x < W; x += sw) {
    cx.save(); cx.translate(x + sw / 2, H / 2); cx.rotate(Math.PI / 2);
    cx.drawImage(wood, -H / 2, -sw / 2 + 6 - r() * 200, H, 256); cx.restore();
    cx.fillStyle = '#120b07'; cx.fillRect(x, 0, 12, H);
    hx.fillStyle = '#ddd'; hx.fillRect(x + 14, 0, sw - 16, H);
  }
});

// Microcemento gris cálido
export const concreteWall = () => wallFrom('concrete', 1024, 1024, (cx, hx, W, H) => {
  cx.fillStyle = '#9b958c'; cx.fillRect(0, 0, W, H);
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, W, H);
  noiseOver(cx, hx, W, H, 91, 46, 40, 0.008);
});

// Azulejo blanco biselado (rincón del café)
export const tileWall = () => wallFrom('tiles', 1024, 1024, (cx, hx, W, H) => {
  const tw = 128, th = 64, g = 5, r = rng(95);
  cx.fillStyle = '#b9b1a3'; cx.fillRect(0, 0, W, H);
  hx.fillStyle = '#111'; hx.fillRect(0, 0, W, H);
  for (let row = 0; row * th < H; row++) for (let k = -1; k * tw < W + tw; k++) {
    const x = k * tw + (row % 2) * tw / 2, y = row * th, t = 240 + r() * 10;
    cx.fillStyle = `rgb(${t},${t - 3},${t - 10})`; cx.beginPath(); cx.roundRect(x + g, y + g, tw - g * 2, th - g * 2, 6); cx.fill();
    const gr = cx.createLinearGradient(0, y, 0, y + th);
    gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(0.2, 'rgba(255,255,255,0)'); gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)');
    cx.fillStyle = gr; cx.beginPath(); cx.roundRect(x + g, y + g, tw - g * 2, th - g * 2, 6); cx.fill();
    for (let b = 0; b < 8; b++) { const v = 90 + b * 20; hx.fillStyle = `rgb(${v},${v},${v})`; hx.beginPath(); hx.roundRect(x + g + b, y + g + b, tw - (g + b) * 2, th - (g + b) * 2, 8); hx.fill(); }
  }
});
