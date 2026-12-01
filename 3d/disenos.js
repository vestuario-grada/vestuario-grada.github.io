/* =========================================================
   CARTELES DE LOS CUADROS (canvas 2D, sin Three.js)
   Ilustraciones de la decoración de la tienda: siluetas
   genéricas, sin caras, escudos ni nombres. Los estampados de
   la ropa se archivaron el 2026-11-24 (archivo/).
   ========================================================= */

export const GOLD = '#d9b04c';
const RED = '#c8102e';
const YELLOW = '#f2c200';
const DISPLAY = 'Anton, Impact, sans-serif';
const SERIF = '"Playfair Display", Georgia, serif';
const SANS = 'Inter, system-ui, sans-serif';
const TAU = Math.PI * 2;

/* ---------- Herramientas ---------- */

// Texto con tamaño máximo, ancho máximo y espaciado entre letras
function text(ctx, str, x, y, { size = 10, font = DISPLAY, weight = '', style = '', color = '#000', spacing = 0, maxW = 0 } = {}) {
  ctx.save();
  let s = size;
  const set = () => { ctx.font = `${style} ${weight} ${s}px ${font}`.trim(); };
  const width = () => ctx.measureText(str).width + spacing * (str.length - 1);
  set();
  if (maxW) while (s > 2 && width() > maxW) { s -= 0.25; set(); }
  ctx.fillStyle = color;
  if (!spacing) { ctx.textAlign = 'center'; ctx.fillText(str, x, y); }
  else {
    let cx = x - width() / 2;
    ctx.textAlign = 'left';
    for (const ch of str) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + spacing; }
  }
  ctx.restore();
  return s;
}

// Semitono: puntos en una rejilla girada; density(x, y) devuelve de 0 a 1
export function halftone(ctx, density, x0, y0, w, h, { cell = 2.5, angle = 45, color = '#000' } = {}) {
  const a = (angle * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  const cx = x0 + w / 2, cy = y0 + h / 2, R = Math.hypot(w, h) / 2 + cell;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let v = -R; v <= R; v += cell) for (let u = -R; u <= R; u += cell) {
    const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
    if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) continue;
    const d = Math.min(1, density(x, y));
    if (d < 0.04) continue;
    const r = cell * 0.56 * Math.sqrt(d);
    ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
  }
  ctx.fill();
  ctx.restore();
}
const radial = (cx, cy, r, p = 1) => (x, y) => Math.max(0, 1 - Math.hypot(x - cx, y - cy) / r) ** p;

// Figura de pictograma: cabeza y extremidades de trazo grueso, con un halo del color de la prenda
function figure(ctx, { head, limbs, w = 5 }, ink, halo, haloW = 3.2) {
  const draw = (color, extra) => {
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = w + extra;
    for (const pts of limbs) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(head[0], head[1], head[2] + extra / 2, 0, TAU); ctx.fill();
  };
  if (halo) draw(halo, haloW * 2);
  draw(ink, 0);
}
// Silueta rellena (Path2D) con halo
function solid(ctx, path, ink, halo, haloW = 2.6) {
  ctx.save();
  if (halo) { ctx.strokeStyle = halo; ctx.lineWidth = haloW * 2; ctx.lineJoin = 'round'; ctx.stroke(path); }
  ctx.fillStyle = ink; ctx.fill(path);
  ctx.restore();
}
function line(ctx, d, color, w, cap = 'round') {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = cap; ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(d)); ctx.restore();
}
function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
function star(ctx, x, y, r, color) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// Balón dorado (un balón de fútbol pintado de oro, genérico)
function goldBall(ctx, x, y, r, halo) {
  if (halo) { ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r + 1.3, 0, TAU); ctx.fill(); }
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#fff4c8'); g.addColorStop(0.45, '#e2b64c'); g.addColorStop(1, '#7d5a16');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(90,60,10,.55)';
  poly(ctx, Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * TAU) / 5; return [x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36]; })); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,10,.5)'; ctx.lineWidth = r * 0.08;
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36); ctx.lineTo(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.13, -0.6, 0, TAU); ctx.fill();
}
// Número grande en Anton con su alto real (devuelve el tamaño de letra usado)
function numSize(ctx, str, height) {
  ctx.font = `100px ${DISPLAY}`;
  const m = ctx.measureText(str), h = (m.actualBoundingBoxAscent || 88) + (m.actualBoundingBoxDescent || 0);
  return (100 * height) / h;
}

/* ---------- Carteles de los cuadros: momentos inolvidables (ilustrados) ---------- */

const POSTERS = {
  chilena: { bg: '#e9dcc0', ink: '#1f3a2c', acc: '#c9a45c', title: 'LA CHILENA', cap: 'MINUTO 89 · AÚN SE RECUERDA', draw(ctx, P) {
    halftone(ctx, radial(50, 46, 34, 0.9), 8, 10, 84, 76, { color: P.acc, cell: 2.6 });
    ctx.fillStyle = P.ink; ctx.fillRect(8, 86, 84, 1.4);
    figure(ctx, { head: [35, 61, 4.4], w: 4.2, limbs: [
      [[40, 58], [54, 50]], [[54, 50], [52, 38], [47, 26]], [[54, 50], [64, 47], [71, 53]],
      [[41.5, 57], [34, 51], [28, 55]], [[41.5, 57.5], [46, 66], [41, 73]],
    ] }, P.ink, P.bg, 1.4);
    ballIcon(ctx, 43, 19, 4, P);
    line(ctx, 'M50 17 L60 13 M50 21 L61 19', P.ink, 0.8);
  } },
  remontada: { bg: '#1d1d1b', ink: '#f2ece0', acc: '#f0a52a', title: 'LA REMONTADA', cap: 'DEL 0-2 AL DELIRIO', draw(ctx, P) {
    halftone(ctx, radial(50, 8, 48, 1.2), 6, 6, 88, 80, { color: P.ink, cell: 2.6 });
    ctx.fillStyle = '#0d0d0c'; ctx.fillRect(14, 30, 72, 44); ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2; ctx.strokeRect(14, 30, 72, 44);
    text(ctx, 'MINUTO 93', 50, 26, { font: SANS, weight: 800, size: 5, spacing: 1.2, color: P.acc });
    text(ctx, '3-2', 50, 68, { size: 34, color: P.acc, spacing: 2 });
    ctx.fillStyle = '#0d0d0c';
    for (let x = 15; x < 86; x += 1.8) ctx.fillRect(x, 31, 0.5, 42);
    for (let y = 31; y < 74; y += 1.8) ctx.fillRect(15, y, 70, 0.5);
  } },
  olimpico: { bg: '#efe6d2', ink: '#6e1f2a', acc: '#1f5f3f', title: 'GOL OLÍMPICO', cap: 'DIRECTO DESDE EL CÓRNER', draw(ctx, P) {
    halftone(ctx, (x, y) => 0.35 + 0.3 * Math.sin(y * 0.5) ** 2, 8, 60, 84, 28, { color: P.acc, cell: 2.4, angle: 0 });
    line(ctx, 'M8 88 A12 12 0 0 1 20 76', P.ink, 1.1);
    line(ctx, 'M12 87 L12 56', P.ink, 1.2);
    ctx.fillStyle = P.acc; poly(ctx, [[12, 56], [26, 60], [12, 64]]); ctx.fill();
    line(ctx, 'M64 74 L64 44 L92 44 L92 74', P.ink, 1.6);
    ctx.save(); ctx.globalAlpha = 0.35; for (let x = 66; x < 92; x += 3) line(ctx, `M${x} 45 L${x} 74`, P.ink, 0.5); ctx.restore();
    ctx.save(); ctx.setLineDash([1.8, 2]); line(ctx, 'M16 82 Q34 18 74 56', P.ink, 1.1); ctx.restore();
    ballIcon(ctx, 74, 56, 3.6, P);
  } },
  parada: { bg: '#1f2a44', ink: '#f2ece0', acc: '#e3c27f', title: 'LA PARADA', cap: 'UNA MANO CONTRA TODO EL ESTADIO', draw(ctx, P) {
    line(ctx, 'M8 22 L92 22 M10 22 L10 86 M90 22 L90 86', P.ink, 1.6);
    halftone(ctx, () => 0.18, 11, 23, 78, 63, { color: P.ink, cell: 3, angle: 0 });
    figure(ctx, { head: [56, 45, 4.4], w: 4.4, limbs: [
      [[30, 58], [52, 48]], [[51, 47], [63, 38], [73, 31]], [[50, 49], [62, 44], [72, 40]],
      [[31, 58], [20, 61], [12, 67]], [[31, 58], [22, 67], [16, 74]],
    ] }, P.ink, P.bg, 1.4);
    for (const [x, y] of [[74, 30.5], [73, 40]]) { ctx.fillStyle = P.acc; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill(); }
    ballIcon(ctx, 80, 25, 4, P);
  } },
  ultimo: { bg: '#b3262d', ink: '#f4f1ea', acc: '#1d1d1b', title: 'ÚLTIMO MINUTO', cap: 'CUANDO YA NADIE CREÍA', draw(ctx, P) {
    ctx.fillStyle = P.acc; ctx.fillRect(18, 14, 64, 30);
    text(ctx, '90+4', 50, 39.5, { size: 23, color: P.ink, spacing: 1.2 });
    ctx.save(); ctx.globalAlpha = 0.7;
    for (let i = 0; i < 12; i++) line(ctx, `M${10 + i * 7} 52 Q${14 + i * 7} 72 ${10 + i * 7} 88`, P.ink, 0.6);
    for (let j = 0; j < 6; j++) line(ctx, `M10 ${54 + j * 6.4} Q50 ${62 + j * 6.4} 90 ${54 + j * 6.4}`, P.ink, 0.6);
    ctx.restore();
    ballIcon(ctx, 58, 75, 5.5, { ...P, bg: P.ink, ink: P.acc });
  } },
  noche: { bg: '#14213d', ink: '#f2ece0', acc: '#f2c200', title: 'NOCHE DE COPA', cap: 'BAJO LOS FOCOS, OTRO PARTIDO', draw(ctx, P) {
    for (const x of [20, 80]) {
      line(ctx, `M${x} 26 L${x} 88`, P.ink, 1.4);
      for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { ctx.fillStyle = P.acc; ctx.fillRect(x - 7 + k * 5, 12 + r * 5, 4, 3.6); }
      halftone(ctx, (px, py) => Math.max(0, 1 - Math.abs(px - x + (py - 22) * (x < 50 ? -0.55 : 0.55)) / ((py - 18) * 0.35 + 1)) * Math.max(0, 1 - (py - 22) / 70), 6, 22, 88, 66, { color: P.acc, cell: 2.2 });
    }
    ctx.fillStyle = P.ink;
    for (let x = 9; x < 92; x += 3.2) { ctx.beginPath(); ctx.arc(x, 84 + Math.sin(x) * 0.8, 1.3, 0, TAU); ctx.fill(); }
  } },
  campeones: { bg: '#e6d8bb', ink: '#1d1d1b', acc: '#c9a45c', title: 'CAMPEONES', cap: 'LA COPA SUBE, EL ESTADIO TIEMBLA', draw(ctx, P) {
    const r = (s) => { let v = s; return () => ((v = (v * 16807) % 2147483647) / 2147483647); };
    const rnd = r(11);
    for (let i = 0; i < 40; i++) { ctx.save(); ctx.translate(10 + rnd() * 80, 8 + rnd() * 50); ctx.rotate(rnd() * 3); ctx.fillStyle = i % 2 ? P.acc : P.ink; ctx.fillRect(-1.2, -0.7, 2.4, 1.4); ctx.restore(); }
    ctx.fillStyle = P.acc; ctx.strokeStyle = P.ink; ctx.lineWidth = 1;
    const cup = new Path2D('M38 16 L62 16 Q62 36 52 42 L52 50 L58 54 L42 54 L48 50 L48 42 Q38 36 38 16 Z');
    ctx.fill(cup); ctx.stroke(cup);
    line(ctx, 'M38 20 Q30 20 31 27 Q32 33 40 33 M62 20 Q70 20 69 27 Q68 33 60 33', P.ink, 1.4);
    figure(ctx, { head: [50, 72, 0.01], w: 4.6, limbs: [[[34, 90], [38, 70], [42, 56]], [[66, 90], [62, 70], [58, 56]]] }, P.ink, null);
  } },
  penalti: { bg: '#1f5f3f', ink: '#f2ece0', acc: '#e3c27f', title: 'EL PENALTI PICADO', cap: 'SANGRE FRÍA DESDE ONCE METROS', draw(ctx, P) {
    line(ctx, 'M12 30 L88 30 M14 30 L14 72 M86 30 L86 72', P.ink, 1.6);
    halftone(ctx, () => 0.2, 15, 31, 70, 41, { color: P.ink, cell: 3, angle: 0 });
    figure(ctx, { head: [24, 56, 4], w: 4, limbs: [[[28, 59], [42, 66]], [[29, 58], [22, 48], [18, 42]], [[42, 66], [52, 63]], [[42, 66], [50, 71]]] }, P.ink, P.bg, 1.2);
    ctx.save(); ctx.setLineDash([1.6, 1.8]); line(ctx, 'M50 90 Q50 30 50 44', P.ink, 1); ctx.restore();
    ballIcon(ctx, 50, 44, 3.8, P);
    line(ctx, 'M8 86 L92 86', P.ink, 1);
  } },
};
function ballIcon(ctx, x, y, r, P) {
  ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(x, y, r + 0.9, 0, TAU); ctx.fill();
  ctx.fillStyle = P.bg; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = P.ink;
  poly(ctx, Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * TAU) / 5; return [x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42]; })); ctx.fill();
}
export const POSTER_KEYS = Object.keys(POSTERS);

// Cartel de 100 × 140 unidades (devuelve un canvas de px de ancho)
export function posterCanvas(key, px = 320) {
  const P = POSTERS[key] || POSTERS.chilena, k = px / 100;
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * 1.4);
  const ctx = cv.getContext('2d'); ctx.scale(k, k);
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, 100, 140);
  // Papel con grano
  let v = 5;
  for (let i = 0; i < 900; i++) { v = (v * 16807) % 2147483647; const r = v / 2147483647; ctx.fillStyle = `rgba(${r < 0.5 ? '0,0,0' : '255,255,255'},${0.05 + (r % 0.1)})`; ctx.fillRect((i * 37.3) % 100, (i * 61.7) % 140, 0.6, 0.6); }
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.strokeRect(4, 4, 92, 132);
  ctx.save(); ctx.beginPath(); ctx.rect(6, 6, 88, 86); ctx.clip(); P.draw(ctx, P); ctx.restore();
  text(ctx, P.title, 50, 111, { size: 16, color: P.ink, spacing: 0.6, maxW: 84 });
  text(ctx, P.cap, 50, 122, { font: SANS, weight: 800, size: 4, spacing: 0.7, color: P.acc === P.bg ? P.ink : P.acc, maxW: 84 });
  text(ctx, 'VESTUARIO · MOMENTOS', 50, 131.5, { font: SANS, weight: 700, size: 2.8, spacing: 1, color: P.ink });
  return cv;
}
