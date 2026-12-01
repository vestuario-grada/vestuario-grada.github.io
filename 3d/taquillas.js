/* =========================================================
   INICIO: MUEBLE DE TAQUILLAS EN 3D
   Mueble de roble con huecos, puertas de chapa verde con
   rejillas, número de latón, placa con el nombre, tirador,
   cerradura y bisagras. Dentro, la ropa colgada o la balda.
   Los <a class="cubby"> del HTML siguen encima (invisibles)
   para el ratón, el teclado y los lectores de pantalla.
   ========================================================= */
import { THREE, LOW, View, buildRoom, storeLights, clearGroup, reduceMotion } from './motor.js';
import { garment } from './prendas.js';
import { cap, mug } from './objetos.js';
import { trophy, ball } from './decoracion.js';
import { woodTex, paintNormal, plateTexture, brassTexture, canvas, toTexture, heightToNormal } from './texturas.js';

const DEG = Math.PI / 180;

function doorCanvas(aspect) {
  const W = 512, H = Math.round(512 * aspect);
  const col = canvas(W, H), c = col.getContext('2d'), hc = canvas(W, H), h = hc.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
  h.fillStyle = '#888'; h.fillRect(0, 0, W, H);
  // Canto doblado de la chapa
  for (let i = 0; i < 14; i++) { const v = 136 + i * 6; h.strokeStyle = `rgb(${v},${v},${v})`; h.lineWidth = 2; h.strokeRect(i, i, W - i * 2, H - i * 2); }
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.strokeRect(13, 13, W - 26, H - 26);
  // Panel embutido
  h.fillStyle = '#7a7a7a'; h.fillRect(40, 40, W - 80, H - 80);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; c.strokeRect(40, 40, W - 80, H - 80);
  // Rejillas de ventilación troqueladas
  const vx = W * 0.24, vw = W * 0.52, vy = H * 0.24, gap = H * 0.042;
  for (let i = 0; i < 5; i++) {
    const y = vy + i * gap, sh = H * 0.022;
    c.fillStyle = '#0b0b0a'; c.beginPath(); c.roundRect(vx, y, vw, sh, sh / 2); c.fill();
    const g = c.createLinearGradient(0, y + sh * 0.4, 0, y + sh * 1.5);
    g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(0.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(vx, y + sh * 0.6, vw, sh);
    h.fillStyle = '#000'; h.beginPath(); h.roundRect(vx, y, vw, sh, sh / 2); h.fill();
    h.fillStyle = '#fff'; h.fillRect(vx + 4, y + sh * 0.95, vw - 8, sh * 0.5);
  }
  // Arañazos y desgaste
  for (let i = 0; i < 70; i++) {
    c.strokeStyle = `rgba(255,255,255,${Math.random() * 0.12})`; c.lineWidth = 1;
    const x = Math.random() * W, y = Math.random() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 10); c.stroke();
  }
  return { map: toTexture(col), nrm: toTexture(heightToNormal(hc, 3), { srgb: false }) };
}

function glowCanvas() {
  const c = canvas(64, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#ffcf8a'); g.addColorStop(0.35, '#a56a32'); g.addColorStop(1, '#1d1108');
  x.fillStyle = g; x.fillRect(0, 0, 64, 256);
  return toTexture(c);
}

// cubbies: [{ el, cat, items: [producto…] }]
export function homeView(el, cubbies, { colorOf, isTouch = false }) {
  const v = new View(el, { fov: 30, bg: 0x2b2119 });
  const S = v.scene, statics = new THREE.Group(), minis = new THREE.Group();
  S.add(statics, minis);
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe4e4e2, metalness: 1, roughness: 0.15 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xe9c67e, metalness: 0.85, roughness: 0.28 });
  v.own(chrome, brass);
  const ANG = { closed: 0, peek: isTouch ? -48 : -28, open: -104, go: isTouch ? -118 : -112 };
  const cells = cubbies.map((c) => ({ ...c, state: 'closed', ang: 0, glow: 0, sway: 0, door: null, back: null, objs: [] }));
  const lamp = new THREE.PointLight(0xffc280, 0, 6, 1.6); S.add(lamp);
  let look = { x: 0, y: 0, tx: 0, ty: 0 }, hovered = null;

  // Miniaturas de dentro (se crean una vez y luego solo se colocan)
  cells.forEach((cell) => {
    cell.objs = cell.items.map((p, j) => {
      const c = colorOf(p, (cell.colors && cell.colors[j]) || p.colors[0]);
      if (p.type === 'cap') { const o = cap(p, c, 'lo'); minis.add(o.root); return { p, o, dispose: () => o.root.userData.dispose() }; }
      if (p.type === 'mug') { const o = mug(p, c, 'lo'); o.steam.forEach((s) => { s.visible = false; }); minis.add(o.root); return { p, o, dispose: () => o.root.userData.dispose() }; }
      const g = garment(p, c, 'lo', { opt: (cell.opts && cell.opts[j]) || {} }); minis.add(g.root); return { p, g, dispose: g.dispose };
    });
  });
  v.own(() => cells.forEach((c) => c.objs.forEach((o) => o.dispose())));

  v.onResize = (W, H) => {
    clearGroup(statics);
    v.aim({ pitch: 0, rowY: 0 });
    const host = el.getBoundingClientRect();
    const R = cells.map((c) => { const r = c.el.getBoundingClientRect(); return { x0: (r.left - host.left - W / 2) * 0.01, x1: (r.right - host.left - W / 2) * 0.01, y0: (H / 2 - (r.top - host.top)) * 0.01, y1: (H / 2 - (r.bottom - host.top)) * 0.01 }; });
    const gx0 = Math.min(...R.map((r) => r.x0)), gx1 = Math.max(...R.map((r) => r.x1));
    const gyT = Math.max(...R.map((r) => r.y0)), gyB = Math.min(...R.map((r) => r.y1));
    const cw = R[0].x1 - R[0].x0, ch = R[0].y0 - R[0].y1, D = cw * 0.5, fw = Math.max(0.09, cw * 0.035);
    const oak = woodTex('oak'), dark = woodTex('dark');
    const oakM = LOW ? new THREE.MeshStandardMaterial({ map: oak.map, normalMap: oak.nrm, roughness: 0.55 })
      : new THREE.MeshPhysicalMaterial({ map: oak.map, normalMap: oak.nrm, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.35 });
    const darkM = new THREE.MeshStandardMaterial({ map: dark.map, normalMap: dark.nrm, roughness: 0.8 });
    const B = (w, h, d, m, x, y, z, par = statics) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
    const crownH = 0.62, baseH = 0.36;
    // Estructura: tablas verticales y horizontales (sus cantos son las paredes de cada hueco)
    const xs = [...new Set(R.map((r) => r.x0.toFixed(3)))].map(Number).sort((a, b) => a - b).concat(gx1);
    const ys = [...new Set(R.map((r) => r.y0.toFixed(3)))].map(Number).sort((a, b) => b - a).concat(gyB);
    xs.forEach((x, i) => { const outer = i === 0 || i === xs.length - 1, w = outer ? fw * 1.6 : fw; B(w, gyT - gyB + fw, D, oakM, x + (i === 0 ? -w / 2 + fw / 2 : i === xs.length - 1 ? w / 2 - fw / 2 : 0), (gyT + gyB) / 2, -D / 2); });
    ys.forEach((y) => B(gx1 - gx0 + fw * 2.2, fw, D, oakM, (gx0 + gx1) / 2, y, -D / 2));
    B(gx1 - gx0 + fw * 2, gyT - gyB + fw, 0.04, darkM, (gx0 + gx1) / 2, (gyT + gyB) / 2, -D - 0.02);
    // Corona con cartel de latón y zócalo
    const cx = (gx0 + gx1) / 2, tw = gx1 - gx0 + fw * 2.6;
    B(tw, crownH, D + 0.14, oakM, cx, gyT + fw / 2 + crownH / 2, -D / 2 + 0.07);
    B(tw + 0.12, 0.07, D + 0.24, oakM, cx, gyT + fw / 2 + crownH + 0.035, -D / 2 + 0.08);
    B(tw + 0.04, 0.05, D + 0.18, oakM, cx, gyT + fw / 2 + 0.03, -D / 2 + 0.09);
    const signT = brassTexture('TAQUILLAS', 512, 96, 64); signT.userData = {};
    const sign = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.6, tw * 0.4), crownH * 0.48, 0.02), [brass, brass, brass, brass, new THREE.MeshStandardMaterial({ map: signT, metalness: 0.55, roughness: 0.3, envMapIntensity: 1.6 }), brass]);
    sign.position.set(cx, gyT + fw / 2 + crownH / 2, 0.15); sign.castShadow = true; sign.userData.dispose = () => signT.dispose(); statics.add(sign);
    B(tw - 0.1, baseH, D - 0.06, darkM, cx, gyB - fw / 2 - baseH / 2, -D / 2 - 0.03);
    // Trofeos y balón encima del mueble
    const ty = gyT + fw / 2 + crownH + 0.07, tz = -D / 2 + 0.05;
    const tL = trophy('cup', 'gold', 0.52); tL.position.set(gx0 + 0.32, ty, tz); tL.rotation.y = 0.4; statics.add(tL);
    const tR = trophy('tall', 'silver', 0.6); tR.position.set(gx1 - 0.3, ty, tz); statics.add(tR);
    const bl = ball(0.11); bl.position.set(gx1 - 0.66, ty + 0.11, tz + 0.06); statics.add(bl);
    // Si la rejilla deja un hueco (móvil: 5 taquillas en 2 columnas), ahí va la copa grande
    const cols = xs.length - 1, rows = ys.length - 1;
    if (cells.length < cols * rows) {
      const hx0 = xs[cols - 1] + fw / 2, hx1 = gx1 - fw / 2, hy = gyB + fw / 2, hh = ys[rows - 1] - gyB - fw;
      const big = trophy('big', 'gold', hh * 0.62); big.position.set((hx0 + hx1) / 2 - (hx1 - hx0) * 0.12, hy, -D * 0.55); big.rotation.y = 0.3; statics.add(big);
      const b2 = ball(hh * 0.11); b2.position.set((hx0 + hx1) / 2 + (hx1 - hx0) * 0.3, hy + hh * 0.11, -D * 0.4); statics.add(b2);
    }
    const floorY = gyB - fw / 2 - baseH;
    buildRoom(v, { width: 60, wallZ: -D - 0.5, floorY, wallH: 30, tile: cw * 1.9 }, statics);
    storeLights(v, { target: new THREE.Vector3(cx, (gyT + gyB) / 2, 0), from: new THREE.Vector3(cx + 2.5, gyT + 6, 9), spread: 0.55, intensity: 2.3 }, statics);

    // Puertas y fondos iluminados
    const dt = doorCanvas(ch / cw), glow = glowCanvas(), pn = paintNormal();
    const paint = LOW ? new THREE.MeshStandardMaterial({ color: 0x2a7350, map: dt.map, normalMap: dt.nrm, roughness: 0.45, metalness: 0.3 })
      : new THREE.MeshPhysicalMaterial({ color: 0x2a7350, map: dt.map, normalMap: dt.nrm, roughness: 0.42, metalness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.4 });
    const paintBack = new THREE.MeshStandardMaterial({ color: 0x1b4a33, roughness: 0.55, metalness: 0.3, normalMap: pn });
    const holder = { dispose() { dt.map.dispose(); dt.nrm.dispose(); glow.dispose(); } };
    statics.userData.dispose = () => holder.dispose();
    cells.forEach((cell, i) => {
      const r = R[i], dx0 = r.x0 + fw / 2 + 0.008, dx1 = r.x1 - fw / 2 - 0.008, dy0 = r.y0 - fw / 2 - 0.008, dy1 = r.y1 + fw / 2 + 0.008;
      const dw = dx1 - dx0, dh = dy0 - dy1, th = 0.03, my = (dy0 + dy1) / 2;
      // Fondo con luz cálida que se enciende al abrir
      const back = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshStandardMaterial({ map: dark.map, roughness: 0.85, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: 0.12 }));
      back.position.set((dx0 + dx1) / 2, my, -D + 0.012); back.receiveShadow = true; statics.add(back); cell.back = back;
      cell.center = new THREE.Vector3((dx0 + dx1) / 2, my, -D * 0.35);
      const pivot = new THREE.Group(); pivot.position.set(dx0, my, 0.004 + th / 2); statics.add(pivot);
      const door = new THREE.Group(); pivot.add(door);
      B(dw, dh, th, [paint, paint, paint, paint, paint, paintBack], dw / 2, 0, 0, door).material = [paintBack, paintBack, paintBack, paintBack, paint, paintBack];
      const zf = th / 2;
      // Número de latón con dos remaches
      const nT = brassTexture(String(i + 1).padStart(2, '0'), 256, 128, 92);
      const numM = new THREE.MeshStandardMaterial({ map: nT, metalness: 0.55, roughness: 0.32, envMapIntensity: 1.6 });
      const num = B(dw * 0.26, dw * 0.13, 0.008, [brass, brass, brass, brass, numM, brass], dw / 2, dh * 0.36, zf + 0.004, door);
      num.userData.dispose = () => nT.dispose();
      for (const sx of [-1, 1]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), brass); rv.position.set(dw / 2 + sx * dw * 0.11, dh * 0.36, zf + 0.009); door.add(rv); }
      // Portaetiquetas cromado con la placa del nombre
      const pw = dw * 0.76, ph = pw * 0.39;
      B(pw + 0.03, ph + 0.03, 0.006, chrome, dw / 2, -dh * 0.27, zf + 0.003, door);
      const pT = plateTexture(cell.cat.name, cell.sub || `${cell.count} diseños`);
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: pT, roughness: 0.35 }));
      plate.position.set(dw / 2, -dh * 0.27, zf + 0.0075); plate.userData.dispose = () => pT.dispose(); door.add(plate);
      for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
        const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 10), chrome);
        sc.rotation.x = Math.PI / 2; sc.position.set(dw / 2 + sx * (pw / 2 + 0.006), -dh * 0.27 + sy * (ph / 2 + 0.006), zf + 0.008); door.add(sc);
      }
      // Tirador, cerradura y bisagras
      const hx = dw * 0.88, hh = dh * 0.2;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, hh, 14), chrome); bar.position.set(hx, 0.02, zf + 0.045); bar.castShadow = true; door.add(bar);
      for (const sy of [-1, 1]) { const so = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.045, 10), chrome); so.rotation.x = Math.PI / 2; so.position.set(hx, 0.02 + sy * hh * 0.42, zf + 0.022); so.castShadow = true; door.add(so); }
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 18), chrome); lock.rotation.x = Math.PI / 2; lock.position.set(hx, -hh * 0.75, zf + 0.006); door.add(lock);
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.02, 0.004), new THREE.MeshBasicMaterial({ color: 0x111111 })); key.position.set(hx, -hh * 0.75, zf + 0.013); door.add(key);
      for (const sy of [-1, 1]) { const hg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, dh * 0.12, 12), chrome); hg.position.set(-0.004, sy * dh * 0.36, 0); hg.castShadow = true; door.add(hg); }
      // Percha en la cara interior de la puerta
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 14, Math.PI), chrome); hook.rotation.z = Math.PI; hook.position.set(dw / 2, dh * 0.32, -th / 2 - 0.02); door.add(hook);
      cell.door = pivot; pivot.rotation.y = cell.ang * DEG;

      // Contenido: barra con perchas de lado, o balda con dos objetos
      const inner = new THREE.Group(); statics.add(inner);
      const iw = dw, zc = -D * 0.5;
      const hangs = cell.objs.some((o) => o.g);
      if (hangs) {
        const by = dy0 - dh * 0.12;
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, iw + fw, 14), chrome); rail.rotation.z = Math.PI / 2; rail.position.set((dx0 + dx1) / 2, by, zc); rail.castShadow = true; inner.add(rail);
        const k = (iw * 0.44) / 2;
        cell.objs.forEach((o, j) => {
          o.base = { x: (dx0 + dx1) / 2 + (j - (cell.objs.length - 1) / 2) * iw * 0.2, y: by, z: zc, k, ry: -66 + (j - 1) * 4 };
        });
      } else {
        const sy = dy1 + dh * 0.16;
        const plank = B(iw + fw, 0.04, D * 0.9, oakM, (dx0 + dx1) / 2, sy - 0.02, -D * 0.5, inner);
        void plank;
        cell.objs.forEach((o, j) => {
          const w = iw * 0.38;
          o.base = { x: (dx0 + dx1) / 2 + (j - 0.5) * iw * 0.44, y: sy, z: -D * 0.45, k: w / (o.p.type === 'cap' ? 2.3 : 2.75), ry: o.p.type === 'cap' ? -20 + j * 30 : -25 };
        });
      }
    });
    place(v.time);
  };

  function place(time) {
    cells.forEach((cell) => {
      if (cell.door) cell.door.rotation.y = cell.ang * DEG;
      if (cell.back) cell.back.material.emissiveIntensity = 0.12 + cell.glow * 1.1;
      cell.objs.forEach((o, j) => {
        const b = o.base; if (!b) return;
        const sway = reduceMotion ? 0 : cell.sway * Math.sin(time * 2.86 + j * 1.4);
        if (o.g) {
          o.g.root.scale.setScalar(b.k);
          o.g.root.position.set(b.x, b.y, b.z);
          o.g.root.rotation.set(0, (b.ry + sway * 3) * DEG, -sway * 3 * DEG, 'YZX');
        } else {
          o.o.root.scale.setScalar(b.k);
          o.o.root.position.set(b.x - (o.p.type === 'mug' ? 0.2 * b.k : 0), b.y + cell.sway * 0.05 * (j ? 1 : 0.6), b.z);
          o.o.root.rotation.set(0, b.ry * DEG, (j ? 4 : 0) * cell.sway * DEG);
        }
      });
    });
    if (hovered && hovered.center) { lamp.position.copy(hovered.center); }
    lamp.intensity = hovered ? hovered.glow * 1.6 : Math.max(0, lamp.intensity - 0.1);
    v.camera.position.x = look.x * 0.5; v.camera.position.y = look.y * 0.3;
    v.camera.lookAt(0, 0, 0);
  }

  v.tick = (dt, time) => {
    let busy = false;
    cells.forEach((cell) => {
      const tgt = ANG[cell.state], k = cell.state === 'go' ? 10 : 6.5;
      cell.ang += (tgt - cell.ang) * (1 - Math.exp(-dt * k));
      if (Math.abs(tgt - cell.ang) > 0.05) busy = true;
      const open = cell.state === 'open' || cell.state === 'go';
      const gt = open ? 1 : 0;
      cell.glow += (gt - cell.glow) * (1 - Math.exp(-dt * 5));
      cell.sway += (gt - cell.sway) * (1 - Math.exp(-dt * 3));
      if (Math.abs(gt - cell.glow) > 0.005 || cell.sway > 0.01) busy = true;
    });
    look.x += (look.tx - look.x) * (1 - Math.exp(-dt * 5));
    look.y += (look.ty - look.y) * (1 - Math.exp(-dt * 5));
    if (Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.002) busy = true;
    if (lamp.intensity > 0.01 && !hovered) busy = true;
    if (reduceMotion) cells.forEach((c) => { c.ang = ANG[c.state]; });
    place(time);
    return busy && !reduceMotion;
  };

  v.api = {
    state(i, s) {
      const cell = cells[i];
      if (cell.state === 'go') return;
      cell.state = s === 'leave' ? (cell.peeked ? 'peek' : 'closed') : s;
      if (s === 'peek') cell.peeked = true;
      hovered = cells.find((c) => c.state === 'open' || c.state === 'go') || null;
      if (reduceMotion) v.tick(0, v.time);
      v.invalidate();
    },
    look(x, y) { look.tx = x; look.ty = y; v.invalidate(); },
  };
  v.resize();
  return v;
}
