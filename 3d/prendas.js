/* =========================================================
   PRENDAS EN 3D
   Cada prenda es un "cojín" de tela: se parte de su silueta,
   se calcula la distancia al borde y se hincha (más gorda en
   el centro, fina en los bordes), con pliegues y ruido.
   Delante y espalda son dos caras con dibujos distintos.
   Unidades: las del dibujo SVG antiguo (200 de ancho) × U.
   ========================================================= */
import * as THREE from 'three';
import { LIENZO, FOTOS, fotoDe, modeloDe, imagenDe } from '../fotos.js';
import {
  LOW, canvas, toTexture, jerseyNormal, fleeceNormal, knitNormal, speckle, shadeHex,
  woodTex, tagTexture, makeNoise, fbm, hashStr,
} from './texturas.js';

export const U = 0.01;
// Coordenadas de la percha (200 × 292). El pivote es la punta del gancho (89, 20).
export const HX = (x) => (x - 89) * U;
export const HY = (y) => -(y - 20) * U;
// Coordenadas de la prenda: empiezan 60 unidades por debajo de la percha
const GX = HX, GY = (y) => HY(y + 60);

const PATHS = {
  // La espalda tiene el cuello más alto: por el escote se ve su interior
  tee:    'M70 18 Q100 28 130 18 L170 34 L197 80 L167 96 L158 86 L158 208 Q100 214 42 208 L42 86 L33 96 L3 80 L30 34 Z',
  hoodie: 'M66 32 L134 32 L172 46 L196 178 L170 184 L156 100 L158 216 Q100 224 42 216 L44 100 L30 184 L4 178 L28 46 Z',
  hood:   'M62 38 Q64 6 100 6 Q136 6 138 38 Q144 100 100 112 Q56 100 62 38 Z',
  scarf:  'M75 20 H125 Q130 20 130 25 V203 Q130 208 125 208 H75 Q70 208 70 203 V25 Q70 20 75 20 Z',
};
const BOX_H = { tee: 232, hoodie: 230, hood: 230, scarf: 224 };
const RES = { hi: 1024, mid: LOW ? 384 : 512, lo: 192 };
const SEG = { hi: [96, 108], mid: LOW ? [40, 46] : [64, 72], lo: [22, 26] };
export const SCARF_CUTS_G = [20, 68, 116, 166]; // cortes de la bufanda (coordenadas de prenda)

/* ---------- Corte de la camiseta ----------
   oversize: más ancha y más larga, con el hombro caído
   slim (ceñido): más estrecha, sobre todo en la cintura
   Se deforma la malla (no el dibujo de la tela). Sirve para camisetas y sudaderas. */
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const FITS = {
  over: (x, y) => { const a = smooth(18, 44, y), dx = x - 100; return [100 + dx * (1 + 0.14 * a), 18 + (y - 18) * (1 + 0.07 * a) + 7 * a * (dx / 100) ** 2]; },
  slim: (x, y) => { const dx = x - 100, w = 0.95 - 0.07 * Math.exp(-(((y - 150) / 42) ** 2)); return [100 + dx * (1 + smooth(18, 40, y) * (w - 1)), y]; },
};
const warpOf = (fit) => FITS[fit] || null;

/* ---------- Silueta → campo de distancias ---------- */

const shapes = new Map();
function shape(type) {
  if (shapes.has(type)) return shapes.get(type);
  const W = 200, H = BOX_H[type], path = new Path2D(PATHS[type]);
  const c = canvas(W, H), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fill(path);
  const a = ctx.getImageData(0, 0, W, H).data, D = new Float32Array(W * H), S2 = Math.SQRT2;
  for (let i = 0; i < W * H; i++) D[i] = a[i * 4 + 3] > 127 ? 1e6 : 0;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : D[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!D[i]) continue;
    D[i] = Math.min(D[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + S2, at(x + 1, y - 1) + S2);
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; if (!D[i]) continue;
    D[i] = Math.min(D[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + S2, at(x - 1, y + 1) + S2);
  }
  // Máscara nítida para recortar el borde (canal verde = opacidad)
  const mw = 512, mh = Math.round((512 * H) / 200), mc = canvas(mw, mh), mx = mc.getContext('2d');
  mx.scale(mw / 200, mh / H); mx.fillStyle = '#fff'; mx.fill(path);
  const alpha = toTexture(mc, { srgb: false });
  const dist = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const v00 = at(xi, yi), v10 = at(xi + 1, yi), v01 = at(xi, yi + 1), v11 = at(xi + 1, yi + 1);
    if (!v00 && !v10 && !v01 && !v11) return 0;
    return (v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy;
  };
  const s = { W, H, path, alpha, dist };
  shapes.set(type, s);
  return s;
}

/* ---------- Perfil de cada prenda (grosor en unidades SVG) ---------- */

const circ = (t) => Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, t)) ** 2));
const nz = makeNoise(77);
const ridge = (x, xc, w) => Math.exp(-(((x - xc) / w) ** 2));
const PROF = {
  tee: (x, y, d) => {
    const base = 6 * circ(d / 15) + 7 * Math.min(1, d / 46) ** 0.8;
    const hang = Math.max(0, (y - 92) / 118);
    // Pliegues que caen hacia el bajo y uno diagonal desde cada hombro
    const f = (ridge(x, 63, 7) + ridge(x, 101, 8) * 0.7 + ridge(x, 137, 7)) * hang
      + (ridge(x, 52 + (y - 40) * 0.25, 5) + ridge(x, 148 - (y - 40) * 0.25, 5)) * Math.max(0, 1 - Math.abs(y - 70) / 34) * 0.6;
    return base + (f * 2.6 + (fbm(nz, x * 0.035, y * 0.035, 3) - 0.5) * 4) * Math.min(1, d / 10);
  },
  hoodie: (x, y, d) => {
    const base = 8 * circ(d / 20) + 9 * Math.min(1, d / 50) ** 0.7;
    const hang = Math.max(0, (y - 110) / 110);
    const pocket = y > 164 && y < 202 && x > 62 && x < 138 ? 1.6 * Math.min(1, (y - 164) / 6) : 0;
    const f = (ridge(x, 60, 8) + ridge(x, 140, 8)) * hang + ridge(x, 17 + (y - 60) * 0.02, 6) * 0.6 + ridge(x, 183 - (y - 60) * 0.02, 6) * 0.6;
    return base + pocket + (f * 3 + (fbm(nz, x * 0.03 + 9, y * 0.03, 3) - 0.5) * 5) * Math.min(1, d / 10);
  },
  hood: (x, y, d) => 4 * circ(d / 12) + 3 * Math.min(1, d / 30) + (fbm(nz, x * 0.05, y * 0.05 + 4, 2) - 0.5) * 2.5,
  scarf: (x, y, d) => 2.4 * circ(d / 6) + 0.6 * Math.min(1, d / 20) + (fbm(nz, x * 0.08, y * 0.05, 2) - 0.5) * 0.8,
};

const geoCache = new Map();
function pillowGeo(type, q, fresh = false, fit = '') {
  const key = `${type}-${q}-${fit}`;
  if (!fresh && geoCache.has(key)) return geoCache.get(key);
  const s = shape(type), [sx, sy] = SEG[q], prof = PROF[type], warp = warpOf(fit);
  const g = new THREE.PlaneGeometry(1, 1, sx, sy);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = uv.getX(i) * 200, y = (1 - uv.getY(i)) * s.H, d = s.dist(x, y);
    const [wx, wy] = warp ? warp(x, y) : [x, y];
    pos.setXYZ(i, GX(wx), GY(wy), d > 0 ? Math.max(0, prof(x, y, d)) * U : 0);
  }
  g.computeVertexNormals();
  if (!fresh) geoCache.set(key, g);
  return g;
}
const heightAt = (type, x, y) => { const d = shape(type).dist(x, y); return d > 0 ? Math.max(0, PROF[type](x, y, d)) * U : 0; };

/* ---------- Materiales ---------- */

function clothMat(map, nrm, alpha, ns = 0.7) {
  const P = { map, normalMap: nrm, normalScale: new THREE.Vector2(ns, ns), roughness: 0.94, metalness: 0, envMapIntensity: 0.55 };
  if (alpha) Object.assign(P, { alphaMap: alpha, alphaTest: 0.5 });
  const m = LOW ? new THREE.MeshStandardMaterial(P)
    : new THREE.MeshPhysicalMaterial({ ...P, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x4a4a4a) });
  if (alpha && !LOW) m.alphaToCoverage = true;
  return m;
}
const depthMats = new Map();
function depthMat(alpha) {
  if (!depthMats.has(alpha)) depthMats.set(alpha, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: alpha, alphaTest: 0.5 }));
  return depthMats.get(alpha);
}
const normals = {};
function normalFor(type) {
  if (normals[type]) return normals[type];
  const t = type === 'scarf' ? knitNormal() : type === 'hoodie' || type === 'hood' ? fleeceNormal() : jerseyNormal();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (type === 'scarf') t.repeat.set(12.5, 9.6); else t.repeat.set(9, 10);
  return (normals[type] = t);
}

/* ---------- Dibujos de la tela (texturas) ---------- */

function paint(H, q, mirror, draw) {
  const w = RES[q], k = w / 200, c = canvas(w, Math.round(H * k)), ctx = c.getContext('2d');
  if (mirror) ctx.setTransform(-k, 0, 0, k, w, 0); else ctx.setTransform(k, 0, 0, k, 0, 0);
  draw(ctx, k);
  return c;
}
const P2 = (d) => new Path2D(d);

function grain(ctx, hex, seed, heather) {
  const pat = ctx.createPattern(speckle(seed, heather ? 2.2 : 1), 'repeat');
  pat.setTransform(new DOMMatrix().scale(0.3));
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = heather ? 0.75 : 0.32;
  ctx.fillStyle = pat; ctx.fillRect(-10, -10, 220, 260);
  ctx.restore();
}
function stitch(ctx, d, color, w = 0.55, dash = [1.7, 1.2]) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash); ctx.lineCap = 'round';
  ctx.stroke(typeof d === 'string' ? P2(d) : d); ctx.restore();
}
function blob(ctx, x, y, r, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function printText(ctx, phrase, ink, cx, cy, maxW, maxSize) {
  const lines = phrase.split('|'), longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(maxSize, maxW / (longest * 0.47)), lh = size * 1.08;
  const y0 = cy - ((lines.length - 1) * lh) / 2 + size * 0.36;
  ctx.save();
  ctx.font = `${size}px Anton, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = ink;
  lines.forEach((l, i) => ctx.fillText(l, cx, y0 + i * lh));
  ctx.restore();
}
function brandText(ctx, ink, y, size = 8) {
  ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = ink; ctx.textAlign = 'center';
  ctx.font = `${size}px Anton, Impact, sans-serif`; ctx.fillText('V E S T U A R I O', 100, y); ctx.restore();
}
function wovenLabel(ctx, x, y) {
  ctx.fillStyle = '#f4f1ea'; ctx.fillRect(x - 7, y, 14, 5);
  ctx.fillStyle = '#1f5f3f'; ctx.fillRect(x - 7, y, 14, 1.2);
  ctx.font = '600 2.3px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('VESTUARIO', x, y + 3.9);
}

// Costuras y sombras que comparten camiseta y retro
function teeDetails(ctx, hex, front) {
  const sd = shadeHex(hex, -0.45);
  blob(ctx, 43, 90, 16, 0.22); blob(ctx, 157, 90, 16, 0.22);
  stitch(ctx, 'M44 201 Q100 207 156 201', sd); stitch(ctx, 'M44 204 Q100 210 156 204', sd);
  stitch(ctx, 'M8 73 L36 89 M192 73 L164 89', sd); stitch(ctx, 'M9.5 70 L37.5 86 M190.5 70 L162.5 86', sd);
  stitch(ctx, 'M42 88 Q50 60 44 31 M158 88 Q150 60 156 31', sd, 0.5);
  if (front) stitch(ctx, 'M72 23 Q100 41 128 23', sd);
  else stitch(ctx, 'M72 21.5 Q100 31 128 21.5', sd);
}

function teeCanvas(p, c, q, side) {
  const { hex, ink } = c, heather = c.key === 'gris', retro = p.type === 'retro';
  return paint(BOX_H.tee, q, side === 'back', (ctx) => {
    ctx.fillStyle = hex; ctx.fillRect(0, 0, 200, 240);
    if (side === 'front') {
      // Interior de la espalda que asoma por el escote, con su etiqueta
      ctx.fillStyle = shadeHex(hex, -0.38); ctx.fill(P2('M68 17 Q100 38 132 17 Q100 30 68 17 Z'));
      if (!retro) wovenLabel(ctx, 100, 20.5);
      if (retro) {
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 2.5 * (RES[q] / 200); ctx.shadowOffsetY = 1.2 * (RES[q] / 200);
        ctx.fillStyle = ink; ctx.fill(P2('M72 16 L100 54 L128 16 L117 13 L100 37 L83 13 Z')); ctx.restore();
        stitch(ctx, 'M75 17 L100 51 L125 17', shadeHex(hex, 0.3), 0.45);
        ctx.fillStyle = shadeHex(hex, -0.1); ctx.fillRect(97.5, 38, 5, 20);
        for (const by of [44, 53]) {
          ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(100, by, 2.2, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(99.2, by - 0.4, 0.5, 0.5); ctx.fillRect(100.4, by - 0.4, 0.5, 0.5);
        }
        ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke(P2('M9 71 L38 87 M191 71 L162 87'));
        ctx.lineWidth = 2; ctx.stroke(P2('M14 63 L42 78 M186 63 L158 78'));
        printText(ctx, p.phrase, ink, 100, 124, 88, 26);
      } else {
        ctx.strokeStyle = shadeHex(hex, -0.1); ctx.lineWidth = 4; ctx.stroke(P2('M70.5 19.5 Q100 38.5 129.5 19.5'));
      }
    } else {
      ctx.strokeStyle = retro ? ink : shadeHex(hex, -0.1); ctx.lineWidth = retro ? 4.5 : 3.6;
      ctx.stroke(P2('M70.5 19 Q100 29 129.5 19'));
      if (retro) {
        ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke(P2('M9 71 L38 87 M191 71 L162 87'));
        ctx.lineWidth = 2; ctx.stroke(P2('M14 63 L42 78 M186 63 L158 78'));
        brandText(ctx, ink, 62, 9);
        const num = p.back || '9';
        ctx.save(); ctx.fillStyle = ink; ctx.textAlign = 'center';
        ctx.font = `${num.length > 1 ? 72 : 82}px Anton, Impact, sans-serif`; ctx.fillText(num, 100, num.length > 1 ? 158 : 162); ctx.restore();
      }
    }
    grain(ctx, hex, 3, heather);
    teeDetails(ctx, hex, side === 'front');
  });
}

function hoodieCanvas(p, c, q, side, hooded = true) {
  const { hex, ink } = c, heather = c.key === 'gris', sd = shadeHex(hex, -0.45), rib = shadeHex(hex, -0.09);
  return paint(BOX_H.hoodie, q, side === 'back', (ctx) => {
    ctx.fillStyle = hex; ctx.fillRect(0, 0, 200, 240);
    // Puños y cintura de canalé
    ctx.fillStyle = rib;
    ctx.fill(P2('M5 165 L31.5 171 L30 184 L4 178 Z M195 165 L168.5 171 L170 184 L196 178 Z'));
    ctx.save(); ctx.clip(P2(PATHS.hoodie)); ctx.fillRect(0, 201, 200, 30);
    ctx.strokeStyle = 'rgba(0,0,0,.13)'; ctx.lineWidth = 0.6;
    for (let x = 40; x < 162; x += 1.7) { ctx.beginPath(); ctx.moveTo(x, 201); ctx.lineTo(x, 224); ctx.stroke(); }
    ctx.restore();
    stitch(ctx, 'M43 201.5 L157 201.5', sd); stitch(ctx, 'M5.5 165.5 L31.5 171.5 M194.5 165.5 L168.5 171.5', sd);
    if (side === 'front') {
      if (hooded) { ctx.fillStyle = shadeHex(hex, -0.5); ctx.fill(P2('M76 33 Q100 18 124 33 Q113 50 100 50 Q87 50 76 33 Z')); }
      else {
        // Cuello redondo de canalé
        ctx.fillStyle = shadeHex(hex, -0.42); ctx.fill(P2('M79 31 Q100 50 121 31 Q100 38 79 31 Z'));
        ctx.strokeStyle = rib; ctx.lineWidth = 4; ctx.stroke(P2('M79.5 33 Q100 50.5 120.5 33'));
        stitch(ctx, 'M80.5 35.6 Q100 52.6 119.5 35.6', sd);
      }
      ctx.fillStyle = shadeHex(hex, -0.06); ctx.fill(P2('M66 166 L134 166 L142 200 L58 200 Z'));
      stitch(ctx, 'M67 167.5 L133 167.5', sd); stitch(ctx, 'M68 169.5 L132 169.5', sd);
      ctx.strokeStyle = shadeHex(hex, -0.55); ctx.lineWidth = 2.2; ctx.stroke(P2('M67 167 L59.5 199 M133 167 L140.5 199'));
      stitch(ctx, 'M70 168 L62.5 199 M130 168 L137.5 199', sd);
      blob(ctx, 100, 204, 30, 0.12);
      if (hooded) for (const ex of [93, 107]) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.arc(ex, 48, 2.4, 0, 7); ctx.fill(); }
    } else {
      if (hooded) stitch(ctx, 'M100 33 L100 112', sd, 0.5);
      else { ctx.strokeStyle = rib; ctx.lineWidth = 4; ctx.stroke(P2('M79.5 33.5 Q100 39 120.5 33.5')); }
    }
    grain(ctx, hex, 4, heather);
    stitch(ctx, 'M67 33 L45 100 M133 33 L155 100', sd, 0.55); stitch(ctx, 'M69 33 L47 100 M131 33 L153 100', sd, 0.55);
    blob(ctx, 44, 102, 14, 0.2); blob(ctx, 156, 102, 14, 0.2);
  });
}

function hoodCanvas(c, q, side) {
  const { hex } = c, sd = shadeHex(hex, -0.45);
  return paint(BOX_H.hood, q, side === 'back', (ctx) => {
    ctx.fillStyle = side === 'back' ? hex : shadeHex(hex, -0.28); ctx.fillRect(0, 0, 200, 240);
    ctx.strokeStyle = shadeHex(hex, side === 'back' ? -0.08 : 0.04); ctx.lineWidth = 7; ctx.stroke(P2(PATHS.hood));
    stitch(ctx, 'M100 7 L100 111', sd, 0.6); stitch(ctx, 'M102 7 L102 111', sd, 0.5);
    grain(ctx, hex, 6, c.key === 'gris');
    stitch(ctx, P2('M66 40 Q67 11 100 11 Q133 11 134 40 Q139 96 100 107 Q61 96 66 40 Z'), sd, 0.5);
  });
}

// Bufanda de punto jacquard: el dibujo se teje punto a punto (30 × 94 puntos)
function scarfCanvas(p, c, q, side) {
  const fg = side === 'back' ? c.hex : c.ink, bg = side === 'back' ? c.ink : c.hex;
  const sw = 30, sh = 94, sm = canvas(sw, sh), sx = sm.getContext('2d', { willReadFrequently: true });
  sx.fillStyle = bg; sx.fillRect(0, 0, sw, sh);
  sx.fillStyle = fg;
  for (const [a, b] of [[3, 5], [7, 12], [76, 81], [83, 85]]) sx.fillRect(0, a, sw, b - a);
  for (let x = 0; x < sw; x += 2) { sx.fillRect(x, 14, 1, 1); sx.fillRect(x + 1, 73, 1, 1); }
  sx.save(); sx.translate(sw / 2, 44); sx.rotate(-Math.PI / 2);
  sx.font = '14px Anton, Impact, sans-serif'; sx.textAlign = 'center'; sx.textBaseline = 'middle';
  let size = 14; while (size > 6 && sx.measureText(p.phrase).width > 56) { size -= 0.5; sx.font = `${size}px Anton, Impact, sans-serif`; }
  sx.fillText(p.phrase.replace('|', ' '), 0, 1);
  sx.restore();
  // Cada punto es de un color o del otro (como en una tricotosa)
  const img = sx.getImageData(0, 0, sw, sh), d = img.data, A = hexToRgb(bg), B = hexToRgb(fg);
  for (let i = 0; i < d.length; i += 4) {
    const db = (d[i] - A[0]) ** 2 + (d[i + 1] - A[1]) ** 2 + (d[i + 2] - A[2]) ** 2;
    const df = (d[i] - B[0]) ** 2 + (d[i + 1] - B[1]) ** 2 + (d[i + 2] - B[2]) ** 2;
    const C = db <= df ? A : B; d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2];
  }
  sx.putImageData(img, 0, 0);
  return paint(BOX_H.scarf, q, side === 'back', (ctx) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 200, 240);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sm, 70, 20, 60, 188);
    ctx.imageSmoothingEnabled = true;
    grain(ctx, bg, 8, false);
    blob(ctx, 70, 110, 8, 0.12); blob(ctx, 130, 110, 8, 0.12);
  });
}
function hexToRgb(c) {
  if (c.startsWith('#')) { const v = parseInt(c.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
  return c.match(/\d+/g).map(Number);
}

// Foto real (si el producto tiene p.img): se pinta encima del dibujo de la cara delantera
function photoOver(tex, src, H) {
  const img = new Image();
  img.onload = () => {
    const cv = tex.image, ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0, cv.width, cv.width * (img.height / img.width));
    tex.needsUpdate = true;
  };
  img.src = src;
}

/* ---------- Percha de madera, gancho y pinzas ---------- */

let HG = null;
function hangerKit() {
  if (HG) return HG;
  const wood = woodTex('oak');
  const woodMat = LOW
    ? new THREE.MeshStandardMaterial({ map: wood.map, normalMap: wood.nrm, roughness: 0.5 })
    : new THREE.MeshPhysicalMaterial({ map: wood.map, normalMap: wood.nrm, roughness: 0.48, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdedede, metalness: 1, roughness: 0.16 });
  const V = (x, y, z = 0) => new THREE.Vector3(HX(x), HY(y), z * U);
  const arm = new THREE.CatmullRomCurve3([V(22, 85), V(30, 79.5), V(56, 64), V(86, 50.5), V(100, 48), V(114, 50.5), V(144, 64), V(170, 79.5), V(178, 85)]);
  const armGeo = new THREE.TubeGeometry(arm, 72, 4.2 * U, 12); armGeo.scale(1, 1, 0.5);
  const tipGeo = new THREE.SphereGeometry(4.6 * U, 14, 10); tipGeo.scale(1, 1, 0.5);
  const barGeo = new THREE.CylinderGeometry(2.3 * U, 2.3 * U, 152 * U, 14); barGeo.rotateZ(Math.PI / 2); barGeo.translate(HX(100), HY(87), 0);
  const hookCurve = new THREE.CatmullRomCurve3([V(100, 47), V(100, 36), V(100, 27), V(99, 19.5), V(95.5, 14.5), V(89, 12.6), V(82.5, 14.5), V(79, 19.5), V(78.6, 24), V(80.5, 27.5)]);
  const hookGeo = new THREE.TubeGeometry(hookCurve, 56, 1.7 * U, 10);
  const ferGeo = new THREE.CylinderGeometry(2.8 * U, 3.4 * U, 6 * U, 14); ferGeo.translate(HX(100), HY(44), 0);
  // Percha de pinzas (bufandas)
  const clipBarGeo = new THREE.BoxGeometry(104 * U, 7 * U, 5 * U); clipBarGeo.translate(HX(100), HY(62), 0);
  const rodGeo = new THREE.CylinderGeometry(1.7 * U, 1.7 * U, 14 * U, 10); rodGeo.translate(HX(100), HY(52), 0);
  const clipGeo = new THREE.BoxGeometry(11 * U, 17 * U, 7.5 * U, 1, 1, 1);
  const springGeo = new THREE.TorusGeometry(2.6 * U, 0.8 * U, 8, 16);
  return (HG = { woodMat, chrome, armGeo, tipGeo, barGeo, hookGeo, ferGeo, clipBarGeo, rodGeo, clipGeo, springGeo });
}

export function hangerMesh(kind) {
  const K = hangerKit(), g = new THREE.Group();
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(K.hookGeo, K.chrome);
  if (kind === 'clip') {
    add(K.rodGeo, K.chrome); add(K.clipBarGeo, K.woodMat);
    for (const cx of [76, 124]) {
      add(K.clipGeo, K.chrome, HX(cx), HY(76), 0);
      const s = add(K.springGeo, K.chrome, HX(cx), HY(70), 4.4 * U); s.rotation.y = Math.PI / 2;
    }
  } else {
    add(K.ferGeo, K.chrome); add(K.armGeo, K.woodMat); add(K.barGeo, K.woodMat);
    add(K.tipGeo, K.woodMat, HX(22), HY(85)); add(K.tipGeo, K.woodMat, HX(178), HY(85));
  }
  return g;
}

/* ---------- Etiqueta de precio colgando de un hilo ---------- */

let TAG = null;
export function priceTag(name, price) {
  if (!TAG) {
    TAG = {
      thread: new THREE.CylinderGeometry(0.35 * U, 0.35 * U, 8 * U, 5).translate(0, -4 * U, 0),
      card: new THREE.PlaneGeometry(22 * U, 33 * U).translate(0, -(8 + 16.5) * U, 0),
      threadMat: new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 1 }),
    };
  }
  const pivot = new THREE.Group(), map = tagTexture(name, price);
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.85, side: THREE.DoubleSide });
  pivot.add(new THREE.Mesh(TAG.thread, TAG.threadMat));
  const card = new THREE.Mesh(TAG.card, mat); card.castShadow = true; pivot.add(card);
  // Cuelga del gancho, por encima del hombro y por delante: así nunca se mete dentro de la tela
  pivot.position.set(HX(113), HY(49), 7.5 * U);
  pivot.userData.dispose = () => { map.dispose(); mat.dispose(); };
  return pivot;
}

/* ---------- Prenda hecha con su foto ----------
   La foto recortada es la cara delantera de una malla con la silueta
   de la propia foto, hinchada lo justo para que no parezca cartón.
   El escote se abre: dentro se ve la percha y detrás el interior
   del cuello (también de la foto). La espalda no tiene foto: es una
   cara lisa del mismo color. */

const PXU = 0.24; // 1 px de la foto = 0,24 unidades de percha
const TELA = { negro: '#1d1d1d', blanco: '#ededef', rojo: '#c41e2e', azuloscuro: '#222448' };   // rojo: Calderón 1903 (Atleti); azuloscuro: peñas del Barça (2026-12-01)
const fotoCache = new Map();
function fotoShape(foto, img) {
  if (fotoCache.has(foto.src)) return fotoCache.get(foto.src);
  const W = LIENZO.w / 4, H = LIENZO.h / 4, c = canvas(W, H), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, W, H);
  const a = x.getImageData(0, 0, W, H).data, D = new Float32Array(W * H), S2 = Math.SQRT2;
  for (let i = 0; i < W * H; i++) D[i] = a[i * 4 + 3] > 127 ? 1e6 : 0;
  const at = (px, py) => (px < 0 || py < 0 || px >= W || py >= H ? 0 : D[py * W + px]);
  for (let y = 0; y < H; y++) for (let k = 0; k < W; k++) { const i = y * W + k; if (D[i]) D[i] = Math.min(D[i], at(k - 1, y) + 1, at(k, y - 1) + 1, at(k - 1, y - 1) + S2, at(k + 1, y - 1) + S2); }
  for (let y = H - 1; y >= 0; y--) for (let k = W - 1; k >= 0; k--) { const i = y * W + k; if (D[i]) D[i] = Math.min(D[i], at(k + 1, y) + 1, at(k, y + 1) + 1, at(k + 1, y + 1) + S2, at(k - 1, y + 1) + S2); }
  const dist = (px, py) => {
    const gx = px / 4 - 0.5, gy = py / 4 - 0.5, xi = Math.floor(gx), yi = Math.floor(gy), fx = gx - xi, fy = gy - yi;
    return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy;
  };
  const s = { dist, geos: {} };
  fotoCache.set(foto.src, s);
  return s;
}
// Las mangas caen un poco hacia atrás y el bajo hace una onda suave
const caida = (X, py) => -7 * ((X - 100) / 100) ** 2 + 1.5 * Math.sin(X * 0.1) * Math.max(0, py / LIENZO.h - 0.3);
function fotoGeo(shape, modelo, q, k) {
  const id = `${q}${k}`;
  if (shape.geos[id]) return shape.geos[id];
  const n = { hi: 110, mid: LOW ? 44 : 72, lo: 24 }[q], g = new THREE.PlaneGeometry(1, 1, n, n), pos = g.attributes.position, uv = g.attributes.uv;
  const fat = modelo.tela === 'felpa' ? 0.85 : 0.6;
  for (let i = 0; i < pos.count; i++) {
    const px = uv.getX(i) * LIENZO.w, py = (1 - uv.getY(i)) * LIENZO.h, d = shape.dist(px, py);
    const X = 100 + (px - LIENZO.w / 2) * PXU, Y = modelo.hRef + (py - modelo.yRef) * PXU;
    const t = d > 0 ? (4.5 * circ(d / 15) + 5 * Math.min(1, d / 44) ** 0.8) * fat : 0;
    pos.setXYZ(i, HX(X), HY(Y), (caida(X, py) + t * k) * U);
  }
  g.computeVertexNormals();
  // La sombra de los pliegues ya viene en la foto: la malla solo da un poco de volumen
  const nor = g.attributes.normal, v = new THREE.Vector3(), frente = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < nor.count; i++) { v.fromBufferAttribute(nor, i).lerp(frente, 0.72).normalize(); nor.setXYZ(i, v.x, v.y, v.z); }
  return (shape.geos[id] = g);
}

// Percha de madera que sigue los hombros de la foto
let HF = null;
function perchaFoto() {
  if (!HF) {
    const V = (x, y) => new THREE.Vector3(HX(x), HY(y), (caida(x, 0) * U) / 0.55);
    const arm = new THREE.CatmullRomCurve3([V(50, 73.5), V(60, 66.5), V(76, 57.5), V(88, 52), V(100, 50), V(112, 52), V(124, 57.5), V(140, 66.5), V(150, 73.5)]);
    HF = { arm: new THREE.TubeGeometry(arm, 60, 3.4 * U, 12) };
    HF.arm.scale(1, 1, 0.55);
  }
  const K = hangerKit(), g = new THREE.Group();
  for (const [geo, m] of [[K.hookGeo, K.chrome], [K.ferGeo, K.chrome], [HF.arm, K.woodMat]]) { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); }
  return g;
}

// La foto sobre el color de la tela. Los niveles se ajustan porque la luz de la tienda
// se come los pliegues (los blancos se queman y los negros se cierran)
const telas = new Map();
function telaFoto(foto, img, key, w, h) {
  const id = foto.src + w;
  if (telas.has(id)) return telas.get(id);
  const cv = canvas(w, h), x = cv.getContext('2d', { willReadFrequently: true });
  x.fillStyle = TELA[key]; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
  const lut = new Uint8ClampedArray(256).map((_, v) => (key === 'blanco' ? 252 * (v / 242) ** 2 : 255 * 1.12 * (v / 255) ** 1.02 + 2));
  const d = x.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) { a[i] = lut[a[i]]; a[i + 1] = lut[a[i + 1]]; a[i + 2] = lut[a[i + 2]]; }
  x.putImageData(d, 0, 0);
  telas.set(id, cv);
  return cv;
}
// (La mezcla conserva la opacidad del lienzo: si no, el borde dejaría ver la página por detrás)
// Borde suave del recorte: con MSAA, la transparencia del borde se reparte entre muestras
const bordeSuave = (sh) => {
  sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>',
    'diffuseColor.a = clamp((diffuseColor.a - 0.5) / max(fwidth(diffuseColor.a), 0.0001) + 0.5, 0.0, 1.0); if (diffuseColor.a <= 0.0) discard;');
};

function garmentFoto(foto, modelo, c, q, tag) {
  const img = imagenDe(foto), s = fotoShape(foto, img), disposables = [];
  const w = q === 'lo' ? 300 : LIENZO.w, h = Math.round((w * LIENZO.h) / LIENZO.w), k = w / LIENZO.w, base = TELA[c.key];
  const cuello = new Path2D(foto.cuello);
  const lienzo = (draw) => { const cv = canvas(w, h); draw(cv.getContext('2d')); return cv; };
  const tex = (cv, srgb = true) => { const t = toTexture(cv, { srgb }); disposables.push(t); return t; };
  // Debajo de la foto va el color de la tela: así el borde no arrastra el fondo
  const color = tex(telaFoto(foto, img, c.key, w, h));
  const mascara = (hueco) => tex(lienzo((x) => {
    x.drawImage(img, 0, 0, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
    if (hueco) { x.scale(k, k); x.fill(cuello); }
  }), false);
  const aFront = mascara(true), aFull = mascara(false);
  const mat = (P) => { const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: 0.5, alphaTest: 0.5, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, ...P }); m.onBeforeCompile = bordeSuave; disposables.push(m); return m; };
  const nrm = normalFor(modelo.tela === 'felpa' ? 'hoodie' : 'tee'), ns = new THREE.Vector2(0.22, 0.22);
  const root = new THREE.Group(), body = new THREE.Group();
  body.matrixAutoUpdate = false;
  root.add(perchaFoto(), body);
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: aFull, alphaTest: 0.5, side: THREE.DoubleSide });
  disposables.push(depth);
  const cara = (z, m, sombra) => { const o = new THREE.Mesh(fotoGeo(s, modelo, q, z), m); o.castShadow = sombra; if (sombra) o.customDepthMaterial = depth; o.receiveShadow = !LOW; body.add(o); };
  cara(1, mat({ map: color, alphaMap: aFront, normalMap: nrm, normalScale: ns }), true);
  // Interior del cuello: la misma foto, un poco más oscura, por detrás de la percha
  cara(-0.45, mat({ map: color, alphaMap: aFull, color: new THREE.Color(0xd9d9d9) }), false);
  cara(-0.8, mat({ alphaMap: aFull, color: new THREE.Color(base), normalMap: nrm, normalScale: ns, side: THREE.BackSide }), true);
  const out = { root, body, hood: null, strings: [], scarf: null, tag: null, pivotY: GY(19) };
  if (tag) { out.tag = priceTag(tag.name, tag.price); out.tag.position.set(HX(130), HY(57), 9 * U); out.tag.scale.setScalar(0.74); root.add(out.tag); }
  out.dispose = () => { disposables.forEach((d) => d.dispose()); if (out.tag) out.tag.userData.dispose(); };
  return out;
}

/* ---------- La prenda completa ---------- */

// Devuelve { root, body, hood, strings, scarf, tag, dispose }.
// root = pivote del gancho (ahí se aplican giro y balanceo). body = la tela (se estira y se tuerce).
// opt: { fit: 'over' | 'slim', hood: true | false (solo sudaderas) }
export function garment(p, c, q = 'mid', { tag = null, photo = null, opt = {} } = {}) {
  // Si hay foto de ese modelo y color, se usa; si no, se dibuja como antes
  const neck = opt.hood === false ? 'crew' : 'hood', foto = fotoDe(p, c.key, neck);
  if (imagenDe(foto)) return garmentFoto(foto, FOTOS[modeloDe(p, neck)], c, q, tag);
  const type = p.type === 'retro' ? 'tee' : p.type, s = shape(type), nrm = normalFor(type);
  const fit = (p.type === 'tee' || p.type === 'hoodie') && warpOf(opt.fit) ? opt.fit : '', warp = warpOf(fit);
  const hooded = opt.hood !== false;
  const W = (x, y) => (warp ? warp(x, y) : [x, y]);
  const disposables = [];
  const tex = (cv) => { const t = toTexture(cv); disposables.push(t); return t; };
  const mat = (m) => { disposables.push(m); return m; };
  const root = new THREE.Group(), body = new THREE.Group();
  body.matrixAutoUpdate = false;
  root.add(hangerMesh(type === 'scarf' ? 'clip' : 'wood'), body);

  const draw = type === 'tee' ? teeCanvas : type === 'hoodie' ? hoodieCanvas : scarfCanvas;
  const fTex = tex(draw(p, c, q, 'front', hooded)), bTex = tex(draw(p, c, q, 'back', hooded));
  if (photo) photoOver(fTex, photo, s.H);
  const live = type === 'scarf' && q !== 'lo';
  const geo = live ? pillowGeo(type, q, true) : pillowGeo(type, q, false, fit);
  if (live) disposables.push(geo);
  const face = (map, back) => {
    const m = new THREE.Mesh(geo, mat(clothMat(map, nrm, s.alpha, type === 'scarf' ? 1 : 0.7)));
    m.customDepthMaterial = depthMat(s.alpha);
    m.castShadow = true; m.receiveShadow = !LOW;
    if (back) m.scale.z = -1;
    body.add(m);
    return m;
  };
  face(fTex, false); face(bTex, true);

  const out = { root, body, hood: null, strings: [], scarf: null, tag: null, pivotY: GY(19) };

  // Cuello de canalé (anillo cerrado entre el escote delantero y el trasero)
  if (type === 'tee') {
    const pts = [];
    const at = (x, y, z) => { const [wx, wy] = W(x, y); return new THREE.Vector3(GX(wx), GY(wy), z); };
    for (let i = 0; i <= 12; i++) { const t = i / 12, x = 70 + 60 * t, y = (1 - t) ** 2 * 19 + 2 * (1 - t) * t * 37 + t * t * 19; pts.push(at(x, y, heightAt('tee', x, y + 2) + 1.2 * U)); }
    for (let i = 11; i >= 1; i--) { const t = i / 12, x = 70 + 60 * t, y = (1 - t) ** 2 * 19 + 2 * (1 - t) * t * 28 + t * t * 19; pts.push(at(x, y, -heightAt('tee', x, y + 2) - 1.2 * U)); }
    const ring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, (p.type === 'retro' ? 2.4 : 2.1) * U, 8, true);
    disposables.push(ring);
    const collarCol = p.type === 'retro' ? c.ink : c.hex;
    const cm = new THREE.Mesh(ring, mat(new THREE.MeshStandardMaterial({ color: new THREE.Color(collarCol), roughness: 0.95, normalMap: nrm })));
    cm.castShadow = true; body.add(cm);
  }

  if (type === 'hoodie' && !hooded) {
    // Sin capucha: cuello redondo de canalé (anillo entre delante y espalda)
    const pts = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12, x = 79 + 42 * t, y = (1 - t) ** 2 * 32.5 + 2 * (1 - t) * t * 49 + t * t * 32.5; pts.push(new THREE.Vector3(GX(x), GY(y), heightAt('hoodie', x, y + 3) + 1.5 * U)); }
    for (let i = 11; i >= 1; i--) { const t = i / 12, x = 79 + 42 * t, y = (1 - t) ** 2 * 32.5 + 2 * (1 - t) * t * 37 + t * t * 32.5; pts.push(new THREE.Vector3(GX(x), GY(y), -heightAt('hoodie', x, y + 3) - 1.5 * U)); }
    const ring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 2.8 * U, 8, true);
    disposables.push(ring);
    const cm = new THREE.Mesh(ring, mat(new THREE.MeshStandardMaterial({ color: new THREE.Color(shadeHex(c.hex, -0.09)), roughness: 0.95, normalMap: fleeceNormal() })));
    cm.castShadow = true; body.add(cm);
  }

  if (type === 'hoodie' && hooded) {
    const K = hangerKit(), hs = shape('hood'), hgeo = pillowGeo('hood', q === 'lo' ? 'lo' : 'mid');
    const zb = heightAt('hoodie', 100, 44) + 4.2 * U;
    const hood = new THREE.Group(); hood.position.set(GX(100), GY(46), -zb);
    const hin = new THREE.Group(); hin.position.set(-GX(100), -GY(46), 0); hood.add(hin);
    for (const back of [false, true]) {
      const m = new THREE.Mesh(hgeo, mat(clothMat(tex(hoodCanvas(c, q, back ? 'back' : 'front')), fleeceNormal(), hs.alpha)));
      m.customDepthMaterial = depthMat(hs.alpha); m.castShadow = true;
      if (back) m.scale.z = -1;
      hin.add(m);
    }
    body.add(hood); out.hood = hood;
    // Cordones con puntera metálica, saliendo de ojales
    const cordMat = mat(new THREE.MeshStandardMaterial({ color: new THREE.Color(c.ink), roughness: 0.85 }));
    [[93, 36], [107, 29]].forEach(([ex, len]) => {
      const z = heightAt('hoodie', ex, 50) + 1.6 * U;
      const eye = new THREE.Mesh(new THREE.TorusGeometry(2.3 * U, 0.75 * U, 6, 14), K.chrome);
      eye.position.set(GX(ex), GY(48), z - 0.6 * U); body.add(eye); disposables.push(eye.geometry);
      const piv = new THREE.Group(); piv.position.set(GX(ex), GY(48), z);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(1.25 * U, 1.25 * U, len * U, 8).translate(0, -len * U / 2, 0), cordMat);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(1.75 * U, 1.6 * U, 7 * U, 10).translate(0, -(len + 3) * U, 0), K.chrome);
      cord.castShadow = tip.castShadow = true;
      disposables.push(cord.geometry, tip.geometry);
      piv.add(cord, tip); body.add(piv); out.strings.push(piv);
    });
  }

  if (type === 'scarf') {
    const fr = new THREE.Group();
    const fgeo = new THREE.CylinderGeometry(1.1 * U, 0.8 * U, 15 * U, 5).translate(0, -7.5 * U, 0);
    const fmat = mat(new THREE.MeshStandardMaterial({ color: new THREE.Color(c.hex), roughness: 1 }));
    disposables.push(fgeo);
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(fgeo, fmat); m.position.set((73 + i * 6 - 100) * U, 0, 0);
      m.rotation.z = (hashStr(p.id + i) % 100 - 50) / 900; m.castShadow = true; fr.add(m);
    }
    fr.position.set(GX(100), GY(206), 0);
    body.add(fr);
    if (live) out.scarf = scarfDeformer(geo, fr);
  }

  if (tag) { out.tag = priceTag(tag.name, tag.price); root.add(out.tag); }
  out.dispose = () => { disposables.forEach((d) => d.dispose()); if (out.tag) out.tag.userData.dispose(); };
  return out;
}

// La bufanda se dobla por tramos (cada corte gira sobre el anterior), de forma continua
function scarfDeformer(geo, fringe) {
  const pos = geo.attributes.position, base = Float32Array.from(pos.array);
  const [sx, sy] = [geo.parameters.widthSegments, geo.parameters.heightSegments];
  const H = BOX_H.scarf, rowY = Array.from({ length: sy + 1 }, (_, r) => (r / sy) * H);
  const cx0 = GX(100);
  return (angles) => {
    let cx = 0, cy = 20, cz = 0, prevY = 20;
    const th = (y) => {
      let a = 0;
      SCARF_CUTS_G.forEach((cut, i) => { const t = Math.min(1, Math.max(0, (y - cut) / 16)); a += (angles[i] || 0) * t * t * (3 - 2 * t); });
      return a * (Math.PI / 180);
    };
    let tEnd = 0, fx = 0, fy = 206, fz = 0;
    for (let r = 0; r <= sy; r++) {
      const y = rowY[r];
      let ox = 0, oy = 0, oz = 0, t = 0;
      if (y > 20) {
        const dy = y - prevY, tm = th((y + prevY) / 2);
        cx -= Math.sin(tm) * dy; cy += Math.cos(tm) * dy; cz += Math.sin(tm * 0.6) * dy * 0.5;
        prevY = y; t = th(y);
        ox = cx; oy = cy - y; oz = cz;
      }
      const ct = Math.cos(t), st = Math.sin(t);
      for (let k = 0; k <= sx; k++) {
        const i = r * (sx + 1) + k, bx = base[i * 3] - cx0;
        pos.array[i * 3] = cx0 + bx * ct + ox * U;
        pos.array[i * 3 + 1] = base[i * 3 + 1] - bx * st - oy * U;
        pos.array[i * 3 + 2] = base[i * 3 + 2] + oz * U;
      }
      if (y <= 206) { tEnd = t; fx = cx; fy = cy + (206 - y); fz = cz; }
    }
    fringe.position.set(cx0 + fx * U, GY(fy), fz * U);
    fringe.rotation.z = -tEnd;
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
}
