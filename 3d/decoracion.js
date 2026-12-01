/* =========================================================
   DECORACIÓN FUTBOLERA DE LA TIENDA
   Trofeos (torneados con LatheGeometry), cuadros con carteles
   ilustrados, banderines, balón, botas y bufandas colgadas.
   decorBand() reparte las piezas por la franja de pared que
   queda libre encima de la ropa (o de la balda).
   ========================================================= */
import * as THREE from 'three';
import { LOW, canvas, toTexture, woodTex, rng, hashStr } from './texturas.js';
import { posterCanvas } from './disenos.js';

const TAU = Math.PI * 2;
const texs = new Map();
const tex = (key, make) => { if (!texs.has(key)) texs.set(key, make()); return texs.get(key); };
const std = (o) => new THREE.MeshStandardMaterial(o);
function add(parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function metalMat(kind = 'gold') {
  const gold = kind !== 'silver';
  const P = { color: gold ? 0xe2b04a : 0xdadad6, metalness: 1, roughness: gold ? 0.2 : 0.15, envMapIntensity: 1.6 };
  return LOW ? std(P) : new THREE.MeshPhysicalMaterial({ ...P, clearcoat: 0.6, clearcoatRoughness: 0.15 });
}

/* ---------- Trofeos ---------- */

// Perfiles [radio, altura] que se tornean alrededor del eje (como en un torno)
const PROFILES = {
  cup:  [[0, 0], [0.2, 0], [0.2, 0.05], [0.11, 0.08], [0.06, 0.13], [0.045, 0.3], [0.09, 0.35], [0.05, 0.39], [0.06, 0.42], [0.15, 0.48], [0.23, 0.6], [0.26, 0.76], [0.27, 0.82], [0.255, 0.83], [0.235, 0.76], [0.2, 0.62], [0, 0.56]],
  tall: [[0, 0], [0.15, 0], [0.15, 0.05], [0.08, 0.08], [0.045, 0.2], [0.035, 0.46], [0.08, 0.5], [0.045, 0.54], [0.1, 0.6], [0.15, 0.74], [0.15, 0.86], [0.1, 0.95], [0.035, 0.99], [0, 1]],
  big:  [[0, 0], [0.22, 0], [0.22, 0.06], [0.12, 0.09], [0.07, 0.14], [0.06, 0.34], [0.1, 0.38], [0.07, 0.42], [0.08, 0.45], [0.2, 0.53], [0.3, 0.68], [0.32, 0.86], [0.31, 0.88], [0.29, 0.86], [0.27, 0.7], [0, 0.63]],
};
const TOP = { cup: 0.83, tall: 1.06, big: 0.88 };
export const trophyWidth = (kind) => ({ cup: 0.62, tall: 0.42, big: 0.82, ball: 0.4 }[kind] || 0.6);

// h = altura total. La base queda en y = 0.
export function trophy(kind = 'cup', metal = 'gold', h = 1) {
  if (kind === 'ball') { const g = new THREE.Group(), b = ball(h * 0.2); b.position.y = h * 0.2; g.add(b); return g; }
  const g = new THREE.Group(), m = metalMat(metal), seg = LOW ? 20 : 36, base = 0.12;
  const lathe = add(g, new THREE.LatheGeometry(PROFILES[kind].map(([x, y]) => new THREE.Vector2(x, y)), seg), m, 0, base, 0);
  lathe.material.side = THREE.DoubleSide;
  const wood = woodTex('dark'), bw = kind === 'big' ? 0.5 : 0.42;
  add(g, new THREE.BoxGeometry(bw, base, bw), std({ map: wood.map, normalMap: wood.nrm, color: 0x6b4c38, roughness: 0.45 }), 0, base / 2, 0);
  add(g, new THREE.BoxGeometry(bw * 0.5, base * 0.42, 0.006), metalMat('gold'), 0, base / 2, bw / 2 + 0.003, false);
  if (kind === 'tall') add(g, new THREE.SphereGeometry(0.04, 12, 8), m, 0, base + 1.02, 0);
  else {
    // Asas: medio aro a cada lado
    const R = kind === 'big' ? 0.15 : 0.1, arc = Math.PI * 1.15, y = base + (kind === 'big' ? 0.68 : 0.64), cx = kind === 'big' ? 0.29 : 0.22;
    for (const sx of [-1, 1]) {
      const hd = add(g, new THREE.TorusGeometry(R, 0.017, 8, 20, arc), m, sx * cx, y, 0);
      hd.rotation.z = sx > 0 ? -arc / 2 : Math.PI - arc / 2;
    }
  }
  g.scale.setScalar(h / (base + TOP[kind] + (kind === 'tall' ? 0.06 : 0)));
  return g;
}

/* ---------- Balón clásico (12 pentágonos negros y 20 hexágonos) ---------- */

function ballTex() {
  return tex('ball', () => {
    const W = LOW ? 256 : 512, H = W / 2, c = canvas(W, H), ctx = c.getContext('2d'), img = ctx.createImageData(W, H);
    const f = (1 + Math.sqrt(5)) / 2, P = [], X = [];
    for (const a of [-1, 1]) for (const b of [-f, f]) P.push([0, a, b], [a, b, 0], [b, 0, a]);
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) X.push([a, b, d]);
    for (const a of [-1, 1]) for (const b of [-f, f]) X.push([0, a / f, b], [a / f, b, 0], [b, 0, a / f]);
    const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
    const C = [...P.map(norm).map((v) => [...v, 1]), ...X.map(norm).map((v) => [...v, 0])];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const lon = (i / W) * TAU, lat = (j / H) * Math.PI;
      const d = [Math.sin(lat) * Math.cos(lon), Math.cos(lat), Math.sin(lat) * Math.sin(lon)];
      let b1 = -2, b2 = -2, pent = 0;
      for (const p of C) {
        const v = d[0] * p[0] + d[1] * p[1] + d[2] * p[2] + (p[3] ? 0.018 : 0);
        if (v > b1) { b2 = b1; b1 = v; pent = p[3]; } else if (v > b2) b2 = v;
      }
      const seam = b1 - b2 < 0.012;
      const k = (j * W + i) * 4, col = seam ? 70 : pent ? 28 : 244;
      img.data[k] = col; img.data[k + 1] = col; img.data[k + 2] = pent && !seam ? 30 : col - (seam ? 0 : 4); img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return toTexture(c);
  });
}
export function ball(r) {
  const b = new THREE.Mesh(new THREE.SphereGeometry(r, LOW ? 20 : 32, LOW ? 14 : 22), std({ map: ballTex(), roughness: 0.42, envMapIntensity: 0.8 }));
  b.castShadow = true; b.receiveShadow = true; b.rotation.set(0.4, 0.8, 0.2);
  return b;
}

/* ---------- Cuadro con cartel ilustrado ---------- */

export function frame(key, h, { color = 0x2a1c12, metal = false } = {}) {
  const g = new THREE.Group(), w = h * 0.74, b = h * 0.06, d = h * 0.045;
  const fm = metal ? metalMat('gold') : std({ color, roughness: 0.5 });
  add(g, new THREE.BoxGeometry(w, b, d), fm, 0, h / 2 - b / 2, 0);
  add(g, new THREE.BoxGeometry(w, b, d), fm, 0, -h / 2 + b / 2, 0);
  add(g, new THREE.BoxGeometry(b, h - 2 * b, d), fm, -w / 2 + b / 2, 0, 0);
  add(g, new THREE.BoxGeometry(b, h - 2 * b, d), fm, w / 2 - b / 2, 0, 0);
  add(g, new THREE.PlaneGeometry(w - 2 * b, h - 2 * b), std({ color: 0xefe8da, roughness: 0.9 }), 0, 0, -d * 0.2, false);
  const t = tex(`poster-${key}`, () => toTexture(posterCanvas(key, LOW ? 220 : 360)));
  const pw = (w - 2 * b) * 0.84;
  add(g, new THREE.PlaneGeometry(pw, pw * 1.4), std({ map: t, roughness: 0.75, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.16 }), 0, 0, -d * 0.15, false);
  return g;
}

/* ---------- Banderines (guirnalda de triángulos) ---------- */

export function bunting(x0, x1, y, z, sag, size, colors) {
  const g = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, y, z), new THREE.Vector3((x0 + x1) / 2, y - sag * 2, z), new THREE.Vector3(x1, y, z));
  add(g, new THREE.TubeGeometry(curve, 40, size * 0.025, 4), std({ color: 0xeae2d0, roughness: 1 }), 0, 0, 0, false);
  const tri = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-size / 2, 0), new THREE.Vector2(size / 2, 0), new THREE.Vector2(0, -size * 1.2)]));
  const mats = colors.map((c) => std({ color: new THREE.Color(c), roughness: 0.9, side: THREE.DoubleSide }));
  const n = Math.max(3, Math.floor(curve.getLength() / (size * 1.3)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, p = curve.getPoint(t), tg = curve.getTangent(t);
    const f = add(g, tri, mats[i % mats.length], p.x, p.y, p.z + 0.005);
    f.rotation.set(0, (i % 2 ? 0.14 : -0.12), Math.atan2(tg.y, tg.x));
  }
  return g;
}

/* ---------- Banderín largo con letras ---------- */

function pennantTex(bg, ink) {
  return tex(`pennant-${bg}-${ink}`, () => {
    const c = canvas(512, 192), ctx = c.getContext('2d');
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(512, 96); ctx.lineTo(0, 192); ctx.closePath();
    ctx.fillStyle = bg; ctx.fill();
    ctx.fillStyle = ink; ctx.fillRect(0, 0, 44, 192);
    ctx.save(); ctx.clip();
    ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(44, 10); ctx.lineTo(500, 96); ctx.lineTo(44, 182); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '62px Anton, Impact, sans-serif'; ctx.fillText('VESTUARIO', 210, 98);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = ink; ctx.fillRect(4, 8 + i * 21, 36, 3); }
    return toTexture(c);
  });
}
export function pennant(len, bg, ink) {
  const g = new THREE.Group();
  const p = add(g, new THREE.PlaneGeometry(len, len * 0.375), std({ map: pennantTex(bg, ink), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 }), len / 2, 0, 0);
  p.castShadow = true;
  add(g, new THREE.CylinderGeometry(len * 0.012, len * 0.012, len * 0.43, 8), std({ color: 0x3b2a1a, roughness: 0.6 }), 0, 0, 0.01);
  g.rotation.z = -0.5;
  return g;
}

/* ---------- Botas colgadas de los cordones ---------- */

function bootGeo(L) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(0.92 * L, 0); s.quadraticCurveTo(1.04 * L, 0.02 * L, 1.0 * L, 0.13 * L);
  s.quadraticCurveTo(0.78 * L, 0.24 * L, 0.5 * L, 0.28 * L); s.lineTo(0.32 * L, 0.44 * L); s.lineTo(0.08 * L, 0.46 * L);
  s.quadraticCurveTo(-0.05 * L, 0.3 * L, 0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.24 * L, bevelEnabled: true, bevelSize: 0.05 * L, bevelThickness: 0.06 * L, bevelSegments: LOW ? 2 : 4, curveSegments: 10 });
  g.translate(-0.5 * L, 0, -0.12 * L);
  return g;
}
export function boots(L, color = 0x161616, accent = 0xe9e2d2) {
  const g = new THREE.Group(), geo = bootGeo(L);
  const leather = LOW ? std({ color, roughness: 0.35 }) : new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const sole = std({ color: accent, roughness: 0.6 }), lace = std({ color: 0xf4f1ea, roughness: 1 });
  [-1, 1].forEach((sx) => {
    const piv = new THREE.Group(); g.add(piv);
    piv.position.set(sx * 0.16 * L, -0.45 * L, sx * 0.05 * L);
    piv.rotation.set(0, sx * 0.35, -Math.PI / 2 * 0.86 + sx * 0.08);
    const b = new THREE.Group(); b.position.set(0.3 * L, -0.44 * L, 0); piv.add(b);
    add(b, geo, leather);
    add(b, new THREE.BoxGeometry(1.02 * L, 0.05 * L, 0.36 * L), sole, 0.01 * L, -0.02 * L, 0);
    for (let k = 0; k < 6; k++) add(b, new THREE.CylinderGeometry(0.025 * L, 0.018 * L, 0.06 * L, 6), sole, (-0.36 + k * 0.15) * L, -0.07 * L, (k % 2 ? 0.08 : -0.08) * L, false);
    // Cordones: de la caña al clavo
    const len = 0.5 * L, cord = add(g, new THREE.CylinderGeometry(0.012 * L, 0.012 * L, len, 5), lace, sx * 0.08 * L, -len / 2 + 0.02 * L, 0, false);
    cord.rotation.z = sx * 0.32;
  });
  return g;
}

/* ---------- Bufanda colgada de una percha de pared ---------- */

function scarfTex(a, b) {
  return tex(`scarf-${a}-${b}`, () => {
    const c = canvas(64, 512), ctx = c.getContext('2d');
    ctx.fillStyle = a; ctx.fillRect(0, 0, 64, 512);
    ctx.fillStyle = b;
    for (const y of [20, 36, 440, 456]) ctx.fillRect(0, y, 64, 10);
    for (let y = 70; y < 420; y += 48) ctx.fillRect(0, y, 64, 22);
    ctx.fillStyle = 'rgba(0,0,0,.08)';
    for (let x = 0; x < 64; x += 4) ctx.fillRect(x, 0, 1, 512);
    return toTexture(c);
  });
}
export function hangingScarf(len, a, b) {
  const g = new THREE.Group(), w = len * 0.2, map = scarfTex(a, b);
  const m = std({ map, roughness: 1, side: THREE.DoubleSide });
  [-1, 1].forEach((sx, i) => {
    const geo = new THREE.PlaneGeometry(w, len * (i ? 0.92 : 1), 1, 10), pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k); pos.setZ(k, Math.sin((y / len) * 3 + i) * w * 0.12); }
    geo.computeVertexNormals();
    const s = add(g, geo, m, sx * w * 0.55, -len * (i ? 0.46 : 0.5), sx * 0.01);
    s.rotation.z = sx * 0.04;
  });
  // Pliegue sobre el colgador y flecos
  const fold = add(g, new THREE.CylinderGeometry(w * 0.6, w * 0.6, w * 1.02, 12, 1, true, 0, Math.PI), m, 0, 0, 0);
  fold.rotation.set(0, 0, Math.PI / 2);
  const fr = std({ color: new THREE.Color(a), roughness: 1 });
  [-1, 1].forEach((sx, i) => { for (let k = 0; k < 5; k++) add(g, new THREE.CylinderGeometry(w * 0.025, w * 0.02, w * 0.5, 4), fr, sx * w * 0.55 + (k - 2) * w * 0.2, -len * (i ? 0.92 : 1) - w * 0.25, sx * 0.01, false); });
  add(g, new THREE.CylinderGeometry(w * 0.12, w * 0.12, w * 0.9, 8), std({ color: 0x8a5a34, roughness: 0.5 }), 0, 0, -w * 0.3).rotation.x = Math.PI / 2;
  return g;
}

/* ---------- Balda de pared con trofeos ---------- */

function shelfWith(list, th, parent, x, y, z, rnd) {
  const items = list.map((s) => { const [kind, metal = 'gold'] = s.split('.'); return { kind, metal, w: trophyWidth(kind) * th * (kind === 'big' ? 1.1 : 1) }; });
  const total = items.reduce((n, it) => n + it.w, 0) + th * 0.25;
  const wood = woodTex('walnut');
  add(parent, new THREE.BoxGeometry(total, th * 0.06, th * 0.5), std({ map: wood.map, normalMap: wood.nrm, roughness: 0.55 }), x, y - th * 0.03, z + th * 0.25);
  const iron = std({ color: 0x1b1b1a, metalness: 0.7, roughness: 0.45 });
  for (const sx of [-1, 1]) add(parent, new THREE.BoxGeometry(th * 0.04, th * 0.25, th * 0.04), iron, x + sx * total * 0.38, y - th * 0.18, z + th * 0.04);
  let cx = x - total / 2 + th * 0.125;
  for (const it of items) {
    const t = trophy(it.kind, it.metal, th * (it.kind === 'big' ? 1.1 : it.kind === 'tall' ? 1.05 : 0.85));
    t.position.set(cx + it.w / 2, y, z + th * 0.25);
    t.rotation.y = (rnd() - 0.5) * 0.5;
    parent.add(t);
    cx += it.w;
  }
  return total;
}
export function trophyShelfWidth(list, th) { return list.reduce((n, s) => n + trophyWidth(s.split('.')[0]) * th * (s.startsWith('big') ? 1.1 : 1), 0) + th * 0.25; }

/* ---------- Franja de pared decorada ---------- */

// pieces: ['frame:chilena', 'trophies:cup.gold,ball', 'boots', 'scarf', 'pennant']
// zona: x0..x1 (ancho visible), y0..y1 (alto libre), z (pared)
export function decorBand(parent, { pieces = [], colors = ['#1f5f3f', '#f4f1ea', '#b3262d'], bunting: withBunting = false }, { x0, x1, y0, y1, z, seed = 'v' }) {
  const H = y1 - y0;
  if (!(H > 0.2) || !(x1 > x0)) return;
  const g = new THREE.Group(); parent.add(g);
  const rnd = rng(hashStr(seed));
  const fh = H * (withBunting ? 0.66 : 0.8), fy = y0 + H * (withBunting ? 0.42 : 0.5), th = H * 0.58;
  const specs = pieces.map((p) => {
    const [kind, arg = ''] = p.split(':');
    if (kind === 'frame') return { w: fh * 0.74, build(x) { const f = frame(arg, fh, { metal: rnd() < 0.25 }); f.position.set(x, fy, z + fh * 0.03); f.rotation.z = (rnd() - 0.5) * 0.05; g.add(f); } };
    if (kind === 'trophies') { const list = arg.split(','); return { w: trophyShelfWidth(list, th), build(x) { shelfWith(list, th, g, x, y0 + H * 0.06, z, rnd); } }; }
    if (kind === 'boots') return { w: H * 0.42, build(x) { const b = boots(H * 0.3, 0x161616, new THREE.Color(colors[1] || '#e9e2d2').getHex()); b.position.set(x, y0 + H * 0.92, z + H * 0.1); g.add(b); nail(g, x, y0 + H * 0.92, z); } };
    if (kind === 'scarf') return { w: H * 0.3, build(x) { const s = hangingScarf(H * 0.78, colors[0], colors[1] || '#f4f1ea'); s.position.set(x, y0 + H * 0.9, z + H * 0.05); g.add(s); } };
    if (kind === 'pennant') return { w: H * 0.55, build(x) { const p = pennant(H * 0.62, colors[0], colors[1] || '#f4f1ea'); p.position.set(x - H * 0.25, y0 + H * 0.78, z + 0.02); g.add(p); } };
    if (kind === 'ball') return { w: H * 0.4, build(x) { shelfWith(['ball'], th, g, x, y0 + H * 0.06, z, rnd); } };
    return null;
  }).filter(Boolean);
  // Caben las que caben (en móvil se quedan las primeras)
  const gap = H * 0.18, avail = x1 - x0, use = [];
  let sum = 0;
  for (const s of specs) { if (sum + s.w + gap * use.length > avail) break; use.push(s); sum += s.w; }
  const space = (avail - sum) / (use.length + 1);
  let x = x0 + space;
  for (const s of use) { s.build(x + s.w / 2); x += s.w + space; }
  if (withBunting) g.add(bunting(x0 - H * 0.3, x1 + H * 0.3, y1 - H * 0.02, z + H * 0.3, H * 0.09, H * 0.15, colors));
}
function nail(g, x, y, z) {
  add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.08, 6), std({ color: 0x777777, metalness: 0.8, roughness: 0.4 }), x, y, z + 0.04, false).rotation.x = Math.PI / 2;
}
