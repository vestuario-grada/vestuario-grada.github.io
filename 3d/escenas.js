/* =========================================================
   ESCENAS: barra de perchas, balda y ficha de producto
   La física de las perchas sigue en script.js; aquí solo se
   copia su estado a los objetos 3D y se dibuja la tienda.
   ========================================================= */
import { THREE, LOW, View, buildRoom, storeLights, clearGroup, initRenderer, reduceMotion } from './motor.js';
import { garment, HX, HY } from './prendas.js';
import { cap, mug, steamStep } from './objetos.js';
import { woodTex, brushedNormal, canvas, toTexture } from './texturas.js';
import { decorBand, trophy } from './decoracion.js';
import { precarga } from '../fotos.js';

export { reduceMotion };
export { homeView } from './taquillas.js';

const DEG = Math.PI / 180;

export async function init() {
  try { await Promise.all([document.fonts.load('40px Anton'), document.fonts.load('600 20px Inter'), document.fonts.load('800 20px Inter'), document.fonts.load('italic 700 20px "Playfair Display"')]); } catch { /* sin fuentes: se usa la de reserva */ }
  await precarga();
  initRenderer();
}

let MATS = null;
export function mats() {
  if (MATS) return MATS;
  const bn = brushedNormal();
  MATS = {
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e2e0, metalness: 1, roughness: 0.14, normalMap: bn, normalScale: new THREE.Vector2(0.15, 0.15) }),
    iron: new THREE.MeshStandardMaterial({ color: 0x1b1b1a, metalness: 0.7, roughness: 0.45 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.8 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd9b26a, metalness: 1, roughness: 0.25 }),
  };
  return MATS;
}

const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
const cyl = (r, h, mat, parent, seg = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

/* ---------- Barra de perchas (categoría y ficha) ---------- */

// look: aspecto del rincón { wall, signColor, fixture: 'rack' | 'wall', spots, parallax, barPx, pitch }
export function rackView(R, { sign = '', colorOf, tags = true, stage = false, photoOf = () => null, look = {} }) {
  const L = { wall: 'brick', signColor: '#1f5f3f', fixture: stage ? 'wall' : 'rack', spots: false, parallax: 0, barPx: stage ? 47 : 44, pitch: stage ? 4 : 8, floorGap: stage ? 1.6 : 0.95, ...look };
  const v = new View(R.scene, { fov: stage ? 30 : 32, bg: 0x2b2119, parallax: L.parallax });
  const S = v.scene, M = mats();
  const statics = new THREE.Group(), hangs = new THREE.Group();
  S.add(statics, hangs);
  const q = stage ? 'hi' : 'mid';
  const make = (h) => {
    const c = colorOf(h);
    h.g3 = garment(h.p, c, q, { tag: tags ? { name: h.name || h.p.name, price: h.priceText } : null, photo: photoOf(h.p, c.key), opt: h.spec || {} });
    if (h.p.fx === 'gold') { h.g3.sparks = sparkles(); h.g3.root.add(h.g3.sparks); }
    hangs.add(h.g3.root);
  };
  let fxLights = [];
  R.hs.forEach(make);

  v.onResize = (W, H) => {
    if (R.layout) R.layout();
    clearGroup(statics);
    const s = R.hw / 200;
    v.aim({ pitch: L.pitch, rowY: 0, rowPx: L.barPx + (R.band || 0) });
    const floorY = -(2.92 + L.floorGap) * s;
    const wallZ = -(stage ? 2.2 : 2.5) * s;
    const tile = { brick: 5.4, panel: 4.2, slats: 4.6, concrete: 9, tiles: 3.2 }[L.wall] * s;
    buildRoom(v, { width: 60, wallZ, floorY, wallH: 30, tile, wall: L.wall, signColor: L.signColor, sign: stage ? null : sign, signY: -0.7 * s, signH: 1.9 * s }, statics);
    storeLights(v, { target: new THREE.Vector3(0, -1.5 * s, 0), from: new THREE.Vector3(3.2 * s, 7 * s, 8.5 * s), spread: stage ? 0.42 : 0.62, intensity: L.spots ? 1.4 : 2.5 }, statics);
    if (L.spots) {
      // Focos de museo: un círculo de luz cálida sobre cada prenda
      R.hs.forEach((h) => {
        const sp = new THREE.SpotLight(0xffcf91, 2.2, 0, 0.2, 0.8, 0);
        const x = (h.home - W / 2) * 0.01;
        sp.position.set(x, 4.5 * s, 3.5 * s); sp.target.position.set(x, -1.6 * s, wallZ); statics.add(sp, sp.target);
      });
    }
    const r = 6 * 0.01 * s;
    if (L.fixture === 'wall') {
      // Barra de pared con soportes de latón
      const len = stage ? W * 0.01 + 2 : (R.Rb - R.L) * 0.01 + R.hw * 0.011;
      const bar = cyl(r, len, stage ? M.chrome : M.brass, statics, 28); bar.rotation.z = Math.PI / 2;
      const ends = stage ? [-W * 0.0045, W * 0.0045] : [-len / 2 + 0.15 * s, len / 2 - 0.15 * s];
      for (const x of ends) {
        const arm = cyl(r * 0.8, -wallZ, stage ? M.chrome : M.brass, statics); arm.rotation.x = Math.PI / 2; arm.position.set(x, 0, wallZ / 2);
        const plate = cyl(r * 2.6, 0.04 * s, stage ? M.chrome : M.brass, statics); plate.rotation.x = Math.PI / 2; plate.position.set(x, 0, wallZ + 0.02 * s);
      }
    } else {
      // Burra de tienda: barra, dos patas y pies con ruedas
      const x0 = (R.L - R.hw * 0.55 - W / 2) * 0.01, x1 = (R.Rb + R.hw * 0.55 - W / 2) * 0.01;
      const bar = cyl(r, x1 - x0, M.chrome, statics, 28); bar.rotation.z = Math.PI / 2; bar.position.x = (x0 + x1) / 2;
      const legH = -floorY - 0.12 * s;
      for (const x of [x0, x1]) {
        const leg = cyl(r * 1.15, legH, M.chrome, statics); leg.position.set(x, -legH / 2 + 0.02 * s, 0);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(r * 1.5, 16, 12), M.chrome); knob.position.set(x, 0, 0); knob.castShadow = true; statics.add(knob);
        const foot = cyl(r * 1.1, 1.5 * s, M.chrome, statics); foot.rotation.x = Math.PI / 2; foot.position.set(x, floorY + 0.12 * s, 0);
        for (const z of [-0.7 * s, 0.7 * s]) {
          const wheel = cyl(0.07 * s, 0.05 * s, M.rubber, statics); wheel.rotation.z = Math.PI / 2; wheel.position.set(x, floorY + 0.07 * s, z);
        }
      }
    }
    // Foco que se enciende sobre las prendas destacadas (fx: 'spot')
    fxLights = R.hs.filter((h) => h.p.fx === 'spot').map((h) => {
      const sp = new THREE.SpotLight(0xfff0d8, 0, 0, stage ? 0.3 : 0.2, 0.55, 0);
      sp.position.set(0, 4.2 * s, 3.4 * s); sp.target.position.set(0, -1.7 * s, 0);
      statics.add(sp, sp.target);
      return { h, sp };
    });
    // Franja de pared con cuadros, trofeos, banderines… (encima de la ropa)
    if (!stage && L.decor) {
      const zW = wallZ + 0.03 * s, row = 1 - (2 * (L.barPx + (R.band || 0))) / H;
      const top = v.unproject(0, 1, zW), bar = v.unproject(0, row, zW);
      const lft = v.unproject(-1, row, zW), rgt = v.unproject(1, row, zW);
      const m = (rgt.x - lft.x) * 0.03;
      decorBand(statics, L.decor, { x0: lft.x + m, x1: rgt.x - m, y0: bar.y + 0.1 * s, y1: top.y - 0.06 * s, z: zW, seed: sign + L.wall });
    }
    hangs.children.forEach((g) => g.scale.setScalar(s));
    barToCss();
    sync();
  };
  // Los enlaces invisibles siguen a la barra aunque la cámara se mueva con el scroll
  const barToCss = () => { const bp = v.project(new THREE.Vector3(0, 0, 0)); R.scene.style.setProperty('--bar', `${bp.y.toFixed(1)}px`); };
  v.onCamera = barToCss;

  const mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), mC = new THREE.Matrix4();
  const px = HX(100), py = HY(78.8);
  function sync() {
    const s = R.hw / 200;
    for (const h of R.hs) {
      const g = h.g3; if (!g) continue;
      const tw = (h.tw + h.spinOff) * DEG;
      g.root.scale.setScalar(s);
      g.root.position.set((h.x - v.W / 2) * 0.01, 0, h.z * 0.01);
      g.root.rotation.set(-h.ax * DEG, tw, -h.a * DEG, 'YZX');
      // La tela se tuerce (cizalla) y se estira con su peso desde el cuello
      mA.makeTranslation(px, py, 0);
      mB.makeShear(0, 0, -Math.tan(h.cl * DEG), 0, 0, 0);
      mC.makeScale(1, 1 + h.st, 1);
      g.body.matrix.copy(mA).multiply(mB).multiply(mC).multiply(mA.makeTranslation(-px, -py, 0));
      g.body.matrixWorldNeedsUpdate = true;
      if (g.hood) g.hood.rotation.set(Math.max(-6, h.hd.x) * DEG * 0.7, 0, -h.hd.r * DEG);
      g.strings.forEach((st, j) => { const a = h.ss[j] ? h.ss[j].a : 0; st.rotation.set(-Math.abs(a) * 0.25 * DEG, 0, -a * DEG); });
      if (g.scarf) {
        const sum = h.sg.reduce((n, x) => n + Math.abs(x.a), 0);
        if (sum > 0.02 || g._sum > 0.02) g.scarf(h.sg.map((x) => x.a));
        g._sum = sum;
      }
      if (g.tag) g.tag.rotation.set(0, -tw * 0.6, h.a * DEG * 0.7 + Math.sin(h.x * 0.05) * 0.04);
      if (g.sparks) twinkle(g.sparks, h.glow || 0);
    }
    for (const { h, sp } of fxLights) {
      const x = (h.x - v.W / 2) * 0.01;
      sp.position.x = x; sp.target.position.x = x; sp.target.position.z = h.z * 0.01;
      const gl = h.glow || 0;
      // Al encenderse parpadea como un foco de estadio
      const flick = gl > 0.04 && gl < 0.85 && !reduceMotion && Math.random() < 0.3 ? 0.25 : 1;
      sp.intensity = gl * (stage ? 7 : 9) * flick;
    }
  }
  v.sync = sync;
  const drop = (h) => { if (h.g3) { hangs.remove(h.g3.root); h.g3.dispose(); if (h.g3.sparks) h.g3.sparks.userData.dispose(); } };
  v.replace = (h) => { drop(h); make(h); h.g3.root.scale.setScalar(R.hw / 200); sync(); v.invalidate(); };
  v.own(() => R.hs.forEach(drop));
  v.resize();
  return v;
}

/* ---------- Destellos dorados (prendas destacadas con fx: 'gold') ---------- */

let SPARK = null;
function sparkTex() {
  if (SPARK) return SPARK;
  const c = canvas(64, 64), x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,248,220,1)'); g.addColorStop(0.18, 'rgba(255,214,120,.9)'); g.addColorStop(0.5, 'rgba(230,170,60,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = 'rgba(255,240,200,.9)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(32, 2); x.lineTo(32, 62); x.moveTo(2, 32); x.lineTo(62, 32); x.stroke();
  return (SPARK = toTexture(c));
}
function sparkles() {
  const g = new THREE.Group(), map = sparkTex();
  for (let i = 0; i < (LOW ? 10 : 18); i++) {
    const m = new THREE.SpriteMaterial({ map, color: 0xffd27a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    const sp = new THREE.Sprite(m);
    const a = Math.random() * Math.PI * 2, r = 0.25 + Math.random() * 0.45;
    sp.position.set(HX(100) + Math.cos(a) * r, HY(178) + Math.sin(a) * r * 1.15, 0.17 + Math.random() * 0.12);
    sp.userData = { ph: Math.random() * 6.28, sp: 2 + Math.random() * 3, base: 0.06 + Math.random() * 0.08 };
    g.add(sp);
  }
  g.userData.dispose = () => g.children.forEach((s) => s.material.dispose());
  return g;
}
function twinkle(g, on) {
  const t = performance.now() / 1000;
  g.visible = on > 0.02;
  if (!g.visible) return;
  for (const s of g.children) {
    const u = s.userData, k = reduceMotion ? 0.6 : Math.max(0, Math.sin(t * u.sp + u.ph)) ** 3;
    s.material.opacity = k * on;
    s.scale.setScalar(u.base * (0.5 + k));
  }
}

/* ---------- Balda (gorras y tazas) y peana de la ficha ---------- */

const CAP_KF = [[0, {}], [0.12, { y: -0.05, sx: 1.04, sy: 0.9 }], [0.45, { y: 0.95, ry: 200, rz: 12 }], [0.75, { y: 0.1, ry: 345, rz: -3 }], [0.86, { y: -0.03, ry: 360, sx: 1.04, sy: 0.93 }], [1, { ry: 360 }]];
const MUG_KF = [[0, {}], [0.22, { y: 0.16, rz: 6 }], [0.46, { sx: 1.04, sy: 0.94, rz: -2 }], [0.66, { y: 0.04, rz: 1 }], [1, {}]];
function keyframes(kf, t) {
  let i = 0; while (i < kf.length - 2 && t > kf[i + 1][0]) i++;
  const [t0, a] = kf[i], [t1, b] = kf[i + 1];
  let u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); u = 1 - (1 - u) ** 2;
  const g = (k, d) => (a[k] ?? d) + ((b[k] ?? d) - (a[k] ?? d)) * u;
  return { y: g('y', 0), ry: g('ry', 0), rz: g('rz', 0), sx: g('sx', 1), sy: g('sy', 1) };
}

// items: [{ el, p, color }]. stage = ficha de producto (un solo objeto sobre una peana)
const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };

// parked: los objetos esperan arriba y caen sobre la balda al llamar a api.enter()
export function shelfView(container, items, { stage = false, look = {}, parked = false } = {}) {
  const L = { wall: 'brick', parallax: 0, ...look };
  const v = new View(container, { fov: 30, bg: 0x2b2119, parallax: L.parallax });
  if (LOW) v.minDt = 1 / 30;
  const S = v.scene, statics = new THREE.Group(), props = new THREE.Group();
  S.add(statics, props);
  const q = stage ? 'hi' : 'mid';
  const state = items.map((it) => ({ ...it, hover: 0, hv: false, toss: null, hop: null, held: null, ry: 0, s: 0, vs: 0, t: 0, vt: 0, burst: 0, drop: parked && !reduceMotion ? 0 : null, hold: parked && !reduceMotion }));
  const build = (st) => {
    if (st.obj) { props.remove(st.obj.root); st.obj.root.userData.dispose(); }
    st.obj = st.p.type === 'cap' ? cap(st.p, st.color, q) : mug(st.p, st.color, q);
    props.add(st.obj.root);
  };
  state.forEach(build);
  let unit = 1;

  v.onResize = (W, H) => {
    clearGroup(statics);
    const host = container.getBoundingClientRect();
    const rects = state.map((st) => st.el.getBoundingClientRect());
    const rowPx = stage ? H * 0.66 : Math.max(...rects.map((r) => r.bottom)) - host.top;
    v.aim({ pitch: stage ? 20 : 21, rowY: 0, rowPx });
    unit = (stage ? Math.min(W * 0.55, 330) : rects[0].width) * 0.01;
    const wallZ = -(stage ? 2.4 : 1.0) * unit;
    buildRoom(v, { width: 80, wallZ, floorY: -(stage ? 0.9 : 8) * unit, wallH: 30 * unit, tile: (stage ? 6.5 : { brick: 4.6, tiles: 2.2, slats: 3, panel: 3, concrete: 6 }[L.wall]) * unit, floor: stage, wall: stage ? 'brick' : L.wall }, statics);
    storeLights(v, { target: new THREE.Vector3(0, 0.4 * unit, 0), from: new THREE.Vector3(1.4 * unit, 5 * unit, 4.2 * unit), spread: stage ? 0.55 : 0.75, intensity: 2.6 }, statics);
    const wt = woodTex('walnut');
    const wm = new THREE.MeshStandardMaterial({ map: wt.map, normalMap: wt.nrm, roughness: 0.55 });
    if (stage) {
      // Peana de madera
      const pl = box(1.9 * unit, 0.9 * unit, 1.4 * unit, wm, 0, -0.45 * unit, 0, statics);
      pl.material = wm;
    } else {
      const len = W * 0.01 + 3, depth = -wallZ + 1.1 * unit, th = 0.1 * unit;
      box(len, th, depth, wm, 0, -th / 2, wallZ + depth / 2, statics);
      // Escuadras de hierro
      const M = mats();
      for (const x of [-W * 0.004, W * 0.004]) {
        box(0.05 * unit, 0.7 * unit, 0.05 * unit, M.iron, x, -0.35 * unit - th, wallZ + 0.03 * unit, statics);
        const br = box(0.05 * unit, 0.05 * unit, depth * 0.85, M.iron, x, -th - 0.03 * unit, wallZ + depth * 0.42, statics);
        const diag = box(0.04 * unit, 0.04 * unit, 0.95 * unit, M.iron, x, -0.36 * unit, wallZ + 0.3 * unit, statics);
        diag.rotation.x = -0.72; void br;
      }
    }
    state.forEach((st, i) => {
      const r = rects[i];
      st.x = stage ? 0 : (r.left + r.width / 2 - host.left - W / 2) * 0.01;
      st.size = stage ? unit : r.width * 0.01;
    });
    if (!stage && L.decor) {
      // Cuadros y banderines en la pared, encima de los objetos
      const zW = wallZ + 0.02 * unit, row = 1 - (2 * (Math.min(...rects.map((r) => r.top)) - host.top - 8)) / H;
      const top = v.unproject(0, 1, zW), low = v.unproject(0, row, zW), lft = v.unproject(-1, row, zW), rgt = v.unproject(1, row, zW);
      const m = (rgt.x - lft.x) * 0.03;
      decorBand(statics, L.decor, { x0: lft.x + m, x1: rgt.x - m, y0: low.y, y1: top.y - 0.05 * unit, z: zW, seed: L.wall });
      // Trofeos en los extremos de la balda, si queda sitio
      const ends = L.decor.ends || [];
      const xl = Math.min(...state.map((st) => st.x - st.size / 2)), xr = Math.max(...state.map((st) => st.x + st.size / 2)), lim = W * 0.005;
      ends.forEach((spec, i) => {
        const [kind, metal] = spec.split('.'), h = unit * (kind === 'ball' ? 0.7 : 1.25);
        const x = i ? xr + unit * 0.55 : xl - unit * 0.55;
        if (Math.abs(x) + unit * 0.35 > lim) return;
        const t = trophy(kind, metal, h); t.position.set(x, 0, wallZ * 0.55); t.rotation.y = i ? -0.4 : 0.4; statics.add(t);
      });
    }
    place(0);
  };

  function place(time) {
    for (const st of state) {
      const o = st.obj, isCap = st.p.type === 'cap';
      const k = (st.size / (isCap ? 2.3 : 2.75));
      o.root.scale.setScalar(k);
      o.root.position.set(st.x - (isCap ? 0 : 0.2 * k), 0, isCap ? -0.35 * k : 0);
      let y = 0, ry = 0, rz = 0, rx = 0, sx = 1, sy = 1;
      const hh = isCap ? 0.95 : 2.1;
      if (isCap) {
        ry = st.held !== null ? st.held : (reduceMotion ? 0 : 24 * Math.sin((time / 12) * Math.PI * 2)) + st.ry;
        rx = -6; y += 0.06 + st.hover * 0.1; rz -= st.hover * 5;
        if (st.toss !== null) { const a = keyframes(CAP_KF, st.toss); y += a.y * hh * 1.6; ry += a.ry; rz += a.rz; sx = a.sx; sy = a.sy; }
        if (!stage) ry -= 18;
      } else {
        y += st.hover * 0.08 * hh; ry = stage ? -16 : -10;
        if (st.hop !== null) { const a = keyframes(MUG_KF, st.hop); y += a.y * hh; rz += a.rz; sx = a.sx; sy = a.sy; }
        o.stir.rotation.y = -st.s * DEG;
        o.slosh.rotation.set(st.t * 0.002, 0, st.t * 0.0035);
        o.slosh.position.y = 1.72 - Math.abs(st.t) * 0.0006;
        steamStep(o, time, st.burst > 0 || st.hv ? 1.9 : 1, reduceMotion);
      }
      if (st.drop !== null) y += (1 - bounce(Math.min(1, Math.max(0, st.drop)))) * hh * 3.2;
      o.body.position.y = y;
      o.body.rotation.set(rx * DEG, ry * DEG, rz * DEG);
      o.body.scale.set(sx, sy, sx);
    }
  }

  v.tick = (dt, time) => {
    let busy = false;
    for (const st of state) {
      const tgt = st.hv ? 1 : 0;
      st.hover += (tgt - st.hover) * (1 - Math.exp(-dt * 9));
      if (Math.abs(tgt - st.hover) > 0.002) busy = true;
      if (st.toss !== null) { st.toss += dt / 1.1; if (st.toss >= 1) st.toss = null; busy = true; }
      if (st.hop !== null) { st.hop += dt / 0.75; if (st.hop >= 1) st.hop = null; busy = true; }
      if (st.burst > 0) st.burst -= dt;
      if (st.drop !== null && !st.hold) { st.drop += dt / 0.95; if (st.drop >= 1) st.drop = null; busy = true; }
      if (st.p.type === 'mug') {
        st.vs *= Math.exp(-1.8 * dt); st.s += st.vs * dt;
        st.vt += (-70 * st.t - 3.6 * st.vt) * dt; st.t += st.vt * dt;
        if (!reduceMotion) busy = true; // el vapor no para
      } else if (!reduceMotion) busy = true; // la gorra gira despacio
    }
    place(time);
    return busy;
  };

  v.api = {
    enter() { state.forEach((st, i) => { if (st.hold) { st.hold = false; st.drop = -i * 0.18; } }); v.invalidate(); },
    hover(i, on) { state[i].hv = on; if (on && state[i].p.type === 'mug') this.kick(i, 180, 10); v.invalidate(); },
    play(i) {
      if (reduceMotion) return;
      const st = state[i];
      if (st.p.type === 'cap') st.toss = 0;
      else { st.hop = 0; st.burst = 1.8; this.kick(i, 1100, (Math.random() < 0.5 ? -1 : 1) * 30); }
      v.invalidate();
    },
    kick(i, spin, tilt) { if (reduceMotion) return; const st = state[i]; st.vs += spin; st.vt += tilt; v.invalidate(); },
    hold(i, deg) { state[i].held = deg; v.invalidate(); },
    recolor(i, color) { state[i].color = color; build(state[i]); place(v.time); v.invalidate(); },
  };
  v.resize();
  return v;
}
