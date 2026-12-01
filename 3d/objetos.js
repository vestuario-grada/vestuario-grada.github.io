/* =========================================================
   GORRA Y TAZA EN 3D
   Gorra: corona de 6 paneles con costuras, ojales y botón,
   visera curva con pespuntes y bordado delante.
   Taza: cerámica esmaltada con asa, café con espuma y vapor.
   ========================================================= */
import * as THREE from 'three';
import { LOW, canvas, toTexture, jerseyNormal, speckle, shadeHex, steamTex, makeNoise, fbm, rng } from './texturas.js';

const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Gorra ---------- */

function embroider(ctx, text, x, y, maxW, size, ink) {
  ctx.save();
  ctx.font = `${size}px Anton, Impact, sans-serif`;
  while (size > 8 && ctx.measureText(text).width > maxW) { size -= 2; ctx.font = `${size}px Anton, Impact, sans-serif`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Relieve del bordado: sombra, hilo y brillos en diagonal
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillText(text, x + 2, y + 3);
  ctx.fillStyle = ink; ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width, tmp = canvas(Math.ceil(w) + 8, Math.ceil(size * 1.3)), t = tmp.getContext('2d');
  t.font = ctx.font; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = '#fff';
  t.fillText(text, tmp.width / 2, tmp.height / 2);
  t.globalCompositeOperation = 'source-in';
  t.strokeStyle = 'rgba(255,255,255,.28)'; t.lineWidth = 1.2;
  for (let i = -tmp.height; i < tmp.width; i += 3.2) { t.beginPath(); t.moveTo(i, tmp.height); t.lineTo(i + tmp.height, 0); t.stroke(); }
  t.clearRect(0, 0, 0, 0);
  ctx.globalCompositeOperation = 'overlay';
  ctx.drawImage(tmp, x - tmp.width / 2, y - tmp.height / 2);
  ctx.restore();
}

function crownCanvas(p, c, W) {
  W = W || (LOW ? 1024 : 2048); const H = W / 2, ctx = canvas(W, H).getContext('2d'), cv = ctx.canvas;
  const { hex, ink } = c, sd = shadeHex(hex, -0.5);
  ctx.fillStyle = hex; ctx.fillRect(0, 0, W, H);
  const pat = ctx.createPattern(speckle(9, c.key === 'gris' ? 2 : 1), 'repeat');
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.35; ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); ctx.restore();
  // Sarga: líneas diagonales finas del tejido
  ctx.save(); ctx.globalAlpha = 0.07; ctx.strokeStyle = '#000'; ctx.lineWidth = W / 1400;
  for (let i = -H; i < W; i += W / 400) { ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H, 0); ctx.stroke(); }
  ctx.restore();
  // Bordado delante (centro en u = 0.25) y marca detrás
  const lines = p.phrase.split('|');
  lines.forEach((l, i) => embroider(ctx, l, W * 0.25, H * (0.62 + (i - (lines.length - 1) / 2) * 0.17), W * 0.22, H * 0.2, ink));
  ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = ink; ctx.font = `${H * 0.06}px Anton, Impact, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText('VESTUARIO', W * 0.75, H * 0.6); ctx.restore();
  // Costuras de los 6 paneles con doble pespunte
  for (let k = 0; k < 6; k++) {
    const x = ((0.25 + 1 / 12 + k / 6) % 1) * W;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - W / 1200, 0, W / 600, H);
    ctx.save(); ctx.strokeStyle = sd; ctx.lineWidth = W / 1100; ctx.setLineDash([W / 260, W / 420]);
    for (const o of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + o * W / 260, H * 0.05); ctx.lineTo(x + o * W / 260, H); ctx.stroke(); }
    ctx.restore();
    // Ojal de ventilación bordado en cada panel
    const ex = ((0.25 + k / 6 + 1) % 1) * W;
    if (k !== 0) {
      ctx.fillStyle = shadeHex(hex, -0.25); ctx.beginPath(); ctx.arc(ex, H * 0.26, H * 0.018, 0, 7); ctx.fill();
      ctx.fillStyle = '#120c08'; ctx.beginPath(); ctx.arc(ex, H * 0.26, H * 0.009, 0, 7); ctx.fill();
    }
  }
  // Abertura trasera con cierre ajustable
  ctx.fillStyle = '#100b07'; ctx.beginPath(); ctx.ellipse(W * 0.75, H, W * 0.045, H * 0.26, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = shadeHex(hex, -0.2); ctx.fillRect(W * 0.7, H * 0.9, W * 0.1, H * 0.06);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = '#d9d9d6'; ctx.beginPath(); ctx.arc(W * (0.708 + i * 0.021), H * 0.93, H * 0.011, 0, 7); ctx.fill(); }
  // Ribete inferior
  ctx.save(); ctx.strokeStyle = sd; ctx.lineWidth = W / 1100; ctx.setLineDash([W / 260, W / 420]);
  ctx.beginPath(); ctx.moveTo(0, H * 0.965); ctx.lineTo(W, H * 0.965); ctx.stroke(); ctx.restore();
  return cv;
}

function visorCanvas(c) {
  const W = 512, H = 256, ctx = canvas(W, H).getContext('2d');
  ctx.fillStyle = c.hex; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.strokeStyle = '#000';
  for (let i = -H; i < W; i += 2.5) { ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H, 0); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = shadeHex(c.hex, -0.5); ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]);
  for (const v of [0.34, 0.5, 0.66, 0.82, 0.93]) { ctx.beginPath(); ctx.moveTo(0, H * (1 - v)); ctx.lineTo(W, H * (1 - v)); ctx.stroke(); }
  return ctx.canvas;
}

// Visera: lámina curva (se dobla hacia abajo en los lados) con grosor
function visorGeo(r0, zs, L, th) {
  const SA = 40, ST = 10, pos = [], uv = [], idx = [];
  const P = (s, t, top) => {
    const a = s * 1.22, ix = Math.sin(a) * r0, iz = Math.cos(a) * r0 * zs;
    const ox = Math.sin(a) * r0 * 1.02, oz = iz + L * Math.cos((s * Math.PI) / 2) ** 0.55;
    const x = lerp(ix, ox, t), z = lerp(iz, oz, t);
    // El borde interior va pegado a la corona; la caída hacia abajo crece hacia la punta
    return [x, -(0.13 * x * x + 0.06) * t + (top ? th / 2 : -th / 2), z];
  };
  const grid = (top) => {
    const o = pos.length / 3;
    for (let j = 0; j <= ST; j++) for (let i = 0; i <= SA; i++) {
      const s = (i / SA) * 2 - 1, t = j / ST;
      pos.push(...P(s, t, top)); uv.push(i / SA, t);
    }
    for (let j = 0; j < ST; j++) for (let i = 0; i < SA; i++) {
      const a = o + j * (SA + 1) + i, b = a + 1, cc = a + SA + 1, d = cc + 1;
      if (top) idx.push(a, cc, b, b, cc, d); else idx.push(a, b, cc, b, d, cc);
    }
  };
  grid(true); grid(false);
  // Canto exterior
  const o = pos.length / 3;
  for (let i = 0; i <= SA; i++) { const s = (i / SA) * 2 - 1; pos.push(...P(s, 1, true), ...P(s, 1, false)); uv.push(i / SA, 1, i / SA, 0.98); }
  for (let i = 0; i < SA; i++) { const a = o + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const TEXW = { lo: 512, mid: LOW ? 1024 : 2048, hi: 2048 };
export function cap(p, c, q = 'mid') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const disposables = [];
  const keep = (x) => { disposables.push(x); return x; };
  const crownTex = keep(toTexture(crownCanvas(p, c, TEXW[q]), { aniso: 8 }));
  const nrm = jerseyNormal().clone(); nrm.repeat.set(36, 10); nrm.needsUpdate = true; keep(nrm);
  const crownMat = keep(new THREE.MeshStandardMaterial({ map: crownTex, normalMap: nrm, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.92 }));
  const lining = keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(shadeHex(c.hex, -0.55)), roughness: 1, side: THREE.BackSide }));
  const crownGeo = keep(new THREE.SphereGeometry(1, LOW ? 40 : 72, LOW ? 18 : 32, 0, Math.PI * 2, 0, Math.PI / 2));
  // Frontal estructurado: la corona es algo más alta delante que detrás
  const cp = crownGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i);
    cp.setXYZ(i, x, y * (0.9 + Math.max(0, z) * 0.16), z * 1.08);
  }
  crownGeo.computeVertexNormals();
  const crown = new THREE.Mesh(crownGeo, crownMat), inner = new THREE.Mesh(crownGeo, lining);
  crown.castShadow = true; crown.receiveShadow = !LOW; inner.scale.setScalar(0.985);
  body.add(crown, inner);
  // Botón de arriba
  const btn = new THREE.Mesh(keep(new THREE.SphereGeometry(0.075, 16, 10)), crownMat);
  btn.scale.y = 0.55; btn.position.y = 0.915; btn.castShadow = true; body.add(btn);
  // Badana interior (cinta en el borde)
  const band = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.985, 0.985, 0.09, 64, 1, true)), keep(new THREE.MeshStandardMaterial({ color: 0x1c1916, roughness: 0.9, side: THREE.DoubleSide })));
  band.scale.z = 1.08; band.position.y = 0.04; body.add(band);
  // Visera
  const vTop = keep(new THREE.MeshStandardMaterial({ map: keep(toTexture(visorCanvas(c))), roughness: 0.85 }));
  const vg = keep(visorGeo(1, 1.08, 0.95, 0.035));
  const visor = new THREE.Mesh(vg, vTop); visor.castShadow = true; visor.position.y = 0.012; body.add(visor);
  root.userData.dispose = () => disposables.forEach((d) => d.dispose());
  return { root, body };
}

/* ---------- Taza ---------- */

function mugCanvas(p, c, W) {
  W = W || (LOW ? 1024 : 2048); const H = W / 2, ctx = canvas(W, H).getContext('2d');
  ctx.fillStyle = c.hex; ctx.fillRect(0, 0, W, H);
  const n = makeNoise(13), r = rng(14);
  // Motitas del esmalte
  for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.07})`; ctx.beginPath(); ctx.arc(r() * W, r() * H, r() * 2.2, 0, 7); ctx.fill(); }
  const lines = p.phrase.split('|'), longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(H * 0.3, (W * 0.25) / (longest * 0.47)), lh = size * 1.08;
  const y0 = H * 0.5 - ((lines.length - 1) * lh) / 2 + size * 0.36;
  ctx.fillStyle = c.ink; ctx.textAlign = 'center'; ctx.font = `${size}px Anton, Impact, sans-serif`;
  lines.forEach((l, i) => ctx.fillText(l, W * 0.5, y0 + i * lh));
  ctx.globalAlpha = 0.5; ctx.font = `${H * 0.05}px Anton, Impact, sans-serif`; ctx.fillText('VESTUARIO · 330 ML', W * 0.02, H * 0.86);
  ctx.fillText('VESTUARIO · 330 ML', W * 1.02, H * 0.86);
  ctx.globalAlpha = 1;
  // Un poco de variación del esmalte de arriba abajo
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(0.9, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.08)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  void n; void fbm;
  return ctx.canvas;
}

function coffeeCanvas() {
  const S = 512, ctx = canvas(S, S).getContext('2d'), r = rng(19);
  const g = ctx.createRadialGradient(S * 0.45, S * 0.45, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, '#8a5a35'); g.addColorStop(0.55, '#5a321a'); g.addColorStop(0.86, '#3a1f0f'); g.addColorStop(0.93, '#a87a50'); g.addColorStop(1, '#6f4524');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  // Espuma (crema) en espiral
  ctx.save(); ctx.translate(S / 2, S / 2); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(232,196,150,.75)'; ctx.lineWidth = 9;
  ctx.beginPath();
  for (let t = 0; t < 26; t += 0.05) { const rr = 10 + t * 7.5, a = t; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(250,225,190,.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 160; i++) {
    const a = r() * 7, d = S * (0.36 + r() * 0.12);
    ctx.strokeStyle = 'rgba(240,210,170,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, 1 + r() * 4, 0, 7); ctx.stroke();
  }
  return ctx.canvas;
}

let STEAM_MAT = null;
export function mug(p, c, q = 'mid') {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const disposables = [];
  const keep = (x) => { disposables.push(x); return x; };
  const glaze = { roughness: 0.2, metalness: 0 };
  const M = (o) => keep(LOW ? new THREE.MeshStandardMaterial(o) : new THREE.MeshPhysicalMaterial({ ...o, clearcoat: 1, clearcoatRoughness: 0.06 }));
  const plain = M({ ...glaze, color: new THREE.Color(c.hex), side: THREE.DoubleSide });
  const printed = M({ ...glaze, map: keep(toTexture(mugCanvas(p, c, TEXW[q]), { aniso: 8 })) });
  const HH = 2.02;
  const wall = new THREE.Mesh(keep(new THREE.CylinderGeometry(1, 0.965, HH - 0.06, LOW ? 48 : 96, 1, true, -Math.PI, Math.PI * 2).translate(0, (HH + 0.06) / 2, 0)), printed);
  const V = (x, y) => new THREE.Vector2(x, y);
  const rim = new THREE.Mesh(keep(new THREE.LatheGeometry([V(1, HH - 0.002), V(0.996, HH + 0.04), V(0.972, HH + 0.062), V(0.94, HH + 0.045), V(0.928, HH - 0.02), V(0.926, 0.3), V(0.9, 0.2), V(0.6, 0.18), V(0.001, 0.18)], LOW ? 48 : 96)), plain);
  const foot = new THREE.Mesh(keep(new THREE.LatheGeometry([V(0.001, 0.012), V(0.8, 0.012), V(0.86, 0), V(0.93, 0.004), V(0.962, 0.03), V(0.966, 0.062)], 64)),
    keep(new THREE.MeshStandardMaterial({ color: 0xcfc3ad, roughness: 0.9, side: THREE.DoubleSide })));
  const handleGeo = keep(new THREE.TorusGeometry(0.5, 0.115, 20, 48, Math.PI));
  handleGeo.rotateZ(-Math.PI / 2);
  const handle = new THREE.Mesh(handleGeo, plain); handle.position.set(0.93, 1.08, 0); handle.scale.set(0.95, 1.2, 1.15);
  [wall, rim, foot, handle].forEach((m) => { m.castShadow = true; m.receiveShadow = !LOW; body.add(m); });
  // Café: un disco que se remueve (stir) dentro de otro que se inclina (slosh)
  const slosh = new THREE.Group(); slosh.position.y = 1.72;
  const stir = new THREE.Mesh(keep(new THREE.CircleGeometry(0.927, 64).rotateX(-Math.PI / 2)),
    keep(new THREE.MeshStandardMaterial({ map: keep(toTexture(coffeeCanvas())), roughness: 0.25 })));
  slosh.add(stir); body.add(slosh);
  // Vapor
  if (!STEAM_MAT) STEAM_MAT = new THREE.SpriteMaterial({ map: steamTex(), color: 0xd9d2c8, transparent: true, depthWrite: false, opacity: 0 });
  const steam = Array.from({ length: LOW ? 3 : 5 }, (_, i) => {
    const s = new THREE.Sprite(STEAM_MAT.clone()); keep(s.material);
    s.userData.phase = i / (LOW ? 3 : 5); s.userData.x = (i % 3 - 1) * 0.32;
    s.renderOrder = 5; root.add(s);
    return s;
  });
  root.userData.dispose = () => disposables.forEach((d) => d.dispose());
  return { root, body, stir, slosh, steam, top: HH };
}

// Vapor: cada nube sube, crece y se desvanece en bucle
export function steamStep(m, t, speed = 1, still = false) {
  m.steam.forEach((s) => {
    const k = still ? 0.45 : ((t * speed) / 3.2 + s.userData.phase) % 1;
    s.position.set(s.userData.x + Math.sin(k * 5 + s.userData.phase * 9) * 0.18, m.top + 0.25 + k * 1.5, 0.1);
    const sc = 0.6 + k * 1.1; s.scale.set(sc, sc * 1.3, 1);
    s.material.opacity = Math.sin(k * Math.PI) * (speed > 1 ? 0.8 : 0.55);
    s.material.rotation = k * 1.5 + s.userData.phase * 3;
  });
}
