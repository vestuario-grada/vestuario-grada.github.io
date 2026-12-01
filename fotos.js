/* =========================================================
   FOTOS DE LAS PRENDAS
   Recortes de la imagen de muestra de la tienda (img/productos/),
   hechos con herramientas/recortar.py. Son provisionales: para
   vender hacen falta las fotos del proveedor.
   Todas comparten lienzo (920 × 936), así al cambiar de color
   la prenda no se mueve.
   cuello = hueco del escote: por ahí se ve la percha.
   ========================================================= */

export const LIENZO = { w: 920, h: 936 };

// Diseño «Against Modern Football» estampado en el pecho (herramientas/estampar.py).
// Solo lo llevan los productos con diseno: 'amf' (sección La grada). Foto por defecto: tinta oro; en la ficha se elige otra. Mismo orden en los dos colores
// para que al cambiar de prenda se pase de blanco a negro sin saltar.
export const TINTAS = { negro: ['oro', 'rojo', 'blanco'], blanco: ['oro', 'rojo', 'negro'] };
// «Calderón 1903» (herramientas/estampar_calderon.py) va en una sola tinta: crema, en negro y en rojo Atleti (desde 2026-12-01, antes blanco)
export const TINTAS_CAL = { negro: ['crema'], rojo: ['crema'] };
// Diseños de peña (herramientas/estampar_peñas.py), aprobados el 2026-12-01: equipo de cada uno.
// Una sola tinta por color de prenda: crema en negro y en azul oscuro (Barça), negro en blanco.
export const PENAS = {
  noventa: 'madrid', cana: 'madrid', cibeles: 'madrid', tercio: 'madrid', lisboa: 'madrid', chamartin: 'madrid',
  disfrutad: 'barca', vermut: 'barca', pa: 'barca', remuntada: 'barca', mosaico: 'barca',
  ganar: 'seleccion', cielo: 'seleccion',
};
const TINTAS_PENA = {
  madrid: { negro: ['crema'], blanco: ['negro'] },
  barca: { negro: ['crema'], azuloscuro: ['crema'] },
  seleccion: { negro: ['crema'], blanco: ['negro'], rojo: ['crema'] },   // rojo: herramientas/estampar_espana_roja.py (detalles azules)
};
export const esPena = (p) => !!PENAS[p.diseno];
const TINTAS_DE = { amf: TINTAS, calderon: TINTAS_CAL, ...Object.fromEntries(Object.entries(PENAS).map(([d, eq]) => [d, TINTAS_PENA[eq]])) };
export const tintasDe = (p, color) => (TINTAS_DE[p.diseno] || {})[color] || [];
export const TINTA_NOMBRE = { oro: 'Oro', rojo: 'Rojo', blanco: 'Blanco', negro: 'Negro', crema: 'Crema', marino: 'Azul marino' };
export const TINTA_HEX = { oro: '#d4a23c', rojo: '#c22a2c', blanco: '#f2f0ec', negro: '#1d1d1b', crema: '#f3ead6', marino: '#1c2a4f' };
export const conTinta = (src, t) => (t && t !== 'oro' ? src.replace(/-oro\.webp$/, `-${t}.webp`) : src);

// yRef (px de la foto) queda a la altura hRef de la percha (unidades de prendas.js)
const CREW = 'M366 56 C372 80 404 132 464 132 C524 132 556 80 562 56 L562 30 L366 30 Z';
const TEE = 'M354 59 C358 112 396 165 461 165 C526 165 564 112 568 59 L568 30 L354 30 Z';
export const FOTOS = {
  camiseta: { tela: 'jersey', yRef: 59, hRef: 52, negro: { src: 'img/productos/camiseta-negra.webp', cuello: TEE }, blanco: { src: 'img/productos/camiseta-blanca.webp', cuello: TEE } },
  sudadera: { tela: 'felpa', yRef: 56, hRef: 52, negro: { src: 'img/productos/sudadera-negra.webp', cuello: CREW }, blanco: { src: 'img/productos/sudadera-blanca.webp', cuello: CREW } },
  capucha: { tela: 'felpa', yRef: 140, hRef: 61,
    negro: { src: 'img/productos/capucha-negra.webp', cuello: 'M322 40 L344 83 Q372 118 401 146 Q432 178 456 188 Q494 178 531 146 Q562 106 590 70 L608 40 L600 20 L330 20 Z' },
    blanco: { src: 'img/productos/capucha-blanca.webp', cuello: 'M322 42 L356 96 Q386 128 420 156 Q446 176 466 181 Q486 176 507 156 Q538 130 564 103 L614 42 L606 20 L330 20 Z' } },
};

// Qué modelo le toca a cada producto: camiseta, sudadera o sudadera con capucha
// Las mismas fotos con el diseño estampado (tinta oro)
const estampada = (f) => ({ ...f, src: f.src.replace('img/productos/', 'img/productos/estampados/').replace('.webp', '-oro.webp') });
export const FOTOS_AMF = Object.fromEntries(Object.entries(FOTOS).map(([k, m]) => [k, { ...m, negro: estampada(m.negro), blanco: estampada(m.blanco) }]));
// Calderón 1903: <prenda>-calderon.webp (delante) y <prenda>-calderon-espalda.webp (detrás, solo en la ficha)
const calderon = (f) => ({ ...f, src: f.src.replace('img/productos/', 'img/productos/estampados/').replace('.webp', '-calderon.webp') });
// la prenda roja es la blanca teñida (herramientas/teñir.py): mismo recorte y mismo hueco del cuello
const roja = (f) => ({ ...f, src: f.src.replace('-blanca.webp', '-roja.webp') });
export const FOTOS_CAL = Object.fromEntries(Object.entries(FOTOS).map(([k, m]) => [k, { ...m, negro: calderon(m.negro), rojo: calderon(roja(m.blanco)) }]));
// Peñas: <prenda>-<color>-<diseño>.webp. El hueco del cuello es el de la foto lisa (las teñidas salen de la blanca)
const ARCHIVO = { negro: 'negra', blanco: 'blanca', azuloscuro: 'azul', rojo: 'roja' };
const deDiseno = (diseno, colores) => Object.fromEntries(Object.entries(FOTOS).map(([k, m]) => [k, {
  tela: m.tela, yRef: m.yRef, hRef: m.hRef,
  ...Object.fromEntries(colores.map((c) => [c, { src: `img/productos/estampados/${k}-${ARCHIVO[c]}-${diseno}.webp`, cuello: m[c === 'negro' ? 'negro' : 'blanco'].cuello }])),
}]));
const FOTOS_PENAS = Object.fromEntries(Object.entries(PENAS).map(([d, eq]) => [d, deDiseno(d, Object.keys(TINTAS_PENA[eq]))]));
// La foto de la espalda de los diseños que la llevan (Calderón y peñas)
const CON_ESPALDA = new RegExp(`-(calderon|${Object.keys(PENAS).join('|')})\\.webp$`);
export const espaldaDe = (src) => src.replace(CON_ESPALDA, '-$1-espalda.webp');
const FOTOS_DE = { amf: FOTOS_AMF, calderon: FOTOS_CAL, ...FOTOS_PENAS };

export const modeloDe = (p, neck) => (p.type === 'tee' ? 'camiseta' : p.type === 'hoodie' ? (neck === 'crew' ? 'sudadera' : 'capucha') : null);
export const fotoDe = (p, colorKey, neck) => { const m = (FOTOS_DE[p.diseno] || FOTOS)[modeloDe(p, neck)]; return (m && m[colorKey]) || null; };

// Imágenes ya cargadas para el 3D (si alguna falla, esa prenda se dibuja a mano)
const cargadas = new Map();
const pidiendo = new Map();
const carga = (f) => {
  if (!pidiendo.has(f.src)) {
    pidiendo.set(f.src, new Promise((ok) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => { cargadas.set(f.src, im); ok(); };
      im.onerror = () => { console.warn('Vestuario: no se pudo cargar', f.src); pidiendo.delete(f.src); ok(); };
      im.src = f.src;
    }));
  }
  return pidiendo.get(f.src);
};
// Al arrancar, las de siempre. Las de peña son muchas: se piden al entrar en su barra (cargaFotos)
export function precarga() {
  return Promise.all([...Object.values(FOTOS), ...Object.values(FOTOS_AMF), ...Object.values(FOTOS_CAL)].flatMap((m) => [m.negro, m.blanco, m.rojo].filter(Boolean)).map(carga));
}
export const cargaFotos = (fotos) => Promise.all(fotos.filter(Boolean).map(carga));
export const imagenDe = (f) => (f ? cargadas.get(f.src) || null : null);
