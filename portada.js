/* =========================================================
   PORTADA DIBUJADA (SVG hecho por código, sin imágenes)
   - fachada(): la calle y la tienda. La puerta es una portería.
   - hoja(): cada hoja de la puerta (medio campo de fútbol).
   - interior(): el pasillo que se ve al cruzar la puerta.
   - escena(): el escaparate de cada sección (fondo + objetos).
   Todo original: sin escudos, marcas, caras ni nombres de jugadores.
   ========================================================= */

const INK = '#171a17';
const CREMA = '#f2ece0';
const VERDE = '#1f5f3f';
const VERDE_O = '#143f2b';
const LATON = '#c9a45c';
const LATON_C = '#e9cd8e';
const LUZ = '#ffd58a';

// Números «al azar» siempre iguales, para que el dibujo no cambie en cada visita
function azar(semilla) {
  let v = semilla;
  return () => { v = (v * 16807) % 2147483647; return (v & 0xfffffff) / 0x10000000; };
}
const n = (v) => Number(v.toFixed(1));
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const path = (d, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const trazo = (d, color, w, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circ = (x, y, r, fill, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const veces = (k, fn) => Array.from({ length: k }, (_, i) => fn(i)).join('');
const borde = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;

/* ---------- Piezas sueltas ---------- */

// Balón clásico visto de frente
function balon(x, y, r, { claro = CREMA, oscuro = INK, w = 2.4 } = {}) {
  const pt = (ang, k) => { const a = (ang - 90) * Math.PI / 180; return [n(x + Math.cos(a) * r * k), n(y + Math.sin(a) * r * k)]; };
  const penta = Array.from({ length: 5 }, (_, i) => pt(i * 72, 0.36).join(' ')).join(' L');
  const radios = veces(5, (i) => { const [a, b] = pt(i * 72, 0.36), [c, d] = pt(i * 72, 0.66); return `M${a} ${b} L${c} ${d} `; });
  const manchas = veces(5, (i) => {
    const p = [pt(i * 72 - 17, 0.8), pt(i * 72, 0.64), pt(i * 72 + 17, 0.8), pt(i * 72 + 14, 0.97), pt(i * 72 - 14, 0.97)];
    return `<path d="M${p.map((q) => q.join(' ')).join(' L')} Z" fill="${oscuro}"/>`;
  });
  const uniones = veces(5, (i) => { const [a, b] = pt(i * 72 + 17, 0.8), [c, d] = pt(i * 72 + 55, 0.8); return `M${a} ${b} L${c} ${d} `; });
  return `<g>${circ(x, y, r, claro)}${manchas}<path d="M${penta} Z" fill="${oscuro}"/>${trazo(radios + uniones, oscuro, n(r * 0.06))}
    <path d="M${n(x - r)} ${y} A${r} ${r} 0 0 0 ${n(x + r)} ${y} A${r} ${n(r * 0.72)} 0 0 1 ${n(x - r)} ${y} Z" fill="#000" opacity=".18"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${oscuro}" stroke-width="${w}"/></g>`;
}

// Guirnalda de banderines entre dos puntos
function guirnalda(x0, y0, x1, y1, cae, colores, k = 14, h = 26) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + cae * 2;
  const en = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1];
  const tri = veces(k, (i) => {
    const [a, b] = en((i + 0.12) / k), [c, d] = en((i + 0.88) / k);
    return `<path d="M${n(a)} ${n(b)} L${n(c)} ${n(d)} L${n((a + c) / 2)} ${n((b + d) / 2 + h)} Z" fill="${colores[i % colores.length]}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
  });
  return `${trazo(`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`, INK, 2.5)}${tri}`;
}

// Bufanda colgada, con rayas y flecos
function bufanda(x, y, w, h, a, b) {
  const tira = h / 9;
  return `<g>${rect(x, y, w, h, a, borde(2.5))}${veces(4, (i) => rect(x + 1.2, y + tira * (1 + i * 2), w - 2.4, tira, b))}
    ${trazo(veces(6, (i) => `M${n(x + 3 + i * (w - 6) / 5)} ${n(y + h)} v10 `), a, 3)}${rect(x, y, w, h, 'none', borde(2.5))}</g>`;
}

// Bota de fútbol de lado; gira colgada desde la lengüeta
const bota = (x, y, giro, color) => `<g transform="translate(${x} ${y}) rotate(${giro}) translate(-6 2)">${path('M0 0 q10 -5 20 0 q4 12 16 15 l20 5 q10 3 9 13 H0 q-6 -16 0 -33 Z', color, borde(2))}${trazo('M22 8 l8 -4 M28 13 l8 -4', CREMA, 2.5)}${[6, 18, 40, 54].map((d) => rect(d, 33, 6, 6, INK)).join('')}</g>`;

const arco = (x, y, w, h) => `M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z`;

// Red de portería: rombos dentro de un contorno
function red(id, contorno, paso = 15) {
  return `<defs><pattern id="${id}" width="${paso}" height="${paso}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 H${paso} M0 0 V${paso}" stroke="${CREMA}" stroke-width="1.6" opacity=".75"/></pattern></defs>
    <path d="${contorno}" fill="url(#${id})" stroke="${CREMA}" stroke-width="2.5"/>`;
}

// Ropa lisa colgada (para escaparates e interior). cuelga: [{ svg, x, y, k }]
const prendaEn = ({ svg, x, y, k }) => `<g class="px" transform="translate(${n(x)} ${n(y)}) scale(${k})"><g class="px-in">${svg}</g></g>`;

/* ---------- Fachada (1600 × 1000) ----------
   El hueco de la puerta va de (664, 454) a (936, 860): ahí no se pinta
   nada, para que se vea el interior que está en otra capa, detrás. */

export const MUNDO = { w: 1600, h: 1000, puerta: { x: 664, y: 454, w: 272, h: 406 } };

export function fachada(prendas) {
  const R = azar(7), LAD = ['#7d3a30', '#86412f', '#743329', '#8c4837'];
  const ladrillos = veces(9, (f) => veces(27, (c) => {
    const x = c * 62 - (f % 2) * 31, y = 112 + f * 21;
    return rect(x, y, 59, 18, LAD[Math.floor(R() * 4)], 'rx="1.5"');
  }));
  const ventana = (x) => `
    <g>${path(arco(x, 128, 130, 152), '#e9dcc0', borde())}${path(arco(x + 14, 142, 102, 138), '#33444b', borde(2.5))}
      ${path(arco(x + 14, 142, 102, 138), LUZ, 'opacity=".42"')}
      ${trazo(`M${x + 65} 142 V280 M${x + 14} 212 H${x + 116}`, '#e9dcc0', 6)}</g>`;
  const balcon = (x, bufandas) => `
    <g>${rect(x - 22, 276, 174, 9, '#22302a', borde(2.5))}
      ${trazo(veces(12, (i) => `M${x - 14 + i * 14.4} 232 V276 `), '#22302a', 4)}${rect(x - 22, 226, 174, 8, '#22302a', borde(2))}
      ${bufandas.map(([dx, a, b]) => bufanda(x + dx, 230, 26, 66, a, b)).join('')}</g>`;
  const toldo = (x) => {
    const w = 460, k = 10, t = w / k;
    const franja = (i) => `M${n(x + i * t)} 404 L${n(x - 18 + i * (w + 36) / k)} 470 q${n((w + 36) / k / 2)} 24 ${n((w + 36) / k)} 0 L${n(x + (i + 1) * t)} 404 Z`;
    return `<g>${veces(k, (i) => path(franja(i), i % 2 ? CREMA : VERDE, borde(2.5)))}</g>`;
  };
  const escaparate = (x, espejo) => {
    const ropa = (espejo ? prendas.slice(3, 6) : prendas.slice(0, 3)).map((svg, i) => prendaEn({ svg, x: x + 44 + i * 132, y: 500, k: 0.62 })).join('');
    return `<g>
      ${rect(x, 440, 460, 366, '#3a2716', borde(4))}
      ${rect(x + 14, 454, 432, 338, 'url(#vitrina)')}
      ${rect(x + 14, 510, 432, 5, LATON)}
      ${ropa}
      ${rect(x + 14, 752, 432, 40, '#7a5230', borde(2))}
      ${espejo
        ? `${balon(x + 120, 734, 24)}${path(`M${x + 300} 752 h74 l-8 -14 h-58 Z`, LATON, borde(2))}${path(`M${x + 318} 738 q4 -22 -14 -44 h66 q-18 22 -14 44 Z`, LATON_C, borde(2.5))}${trazo(`M${x + 305} 700 q-22 4 -8 24 q8 8 18 8 M${x + 369} 700 q22 4 8 24 q-8 8 -18 8`, LATON, 4)}`
        : `${balon(x + 372, 730, 27, { claro: '#b9733d', oscuro: '#4a2a12' })}${path(`M${x + 60} 752 v-18 q0 -14 20 -12 l34 12 q22 2 22 12 v6 Z`, INK)}${trazo(`M${x + 88} 726 l10 8 M${x + 98} 728 l10 8`, CREMA, 3)}`}
      ${path(`M${x + 40} 454 L${x + 150} 454 L${x + 14} 700 V500 Z`, '#fff', 'opacity=".1"')}
      ${path(`M${x + 190} 454 L${x + 220} 454 L${x + 24} 792 H${x + 14} V762 Z`, '#fff', 'opacity=".08"')}
      ${trazo(`M${x + 230} 454 V792`, '#3a2716', 8)}
      ${rect(x, 440, 460, 366, 'none', borde(4))}
      ${rect(x, 806, 460, 54, VERDE, borde(3))}
      ${veces(3, (i) => rect(x + 16 + i * 148, 816, 132, 34, VERDE_O, `${borde(2)} rx="2"`))}
    </g>`;
  };
  const corner = (x, color, d) => `<g>${trazo(`M${x} 864 V700`, '#e8dfcd', 6)}${trazo(`M${x} 864 V700`, INK, 1.5, 'opacity=".5"')}<g class="bandera">${path(`M${x} 702 q${d * 22} -10 ${d * 44} 2 q${d * 8} 4 ${d * 10} 2 V738 q${d * -24} 8 ${d * -54} 0 Z`, color, borde(2.5))}</g></g>`;
  const farol = (x) => `<g>${trazo(`M${x} 386 v10`, INK, 5)}${path(`M${x - 22} 418 q0 -26 22 -26 q22 0 22 26 Z`, '#22302a', borde(2.5))}${circ(x, 422, 10, LUZ)}<circle cx="${x}" cy="440" r="90" fill="url(#halo)"/></g>`;

  return `<svg viewBox="0 0 1600 1000" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16303a"/><stop offset="1" stop-color="#3f6470"/></linearGradient>
    <linearGradient id="vitrina" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdf9e"/><stop offset=".55" stop-color="#e2a860"/><stop offset="1" stop-color="#8f5b2e"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="${LUZ}" stop-opacity=".55"/><stop offset="1" stop-color="${LUZ}" stop-opacity="0"/></radialGradient>
  </defs>
  ${rect(0, 0, 1600, 112, 'url(#cielo)')}
  ${veces(26, () => circ(R() * 1600, R() * 90, 0.8 + R() * 1.4, CREMA, 'opacity=".7"'))}
  ${/* foco de estadio al fondo */''}
  ${[250, 1350].map((x) => `<g opacity=".85">${trazo(`M${x} 112 V24`, '#0d1f26', 7)}${rect(x - 44, 6, 88, 26, '#0d1f26')}${veces(8, (i) => circ(x - 34 + (i % 4) * 22, 13 + Math.floor(i / 4) * 12, 4.4, '#fff3cf'))}<circle cx="${x}" cy="19" r="110" fill="url(#halo)"/></g>`).join('')}
  ${/* piso de arriba */''}
  ${rect(0, 108, 1600, 196, '#5a261f')}${ladrillos}
  ${rect(0, 92, 1600, 18, '#e9dcc0', borde(3))}${veces(40, (i) => rect(i * 40 + 6, 110, 22, 9, '#e9dcc0', borde(1.5)))}
  ${[110, 360, 1110, 1360].map(ventana).join('')}
  ${balcon(110, [[4, '#b3262d', CREMA], [96, '#1f2a44', CREMA]])}${balcon(360, [[50, VERDE, LATON_C]])}
  ${balcon(1110, [[18, '#1d3f8f', '#7c2233'], [84, '#e8b923', '#b3262d']])}${balcon(1360, [[50, CREMA, LATON]])}
  ${guirnalda(0, 122, 716, 150, 34, ['#b3262d', CREMA, VERDE, LATON], 22)}${guirnalda(884, 150, 1600, 122, 34, [LATON, VERDE, CREMA, '#b3262d'], 22)}
  ${/* botas colgadas del cable, como en la calle */''}
  ${trazo('M540 156 L512 198 M540 156 L578 208', '#d9d2c3', 2)}
  ${bota(508, 196, 24, INK)}${bota(574, 206, 24, '#b3262d')}
  ${/* rótulo */''}
  ${rect(0, 300, 1600, 92, VERDE_O, borde(4))}${rect(0, 308, 1600, 76, VERDE)}
  ${trazo('M0 316 H1600 M0 376 H1600', LATON, 3)}
  <text x="800" y="371" fill="${LATON_C}" font-family="Anton, Impact, sans-serif" font-size="66" letter-spacing="7" text-anchor="middle" stroke="${INK}" stroke-width="5" paint-order="stroke">VESTUARIO</text>
  <g font-family="Inter, sans-serif" font-weight="700" font-size="21" letter-spacing="4" fill="${CREMA}" text-anchor="middle">
    <text x="330" y="353">CULTURA DE FÚTBOL</text><text x="1270" y="353">HECHA PRENDA</text></g>
  ${[560, 1040].map((x) => balon(x, 346, 20, { claro: LATON_C })).join('')}
  ${/* muro de la planta baja (con el hueco de la puerta) */''}
  ${path('M0 390 H1600 V866 H0 Z M664 454 V860 H936 V454 Z', '#2b4a3b', 'fill-rule="evenodd"')}
  ${trazo(veces(40, (i) => (i * 40 > 650 && i * 40 < 950 ? '' : `M${i * 40} 392 V862 `)), '#24402f', 2)}
  ${escaparate(130, false)}${escaparate(1010, true)}${toldo(130)}${toldo(1010)}
  ${/* taquilla de estadio a la izquierda y pizarra a la derecha */''}
  ${rect(22, 470, 84, 150, '#e9dcc0', borde(3))}${rect(32, 498, 64, 74, '#33444b', borde(2.5))}${rect(32, 498, 64, 74, LUZ, 'opacity=".5"')}${trazo('M48 498 V572 M64 498 V572 M80 498 V572', '#22302a', 3)}${rect(26, 576, 76, 12, '#7a5230', borde(2))}
  <text x="64" y="490" fill="${INK}" font-family="Anton, Impact, sans-serif" font-size="17" letter-spacing="1" text-anchor="middle">TAQUILLA</text>
  ${rect(1496, 476, 90, 120, '#20251f', `${borde(3)}`)}${trazo('M1510 498 h60 M1541 498 v76 M1510 574 h60 M1510 498 v76 M1570 498 v76', CREMA, 2, 'opacity=".8"')}<circle cx="1541" cy="536" r="13" fill="none" stroke="${CREMA}" stroke-width="2" opacity=".8"/>${trazo('M1520 560 q12 -22 8 -40 M1552 556 l8 -30', LUZ, 2, 'stroke-dasharray="4 5"')}
  ${/* la portería: postes, larguero y red a los lados */''}
  ${red('redI', 'M650 446 L650 862 L596 862 Z')}${red('redD', 'M950 446 L950 862 L1004 862 Z')}
  ${rect(664, 454, 272, 10, '#000', 'opacity=".28"')}
  ${rect(648, 438, 304, 16, '#fbf8f2', borde(3))}${rect(648, 438, 16, 424, '#fbf8f2', borde(3))}${rect(936, 438, 16, 424, '#fbf8f2', borde(3))}
  ${rect(649.5, 440, 301, 4, '#fff')}${rect(660, 456, 4, 404, '#cfc6b4')}${rect(948, 456, 3, 404, '#cfc6b4')}
  ${farol(700)}${farol(900)}
  ${corner(574, '#b3262d', -1)}${corner(1026, LATON, 1)}
  ${/* acera de césped con el área pintada */''}
  ${rect(0, 860, 1600, 140, '#2f6b45')}${veces(9, (i) => (i % 2 ? '' : path(`M${800 + (i - 4.5) * 170} 860 L${800 + (i - 3.5) * 170} 860 L${800 + (i - 3.5) * 260} 1000 L${800 + (i - 4.5) * 260} 1000 Z`, '#2a6140')))}
  ${rect(0, 858, 1600, 6, CREMA)}
  ${trazo('M560 866 L500 924 H1100 L1040 866', CREMA, 5)}${trazo('M330 866 L200 1000 M1270 866 L1400 1000', CREMA, 6)}
  <ellipse cx="800" cy="916" rx="9" ry="4" fill="${CREMA}"/>
  ${path('M664 860 H936 L990 916 H610 Z', LUZ, 'opacity=".2" class="luz-suelo"')}
  </svg>`;
}

// Una hoja de la puerta: medio campo de fútbol. lado = 'i' | 'd'
export function hoja(lado) {
  const centro = lado === 'i' ? 136 : 0, fuera = lado === 'i' ? 12 : 124, s = lado === 'i' ? 1 : -1;
  return `<svg viewBox="0 0 136 406" aria-hidden="true" focusable="false" preserveAspectRatio="none">
    ${rect(0, 0, 136, 406, '#2a7350', borde(4))}${veces(5, (i) => rect(2, 4 + i * 80, 132, 40, '#256748'))}
    <g fill="none" stroke="${CREMA}" stroke-width="4" opacity=".92">
      <path d="M${centro} 14 H${fuera} V392 H${centro}"/><path d="M${centro} 14 V392"/>
      <circle cx="${centro}" cy="203" r="50"/>
      <path d="M${fuera} 120 h${s * 46} V286 h${s * -46} M${fuera} 164 h${s * 20} V242 h${s * -20}"/>
    </g>
    ${rect(centro - (lado === 'i' ? 24 : -12), 168, 12, 70, LATON, `${borde(2.5)} rx="6"`)}
  </svg>`;
}

export const balonSVG = () => `<svg viewBox="-34 -34 68 68" aria-hidden="true" focusable="false">${balon(0, 0, 30, { w: 3 })}</svg>`;

/* ---------- Interior: el pasillo (punto de fuga en 800, 470) ---------- */

export function interior(prendas, banderas) {
  const V = [800, 470];
  const hacia = (x, y, t) => [n(x + (V[0] - x) * t), n(y + (V[1] - y) * t)];
  const tablon = veces(17, (i) => { const x = -800 + i * 200, [a, b] = hacia(x, 1000, 0.72), [p, q] = hacia(x, 1000, -1); return `M${p} ${q} L${a} ${b} `; });
  const techo = [0, 0.3, 0.52, 0.66].map((t) => { const [a, b] = hacia(-40, 0, t), [c] = hacia(1640, 0, t); return rect(a, b, c - a, 26 * (1 - t), '#3b2516', borde(2)); }).join('');
  const lampara = (t) => { const [x, y] = hacia(800, 0, t), k = 1 - t; return `${trazo(`M${x} ${y} V${n(y + 60 * k)}`, INK, n(4 * k))}${path(`M${n(x - 60 * k)} ${n(y + 110 * k)} q0 ${n(-54 * k)} ${n(60 * k)} ${n(-54 * k)} q${n(60 * k)} 0 ${n(60 * k)} ${n(54 * k)} Z`, VERDE, borde(2))}<circle cx="${x}" cy="${n(y + 130 * k)}" r="${n(190 * k)}" fill="url(#luzInt)"/>`; };
  // Seis pendones, uno por sección: tres a cada lado del pasillo
  const pendon = (i) => {
    const izq = i % 2 === 0, t = [0.08, 0.36, 0.54][Math.floor(i / 2)], k = 1 - t, b = banderas[i];
    const [x, y] = hacia(izq ? 250 : 1350, 190, t), w = 130 * k, h = 250 * k;
    return `<g>${trazo(`M${n(x - w * 0.62)} ${y} H${n(x + w * 0.62)}`, LATON, n(8 * k))}
      ${path(`M${n(x - w / 2)} ${y} H${n(x + w / 2)} V${n(y + h)} L${x} ${n(y + h * 0.84)} L${n(x - w / 2)} ${n(y + h)} Z`, b[0], borde(2.5))}
      ${path(`M${n(x - w * 0.2)} ${y} H${n(x + w * 0.2)} V${n(y + h * 0.9)} L${x} ${n(y + h * 0.84)} L${n(x - w * 0.2)} ${n(y + h * 0.9)} Z`, b[1])}</g>`;
  };
  const perchero = (izq) => [0.04, 0.2, 0.34, 0.46, 0.55].map((t, i) => {
    const k = 1 - t, [x, y] = hacia(izq ? 60 : 1540, 470, t);
    return prendaEn({ svg: prendas[(i + (izq ? 0 : 3)) % prendas.length], x: x - 62 * k * 1.25, y: y - 28 * k, k: n(k * 1.25 * 100) / 100 * 0.78 });
  }).reverse().join('');
  const pared = (izq) => {
    const x = izq ? 0 : 1600, [a, b] = hacia(x, 0, 0.72), [, d] = hacia(x, 1000, 0.72), [ex, ey] = hacia(x, 0, -1), [, ez] = hacia(x, 1000, -1);
    const [ra, rb] = hacia(x, 452, -1), [rc, rd] = hacia(x, 452, 0.72), [za, zb] = hacia(x, 820, -1), [zc, zd] = hacia(x, 820, 0.72);
    return `${path(`M${ex} ${ey} L${a} ${b} V${d} L${ex} ${ez} Z`, izq ? '#7a4a2c' : '#70432a')}
      ${path(`M${za} ${zb} L${zc} ${zd} V${d} L${ex} ${ez} Z`, VERDE_O, borde(3))}${trazo(`M${ra} ${rb} L${rc} ${rd}`, LATON, 7)}`;
  };
  const [fx, fy] = hacia(0, 0, 0.72), [gx, gy] = hacia(1600, 1000, 0.72);
  return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><radialGradient id="luzInt"><stop offset="0" stop-color="${LUZ}" stop-opacity=".7"/><stop offset="1" stop-color="${LUZ}" stop-opacity="0"/></radialGradient>
      <linearGradient id="suelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#5b3820"/></linearGradient></defs>
    ${rect(-900, -700, 3400, 2400, '#52311c')}
    ${path(`M-800 1530 L${fx} ${gy} H${gx} L2400 1530 Z`, 'url(#suelo)')}${trazo(tablon, '#47290f', 2.5, 'opacity=".6"')}
    ${path(`M-800 -470 L${fx} ${fy} H${gx} L2400 -470 Z`, '#2a1a10')}${techo}
    ${pared(true)}${pared(false)}
    ${rect(fx, fy, gx - fx, gy - fy, VERDE, borde(3))}
    <g fill="none" stroke="${CREMA}" stroke-width="3" opacity=".8">${rect(fx + 20, fy + 18, gx - fx - 40, gy - fy - 36, 'none')}<path d="M${V[0]} ${fy + 18} V${gy - 18}"/><circle cx="${V[0]}" cy="${V[1] + 10}" r="34"/></g>
    ${perchero(true)}${perchero(false)}
    ${veces(6, pendon)}${lampara(0.62)}${lampara(0.42)}${lampara(0.08)}
    <ellipse cx="800" cy="905" rx="300" ry="54" fill="none" stroke="${CREMA}" stroke-width="5" opacity=".55"/><path d="M320 905 H1280" stroke="${CREMA}" stroke-width="5" opacity=".55"/>
  </svg>`;
}

/* ---------- Escaparate de cada sección (800 × 560) ---------- */

const SUELO = 452;
const ajedrez = (a, b) => `${rect(0, SUELO, 800, 108, a)}${veces(10, (i) => veces(2, (f) => ((i + f) % 2 ? '' : path(`M${400 + (i - 5) * (80 + f * 22)} ${SUELO + f * 46} h${80 + f * 22} l${(i - 4) * 22} ${f ? 62 : 46} L${400 + (i - 5) * (102 + f * 22)} ${SUELO + 46 + f * 62} Z`, b))))}`;
const tarima = (a, b) => `${rect(0, SUELO, 800, 108, a)}${trazo(veces(13, (i) => `M${400 + (i - 6) * 68} ${SUELO} L${400 + (i - 6) * 120} 560 `) + `M0 ${SUELO + 40} H800`, b, 2.5)}`;
const barra = (c) => `${rect(60, 118, 680, 9, c, borde(2.5))}${rect(74, 70, 8, 52, c, borde(2))}${rect(718, 70, 8, 52, c, borde(2))}`;

const FONDOS = {
  // Mármol, molduras doradas y todo en blanco
  'real-madrid': () => `${rect(0, 0, 800, SUELO, '#ece7db')}
    ${trazo('M-10 60 q120 30 190 110 t210 120 M520 -10 q20 120 130 170 t170 60 M120 460 q60 -90 170 -110 M600 460 q10 -60 90 -110', '#cfc7b6', 3, 'opacity=".8"')}
    ${[26, 290, 554].map((x) => rect(x, 24, 220, 396, 'none', `stroke="${LATON}" stroke-width="5"`) + rect(x + 10, 34, 200, 376, 'none', `stroke="${LATON}" stroke-width="1.6"`)).join('')}
    ${path('M0 0 H56 Q40 150 64 260 Q30 360 44 452 H0 Z', '#fbf9f4', borde(2.5))}${path('M800 0 H744 Q760 150 736 260 Q770 360 756 452 H800 Z', '#fbf9f4', borde(2.5))}
    ${trazo('M20 0 Q14 200 22 450 M38 0 Q28 160 40 270 M780 0 Q786 200 778 450 M762 0 Q772 160 760 270', '#d8d1c2', 2.5)}
    ${ajedrez('#f4efe4', '#b9b09d')}`,
  // La tela de colchón: de ahí viene el mote
  atletico: () => `${rect(0, 0, 800, SUELO, '#f6f0e6')}${veces(13, (i) => rect(i * 64, 0, 32, SUELO, '#b3262d'))}${veces(26, (i) => rect(i * 32 + 14.5, 0, 2, SUELO, i % 2 ? '#1f2a44' : '#8e1a21'))}
    ${rect(0, 332, 800, 120, '#1f2a44', borde(3))}${trazo('M0 346 H800', LATON, 4)}
    ${tarima('#a56d3c', '#70441f')}`,
  // Muro de mosaico roto, piedra y gente sentada en la tapia
  barcelona: () => {
    const R = azar(41), C = ['#1d3f8f', '#2b58b5', '#7c2233', '#9b2f45', '#e8b923', '#2f8f9b', '#16306e'];
    const trozos = veces(8, (f) => veces(17, (c) => {
      const x = c * 50 - (f % 2) * 22, y = 262 + f * 25, j = () => (R() - 0.5) * 13;
      return `<path d="M${n(x + 3 + j())} ${n(y + 2 + j() / 2)} L${n(x + 45 + j())} ${n(y + j() / 2)} L${n(x + 47 + j())} ${n(y + 22)} L${n(x + j())} ${n(y + 23)} Z" fill="${C[Math.floor(R() * C.length)]}"/>`;
    }));
    const culos = veces(9, (i) => { const x = 56 + i * 86, c = ['#1d3f8f', '#7c2233', '#33383a', '#b48a3c'][i % 4]; return `${circ(x, 20 + (i % 3) * 5, 13, '#3a281c')}${path(`M${x - 24} 78 q-4 -42 24 -44 q28 2 24 44 Z`, c, borde(2))}`; });
    return `${rect(0, 0, 800, SUELO, '#8fb3bf')}${culos}${rect(0, 70, 800, 200, '#cbb78f', borde(3))}${trazo('M0 134 H800 M0 198 H800 M120 70 V134 M320 70 V134 M540 70 V134 M700 70 V134 M60 134 V198 M230 134 V198 M430 134 V198 M620 134 V198 M150 198 V262 M360 198 V262 M560 198 V262', '#a9936a', 3)}
      <path d="M0 262 H800 V452 H0 Z" fill="#efe6d2"/><g stroke="#efe6d2" stroke-width="3">${trozos}</g>${trazo('M0 262 H800', INK, 3)}${tarima('#b08a5d', '#7d5f3c')}`;
  },
  // Estación: panel de salidas, azulejo y maletas
  internacional: () => `${rect(0, 0, 800, SUELO, '#dfe3df')}${trazo(veces(13, (i) => `M0 ${i * 35} H800 `) + veces(13, (f) => veces(14, (c) => `M${c * 62 + (f % 2) * 31} ${f * 35} v35 `)), '#b7bfba', 2)}
    ${rect(0, 360, 800, 92, '#24302f', borde(3))}
    ${rect(210, 14, 380, 92, '#14181a', `${borde(4)} rx="6"`)}
    <g font-family="Anton, Impact, sans-serif" font-size="20" letter-spacing="1.5">${[['20:45', 'LIVERPOOL', '4'], ['21:00', 'MILÁN', '7'], ['21:00', 'DORTMUND', '9']].map(([h, c, v], i) => `<text x="228" y="${42 + i * 26}" fill="${LUZ}">${h}</text><text x="310" y="${42 + i * 26}" fill="${CREMA}">${c}</text><text x="560" y="${42 + i * 26}" fill="${LUZ}" text-anchor="middle">${v}</text>`).join('')}</g>
    ${[110, 690].map((x) => `${trazo(`M${x} 0 V28`, INK, 4)}${circ(x, 46, 22, '#fff3cf', borde(2.5))}`).join('')}
    ${ajedrez('#39423f', '#2a312f')}`,
  // Terraza de verano: bombillas, farolillos y la tele en la calle
  seleccion: () => `${rect(0, 0, 800, SUELO, '#1b2c4a')}${veces(22, (i) => circ((i * 137) % 800, (i * 71) % 180, 1.8, CREMA, 'opacity=".7"'))}
    ${rect(0, 250, 800, 202, '#b3262d', borde(3))}${rect(0, 300, 800, 84, '#f1bf00')}${trazo('M0 250 H800', INK, 4)}
    ${guirnalda(-10, 10, 420, 14, 26, ['#b3262d', '#f1bf00'], 13, 24)}${guirnalda(390, 14, 810, 10, 26, ['#f1bf00', '#b3262d'], 13, 24)}
    ${veces(9, (i) => circ(45 + i * 89, 86 + (i % 2) * 8, 7, LUZ, borde(1.5)))}
    ${tarima('#8b8577', '#6a6557')}`,
  // La grada: cemento, barandilla y focos
  grada: () => `${rect(0, 0, 800, SUELO, '#26343a')}
    ${[110, 690].map((x) => `${rect(x - 62, 14, 124, 46, '#12191c', borde(2.5))}${veces(10, (i) => circ(x - 48 + (i % 5) * 24, 27 + Math.floor(i / 5) * 20, 7.5, '#fff3cf'))}<circle cx="${x}" cy="38" r="150" fill="${LUZ}" opacity=".1"/>`).join('')}
    ${veces(6, (i) => `${rect(0, 180 + i * 46, 800, 46, ['#8d8f89', '#838580'][i % 2])}${rect(0, 180 + i * 46, 800, 7, '#b3b4ad')}`)}${trazo(veces(6, (i) => `M0 ${180 + i * 46} H800 `), '#5d605b', 2)}
    ${path('M350 180 H450 L470 452 H330 Z', '#70736d')}${trazo(veces(12, (i) => `M${n(350 - i * 1.7)} ${180 + i * 23} H${n(450 + i * 1.7)} `), '#5d605b', 3)}
    ${rect(0, SUELO, 800, 108, '#555952')}${trazo('M0 500 H800', CREMA, 5, 'stroke-dasharray="46 26"')}`,
};

const OBJETOS = {
  'real-madrid': () => `${path('M40 560 V468 H152 V560 Z', '#f8f5ee', borde(3))}${rect(30, 456, 132, 14, LATON, borde(2.5))}
    ${path('M74 456 h44 l-6 -14 h-32 Z', LATON, borde(2.5))}${path('M84 442 q4 -20 -24 -62 h72 q-28 42 -24 62 Z', LATON_C, borde(3))}${trazo('M62 386 q-30 4 -14 30 q10 12 26 12 M130 386 q30 4 14 30 q-10 12 -26 12', LATON, 5)}
    ${trazo('M700 552 V430', LATON, 7)}${trazo('M744 552 V430', LATON, 7)}${trazo('M700 444 Q722 476 744 444', '#7a1f2b', 10)}${circ(700, 424, 9, LATON, borde(2))}${circ(744, 424, 9, LATON, borde(2))}`,
  atletico: () => `${[0, 1, 2].map((i) => `<g transform="translate(0 ${-i * 34})"><rect x="604" y="506" width="176" height="36" rx="16" fill="#f6f0e6" ${borde(3)}/>${veces(5, (j) => rect(622 + j * 32, 508, 14, 32, '#b3262d'))}<path d="M640 506 v36 M748 506 v36" stroke="#70441f" stroke-width="4"/></g>`).join('')}
    ${balon(690, 414, 24)}
    <g>${circ(74, 500, 44, '#f1a72a', borde(3))}${trazo(veces(9, (i) => { const a = (200 + i * 17.5) * Math.PI / 180; return `M${n(74 + Math.cos(a) * 54)} ${n(500 + Math.sin(a) * 54)} L${n(74 + Math.cos(a) * 70)} ${n(500 + Math.sin(a) * 70)} `; }), '#f1a72a', 6)}${rect(10, 506, 130, 50, '#70441f', borde(3))}${trazo('M16 522 H134 M16 538 H134', '#4d2c12', 2.5)}</g>`,
  barcelona: () => `<path d="M20 548 V486 q0 -16 18 -16 h112 q18 0 18 16 V548 Z" fill="#cbb78f" ${borde(3)}/>${veces(5, (i) => `<path d="M${30 + i * 27} 478 l20 -4 l4 20 l-22 4 Z" fill="${['#1d3f8f', '#e8b923', '#7c2233', '#2f8f9b', '#1d3f8f'][i]}" stroke="#efe6d2" stroke-width="2"/>`)}
    ${balon(96, 446, 24, { claro: '#e8b923', oscuro: '#16306e' })}
    <g>${path('M656 548 q-26 -50 0 -92 h74 q26 42 0 92 Z', '#1d3f8f', borde(3))}${rect(650, 486, 86, 16, '#7c2233')}${rect(650, 514, 86, 12, '#e8b923')}${trazo('M693 456 q-10 -40 -40 -56 M693 456 q2 -46 8 -70 M693 456 q16 -34 44 -42', '#2d6b3c', 5)}${circ(652, 398, 11, '#e8b923', borde(2))}${circ(702, 382, 11, '#9b2f45', borde(2))}${circ(740, 412, 11, '#e8b923', borde(2))}</g>`,
  internacional: () => `<g>${trazo('M76 440 v-14 h44 v14', INK, 5)}${rect(30, 440, 136, 104, '#8a5a34', `${borde(3)} rx="8"`)}${trazo('M56 440 V544 M140 440 V544', '#4a2a12', 7)}${path('M74 470 h46 v26 h-46 Z', CREMA, borde(2))}${circ(108, 520, 13, '#c8102e', borde(2))}</g>
    <g>${trazo('M682 480 v-12 h40 v12', INK, 5)}${rect(640, 480, 124, 66, '#1f2a44', `${borde(3)} rx="8"`)}${trazo('M662 480 V546 M742 480 V546', LATON, 5)}${rect(652, 408, 100, 72, '#7c2233', `${borde(3)} rx="8"`)}${circ(702, 444, 16, '#f2c200', borde(2))}</g>`,
  seleccion: () => `<g>${path('M36 548 q-14 -44 0 -88 h104 q14 44 0 88 Z', '#8a5a34', borde(3))}${trazo('M32 484 H144 M30 526 H146', INK, 6)}${rect(44, 396, 92, 64, '#3a2716', `${borde(3)} rx="5"`)}${rect(52, 404, 60, 48, '#2f6b45', borde(2))}${trazo('M82 404 V452', CREMA, 2)}<circle cx="82" cy="428" r="9" fill="none" stroke="${CREMA}" stroke-width="2"/>${circ(124, 416, 5, LATON)}${circ(124, 434, 5, LATON)}${trazo('M80 396 L58 366 M92 396 L112 368', INK, 3)}</g>
    <g>${trazo('M640 548 L704 468 M704 548 L640 468 M632 468 H716', '#70441f', 7)}${trazo('M716 468 V392 H700', '#70441f', 7)}${rect(632, 460, 88, 10, '#b3262d', borde(2))}
      <path d="M676 460 L632 400 A74 74 0 0 1 720 400 Z" fill="#b3262d" ${borde(2.5)}/><path d="M676 460 L646 416 A52 52 0 0 1 706 416 Z" fill="#f1bf00"/>${trazo('M676 460 L650 388 M676 460 L676 384 M676 460 L702 388', INK, 2)}</g>`,
  grada: () => `<g>${path('M36 548 V478 H160 V548 Z', '#b3262d', borde(3))}<ellipse cx="98" cy="548" rx="62" ry="10" fill="#8e1a21" ${borde(2.5)}/><ellipse cx="98" cy="478" rx="62" ry="17" fill="${CREMA}" ${borde(3)}/>${trazo('M40 486 L62 544 L86 494 L110 548 L134 494 L154 540', CREMA, 3)}${trazo('M70 468 L150 420 M60 470 L26 424', '#8a5a34', 6)}${circ(152, 418, 9, CREMA, borde(2))}${circ(24, 422, 9, CREMA, borde(2))}</g>
    <g>${trazo('M600 552 V440 H790 M690 552 V440 M780 552 V440', '#c8ccc8', 8)}${bufanda(626, 440, 30, 78, VERDE, CREMA)}${bufanda(722, 440, 30, 78, INK, LATON)}</g>`,
};

// cuelga: SVG de las prendas lisas de la sección (percha incluida)
export function escena(id, cuelga, { metal = LATON, marco = true } = {}) {
  const k = 0.86, paso = 152, x0 = 400 - ((cuelga.length - 1) * paso) / 2 - 100 * k;
  const ropa = cuelga.map((svg, i) => prendaEn({ svg, x: x0 + i * paso, y: 100, k })).join('');
  return `<svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    ${FONDOS[id]()}${barra(metal)}${ropa}${OBJETOS[id]()}
    ${marco ? `<path d="M0 0 H800 V560 H0 Z" fill="none" stroke="${INK}" stroke-width="6"/>` : ''}
  </svg>`;
}
