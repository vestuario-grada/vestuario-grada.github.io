'use strict';
// portada.js (la fachada dibujada) ya no se usa: la portada es una cubierta con foto
import { LIENZO, FOTOS, fotoDe, modeloDe, TINTA_NOMBRE, TINTA_HEX, conTinta, tintasDe, espaldaDe, PENAS, esPena, cargaFotos } from './fotos.js';
import { TIENDA, PAGINAS, ENLACES_INFO, envioTexto } from './legal.js';
// Lo que se ve y cuándo (al ritmo de las redes): calendario.js
import { revelado, estadoDe, avisoActual, cuentaAtras, fechaCorta, madrid, ahora, SIMULADA, fechaDe, CALENDARIO } from './calendario.js';

/* =========================================================
   DATOS DE LA TIENDA
   Cada diseño tiene tres modelos: camiseta, sudadera con capucha y
   sudadera de cuello redondo. Hay 15 diseños: Against Modern Football
   (tinta a elegir, en La grada), Calderón 1903 (Colchoneros) y los 13
   de peña (Merengues, Culés y La selección). Los que llevan dibujo
   detrás (Calderón y peñas) giran en la ficha. La ropa lisa de muestra
   sale en Camisetas y Sudaderas (los 24 productos
   anteriores están en archivo/2026-11-24-lisas-dibujadas/script.js).
   ========================================================= */

const COLORS = {
  blanco:   { name: 'Blanco',        hex: '#f4f4f3', ink: '#d9d4c8' },
  negro:    { name: 'Negro',         hex: '#1d1d1c', ink: '#4a4a46' },
  verde:    { name: 'Verde césped',  hex: '#1f5f3f', ink: '#f4f1ea' },
  granate:  { name: 'Granate',       hex: '#6e1f2a', ink: '#f4e9d8' },
  marino:   { name: 'Marino',        hex: '#1f2a44', ink: '#f4f1ea' },
  azul:     { name: 'Azul',          hex: '#1d3f8f', ink: '#f4f1ea' },
  crema:    { name: 'Crema',         hex: '#e6d8bb', ink: '#f4f1ea' },
  gris:     { name: 'Gris jaspeado', hex: '#a9a8a3', ink: '#f4f1ea' },
  rojo:     { name: 'Rojo',          hex: '#c41e2e', ink: '#f4f1ea' },   // rojo Atleti, el de la prenda roja del Calderón (2026-12-01)
  amarillo: { name: 'Amarillo',      hex: '#e8b923', ink: '#f4f1ea' },
  azuloscuro: { name: 'Azul oscuro', hex: '#222448', ink: '#f4f1ea' },   // la prenda azul de las peñas del Barça (2026-12-01)
};

const CATEGORIES = [
  { id: 'camisetas', name: 'Camisetas', blurb: 'Manga corta, cuello redondo y algo que contar en el pecho. O nada, si la quieres lisa.' },
  { id: 'sudaderas', name: 'Sudaderas', blurb: 'Con capucha para las noches de partido en enero, de cuello redondo para todo lo demás.' },
];

const PRODUCTS = [
  { id: 'camiseta', cat: 'camisetas', type: 'tee', price: 24.99, name: 'Camiseta', colors: ['negro', 'blanco'], desc: 'Lisa, de manga corta y cuello redondo. La que te pones debajo de la bufanda.' },
  { id: 'sudadera', cat: 'sudaderas', type: 'hoodie', price: 44.99, name: 'Sudadera', colors: ['negro', 'blanco'], desc: 'Lisa, de felpa, con puños y cintura de canalé. Para ir al campo cuando refresca.' },
  // Diseño «Against Modern Football»: solo en La grada y en Novedades
  { id: 'amf-camiseta', cat: 'camisetas', type: 'tee', diseno: 'amf', price: 24.99, name: 'Camiseta', colors: ['negro', 'blanco'], desc: 'Para los que se acuerdan del balón de cuero y del fútbol del domingo a las cinco. Laurel y balón en el pecho, y nada más.' },
  { id: 'amf-sudadera', cat: 'sudaderas', type: 'hoodie', diseno: 'amf', price: 44.99, name: 'Sudadera', colors: ['negro', 'blanco'], desc: 'Felpa, puños de canalé y el balón de cuero con su laurel en el pecho. Para los que echan de menos el fútbol del domingo a las cinco.' },
  // Diseño «Calderón 1903»: homenaje al viejo estadio, en Colchoneros y en Novedades
  { id: 'cal-camiseta', cat: 'camisetas', type: 'tee', diseno: 'calderon', price: 27.99, name: 'Camiseta', colors: ['negro', 'rojo'], desc: 'Delante, un 1903 pequeño con su laurel, a la altura del corazón. Detrás, el Calderón a orillas del Manzanares, «Orgullo de Madrid» y las coordenadas, por si alguien las ha olvidado.' },
  { id: 'cal-sudadera', cat: 'sudaderas', type: 'hoodie', diseno: 'calderon', price: 47.99, name: 'Sudadera', colors: ['negro', 'rojo'], desc: 'Felpa gorda para las tardes de río. Delante, un 1903 pequeño con su laurel; detrás, el Calderón entero, «Orgullo de Madrid» y las coordenadas del viejo estadio.' },
];
// Diseños de peña (2026-12-01): [diseño, sección, nombre, texto de la camiseta, texto de la sudadera]
// OJO antes de vender: la foto de «chamartin» es de origen desconocido y pequeña; «TERCIOS» y «Último Tercio»
// están registradas en la clase 25 (mirar «tercio»); las imágenes de ChatGPT son de muestra.
const PENA_DATOS = [
  ['noventa', 'merengues', '«90 minuti son molto longo»',
    'Delante, el 1902 dentro de su laurel. Detrás, el estadio y la frase que avisa a cualquiera que venga ganando: aquí noventa minutos se hacen muy largos.',
    'Para las noches de vuelta en las que hay que levantar dos goles. 1902 y laurel delante; detrás, el estadio, la frase entera y sus coordenadas.'],
  ['cana', 'merengues', '«Caña, tapa y remontada»',
    'El plan completo de un miércoles de Europa, en la espalda: la caña, la tapa y lo que viene después. Delante, el 1902 con su laurel.',
    'Para el que ve la primera parte en la barra y sufre lo justo. Detrás, la mesa servida y «Caña, tapa y remontada»; delante, 1902 y laurel.'],
  ['cibeles', 'merengues', '«Nos vemos en Cibeles»',
    'La despedida de los días de final. Detrás, la fuente de noche rodeada de bufandas blancas, con sus coordenadas para que nadie se pierda. Delante, 1902 y laurel.',
    'Las celebraciones acaban tarde y en mayo todavía refresca. La fuente de noche en la espalda y el 1902 con su laurel en el pecho.'],
  ['tercio', 'merengues', '«Un tercio y tres puntos»',
    'Lo que se le pide a un domingo. Detrás, la barra de un bar castizo con su tercio, su caña y el bocata de calamares. Delante, el 1902 en el laurel.',
    'Para ir andando del bar al campo. En la espalda, la barra con el tercio y el bocata de calamares; en el pecho, 1902 y laurel.'],
  ['lisboa', 'merengues', '«En Lisboa, hasta el final»',
    'Si lees 92:48 y se te eriza la piel, no hace falta explicarte nada. Detrás, el marcador de bombillas con el 1-1; delante, el 1902 con su laurel.',
    'El 92:48 en un marcador de bombillas, a toda espalda, para recordar que los partidos se juegan hasta el final. Delante, 1902 y laurel.'],
  ['chamartin', 'merengues', '«El viejo Chamartín»',
    'Para quien heredó las historias del abuelo. Detrás, el estadio antiguo visto desde el aire, en blanco y negro. Delante, 1902 y laurel.',
    'Felpa para escuchar batallas de cuando se iba al campo con boina. El viejo estadio en blanco y negro detrás y el 1902 en su laurel delante.'],
  ['disfrutad', 'cules', '«Salid y disfrutad»',
    'La charla más corta antes de una final, y la que mejor salió. Detrás, el estadio con la montaña y el mar; delante, el 1899 con su laurel.',
    'Para los que van al campo a pasarlo bien y dejan que el resultado venga solo. El estadio entre la montaña y el mar en la espalda; 1899 y laurel en el pecho.'],
  ['vermut', 'cules', '«Fem penya i fem vermut»',
    'La previa de los de siempre: sifón, vermut, aceitunas y berberechos en la espalda. Delante, el 1899 dentro del laurel.',
    'Para la terraza del domingo a mediodía, cuando el partido es por la noche y hay tiempo de sobra. Vermut completo detrás; 1899 y laurel delante.'],
  ['pa', 'cules', '«Pa amb tomàquet i tres punts»',
    'Cena de partido como manda la casa. Detrás, el pan con tomate, el fuet, el porrón y las cañas; delante, 1899 y laurel.',
    'Con la mesa puesta en la espalda: pan con tomate, fuet y porrón. Si además caen los tres puntos, noche redonda. En el pecho, el 1899 con su laurel.'],
  ['remuntada', 'cules', '«Remuntada, jo hi era»',
    'Para los que estaban, y para los que dicen que estaban. Detrás, el 6-1 en un marcador de bombillas, con el minuto 95 y la fecha. Delante, 1899 y laurel.',
    'Si cuentas el 8 de marzo de 2017 como si lo hubieras jugado tú, esta es la tuya: el 6-1 y el 95 en la espalda. Delante, el 1899 en su laurel.'],
  ['mosaico', 'cules', '«Aixequem la cartulina»',
    'Ese minuto antes del partido en el que la grada entera levanta el brazo. Detrás, el mosaico a franjas con el cielo del atardecer; delante, 1899 y laurel.',
    'Para el que llega pronto y no deja la cartulina en el asiento. El estadio hecho mosaico en la espalda y el 1899 con su laurel delante.'],
  ['ganar', 'seleccion', '«Ganar, ganar y volver a ganar»',
    'Delante, un sello redondo que pide ganar tres veces, con las dos estrellas y la bandera. Detrás, dos manos de fresco que casi se tocan, con una estrella en cada dedo.',
    'Receta corta para un verano largo. El sello con las dos estrellas en el pecho; en la espalda, las manos del fresco y la frase entera.'],
  ['cielo', 'seleccion', '«Tocamos el cielo»',
    'Detrás, dos manos hechas de puntos y una estrella de oro en cada dedo. Delante, el laurel con las dos estrellas, la bandera y 2010 · 2026.',
    'Para acordarte de dos veranos con dieciséis años de por medio. Las manos y las estrellas en la espalda; en el pecho, el laurel con 2010 · 2026.'],
];
PENA_DATOS.forEach(([d, , , camiseta, sudadera]) => {
  const colors = ['negro', PENAS[d] === 'barca' ? 'azuloscuro' : 'blanco', ...(PENAS[d] === 'seleccion' ? ['rojo'] : [])];
  PRODUCTS.push(
    { id: `${d}-camiseta`, cat: 'camisetas', type: 'tee', diseno: d, price: 27.99, name: 'Camiseta', colors, desc: camiseta },
    { id: `${d}-sudadera`, cat: 'sudaderas', type: 'hoodie', diseno: d, price: 47.99, name: 'Sudadera', colors, desc: sudadera },
  );
});
const DISENO_NOMBRE = { amf: 'Against Modern Football', calderon: 'Calderón 1903', ...Object.fromEntries(PENA_DATOS.map(([d, , nombre]) => [d, nombre])) };
// En qué sección cuelga cada diseño (el orden de aquí es el orden dentro de la sección)
const DISENO_SECCION = { amf: 'grada', calderon: 'colchoneros', ...Object.fromEntries(PENA_DATOS.map(([d, seccion]) => [d, seccion])) };
// Calendario: los diseños aún no anunciados en redes se quitan de la tienda (secciones, catálogos, perchas,
// Novedades, portada y valla salen de DISENO_SECCION). Los que llegan pronto se guardan para la tarjeta «Próximamente».
const SECCION_DE = { ...DISENO_SECCION };
const PROXIMO_DISENO = {};   // sección → [diseño, …]
Object.keys(DISENO_SECCION).forEach((d) => {
  const st = estadoDe('diseño', d);
  if (st === 'visible') return;
  if (st === 'proximo') (PROXIMO_DISENO[DISENO_SECCION[d]] ||= []).push(d);
  delete DISENO_SECCION[d];
});
const fechaDiseno = (d) => fechaDe(CALENDARIO.find((e) => e.tipo === 'diseño' && e.id === d));
// Un producto se ve si su diseño y él mismo ya están anunciados
const seVe = (p) => !!p && revelado('producto', p.id) && (!p.diseno || p.diseno in DISENO_SECCION);
// Corte: se elige en la ficha (de momento hay una sola foto por prenda)
const FITS = [
  { id: 'slim', name: 'Ceñida', note: 'Sigue la forma del cuerpo.' },
  { id: 'over', name: 'Oversize', note: 'Holgada y por debajo de la cadera. +5 €', extra: 5 },   // la prenda oversize cuesta más en Printful (2026-12-02)
];
const fitName = (id) => (FITS.find((f) => f.id === id) || FITS[0]).name;
// Precio según el corte: el oversize suma su recargo
const precioDe = (p, fit) => Math.round((p.price + ((FITS.find((f) => f.id === fit) || FITS[0]).extra || 0)) * 100) / 100;

// Secciones de la tienda: cada una con el carácter de una afición (colores, materiales, objetos).
// OJO: los motes de afición también pueden ser marcas. Hay que comprobarlos antes de vender.
// aficion, year y colors son datos para los diseños que aún están por hacer.
const TEAMS = [
  { id: 'merengues', name: 'Merengues', aficion: 'merengues', year: 1902, text: 'Blanco de arriba abajo y más copas de las que caben en la vitrina. Aquí cuelgan seis diseños, del viejo Chamartín al 92:48.', textoAntes: 'Blanco de arriba abajo y más copas de las que caben en la vitrina. Sus diseños se estrenan muy pronto.', colors: ['blanco', 'crema', 'negro'], flag: ['#f4f1ea', '#6b3fa0'],
    look: { wall: 'concrete', signColor: '#efe6d2', fixture: 'wall', spots: true,
      decor: { pieces: ['frame:campeones', 'trophies:big.gold,tall.silver,cup.gold', 'frame:remontada', 'pennant'], colors: ['#f4f1ea', '#1d1d1b', '#c9a45c'] } } },
  { id: 'colchoneros', name: 'Colchoneros', aficion: 'colchoneros', year: 1903, portada: ['crew', 'negro'], text: 'Las rayas rojas y blancas salieron de la tela barata de los colchones, y el mote vino detrás. Aquí cuelga el Calderón 1903, para los que todavía bajan al río a mirar dónde estaba.', colors: ['rojo', 'blanco', 'marino'], flag: ['#b3262d', '#f4f1ea'],
    look: { wall: 'brick', signColor: '#efe6d2',
      decor: { pieces: ['frame:noche', 'boots', 'frame:ultimo', 'trophies:cup.silver,ball', 'scarf'], colors: ['#b3262d', '#f4f1ea', '#1f2a44'], bunting: true } } },
  { id: 'cules', name: 'Culés', aficion: 'culés', year: 1899, text: 'El mote se lo puso una tapia: desde la calle solo se veían los culos de los que miraban el partido sentados encima. Aquí cuelgan cinco diseños para hacer penya.', textoAntes: 'El mote se lo puso una tapia: desde la calle solo se veían los culos de los que miraban el partido sentados encima. Sus diseños se estrenan muy pronto.', colors: ['azul', 'granate', 'amarillo'], flag: ['#1d3f8f', '#7c2233'],
    look: { wall: 'slats', signColor: '#c9a45c', fixture: 'wall',
      decor: { pieces: ['trophies:cup.gold,big.gold,cup.gold', 'frame:olimpico', 'frame:chilena', 'pennant'], colors: ['#1d3f8f', '#7c2233', '#e8b923'], bunting: true } } },
  // Internacional, quitada de momento (Daniel, 2026-12-01). Para recuperarla: quitar el /* */ y retocar el texto de la alineación.
  /* { id: 'internacional', name: 'Internacional', text: 'Para los que se van detrás de su equipo: maleta, andén y el panel de salidas en una noche de Copa.', colors: ['negro', 'gris', 'marino'], flag: ['#24302f', '#f2c200'],
    look: { wall: 'tiles', signColor: '#1d1d1b',
      decor: { pieces: ['frame:parada', 'scarf', 'frame:penalti', 'trophies:tall.silver,ball,cup.gold', 'boots'], colors: ['#c8102e', '#151515', '#f2c200', '#1f2a44'], bunting: true } } }, */
  { id: 'seleccion', name: 'La selección', year: 1920, text: 'Julio, una terraza con bombillas y la tele sacada a la calle para ver a España. Aquí cuelgan dos diseños con sus dos estrellas.', textoAntes: 'Julio, una terraza con bombillas y la tele sacada a la calle para ver a España. Sus diseños se estrenan muy pronto.', colors: ['rojo', 'amarillo', 'marino'], flag: ['#b3262d', '#f1bf00'],
    look: { wall: 'panel', signColor: '#f1bf00',
      decor: { pieces: ['frame:campeones', 'scarf', 'trophies:big.gold', 'frame:ultimo'], colors: ['#b3262d', '#f1bf00'], bunting: true } } },
  { id: 'grada', name: 'La grada', text: 'Para los que van al fútbol por el fútbol: cemento frío, bombo y bocadillo en el descanso. Aquí cuelga Against Modern Football.', colors: ['verde', 'negro', 'crema'], flag: ['#1d1d1b', '#f4f1ea'], portada: ['crew', 'blanco'],
    look: { wall: 'concrete', signColor: '#c9a45c', spots: true,
      decor: { pieces: ['frame:noche', 'scarf', 'trophies:ball,cup.silver', 'frame:ultimo', 'pennant'], colors: ['#232321', '#c9a45c', '#f4f1ea'], bunting: true } } },
];
// Calendario: una sección con fecha futura no sale hasta que llega (tipo 'sección' en calendario.js)
for (let i = TEAMS.length - 1; i >= 0; i--) if (!revelado('sección', TEAMS[i].id)) TEAMS.splice(i, 1);
const teamById = (id) => TEAMS.find((t) => t.id === id);
// Mientras sus diseños no se han anunciado, la sección no los describe
const textoDe = (t) => (t.textoAntes && !disenosDe(t).length ? t.textoAntes : t.text);
const teamNum = (t) => String(TEAMS.indexOf(t) + 1).padStart(2, '0');

// Lo que se enseña: [producto, cuello]. Cada uno es una foto distinta
function productById(id) { return PRODUCTS.find((p) => p.id === id); }
const tresDe = (camiseta, sudadera) => [[productById(camiseta), ''], [productById(sudadera), 'hood'], [productById(sudadera), 'crew']];
const idDe = (d, prenda) => `${d === 'calderon' ? 'cal' : d}-${prenda}`;
const modelosDiseno = (d) => tresDe(idDe(d, 'camiseta'), idDe(d, 'sudadera'));
const disenosDe = (t) => (t ? Object.keys(DISENO_SECCION).filter((d) => DISENO_SECCION[d] === t.id) : []);
const MODELOS = tresDe('camiseta', 'sudadera');
const TODOS = [...MODELOS, ...Object.keys(DISENO_SECCION).flatMap(modelosDiseno)].filter(([p]) => seVe(p));
// Cada sección enseña sus diseños; la que no tiene ninguno, los lisos
const modelosDe = (t) => { const ds = disenosDe(t); return ds.length ? ds.flatMap(modelosDiseno) : MODELOS; };

const CLOTH_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

/* ========================================================= */

const fmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;
// ?shot en la URL: modo captura (sin la entrada rodando de las perchas)
const SHOT = location.search.includes('shot');
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
const modelosEn = (catId) => TODOS.filter(([p]) => p.cat === catId);
// el segundo color es el claro (blanco) o, en el Calderón, el rojo Atleti (2026-12-01)
const colorDe = (i, p) => (i % 2 ? (p ? p.colors[1] : 'blanco') : 'negro');
const count = (k) => `${k} ${k === 1 ? 'prenda' : 'prendas'}`;

// Opciones: el cuello de las sudaderas
const OPTIONS = {
  hoodie: { label: 'Cuello', values: [
    { id: 'hood', name: 'Con capucha', note: 'Capucha y cordones.' },
    { id: 'crew', name: 'Cuello redondo', note: 'Para llevar debajo del abrigo.' },
  ] },
};
const optionsFor = (p) => OPTIONS[p.type] || null;
const defaultOpt = (p) => (optionsFor(p) ? optionsFor(p).values[0].id : '');
const optName = (p, id) => { const o = optionsFor(p), v = o && o.values.find((x) => x.id === id); return v ? v.name : ''; };
// Nombre completo del modelo («Sudadera con capucha»)
const titleOf = (p, id) => `${p.type !== 'hoodie' ? p.name : id === 'crew' ? `${p.name} de cuello redondo` : `${p.name} con capucha`}${p.diseno ? ` ${DISENO_NOMBRE[p.diseno]}` : ''}`;
const hrefOf = (p, color, opt = '', team = '') => `#/p/${[p.id, color, opt, team].filter(Boolean).join('/')}`;
// Lo que necesita el 3D: en sudaderas, si lleva capucha
const optSpec = (p, id) => ({ fit: p.fit, hood: p.type !== 'hoodie' || id !== 'crew' });
const sizesFor = () => CLOTH_SIZES;

/* =========================================================
   DIBUJOS SVG DE LOS PRODUCTOS
   Cada prenda se dibuja por piezas (delante, espalda, capucha,
   cordones…) para poder moverlas por separado en 3D.
   ========================================================= */

// Degradados compartidos: dan volumen (luz en el centro, sombra en los bordes)
document.body.insertAdjacentHTML('afterbegin', `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <linearGradient id="g-vol" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity=".26"/>
    <stop offset=".2" stop-color="#000" stop-opacity=".03"/>
    <stop offset=".42" stop-color="#fff" stop-opacity=".13"/>
    <stop offset=".62" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".85" stop-color="#000" stop-opacity=".08"/>
    <stop offset="1" stop-color="#000" stop-opacity=".3"/>
  </linearGradient>
  <linearGradient id="g-top" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".14"/>
    <stop offset=".3" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".8" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".18"/>
  </linearGradient>
  <linearGradient id="g-cyl" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity=".38"/>
    <stop offset=".18" stop-color="#000" stop-opacity=".06"/>
    <stop offset=".3" stop-color="#fff" stop-opacity=".38"/>
    <stop offset=".42" stop-color="#fff" stop-opacity=".04"/>
    <stop offset=".78" stop-color="#000" stop-opacity=".12"/>
    <stop offset="1" stop-color="#000" stop-opacity=".42"/>
  </linearGradient>
</defs></svg>`);

const SHADE = 'rgba(0,0,0,.16)';
const TEE = 'M70 18 Q100 36 130 18 L170 34 L197 80 L167 96 L158 86 L158 208 Q100 214 42 208 L42 86 L33 96 L3 80 L30 34 Z';
const TEE_SIDES = 'M42 86 L42 208 Q52 210 62 210 L58 92 Z M158 86 L158 208 Q148 210 140 210 L144 92 Z';
const TEE_FOLDS = 'M64 104 Q70 150 61 206 M136 104 Q130 152 139 206 M98 158 Q104 186 99 210 M34 46 Q46 62 40 84 M166 46 Q154 62 160 84';
const HOOD = 'M62 38 Q64 6 100 6 Q136 6 138 38 Q120 54 100 54 Q80 54 62 38 Z';
const HOODIE = 'M66 32 L134 32 L172 46 L196 178 L170 184 L156 100 L158 216 Q100 224 42 216 L44 100 L30 184 L4 178 L28 46 Z';
const HOODIE_FOLDS = 'M60 110 Q66 160 58 210 M140 110 Q134 160 142 210 M34 74 Q34 120 22 166 M166 74 Q166 120 178 166';
const HOOK = `
  <path d="M100 46 L24 80 Q17 84 26 86 L174 86 Q183 84 176 80 Z" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linejoin="round"/>
  <path d="M100 44.5 L24 78.5 M26 84.5 L174 84.5" fill="none" stroke="#e2b382" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M100 48 L100 24 A11 11 0 0 0 78 24" fill="none" stroke="#a3a3a0" stroke-width="4" stroke-linecap="round"/>
  <path d="M100 48 L100 24 A11 11 0 0 0 78 24" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2" stroke-linecap="round"/>`;

const vol = (d) => `<path d="${d}" fill="url(#g-vol)"/><path d="${d}" fill="url(#g-top)"/>`;
// Capa de sombra que se oscurece según hacia dónde mira la prenda (la controla la física)
const shade = (d, v) => `<path d="${d}" fill="#000" style="opacity:var(${v},0)"/>`;
const folds = (d, w = 7) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".07" stroke-width="${w}" stroke-linecap="round"/>`;
// Piezas de cada prenda, lisa y sin estampado (coordenadas de 200 de ancho)
function parts(p, colorKey, opt = '') {
  const { hex, ink } = COLORS[colorKey];
  const base = (d) => `<path d="${d}" fill="${hex}" stroke="${SHADE}" stroke-width="1.5" stroke-linejoin="round"/>`;
  switch (p.type) {
    case 'tee':
      return {
        front: `${base(TEE)}${folds(TEE_FOLDS)}<path d="${TEE_SIDES}" fill="rgba(0,0,0,.06)"/>
          <path d="M70 18 Q100 40 130 18" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="5" stroke-linecap="round"/>
          ${vol(TEE)}${shade(TEE, '--sf')}`,
        back: `${base(TEE)}${folds(TEE_FOLDS)}
          <path d="M70 18 Q100 28 130 18" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="5" stroke-linecap="round"/>
          ${vol(TEE)}${shade(TEE, '--sb')}`,
      };
    case 'hoodie':
      return {
        hood: `${base(HOOD)}<path d="${HOOD}" fill="rgba(0,0,0,.12)"/>${vol(HOOD)}${shade(HOOD, '--sf')}`,
        front: `${base(HOODIE)}${folds(HOODIE_FOLDS, 8)}
          ${opt === 'crew' ? '<path d="M79 31 Q100 50 121 31 Q100 38 79 31 Z" fill="rgba(0,0,0,.38)"/><path d="M79.5 33 Q100 50.5 120.5 33" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="4"/>' : '<path d="M78 34 Q100 20 122 34 Q112 48 100 48 Q88 48 78 34 Z" fill="rgba(0,0,0,.38)"/>'}
          <path d="M66 166 L134 166 L142 200 L58 200 Z" fill="rgba(0,0,0,.08)"/>
          <path d="M66 166 L134 166" stroke="rgba(0,0,0,.14)" stroke-width="1.5"/>
          <path d="M42 206 L158 206" stroke="rgba(0,0,0,.14)" stroke-width="9"/>
          <path d="M7 172 L30 178 M170 178 L193 172" stroke="rgba(0,0,0,.16)" stroke-width="7"/>
          ${vol(HOODIE)}${shade(HOODIE, '--sf')}`,
        strL: `<path d="M93 48 Q92 66 91 84" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
          <rect x="89.3" y="83" width="3.4" height="7" rx="1.4" fill="${ink}"/>`,
        strR: `<path d="M107 48 Q108 62 109 77" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
          <rect x="107.3" y="76" width="3.4" height="7" rx="1.4" fill="${ink}"/>`,
        back: `${base(HOOD)}${base(HOODIE)}${folds(HOODIE_FOLDS, 8)}
          <path d="M64 30 Q58 100 100 110 Q142 100 136 30 Z" fill="${hex}" stroke="${SHADE}" stroke-width="1.5"/>
          <path d="M64 30 Q58 100 100 110 Q142 100 136 30 Z" fill="rgba(0,0,0,.14)"/>
          <path d="M100 36 L100 108" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/>
          <path d="M42 206 L158 206" stroke="rgba(0,0,0,.14)" stroke-width="9"/>
          ${vol(HOODIE)}${shade(HOODIE, '--sb')}`,
      };
    default:
      return { front: '', back: '' };
  }
}

const VIEWBOX_H = { tee: 222, hoodie: 230 };

// Foto del modelo (recorte con transparencia)
function imgFor(p, colorKey, opt = '', tinta = 'oro') {
  const f = fotoDe(p, colorKey, opt);
  return f ? conTinta(f.src, tinta) : null;
}
// prisa: la foto que se ve nada más entrar (cubierta y ficha). Las demás se piden al acercarse (hay más de 150)
function photoTag(p, colorKey, opt = '', tinta = 'oro', atras = false, prisa = false) {
  const src = imgFor(p, colorKey, opt, tinta);
  return `<img class="foto" src="${atras ? espaldaDe(src) : src}" width="${LIENZO.w}" height="${LIENZO.h}" alt="${esc(`${titleOf(p, opt)}, ${COLORS[colorKey].name.toLowerCase()}${atras ? ', espalda' : ''}`)}" draggable="false" ${prisa ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
// En catálogo, Novedades y carrito las peñas se enseñan por detrás: por delante, las de un equipo son iguales
const srcCatalogo = (p, colorKey, opt = '', tinta) => { const src = imgFor(p, colorKey, opt, tinta); return esPena(p) ? espaldaDe(src) : src; };
const fotoCatalogo = (p, colorKey, opt = '', tinta) => photoTag(p, colorKey, opt, tinta, esPena(p));

// Dibujo plano: solo se usa si un color no tiene foto
// El corte en el dibujo plano: oversize (ancha y larga) o ceñida (estrecha)
const FIT_SVG = { over: 'translate(100 18) scale(1.13 1.07) translate(-100 -18)', slim: 'translate(100 0) scale(.9 1) translate(-100 0)' };

function flatInner(p, colorKey, opt = '') {
  const g = parts(p, colorKey, opt);
  const inner = p.type === 'hoodie' && opt !== 'crew' ? g.hood + g.front + g.strL + g.strR : g.front;
  return `<g transform="${FIT_SVG[p.fit] || ''}">${inner}</g>`;
}

// Percha con su foto colgada: foto entera, percha y otra vez la foto sin el hueco del cuello,
// para que la percha quede por dentro. Suelta (dibujos de la portada) o en su propio SVG.
const PERCHA = `
  <path d="M50 72 Q70 58 88 51 Q100 46 112 51 Q130 58 150 72" fill="none" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/>
  <path d="M60 64 Q76 54 90 49.5 Q100 45.5 110 49.5" fill="none" stroke="#e2b382" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M100 48 L100 24 A11 11 0 0 0 78 24" fill="none" stroke="#a3a3a0" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M100 48 L100 24 A11 11 0 0 0 78 24" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2" stroke-linecap="round"/>`;
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  ${Object.entries(FOTOS).flatMap(([m, f]) => ['negro', 'blanco', 'rojo', 'azuloscuro'].map((k) => `<clipPath id="cuello-${m}-${k}"><path clip-rule="evenodd" d="M-9 -9 H${LIENZO.w + 9} V${LIENZO.h + 9} H-9 Z ${(f[k] || f.blanco).cuello}"/></clipPath>`)).join('')}
</defs></svg>`);
function hungSVG(p, colorKey, opt = '') {
  const f = fotoDe(p, colorKey, opt), m = modeloDe(p, opt);
  if (!f) return `${HOOK}<g transform="translate(0 60)">${flatInner(p, colorKey, opt)}</g>`;
  const im = `<image href="${f.src}" width="${LIENZO.w}" height="${LIENZO.h}"/>`, M = FOTOS[m];
  const g = (x) => `<g transform="translate(${(100 - LIENZO.w * 0.12).toFixed(2)} ${(M.hRef - M.yRef * 0.24).toFixed(2)}) scale(.24)">${x}</g>`;
  return `${g(im)}${PERCHA}${g(`<g clip-path="url(#cuello-${m}-${colorKey})">${im}</g>`)}`;
}
function hangerSVG(p, colorKey, opt = '') {
  return `<svg viewBox="0 0 200 292" aria-hidden="true" style="overflow:visible">${hungSVG(p, colorKey, opt)}</svg>`;
}

/* =========================================================
   3D (Three.js). Si el navegador no puede (sin WebGL o sin
   conexión al CDN), la tienda sigue funcionando con los
   dibujos planos de arriba.
   ========================================================= */

document.documentElement.classList.add('js');
let T3 = null;
// El 3D llega aparte (Three.js, fuentes de los carteles y fotos): la página se pinta ya
// y solo las perchas esperan a que esté listo (antes la portada salía en blanco hasta entonces)
// En móviles con poca memoria o con «ahorro de datos» la tienda va sin 3D (dibujo plano): pesa mucho menos
const LIGERO = !SHOT && ((navigator.connection && navigator.connection.saveData) || (isTouch && (navigator.deviceMemory || 8) <= 4));
const T3listo = (async () => {
  try {
    if (LIGERO) throw new Error('modo ligero');
    const m = await import('./3d/escenas.js');
    await m.init();
    T3 = m;
    document.documentElement.classList.add('gl3d');
  } catch (err) {
    document.documentElement.classList.add('sin3d');
    console.warn('Vestuario: 3D no disponible, se usa la versión plana.', err);
  }
})();
const colorObj = (key) => ({ key, ...COLORS[key] });
let view3d = null; // vista 3D activa que no es de perchas (taquillas, balda, peana)
// Para depurar desde la consola: vestuario.view, vestuario.rack
window.vestuario = { get view() { return view3d; }, get rack() { return rack; }, get racks() { return racks; }, get spots() { return spotViews; } };

/* =========================================================
   FÍSICA DE LAS PERCHAS
   Cada percha se desliza por la barra (choca con las vecinas),
   se balancea, gira sobre el gancho y la tela va con retraso.
   Cada tipo de prenda tiene su peso y su carácter.
   El estado (números) se copia luego a la prenda 3D.
   ========================================================= */

const PROFILES = {
  //        masa       balanceo         giro     tela (retraso)               estirón por peso
  tee:    { mass: 1.9, k: 30, c: 2.7,  tk: 20,  cloth: .4,  ck: 90,  cc: 8,  sk: 90,  sc: 7 },
  retro:  { mass: 2.1, k: 27, c: 2.6,  tk: 18,  cloth: .32, ck: 80,  cc: 8,  sk: 80,  sc: 6.5 },
  hoodie: { mass: 3,   k: 19, c: 2.0,  tk: 13,  cloth: .25, ck: 55,  cc: 6,  sk: 34,  sc: 3.2 },
  scarf:  { mass: 1,   k: 34, c: 2.0,  tk: 22,  cloth: 0,   ck: 0,   cc: 0,  sk: 120, sc: 10 },
};
// Ángulo de la ropa colgada algo de lado y al pasar el ratón
const SIDE = -40, SIDE_HOVER = -14;
const SEG_K = [58, 48, 40, 34];
const HOME_K = 11, HOME_C = 6.5;
const DEG = Math.PI / 180;
const easeOutBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

let rack = null;      // la barra de una categoría o de la ficha
const racks = [];     // las barras de la portada (una por rincón)
const spotViews = []; // baldas y taquillas 3D de la portada
let spotObserver = null;

function makeHanger(el, i) {
  const p = productById(el.dataset.id), opt = el.dataset.opt || defaultOpt(p);
  return {
    el, p, prof: PROFILES[p.type] || PROFILES.tee, i, color: el.dataset.color || p.colors[0], priceText: fmt.format(p.price),
    name: titleOf(p, opt), opt, spec: optSpec(p, opt), glow: 0, fx: 0,
    home: 0, x: 0, vx: 0, z: 0, vz: 0, a: 0, va: 0, ax: 0, vax: 0,
    tw: 0, vtw: 0, spin: null, spinOff: 0, cl: 0, vcl: 0, st: 0, vst: 0,
    hd: { r: 0, vr: 0, x: 0, vx: 0 },
    ss: p.type === 'hoodie' ? [{ a: 0, v: 0 }, { a: 0, v: 0 }] : [],
    sg: p.type === 'scarf' ? SEG_K.map(() => ({ a: 0, v: 0 })) : [],
    bias: ((i % 3) - 1) * 3, sel: false, hover: false, drag: false, twDrag: false,
  };
}

// Barra de una sección o categoría. Con 3D, antes tienen que haber llegado las fotos de sus prendas
function montaBarra(scene, opciones) {
  const crea = () => { if (scene.isConnected) rack = createRack(scene, 'rail', opciones); };
  T3listo.then(() => {
    if (!scene.isConnected) return;
    if (!T3) { crea(); return; }
    cargaFotos($$('.hanger', scene).map((a) => fotoDe(productById(a.dataset.id), a.dataset.color, a.dataset.opt))).then(crea);
  });
}

// parked: las perchas esperan fuera de la barra hasta que se llama a R.enter()
// (en la portada entran rodando cuando el rincón aparece al hacer scroll)
function createRack(scene, mode, { sign = '', look = {}, parked = false } = {}) {
  const R = {
    scene, mode, hs: [], hw: 200, W: 0, L: 0, Rb: 0, parked: parked && !reduceMotion,
    walls: mode !== 'rail', raf: 0, last: 0, idle: 0, ptr: null, suppress: false, alive: true, view: null,
  };
  R.hs = $$('.hanger', scene).map(makeHanger);
  R.layout = () => rackLayout(R);
  rackLayout(R);
  // Ya empiezan de lado: si arrancaran de frente, se atravesarían unas a otras
  R.hs.forEach((h) => { h.x = h.home; if (mode === 'rail') h.tw = R.side + h.bias; });
  if (mode === 'rail' && !reduceMotion && !SHOT) {
    // Las perchas llegan rodando por la barra desde la derecha
    R.hs.forEach((h, i) => { h.x = h.home + R.W * 0.8 + i * R.hw * 0.32; h.vx = R.parked ? 0 : -420; });
  }
  R.enter = () => {
    if (!R.parked) return;
    R.parked = false;
    R.hs.forEach((h) => { h.vx = -420; });
    setTimeout(() => { R.walls = true; }, 1400);
    rackWake(R);
  };
  if (mode === 'rail' && !R.parked) setTimeout(() => { R.walls = true; }, 1400);
  if (T3) {
    R.view = T3.rackView(R, {
      sign, stage: mode === 'stage', tags: mode === 'rail', look,
      colorOf: (h) => colorObj(h.color),
    });
    R.view.tick = (dt) => rackTick(R, dt);
  }
  rackInput(R);
  rackRender(R);
  rackWake(R);
  return R;
}

function killRack(R) {
  R.alive = false;
  cancelAnimationFrame(R.raf);
  if (R.view) R.view.destroy();
}
function destroyRack() {
  if (rack) killRack(rack);
  rack = null;
  racks.splice(0).forEach(killRack);
  spotViews.splice(0).forEach((v) => v.destroy());
  if (spotObserver) { spotObserver.disconnect(); spotObserver = null; }
}
const allRacks = () => (rack ? [rack, ...racks] : racks);

function rackLayout(R) {
  if (R.mode === 'stage') R.scene.style.setProperty('--hw', `${Math.round(Math.min(340, R.scene.clientWidth * 0.72))}px`);
  // Franja de pared libre encima de la barra (ahí cuelgan cuadros, trofeos y banderines)
  if (R.mode === 'rail') { R.band = Math.round(clamp(R.scene.clientWidth * 0.075, 64, 112)); R.scene.style.setProperty('--band', `${R.band}px`); }
  R.W = R.scene.clientWidth;
  R.hw = R.hs[0] ? R.hs[0].el.offsetWidth : 200;
  // La barra mide como mucho 1100 px aunque la pantalla sea más ancha
  const n = R.hs.length, m = R.hw * 0.42, span = Math.min(R.W, 1240);
  R.L = (R.W - span) / 2 + m; R.Rb = (R.W + span) / 2 - m;
  const s = n > 1 ? Math.min((R.Rb - R.L) / (n - 1), R.hw * 0.64) : 0;
  // Con poco sitio (móvil) cuelgan más de lado, para que se vean todas
  R.side = s < R.hw * 0.45 ? -58 : SIDE;
  R.hs.forEach((h, i) => { h.home = R.W / 2 + (i - (n - 1) / 2) * s; });
}

function rackWake(R) {
  if (!R || !R.alive) return;
  R.idle = 0;
  if (R.view) { R.view.invalidate(); return; }
  if (R.raf) return;
  R.last = performance.now();
  R.raf = requestAnimationFrame((t) => rackFrame(R, t));
}

// Un paso de animación (lo llama el motor 3D en cada fotograma)
function rackTick(R, dt) {
  if (!R.alive) return false;
  rackStep(R, dt / 2);
  rackStep(R, dt / 2);
  let fx = false;
  for (const h of R.hs) if (fxStep(R, h, dt)) fx = true;
  rackRender(R);
  const busy = fx || R.hs.some((h) => h.drag || h.twDrag || h.spin) || rackEnergy(R) > 0.6;
  R.idle = busy ? 0 : R.idle + dt;
  return R.idle < 0.4;
}

// Animación especial de los destacados: el foco se enciende (spot) o salen destellos (gold)
// cuando la prenda está seleccionada, en su ficha o justo después de tocarla
function fxStep(R, h, dt) {
  if (!h.p.fx) return false;
  if (h.fx > 0) h.fx -= dt;
  const on = h.sel || R.mode === 'stage' || h.fx > 0, t = on ? 1 : 0;
  h.glow += (t - h.glow) * (1 - Math.exp(-dt * (on ? 1.8 : 4)));
  return Math.abs(t - h.glow) > 0.01 || (h.p.fx === 'gold' && on && !reduceMotion);
}

// Sin 3D: el mismo bucle con requestAnimationFrame
function rackFrame(R, t) {
  R.raf = 0;
  if (!R.alive) return;
  const dt = Math.min((t - R.last) / 1000, 1 / 30);
  R.last = t;
  if (rackTick(R, dt)) R.raf = requestAnimationFrame((tt) => rackFrame(R, tt));
}

function rackEnergy(R) {
  let e = 0;
  for (const h of R.hs) {
    e += (Math.abs(h.vx) + Math.abs(h.vz)) * 0.4 + Math.abs(h.va) + Math.abs(h.vax) + Math.abs(h.vtw)
      + Math.abs(h.vcl) + Math.abs(h.vst) * 30 + Math.abs(h.hd.vr) + Math.abs(h.hd.vx);
    for (const s of h.ss) e += Math.abs(s.v);
    for (const s of h.sg) e += Math.abs(s.v);
  }
  return e;
}

function rackStep(R, dt) {
  const { hs, hw } = R, n = hs.length, rail = R.mode === 'rail';
  for (const h of hs) { h.vx0 = h.vx; h.vz0 = h.vz; h.va0 = h.va; }

  if (rail && !R.parked) {
    // 1) Deslizar por la barra
    for (const h of hs) {
      if (h.drag) {
        const nx = clamp(h.dragX, R.L - hw * 0.2, R.Rb + hw * 0.2);
        h.vx = h.vx * 0.5 + ((nx - h.x) / dt) * 0.5;
        h.x = nx;
      } else {
        h.vx += (HOME_K * (h.home - h.x) - HOME_C * h.vx) * dt;
        if (R.walls) {
          if (h.x < R.L) h.vx += (R.L - h.x) * 120 * dt;
          if (h.x > R.Rb) h.vx -= (h.x - R.Rb) * 120 * dt;
        }
        h.x += h.vx * dt;
      }
    }
    // 2) Choques entre vecinas (la más pesada empuja más)
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < n - 1; i++) {
        const A = hs[i], B = hs[i + 1];
        const min = (A.sel || B.sel) ? hw * 0.62 : (A.hover || B.hover) ? hw * 0.38 : hw * 0.26;
        const d = B.x - A.x;
        if (d >= min) continue;
        const wa = A.drag ? 0 : 1 / A.prof.mass, wb = B.drag ? 0 : 1 / B.prof.mass;
        if (!wa && !wb) continue;
        const corr = (min - d) / (wa + wb);
        A.x -= corr * wa; B.x += corr * wb;
        const rel = A.vx - B.vx;
        if (rel > 0) {
          const j = (1.25 * rel) / (wa + wb);
          A.vx -= j * wa; B.vx += j * wb;
          if (it === 0) { A.vtw -= rel * 0.12; B.vtw += rel * 0.12; }
        }
      }
    }
  }

  for (let i = 0; i < n; i++) {
    const h = hs[i], P = h.prof;
    // 3) Acercarse al frente (seleccionada o con el ratón encima)
    const tz = h.sel ? hw * 0.5 : h.hover ? 22 : 0;
    h.vz += (95 * (tz - h.z) - 17 * h.vz) * dt;
    h.z += h.vz * dt;
    const dvx = h.vx - h.vx0, dvz = h.vz - h.vz0;

    // 4) Balanceo: el gancho se mueve y la prenda se queda atrás
    h.va += (-P.k * h.a - P.c * h.va) * dt + dvx * 0.24;
    h.a += h.va * dt;
    if (Math.abs(h.a) > 38) { h.a = Math.sign(h.a) * 38; h.va *= -0.3; }
    h.vax += (-P.k * 1.3 * h.ax - P.c * 1.5 * h.vax) * dt - dvz * 0.16;
    h.ax = clamp(h.ax + h.vax * dt, -30, 30);

    // 5) Giro sobre el gancho: si las vecinas aprietan, se pone de lado
    if (!h.twDrag) {
      let tgt = 0, tk = P.tk;
      if (!rail) { tgt = 180 * Math.round(h.tw / 180); tk = 14; }
      else {
        // De lado como en un armario; de frente solo la que tocas
        tgt = h.sel ? 0 : h.hover ? SIDE_HOVER : R.side + h.bias;
        tgt += 360 * Math.round((h.tw - tgt) / 360);
      }
      h.vtw += (tk * (tgt - h.tw) - 2 * Math.sqrt(tk) * 0.55 * h.vtw) * dt;
      h.tw += h.vtw * dt;
      // En la barra nunca se da la vuelta: de la espalda no hay foto
      if (rail && Math.abs(h.tw) > 74) { h.tw = Math.sign(h.tw) * 74; h.vtw *= -0.3; }
    }
    if (h.spin) {
      h.spin.t += dt / h.spin.d;
      const t = Math.min(1, h.spin.t);
      h.spinOff = 360 * easeOutBack(t);
      if (t >= 1) { h.spin = null; h.spinOff = 0; }
    }

    // 6) La tela se curva con retraso y se estira con su peso
    if (P.cloth) {
      h.vcl += (P.ck * (h.va * 0.045 * P.cloth - h.cl) - P.cc * h.vcl) * dt + dvx * 0.035 * P.cloth;
      h.cl = clamp(h.cl + h.vcl * dt, -16, 16);
    }
    h.vst += (-P.sk * h.st - P.sc * h.vst) * dt;
    h.st = clamp(h.st + h.vst * dt, -0.08, 0.14);

    // 7) Piezas sueltas: capucha, cordones y tramos de bufanda
    const dva = h.va - h.va0;
    const d = h.hd;
    d.vr += (-70 * d.r - 4.5 * d.vr) * dt - dva * 0.5;
    d.r = clamp(d.r + d.vr * dt, -25, 25);
    d.vx += (-42 * d.x - 3 * d.vx) * dt + dvz * 0.25;
    d.x = clamp(d.x + d.vx * dt, -50, 65);
    h.ss.forEach((s, j) => {
      const k = j ? 104 : 82;
      s.v += (-k * s.a - 2.4 * s.v) * dt - dva * (j ? 1.05 : 1.25) + dvx * 0.1;
      s.a = clamp(s.a + s.v * dt, -55, 55);
    });
    let dpar = dva;
    h.sg.forEach((s, j) => {
      const v0 = s.v;
      s.v += (-SEG_K[j] * s.a - 2.6 * s.v) * dt - dpar * 0.6 + dvx * 0.035;
      s.a = clamp(s.a + s.v * dt, -14, 14);
      dpar = s.v - v0;
    });
  }
}

function rackRender(R) {
  for (const h of R.hs) {
    const x = (h.x - R.hw * 0.445).toFixed(1);
    // Con 3D el enlace invisible solo sigue a la percha por la barra; sin 3D se balancea el dibujo plano
    h.el.style.transform = R.view ? `translate3d(${x}px,0,0)` : `translate3d(${x}px,0,0) rotateZ(${h.a.toFixed(2)}deg)`;
  }
  if (R.view) R.view.sync();
}

function rackSelect(R, h) {
  R.hs.forEach((x) => { x.sel = x === h; x.el.classList.toggle('is-sel', x.sel); });
  rackWake(R);
}

// La animación propia de cada prenda
function signature(h) {
  if (reduceMotion) return;
  const s = Math.random() < 0.5 ? -1 : 1;
  if (h.p.fx) h.fx = 3;
  switch (h.p.type) {
    case 'tee':    // gira hacia ti con su peso y la tela cae
      h.va += 40 * s; h.vcl += 90 * s; h.vst += 0.32;
      break;
    case 'retro':  // da la vuelta entera y enseña el dorsal
      h.spin = { t: 0, d: 1.3 }; h.va += 30 * s; h.vcl += 80;
      break;
    case 'hoodie': // pesa: cae, rebota despacio y la capucha y los cordones se mueven
      h.vst += 0.55; h.hd.vx += 240; h.hd.vr += 60 * s; h.va += 22 * s;
      h.ss.forEach((x, j) => { x.v += (j ? -1 : 1) * 260; });
      break;
    case 'scarf':  // ondea de arriba abajo como una ola
      if (h.sg[0]) { h.sg[0].v += 120 * s; h.sg[1].v -= 50 * s; }
      h.va += 40 * s;
      break;
    default:
      h.va += 60 * s;
  }
}

// Un toque pequeño al pasar el ratón por encima
function nudge(h) {
  if (reduceMotion) return;
  switch (h.p.type) {
    case 'tee': h.vcl += 70; break;
    case 'retro': h.vtw += 40; break;
    case 'hoodie': h.hd.vx += 70; h.ss.forEach((x) => { x.v += 70; }); break;
    case 'scarf': if (h.sg[0]) h.sg[0].v += 60; break;
    default: break;
  }
}

function rackInput(R) {
  const sc = R.scene;
  const localX = (e) => e.clientX - sc.getBoundingClientRect().left;
  let lastMX = null;

  sc.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const el = e.target.closest('.hanger');
    const h = el ? R.hs.find((x) => x.el === el) : (R.mode === 'stage' ? R.hs[0] : null);
    if (!h) return;
    R.ptr = { id: e.pointerId, h, x0: e.clientX, y0: e.clientY, lx: e.clientX, lt: e.timeStamp, moved: false, off: 0 };
  });

  sc.addEventListener('pointermove', (e) => {
    const P = R.ptr;
    if (P && e.pointerId === P.id) {
      const dx = e.clientX - P.x0, dy = e.clientY - P.y0;
      if (!P.moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
        P.moved = true;
        try { sc.setPointerCapture(e.pointerId); } catch { /* sin captura también funciona */ }
        if (R.mode === 'rail') { P.h.drag = true; P.off = P.h.x - localX(e); P.h.el.classList.add('is-drag'); }
        else P.h.twDrag = true;
      }
      if (P.moved) {
        if (R.mode === 'rail') P.h.dragX = localX(e) + P.off;
        else {
          const ddx = e.clientX - P.lx, ddt = Math.max(8, e.timeStamp - P.lt) / 1000;
          P.h.tw += ddx * 0.55;
          P.h.vtw = P.h.vtw * 0.5 + ((ddx * 0.55) / ddt) * 0.5;
          P.h.va -= (ddx * 1.2) / P.h.prof.mass;
        }
        P.lx = e.clientX; P.lt = e.timeStamp;
        rackWake(R);
      }
      return;
    }
    if (e.pointerType !== 'mouse') return;
    // Ratón: rozar las perchas las mueve, y la que está debajo se acerca
    const r = sc.getBoundingClientRect();
    const lx = e.clientX - r.left, ly = e.clientY - r.top;
    const dx = lastMX === null ? 0 : e.clientX - lastMX;
    lastMX = e.clientX;
    let best = null, bd = Infinity;
    for (const h of R.hs) {
      const d = Math.abs(lx - h.x);
      const inY = ly > 0 && ly < h.el.offsetTop + h.el.offsetHeight;
      const half = R.hw * Math.max(0.18, Math.abs(Math.cos(h.tw * DEG)) * 0.45);
      if (inY && d < half && d < bd) { best = h; bd = d; }
      const reach = R.hw * 0.6;
      if (dx && inY && d < reach && !reduceMotion) h.va -= (dx * 3.2 * (1 - d / reach)) / h.prof.mass;
    }
    const changed = setHover(R, R.mode === 'rail' ? best : null);
    if (changed && best) nudge(best);
    if (dx || changed) rackWake(R);
  });

  const end = (e) => {
    const P = R.ptr;
    if (!P || e.pointerId !== P.id) return;
    if (P.moved) {
      P.h.drag = false; P.h.twDrag = false;
      P.h.el.classList.remove('is-drag');
      R.suppress = true;
      setTimeout(() => { R.suppress = false; }, 80);
    }
    R.ptr = null;
    rackWake(R);
  };
  sc.addEventListener('pointerup', end);
  sc.addEventListener('pointercancel', end);
  sc.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || R.ptr) return;
    lastMX = null;
    setHover(R, null);
    rackWake(R);
  });

  // Primer toque: saca la percha y hace su animación. Segundo toque: abre la ficha.
  sc.addEventListener('click', (e) => {
    if (R.suppress) { e.preventDefault(); R.suppress = false; return; }
    if (R.mode === 'stage') { signature(R.hs[0]); rackWake(R); return; }
    const el = e.target.closest('.hanger');
    if (!el) { rackSelect(R, null); return; }
    if (e.detail === 0) return; // con teclado (Enter) va directo a la ficha
    const h = R.hs.find((x) => x.el === el);
    if (h.sel) return;
    e.preventDefault();
    rackSelect(R, h);
    signature(h);
  });

  sc.addEventListener('focusin', (e) => {
    const el = e.target.closest('.hanger');
    setHover(R, R.hs.find((h) => h.el === el) || null);
    rackWake(R);
  });
  sc.addEventListener('focusout', () => { setHover(R, null); rackWake(R); });
}

function setHover(R, target) {
  let changed = false;
  for (const h of R.hs) {
    const hv = h === target;
    if (h.hover !== hv) { h.hover = hv; h.el.classList.toggle('is-hover', hv); changed = true; }
  }
  return changed;
}

/* =========================================================
   CARRITO (se guarda en este navegador)
   ========================================================= */

const CART_KEY = 'vestuario-carrito';
let cart = loadCart();

function loadCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(data) ? data.filter((i) => productById(i.id) && productById(i.id).colors.includes(i.color)).map((i) => ({ ...i, opt: i.opt ?? defaultOpt(productById(i.id)), fit: i.fit || FITS[0].id, tinta: !productById(i.id).diseno ? '' : tintasDe(productById(i.id), i.color).includes(i.tinta) ? i.tinta : tintasDe(productById(i.id), i.color)[0] })) : [];
  } catch { return []; }
}
function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* sin almacenamiento: el carrito vive solo en esta visita */ }
}
function addToCart(id, color, size, qty, opt, fit, tinta) {
  const key = `${id}|${color}|${size}|${opt}|${fit}|${tinta}`;
  const found = cart.find((i) => i.key === key);
  if (found) found.qty += qty;
  else cart.push({ key, id, color, size, qty, opt, fit, tinta });
  saveCart();
  renderCart();
}
function changeQty(key, delta) {
  const item = cart.find((i) => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.key !== key);
  saveCart();
  renderCart();
}

function renderCart() {
  const count = cart.reduce((n, i) => n + i.qty, 0);
  const total = cart.reduce((n, i) => n + i.qty * precioDe(productById(i.id), i.fit), 0);
  $('#cartCount').textContent = count;
  $('#cartTotal').textContent = fmt.format(total);
  $('#checkoutBtn').disabled = count === 0;
  const list = $('#cartItems');
  if (!cart.length) {
    list.innerHTML = '<p class="cart-empty">Todavía no has fichado nada.<br>Date una vuelta por las secciones.</p>';
    return;
  }
  list.innerHTML = cart.map((i) => {
    const p = productById(i.id);
    return `
      <div class="cart-item">
        <a class="cart-thumb" href="${hrefOf(p, i.color, i.opt)}" tabindex="-1" aria-hidden="true">${fotoCatalogo(p, i.color, i.opt, i.tinta)}</a>
        <div class="cart-info">
          <a href="${hrefOf(p, i.color, i.opt)}" class="cart-name">${esc(titleOf(p, i.opt))}</a>
          <span class="cart-meta">${esc(COLORS[i.color].name)}, ${i.tinta ? `estampado ${esc(TINTA_NOMBRE[i.tinta].toLowerCase())}, ` : ''}${esc(fitName(i.fit).toLowerCase())}, talla ${esc(i.size)}</span>
          <div class="qty qty-sm">
            <button type="button" data-qty="${i.key}" data-d="-1" aria-label="Quitar uno">−</button>
            <span>${i.qty}</span>
            <button type="button" data-qty="${i.key}" data-d="1" aria-label="Añadir uno">+</button>
          </div>
        </div>
        <strong class="cart-price">${fmt.format(precioDe(p, i.fit) * i.qty)}</strong>
      </div>`;
  }).join('');
}

function openCart() {
  $('#cart').classList.add('open');
  $('#cart').setAttribute('aria-hidden', 'false');
  $('#overlay').hidden = false;
}
function closeCart() {
  $('#cart').classList.remove('open');
  $('#cart').setAttribute('aria-hidden', 'true');
  $('#overlay').hidden = true;
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* =========================================================
   VISTAS
   ========================================================= */

const app = $('#app');
const flat = (svg) => `<span class="flat-art" aria-hidden="true">${svg}</span>`;

// Lo que cuelga en la pared de cada categoría
const SPOTS = {
  camisetas: { look: { wall: 'brick',
    decor: { pieces: ['frame:chilena', 'boots', 'frame:remontada', 'trophies:cup.gold,ball', 'frame:olimpico'], colors: ['#1f5f3f', '#f4f1ea', '#b3262d'], bunting: true } } },
  sudaderas: { look: { wall: 'panel', fixture: 'wall', signColor: '#efe6d2',
    decor: { pieces: ['scarf', 'trophies:cup.silver,tall.gold', 'frame:parada', 'scarf'], colors: ['#6e1f2a', '#efe6d2'] } } },
};

// items: [[producto, color, cuello], …]
const railMarkup = (items, team = '') => items.map(([p, color, opt]) => `
  <a class="hanger" href="${hrefOf(p, color, opt, team)}" data-id="${p.id}" data-color="${color}" data-opt="${opt}" draggable="false" aria-label="${esc(titleOf(p, opt))}, ${COLORS[color].name.toLowerCase()}, ${fmt.format(p.price)}">
    <span class="h-art">${flat(hangerSVG(p, color, opt))}</span>
    <span class="tag"><b>${esc(titleOf(p, opt))}</b><i>${fmt.format(p.price)}</i><span class="tag-cta">Ver prenda</span></span>
  </a>`).join('');
// Seis perchas por sección: las seis fotos, empezando cada sección por una distinta
const seisDe = (mods) => [0, 1, 2, 0, 1, 2].map((m, i) => [mods[m][0], colorDe(i, mods[m][0]), mods[m][1]]);
const SEIS = seisDe(MODELOS);
// La primera percha es la portada de la sección (la foto de la alineación). portada: [cuello, color] la fija
const teamRail = (t) => {
  const ds = disenosDe(t);
  // Con varios diseños, las seis perchas los van alternando, con los tres modelos y los dos colores
  if (ds.length > 1) {
    return [0, 1, 2, 3, 4, 5].map((i) => {
      const [p, o] = modelosDiseno(ds[i % ds.length])[i % 3];
      return [p, p.colors[p.colors.length > 2 ? i % p.colors.length : (i + Math.floor(i / 2)) % 2], o];
    });
  }
  const s = seisDe(modelosDe(t));
  const ini = t.portada ? s.findIndex(([, c, o]) => o === t.portada[0] && c === t.portada[1]) : TEAMS.indexOf(t);
  return s.map((_, i) => s[(i + ini) % 6]);
};

function cubbiesMarkup() {
  return TEAMS.map((t) => `
      <a class="cubby" href="#/e/${t.id}" aria-label="${esc(t.name)}, ${count(modelosDe(t).length)}">
        <span class="cubby-flat" aria-hidden="true">
          <span class="d-num">${teamNum(t)}</span>
          <span class="d-plate"><strong>${esc(t.name)}</strong><small>${count(modelosDe(t).length)}</small></span>
        </span>
      </a>`).join('');
}

// Las taquillas 3D de la portada están guardadas: TAQUILLAS = true las vuelve a enseñar (Daniel, 2026-11-30)
const TAQUILLAS = false;
function mountLockers(scene) {
  const cubbyEls = $$('.cubby', scene);
  let api = null;
  if (T3) {
    // Dentro de cada taquilla cuelgan sus tres primeras prendas
    const v = T3.homeView(scene, TEAMS.map((t, i) => {
      const tres = teamRail(t).slice(0, 3);
      return { el: cubbyEls[i], cat: t, sub: count(modelosDe(t).length), items: tres.map((x) => x[0]), colors: tres.map((x) => x[1]), opts: tres.map((x) => optSpec(x[0], x[2])) };
    }), { colorOf: (p, key) => colorObj(key), isTouch });
    spotViews.push(v);
    api = v.api;
  }
  // Las puertas se entreabren una detrás de otra
  cubbyEls.forEach((c, i) => setTimeout(() => { if (api && c.isConnected) api.state(i, 'peek'); }, reduceMotion ? 0 : 300 + i * 110));
  cubbyEls.forEach((c, i) => {
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && api) api.state(i, 'open'); });
    c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && api) api.state(i, 'leave'); });
    c.addEventListener('focus', () => { if (api) api.state(i, 'open'); });
    c.addEventListener('blur', () => { if (api) api.state(i, 'leave'); });
  });
  $('.locker-grid', scene).addEventListener('click', (e) => {
    const c = e.target.closest('.cubby');
    if (!c) return;
    e.preventDefault();
    if (c.classList.contains('go')) return;
    c.classList.add('go'); // la puerta se abre del todo y entramos
    if (api) api.state(cubbyEls.indexOf(c), 'go');
    setTimeout(() => { location.hash = c.getAttribute('href'); }, reduceMotion ? 0 : 560);
  });
}

/* ---------- Portada: la cubierta con la prenda y la alineación de secciones ---------- */

// Prenda de la cubierta: ya no es siempre la misma. Cada visita empieza por la siguiente de la lista (la primera
// vez, una al azar) y, si no se ha pedido reducir movimiento, pasa sola a la siguiente cada 7 s.
// [producto, color, cuello, tinta, de espaldas]. OJO: index.html precarga la foto elegida con su lista
// PORTADA_FOTOS, en este mismo orden; si cambias algo aquí, cámbialo también allí
const PORTADAS_TODAS = [
  ['amf-sudadera', 'negro', 'hood', 'oro', false], ['cal-sudadera', 'negro', 'hood', 'crema', true],
  ['noventa-camiseta', 'negro', '', 'crema', true], ['disfrutad-sudadera', 'azuloscuro', 'hood', 'crema', true],
  ['cielo-sudadera', 'negro', 'hood', 'crema', true], ['remuntada-camiseta', 'azuloscuro', '', 'crema', true],
].map(([id, ...resto]) => [productById(id), ...resto]);
// Solo las prendas ya anunciadas (calendario.js). Si la elegida aún no se ve, empieza por la primera que sí
const PORTADAS = PORTADAS_TODAS.filter(([p]) => seVe(p));
let portadaI = Math.max(0, PORTADAS.indexOf(PORTADAS_TODAS[Number.isInteger(window.PORTADA_I) ? window.PORTADA_I % PORTADAS_TODAS.length : elegirPortada()]));
// Por si index.html no ha elegido (en la vista previa de claude.ai su script de la cabecera no corre)
function elegirPortada() {
  const n = PORTADAS_TODAS.length;
  try {
    const antes = localStorage.getItem('vestuario-portada');
    const i = antes === null ? Math.floor(Math.random() * n) : (Number(antes) + 1) % n;
    localStorage.setItem('vestuario-portada', i);
    return i;
  } catch { return Math.floor(Math.random() * n); }
}
const portadaHref = ([p, c, o, t] = PORTADAS[portadaI]) => `${hrefOf(p, c, o, DISENO_SECCION[p.diseno])}/t-${t}`;
const portadaPie = ([p, c, o, t, atras] = PORTADAS[portadaI]) =>
  `${titleOf(p, o)}, ${COLORS[c].name.toLowerCase()}${atras ? ', por detrás' : ` con tinta ${TINTA_NOMBRE[t].toLowerCase()}`}. ${fmt.format(p.price)}`;

// La cubierta pasa sola a la siguiente prenda: la de ahora se apaga y la nueva sube como al entrar.
// Se para con el ratón o el foco encima, con la pestaña oculta o si la portada ya no se ve
function mountPortada(sec) {
  if (reduceMotion || PORTADAS.length < 2) return { disconnect() {} };
  const fig = $('.por-foto', sec);
  let parado = false, ocupado = false;
  sec.addEventListener('pointerenter', () => { parado = true; });
  sec.addEventListener('pointerleave', () => { parado = false; });
  sec.addEventListener('focusin', () => { parado = true; });
  sec.addEventListener('focusout', () => { parado = false; });
  const timer = setInterval(async () => {
    if (ocupado || parado || document.hidden || sec.getBoundingClientRect().bottom < 120) return;
    ocupado = true;
    try {
      const i = (portadaI + 1) % PORTADAS.length, [p, c, o, t, atras] = PORTADAS[i];
      const caja = document.createElement('template');
      caja.innerHTML = photoTag(p, c, o, t, atras, true);
      const nueva = caja.content.firstElementChild;
      // Se espera a que la foto nueva esté descargada, para que no aparezca un hueco
      const carga = new Image(); carga.src = nueva.src;
      await carga.decode();
      const vieja = $('.foto', fig);
      if (!vieja || !sec.isConnected) return;
      await vieja.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease-in', fill: 'forwards' }).finished;
      portadaI = i;
      vieja.replaceWith(nueva);
      $('figcaption', fig).textContent = portadaPie();
      $$('a', sec).forEach((a) => { if (a.closest('.por-foto') || a.classList.contains('por-link')) a.setAttribute('href', portadaHref()); });
    } catch { /* si una foto falla, se queda la que estaba */ } finally { ocupado = false; }
  }, 7000);
  return { disconnect() { clearInterval(timer); } };
}

// La alineación: una fila por sección, con su dorsal. La foto grande de al lado cambia al pasar por encima
const filaMarkup = (t) => {
  const [p, c, o] = teamRail(t)[0];
  return `
  <a class="fila" href="#/e/${t.id}" style="--c1:${t.flag[0]};--c2:${t.flag[1]}" data-src="${srcCatalogo(p, c, o)}" data-srcs="${esc(JSON.stringify(teamRail(t).map(([pp, cc, oo]) => srcCatalogo(pp, cc, oo))))}" data-alt="${esc(titleOf(p, o))}, ${COLORS[c].name.toLowerCase()}">
    <span class="fila-num">${teamNum(t)}</span>
    <span class="fila-name">${esc(t.name)}</span>
    <span class="fila-text">${esc(textoDe(t))}</span>
    <span class="fila-year">${t.year ? `Desde ${t.year}` : ''}</span>
    <span class="fila-foto" aria-hidden="true">${fotoCatalogo(p, c, o)}</span>
  </a>`;
};

function mountAlineacion(box) {
  const img = $('.alin-foto img', box), cap = $('.alin-cap', box), filas = $$('.fila', box);
  let rota = null;
  // Mientras el ratón está en una sección, su foto va pasando por los colores y los diseños de esa sección
  const arranca = (f) => {
    clearInterval(rota);
    let lista = [];
    try { lista = JSON.parse(f.dataset.srcs || '[]'); } catch { /* sin lista */ }
    if (reduceMotion || lista.length < 2) return;
    lista.forEach((u) => { new Image().src = u; });
    let k = Math.max(0, lista.indexOf(f.dataset.src));
    rota = setInterval(() => {
      if (!f.classList.contains('is-on') || document.hidden || !f.isConnected) return;
      k = (k + 1) % lista.length; img.src = lista[k];
    }, 1600);
  };
  const pon = (f) => {
    if (!f || f.classList.contains('is-on')) return;
    filas.forEach((x) => x.classList.toggle('is-on', x === f));
    img.src = f.dataset.src; img.alt = f.dataset.alt;
    cap.textContent = $('.fila-name', f).textContent;
    arranca(f);
  };
  box.addEventListener('pointerover', (e) => pon(e.target.closest('.fila')));
  box.addEventListener('focusin', (e) => pon(e.target.closest('.fila')));
  filas[0].classList.add('is-on');
  arranca(filas[0]);
}

/* ---------- Novedades: carrusel que pasa solo con lo último que ha entrado ---------- */
// [producto, color, cuello, tinta]: primero una muestra de las peñas, luego el Calderón y Against Modern Football
const nov = (id, color, opt, tinta) => [productById(id), color, opt, tinta];
const NOVEDADES = [
  nov('noventa-camiseta', 'negro', '', 'crema'), nov('disfrutad-sudadera', 'azuloscuro', 'hood', 'crema'), nov('ganar-camiseta', 'blanco', '', 'negro'),
  nov('cibeles-sudadera', 'negro', 'crew', 'crema'), nov('remuntada-camiseta', 'azuloscuro', '', 'crema'), nov('cielo-sudadera', 'negro', 'hood', 'crema'),
  nov('cal-sudadera', 'negro', 'hood', 'crema'), nov('cal-camiseta', 'rojo', '', 'crema'),
  nov('amf-camiseta', 'negro', '', 'oro'), nov('amf-sudadera', 'blanco', 'hood', 'rojo'),
].filter(([p]) => seVe(p));
const PENAS_FUERA = Object.keys(PENAS).some((d) => !(d in DISENO_SECCION));
const novedadesMarkup = () => `
  <div class="novedades" aria-roledescription="carrusel" aria-labelledby="t-nov">
    <div class="nov-head">
      <div><h2 id="t-nov">Novedades</h2><p class="nov-sub">${PENAS_FUERA ? 'Colgados ya: el Calderón y Against Modern Football. Lo siguiente, en la cuenta atrás de aquí abajo.' : 'Llegan las peñas: trece espaldas nuevas para Merengues, Culés y La selección. Siguen colgados el Calderón y Against Modern Football.'}</p></div>
      <div class="nov-ctrl">
        <button type="button" class="nov-btn" data-nov="-1" aria-label="Anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button type="button" class="nov-btn" data-nov="1" aria-label="Siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
    </div>
    <div class="nov-track" tabindex="0">
      ${NOVEDADES.map(([p, c, o, t], i) => `
      <a class="nov-item" href="${hrefOf(p, c, o, DISENO_SECCION[p.diseno])}/t-${t}" aria-label="${esc(titleOf(p, o))}, ${COLORS[c].name.toLowerCase()}, estampado ${TINTA_NOMBRE[t].toLowerCase()}, ${fmt.format(p.price)}" style="--i:${i}">
        <span class="nov-img">${fotoCatalogo(p, c, o, t)}<span class="nov-tag">Nuevo</span></span>
        <span class="nov-name">${esc(titleOf(p, o))}</span>
        <span class="nov-price">${fmt.format(p.price)}</span>
        <span class="nov-meta">${esc(COLORS[c].name)}, tinta ${esc(TINTA_NOMBRE[t].toLowerCase())}</span>
      </a>`).join('')}
    </div>
    <div class="nov-dots" aria-hidden="true">${NOVEDADES.map((_, i) => `<span${i ? '' : ' class="on"'}></span>`).join('')}</div>
  </div>`;

function mountNovedades(box) {
  const track = $('.nov-track', box), items = $$('.nov-item', track), dots = $$('.nov-dots span', box);
  let n = 0, timer = 0, visible = false, parado = false;
  const paso = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth);
  const caben = () => Math.max(1, Math.round(track.clientWidth / paso()));
  const ultimo = () => Math.max(0, items.length - caben());
  const ir = (k) => {
    n = k > ultimo() ? 0 : k < 0 ? ultimo() : k;
    track.scrollTo({ left: n * paso(), behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  const marca = () => {
    const k = Math.round(track.scrollLeft / paso());
    n = k;
    dots.forEach((d, i) => d.classList.toggle('on', i >= k && i < k + caben()));
  };
  const arranca = () => {
    clearInterval(timer);
    if (!reduceMotion && visible && !parado && !document.hidden) timer = setInterval(() => ir(n + 1), 3800);
  };
  $$('[data-nov]', box).forEach((b) => b.addEventListener('click', () => { ir(n + Number(b.dataset.nov)); arranca(); }));
  track.addEventListener('scroll', () => requestAnimationFrame(marca), { passive: true });
  // Se para mientras el ratón o el foco están encima, y si no se ve
  box.addEventListener('pointerenter', () => { parado = true; arranca(); });
  box.addEventListener('pointerleave', () => { parado = false; arranca(); });
  box.addEventListener('focusin', () => { parado = true; arranca(); });
  box.addEventListener('focusout', () => { parado = false; arranca(); });
  const vis = () => arranca();
  document.addEventListener('visibilitychange', vis);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; arranca(); }, { threshold: 0.4 });
  io.observe(box);
  marca();
  return { disconnect() { clearInterval(timer); io.disconnect(); document.removeEventListener('visibilitychange', vis); } };
}

// 1) Inicio: la cubierta y, debajo, la tienda por secciones
function renderHome(target = null) {
  const [hp, hc, ho, ht, ha] = PORTADAS[portadaI];
  const [p0, c0, o0] = teamRail(TEAMS[0])[0];
  app.innerHTML = `
    <section class="portada" aria-labelledby="t-hero">
      <figure class="por-foto">
        <a href="${portadaHref()}" tabindex="-1" aria-hidden="true">${photoTag(hp, hc, ho, ht, ha, true)}</a>
        <figcaption>${esc(portadaPie())}</figcaption>
      </figure>
      <div class="por-copy">
        <h1 id="t-hero">Ropa de grada, sin escudos</h1>
        <p class="por-lede">Ropa para el campo, el bar y la pachanga de los jueves. Sin escudos ni dorsales: guiños que solo pilla quien es de los tuyos.</p>
        <div class="por-actions">
          <a class="btn btn-primary" href="#/tienda">Entrar en la tienda</a>
          <a class="por-link" href="${portadaHref()}">Ver el diseño</a>
        </div>
        <p class="etiqueta" aria-hidden="true"><b>Vestuario</b><span>Est. 2026</span><span>Madrid</span></p>
      </div>
    </section>

    <section class="tienda" id="tienda" aria-labelledby="t-tienda">
      ${novedadesMarkup()}
      ${proximoMarkup()}
      <div class="alineacion">
        <div class="alin-head">
          <h2 id="t-tienda">La alineación</h2>
          <p>${PENAS_FUERA ? `${TEAMS.length === 5 ? 'Cinco' : TEAMS.length} secciones, una por afición. Las que aún no tienen diseño lo estrenan muy pronto.` : 'Cinco secciones, una por afición, y todas con su diseño.'}</p>
        </div>
        <div class="alin-body">
          <div class="filas">${TEAMS.map(filaMarkup).join('')}</div>
          <figure class="alin-foto" aria-hidden="true">${fotoCatalogo(p0, c0, o0)}<figcaption class="alin-cap">${esc(TEAMS[0].name)}</figcaption></figure>
        </div>
      </div>
    </section>

    ${TAQUILLAS ? `<section class="spot lockers" aria-labelledby="t-taquillas">
      <div class="spot-head">
        <h2 id="t-taquillas">Las taquillas</h2>
        <p>Si lo tuyo es abrir puertas, aquí tienes una taquilla por afición.</p>
      </div>
      <div class="locker-scene" id="lockers"><div class="locker-grid">${cubbiesMarkup()}</div></div>
    </section>` : ''}

    <section class="after" aria-labelledby="t-como">
      <div class="ficha-tec">
        <h2 id="t-como">Cómo va</h2>
        <dl>
          <div><dt>Busca tu grada</dt><dd>Merengues, colchoneros, culés… o La grada, si vas al fútbol sin equipo.</dd></div>
          <div><dt>Ceñida u oversize</dt><dd>Ceñida para el día a día; oversize para el fondo norte en pleno invierno.</dd></div>
          <div><dt>A casa</dt><dd>Llega en 4-10 días laborables. ${esc(envioTexto())}</dd></div>
        </dl>
      </div>
      <p class="after-links">¿Prefieres verlo por prenda? <a href="#/c/camisetas">Todas las camisetas</a> y <a href="#/c/sudaderas">todas las sudaderas</a>.</p>
    </section>
    ${listaMarkup()}`;

  mountLista($('#lista', app));
  const carrusel = mountNovedades($('.novedades', app)), cubierta = mountPortada($('.portada', app));
  mountAlineacion($('.alineacion', app));
  // Las taquillas 3D se preparan un poco antes de verse
  const near = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    T3listo.then(() => { if ($('#lockers')) mountLockers($('#lockers')); });
  }), { rootMargin: '600px 0px' });
  if (TAQUILLAS) near.observe($('#lockers'));
  spotObserver = { disconnect() { near.disconnect(); carrusel.disconnect(); cubierta.disconnect(); } };
  homeTarget = target;
  titulo(target === '#tienda' ? 'La tienda' : target === '#lista' ? 'Lista de espera' : '');
}
let homeTarget = null;

// 2) Categoría: todas las camisetas o todas las sudaderas, de todas las secciones
function renderCategory(catId) {
  const c = categoryById(catId);
  if (!c) { renderHome(); return; }
  const items = modelosEn(c.id);
  // Una tarjeta por modelo (el color se cambia en sus puntos) y, en la barra, una percha por prenda
  const perchas = items.filter(([p], i) => items.findIndex(([x]) => x === p) === i)
    .map(([p], i) => [p, colorDe(i, p), p.type === 'hoodie' ? (i % 2 ? 'crew' : 'hood') : '']);
  app.innerHTML = `
    <section class="rail-view">
      <div class="view-head">
        <a href="#/tienda" class="back">Volver a la tienda</a>
        <h1>${esc(c.name)}</h1>
        <p>${esc(c.blurb)}</p>
      </div>
      <div class="rack-scene spot-scene" id="scene">${railMarkup(perchas)}</div>
      <p class="hint">${hintText()}</p>
      <div class="team-list">
        <h2>Catálogo</h2>
        <div class="cards cards-2">${cardsMarkup(items)}</div>
        <p class="legal-note">${NOTA_FOTOS}</p>
      </div>
    </section>`;
  montaBarra($('#scene'), { sign: c.name, look: SPOTS[c.id].look });
  titulo(c.name);
}
const hintText = () => `${isTouch ? 'Desliza' : 'Arrastra'} la ropa por la barra. ${isTouch ? 'Toca' : 'Pulsa'} una prenda para verla de frente y otra vez para abrirla.`;

const NOTA_FOTOS = 'Fotos de muestra, con el diseño montado encima. Cuando abramos verás la prenda de verdad.';

// Tarjetas de catálogo. items: [[producto, cuello, color], …] (sin color, se alternan); los puntos de color cambian la foto
const cardsMarkup = (items, team = '', desde = 0) => items.map(([p, opt, fijo], i) => {
  const color = fijo || colorDe(i + desde, p), href = (k) => hrefOf(p, k, opt, team);
  return `
  <article class="card">
    <a class="card-img" href="${href(color)}" tabindex="-1" aria-hidden="true">${fotoCatalogo(p, color, opt)}</a>
    <a class="card-name" href="${href(color)}">${esc(titleOf(p, opt))}</a>
    <span class="card-price">${fmt.format(p.price)}</span>
    <div class="card-colors" role="group" aria-label="Color">
      ${p.colors.map((k) => `<button type="button" class="card-sw" data-src="${srcCatalogo(p, k, opt)}" data-href="${href(k)}" data-alt="${esc(titleOf(p, opt))}, ${COLORS[k].name.toLowerCase()}" aria-pressed="${k === color}" aria-label="${COLORS[k].name}" style="--sw:${COLORS[k].hex}"></button>`).join('')}
    </div>
  </article>`;
}).join('');
app.addEventListener('click', (e) => {
  const b = e.target.closest('.card-sw');
  if (!b) return;
  const card = b.closest('.card'), img = $('img', card);
  $$('.card-sw', card).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  img.src = b.dataset.src; img.alt = b.dataset.alt;
  $$('a', card).forEach((a) => a.setAttribute('href', b.dataset.href));
});

// El catálogo de una sección. Con varios diseños, un bloque por diseño (camiseta y las dos sudaderas)
function catalogoSeccion(t) {
  const ds = disenosDe(t), prox = tarjetasProximo(PROXIMO_DISENO[t.id]);
  if (ds.length < 2) return `<div class="cards">${prox}${cardsMarkup(modelosDe(t), t.id, TEAMS.indexOf(t))}</div>`;
  return (prox ? `<div class="cards">${prox}</div>` : '') + ds.map((d, i) => `
        <div class="diseno-grupo">
          <h3>${esc(DISENO_NOMBRE[d])}</h3>
          <div class="cards">${cardsMarkup(modelosDiseno(d), t.id, i)}</div>
        </div>`).join('');
}

/* ---------- Próximamente: lo que se anuncia en redes en los próximos días (calendario.js) ---------- */
const tarjetaProximo = (cuando, titulo, sub = '') => `
  <article class="card card-proximo">
    <a class="prox-img" href="#/lista" aria-label="${esc(titulo)}: apúntate a la lista">
      <img src="favicon.svg" alt="" width="72" height="72" loading="lazy">
      <span class="prox-kicker">Próximamente</span>
      <span class="prox-cuenta" data-cuenta="${cuando}">${cuentaAtras(cuando)}</span>
    </a>
    <span class="card-name">${esc(titulo)}</span>
    <span class="prox-fecha">${esc(fechaCorta(cuando))}${sub ? ` · ${esc(sub)}` : ''}</span>
  </article>`;
// Diseños que aún no se ven, agrupados por fecha: «3 diseños nuevos»
function tarjetasProximo(disenos = []) {
  const porFecha = {};
  disenos.forEach((d) => { (porFecha[fechaDiseno(d)] ||= []).push(d); });
  return Object.entries(porFecha).sort(([a], [b]) => a - b)
    .map(([f, ds]) => tarjetaProximo(Number(f), ds.length > 1 ? `${ds.length} diseños nuevos` : 'Un diseño nuevo', 'Te avisamos si estás en la lista')).join('');
}
// En el inicio: un bloque con lo que llega, por sección
function proximoMarkup() {
  const secciones = TEAMS.filter((t) => PROXIMO_DISENO[t.id]?.length);
  if (!secciones.length) return '';
  return `
    <div class="proximo" aria-labelledby="t-prox">
      <div class="nov-head"><div><h2 id="t-prox">Próximamente</h2><p class="nov-sub">Se estrena primero en Instagram y TikTok, y a la vez aquí.</p></div></div>
      <div class="prox-cards">${secciones.map((t) => {
        const ds = PROXIMO_DISENO[t.id], f = Math.min(...ds.map(fechaDiseno));
        return tarjetaProximo(f, `${t.name}: ${ds.length > 1 ? `${ds.length} diseños` : 'un diseño'}`);
      }).join('')}</div>
    </div>`;
}

// Ficha de algo que aún no se ha anunciado: si está cerca, cuenta atrás; si no, como si no existiera
function renderProximo(p) {
  const e = CALENDARIO.find((x) => x.tipo === 'diseño' && x.id === p.diseno) || CALENDARIO.find((x) => x.tipo === 'producto' && x.id === p.id);
  if (!e || estadoDe(e.tipo, e.id) !== 'proximo') { renderHome(); return; }
  const f = fechaDe(e);
  app.innerHTML = `
    <section class="prox-page" aria-labelledby="t-prox">
      <a href="#/tienda" class="back">Volver a la tienda</a>
      <img src="favicon.svg" alt="" width="96" height="96">
      <p class="prox-kicker">Próximamente</p>
      <h1 id="t-prox">Todavía no se puede ver</h1>
      <p class="prox-cuenta" data-cuenta="${f}">${cuentaAtras(f)}</p>
      <p>Se estrena el ${esc(fechaCorta(f))}, primero en nuestras redes.</p>
    </section>
    ${listaMarkup()}`;
  mountLista($('#lista', app));
  titulo('Próximamente');
}

// 2b) Sección: su rincón de la tienda (dibujo, pared y decoración propias) y su catálogo
function renderTeam(id) {
  const t = teamById(id);
  if (!t) { renderHome(); return; }
  app.innerHTML = `
    <section class="rail-view team-view" style="--c1:${t.flag[0]};--c2:${t.flag[1]}">
      <div class="team-band">
        <div class="view-head team-head">
          <a href="#/tienda" class="back">Volver a la tienda</a>
          <div class="team-title"><span class="team-num">${teamNum(t)}</span><h1>${esc(t.name)}</h1></div>
          <p>${t.year ? `Desde ${t.year}. ` : ''}${esc(textoDe(t))}</p>
        </div>
        <div class="bufanda" aria-hidden="true"></div>
      </div>
      <div class="rack-scene spot-scene" id="scene">${railMarkup(teamRail(t), t.id)}</div>
      <p class="hint">${hintText()}</p>
      <div class="team-list">
        <h2>Catálogo</h2>
        ${catalogoSeccion(t)}
        <p class="legal-note">${NOTA_FOTOS} Vestuario no es una tienda oficial de ningún club: sin escudos y sin nombres de jugadores.</p>
      </div>
    </section>`;
  montaBarra($('#scene'), { sign: t.name, look: t.look });
  titulo(t.name);
}

// 3) Ficha de producto
function renderProduct(id, ...args) {
  // Enlaces antiguos (atletico-camiseta-cenida…): llevan al modelo de ahora
  const viejo = /^(.+)-(camiseta|sudadera)-(cenida|oversize)$/.exec(id || '');
  const p = productById(viejo ? viejo[2] : id);
  if (!p) { renderHome(); return; }
  if (!seVe(p)) { renderProximo(p); return; }
  const sizes = sizesFor(p);
  let color = p.colors.find((k) => args.includes(k)) || p.colors[0];
  let size = sizes.length === 1 ? sizes[0] : null;
  let qty = 1;
  const opts = optionsFor(p);
  let opt = (opts && opts.values.find((o) => args.includes(o.id)) || { id: defaultOpt(p) }).id;
  let fit = (FITS.find((f) => args.includes(f.id)) || FITS[viejo && viejo[3] === 'oversize' ? 1 : 0]).id;
  let tinta = tintasDe(p, color).find((t) => args.includes(`t-${t}`)) || tintasDe(p, color)[0];
  const gira = p.diseno === 'calderon' || esPena(p);   // el dibujo va detrás: la foto grande gira
  let detras = esPena(p);   // las peñas abren por la espalda, como se ven en el catálogo
  let sentido = 0;          // hacia dónde se acaba de girar (-1, 1) para la animación
  const team = TEAMS.find((t) => args.includes(t.id) || (viejo && t.id === viejo[1]));
  const cat = categoryById(p.cat);
  app.innerHTML = `
    <section class="product">
      <nav class="crumbs" aria-label="Ruta">
        <a href="#/tienda">Tienda</a><span>/</span><a href="${team ? `#/e/${team.id}` : `#/c/${cat.id}`}">${esc(team ? team.name : cat.name)}</a><span>/</span><b id="crumbName">${esc(titleOf(p, opt))}</b>
      </nav>
      <div class="product-grid">
        <div class="galeria">
          <div class="stage" id="stage"><div id="stagePhoto"></div></div>
          <div class="thumbs" id="thumbs" role="group" aria-label="Fotos por color"></div>
          <p class="foto-nota">${NOTA_FOTOS}</p>
        </div>

        <div class="product-info">
          <h1 id="pName">${esc(titleOf(p, opt))}</h1>
          <p class="price" id="pPrice">${fmt.format(precioDe(p, fit))}</p>
          <p class="desc">${esc(p.desc)}</p>

          <div class="field">
            <div class="field-label">Color: <b id="colorName">${esc(COLORS[color].name)}</b></div>
            <div class="swatches" role="radiogroup" aria-label="Color">
              ${p.colors.map((k) => `<button type="button" class="swatch" role="radio" data-color="${k}" aria-checked="${k === color}" aria-label="${esc(COLORS[k].name)}" style="--sw:${COLORS[k].hex}"></button>`).join('')}
            </div>
          </div>

          <div class="field"${p.diseno && tintasDe(p, color).length > 1 ? '' : ' hidden'}>
            <div class="field-label">Estampado: <b id="tintaName">${esc(TINTA_NOMBRE[tinta])}</b></div>
            <div class="swatches" id="tintas" role="radiogroup" aria-label="Color del estampado"></div>
          </div>

          ${opts ? `
          <div class="field">
            <div class="field-label">${esc(opts.label)}: <b id="optName">${esc(optName(p, opt))}</b></div>
            <div class="opts" role="radiogroup" aria-label="${esc(opts.label)}">
              ${opts.values.map((o) => `<button type="button" class="opt" role="radio" data-opt="${o.id}" aria-checked="${o.id === opt}"><b>${esc(o.name)}</b><small>${esc(o.note)}</small></button>`).join('')}
            </div>
          </div>` : ''}

          <div class="field">
            <div class="field-label">Corte: <b id="fitName">${esc(fitName(fit))}</b></div>
            <div class="opts" role="radiogroup" aria-label="Corte">
              ${FITS.map((f) => `<button type="button" class="opt" role="radio" data-fit="${f.id}" aria-checked="${f.id === fit}"><b>${esc(f.name)}</b><small>${esc(f.note)}</small></button>`).join('')}
            </div>
            <p class="field-note">De momento hay una sola foto para los dos cortes.</p>
          </div>

          <div class="field">
            <div class="field-label">Talla ${sizes.length > 1 ? `<details class="size-guide"><summary>Guía de tallas</summary><p>Oversize: con tu talla de siempre ya queda holgada. Ceñida: si dudas entre dos tallas, elige la grande. Las medidas, en <a href="#/info/tallas">la guía de tallas</a>.</p></details>` : ''}</div>
            <div class="sizes" role="radiogroup" aria-label="Talla">
              ${sizes.map((s) => `<button type="button" class="size" role="radio" data-size="${s}" aria-checked="${s === size}">${s}</button>`).join('')}
            </div>
          </div>

          <div class="buy-row">
            <div class="qty" aria-label="Cantidad">
              <button type="button" id="qtyMinus" aria-label="Quitar uno">−</button>
              <span id="qtyVal">1</span>
              <button type="button" id="qtyPlus" aria-label="Añadir uno">+</button>
            </div>
            <button type="button" class="btn btn-primary" id="addBtn">Añadir al carrito</button>
          </div>
          <p class="buy-error" id="buyError" hidden>Elige una talla primero.</p>

          <ul class="perks">
            <li>Entrega en 4-10 días laborables</li>
            <li>${esc(envioTexto())}</li>
            <li>14 días para devolverla</li>
          </ul>

          <details class="info"><summary>Detalles del producto</summary><p>${esc(p.desc)} No es un producto oficial de ningún club. El tejido exacto, aquí antes de abrir la venta.</p></details>
          <details class="info"><summary>Envíos y devoluciones</summary><p>Llega en 4-10 días laborables. ${esc(envioTexto())} Tienes 14 días para devolverla y, si llega mal, te mandamos otra. <a href="#/info/envios">Todo sobre envíos y devoluciones</a>.</p></details>
        </div>
      </div>

      <section class="related">
        <h2>También en la tienda</h2>
        <div class="cards cards-2" id="related"></div>
      </section>
    </section>`;

  // Ficha normal de tienda: la foto del color y el cuello elegidos (el 3D se queda en las perchas)
  const drawStage = () => {
    // La foto grande gira (flechas o tocando la foto) para ver la espalda; sin miniaturas
    const flecha = (lado, d) => `<button type="button" class="giro giro-${lado}" data-giro="${lado === 'izq' ? -1 : 1}" aria-label="${detras ? 'Ver por delante' : 'Ver por detrás'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
    $('#stagePhoto').innerHTML = photoTag(p, color, opt, tinta, detras, true)
      + (gira ? `${flecha('izq', 'M15 5l-7 7 7 7')}${flecha('der', 'M9 5l7 7-7 7')}<span class="giro-lado">${detras ? 'Detrás' : 'Delante'}</span>` : '');
    // Media vuelta al girarla, y el otro lado ya pedido para que el giro sea al momento
    if (sentido) $('#stagePhoto img').classList.add(sentido > 0 ? 'gira-der' : 'gira-izq');
    sentido = 0;
    if (gira) { const s = imgFor(p, color, opt, tinta); new Image().src = detras ? s : espaldaDe(s); }
    $('#stage').classList.toggle('stage-gira', gira);
    $('#thumbs').hidden = gira;
    const t2 = (k) => tintasDe(p, k)[tintasDe(p, color).indexOf(tinta)] || tintasDe(p, k)[0];
    $('#thumbs').innerHTML = p.colors.map((k) => `<button type="button" class="thumb" data-color="${k}" aria-pressed="${k === color}" aria-label="Ver en ${COLORS[k].name.toLowerCase()}">${photoTag(p, k, opt, t2(k))}</button>`).join('');
    $('#tintas').innerHTML = tintasDe(p, color).map((t) => `<button type="button" class="swatch" role="radio" data-tinta="${t}" aria-checked="${t === tinta}" aria-label="Estampado ${esc(TINTA_NOMBRE[t].toLowerCase())}" style="--sw:${TINTA_HEX[t]}"></button>`).join('');
    $('#tintaName').textContent = TINTA_NOMBRE[tinta];
    $('#pName').textContent = $('#crumbName').textContent = titleOf(p, opt);
    titulo(titleOf(p, opt));
    // «También en la tienda»: en una sección con varios diseños, la otra prenda de este y otros tres diseños
    const sec = team || (esPena(p) ? teamById(DISENO_SECCION[p.diseno]) : null);
    const ds = disenosDe(sec);
    let otros = (sec ? modelosDe(sec) : TODOS).filter(([x, o]) => !(x === p && o === opt));
    if (ds.length > 1) {
      const desde = ds.indexOf(p.diseno) + 1;
      otros = [otros.find(([x]) => x.diseno === p.diseno && x !== p), ...[...ds.slice(desde), ...ds.slice(0, desde)]
        .filter((d) => d !== p.diseno).map((d) => modelosDiseno(d).find(([x, o]) => x.type === p.type && o === opt))].filter(Boolean);
    }
    $('#related').innerHTML = cardsMarkup(otros.slice(0, 4), sec ? sec.id : '');
  };
  const setColor = (k) => {
    tinta = tintasDe(p, k)[tintasDe(p, color).indexOf(tinta)] || tintasDe(p, k)[0];
    color = k;   // si estabas viendo la espalda, sigues viéndola en el otro color
    $$('.swatch[data-color]', app).forEach((x) => x.setAttribute('aria-checked', String(x.dataset.color === k)));
    $('#colorName').textContent = COLORS[k].name;
    drawStage();
  };
  drawStage();
  $('#thumbs').addEventListener('click', (e) => { const b = e.target.closest('.thumb'); if (b) setColor(b.dataset.color); });
  const girar = (s) => { sentido = s; detras = !detras; drawStage(); };
  $('#stage').addEventListener('click', (e) => {
    if (!gira) return;
    const b = e.target.closest('[data-giro]');
    if (b || e.target.closest('img')) girar(b ? Number(b.dataset.giro) : 1);
  });
  // Con el teclado: flechas izquierda y derecha
  if (gira) teclaFicha = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); girar(e.key === 'ArrowLeft' ? -1 : 1); } };
  $$('.swatch[data-color]', app).forEach((b) => b.addEventListener('click', () => setColor(b.dataset.color)));
  $('#tintas').addEventListener('click', (e) => { const b = e.target.closest('[data-tinta]'); if (b) { tinta = b.dataset.tinta; drawStage(); } });
  $$('[data-fit]', app).forEach((b) => b.addEventListener('click', () => {
    fit = b.dataset.fit;
    $$('[data-fit]', app).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    $('#fitName').textContent = fitName(fit);
    $('#pPrice').textContent = fmt.format(precioDe(p, fit));
  }));
  $$('.opt[data-opt]', app).forEach((b) => b.addEventListener('click', () => {
    if (opt === b.dataset.opt) return;
    opt = b.dataset.opt;
    $$('.opt[data-opt]', app).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    $('#optName').textContent = optName(p, opt);
    drawStage();
  }));
  $$('.size', app).forEach((b) => b.addEventListener('click', () => {
    size = b.dataset.size;
    $$('.size', app).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    $('#buyError').hidden = true;
  }));
  $('#qtyMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); $('#qtyVal').textContent = qty; });
  $('#qtyPlus').addEventListener('click', () => { qty = Math.min(20, qty + 1); $('#qtyVal').textContent = qty; });
  $('#addBtn').addEventListener('click', () => {
    if (!size) { $('#buyError').hidden = false; return; }
    addToCart(p.id, color, size, qty, opt, fit, p.diseno ? tinta : '');
    toast(`Añadido: ${titleOf(p, opt)} (${COLORS[color].name.toLowerCase()}, ${p.diseno ? `estampado ${TINTA_NOMBRE[tinta].toLowerCase()}, ` : ''}${fitName(fit).toLowerCase()}, ${size})`);
    openCart();
  });
}

/* =========================================================
   LISTA DE ESPERA Y PÁGINAS DE INFORMACIÓN
   ========================================================= */

const REDES = [['instagram', 'Instagram', 'https://www.instagram.com/'], ['tiktok', 'TikTok', 'https://www.tiktok.com/@']];
const redesTexto = () => {
  const r = REDES.filter(([k]) => TIENDA[k]);
  return r.length ? ` Mientras, estamos en ${r.map(([k, n, url]) => `<a href="${url}${TIENDA[k]}" target="_blank" rel="noopener">${n}</a>`).join(' y ')}.` : '';
};
const listaMarkup = () => `
  <section class="lista" id="lista" aria-labelledby="t-lista">
    <div class="lista-copy">
      <p class="lista-kicker">Primer lanzamiento</p>
      <h2 id="t-lista">Todavía no vendemos. Apúntate y te avisamos el primero.</h2>
      <p>Saldrá por tandas cortas, con fecha de inicio y de cierre. Los de la lista entran antes y con un 10 % menos.${redesTexto()}</p>
    </div>
    <form class="lista-form" novalidate>
      <label for="listaEmail" class="field-label">Tu correo</label>
      <div class="lista-fila">
        <input id="listaEmail" name="email" type="email" autocomplete="email" placeholder="tucorreo@ejemplo.com" required>
        <button type="submit" class="btn btn-primary">Avisadme</button>
      </div>
      <label class="lista-ok"><input type="checkbox" name="ok" required> He leído la <a href="#/info/privacidad">política de privacidad</a> y quiero recibir el aviso.</label>
      <p class="lista-msg" role="status" aria-live="polite"></p>
    </form>
  </section>`;

// De qué red llega cada uno: ?o=instagram | tiktok (enlace de la bio). Se recuerda durante la visita.
const ORIGEN = (() => {
  const validos = ['instagram', 'tiktok', 'web'];
  let o = '';
  try {
    o = (new URLSearchParams(location.search).get('o') || '').toLowerCase();
    if (validos.includes(o)) sessionStorage.setItem('vestuario-origen', o);
    else o = sessionStorage.getItem('vestuario-origen') || '';
  } catch { /* sin almacenamiento */ }
  return validos.includes(o) ? o : 'web';
})();

function mountLista(box) {
  if (!box) return;
  const form = $('form', box), msg = $('.lista-msg', box);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const error = (t) => { msg.textContent = t; msg.classList.add('lista-error'); };
    msg.classList.remove('lista-error');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { error('Revisa el correo: falta algo.'); return; }
    if (!form.ok.checked) { error('Marca la casilla de la privacidad para apuntarte.'); return; }
    const { action, campo, origen } = TIENDA.lista;
    if (!action || !campo) { msg.textContent = 'La lista abre en unos días. Vuelve pronto.'; return; }
    const datos = new FormData();
    datos.append(campo, email);
    if (origen) datos.append(origen, ORIGEN);
    try {
      await fetch(action, { method: 'POST', mode: 'no-cors', body: datos });
      form.reset();
      msg.textContent = 'Hecho. Te escribiremos solo para avisarte del lanzamiento.';
    } catch {
      error('No se ha podido enviar. Prueba otra vez en un momento.');
    }
  });
}

function renderInfo(id) {
  const pg = PAGINAS[id];
  if (!pg) { renderHome(); return; }
  app.innerHTML = `
    <section class="info-page" aria-labelledby="t-info">
      <p class="info-crumbs"><a href="#/">Inicio</a> / ${esc(pg.titulo)}</p>
      <h1 id="t-info">${esc(pg.titulo)}</h1>
      <div class="info-body">${pg.html()}</div>
      <nav class="info-nav" aria-label="Más información">${ENLACES_INFO.filter(([k]) => k !== id).map(([k, n]) => `<a href="#/info/${k}">${n}</a>`).join('')}</nav>
    </section>`;
  titulo(pg.titulo);
}

/* =========================================================
   NAVEGACIÓN (#/ · #/tienda · #/e/seccion · #/c/categoria · #/p/producto/color/cuello/sección)
   ========================================================= */

let teclaFicha = null;   // teclas de la ficha abierta (girar la prenda)
// Título de la pestaña (y del historial y los marcadores) según la página
const titulo = (t) => { document.title = t ? `${t} · Vestuario` : 'Vestuario · Ropa de grada, sin escudos'; };

function router() {
  // Enlaces viejos con nombres de clubes: llevan a la sección nueva
  const VIEJOS = { 'real-madrid': 'merengues', atletico: 'colchoneros', barcelona: 'cules' };
  const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean).map((x) => VIEJOS[x] || x);
  const run = () => {
    destroyRack();
    if (view3d) { view3d.destroy(); view3d = null; }
    closeCart();
    homeTarget = null;
    teclaFicha = null;
    if (parts[0] === 'c') renderCategory(parts[1]);
    else if (parts[0] === 'p') renderProduct(parts[1], ...parts.slice(2));
    else if (parts[0] === 'e') renderTeam(parts[1]);
    else if (parts[0] === 'info') renderInfo(parts[1]);
    else renderHome(parts[0] === 'tienda' ? '#tienda' : parts[0] === 'lista' ? '#lista' : null);
    const target = homeTarget && $(homeTarget);
    window.scrollTo(0, target ? target.getBoundingClientRect().top + scrollY - $('.topbar').offsetHeight : 0);
  };
  if (document.startViewTransition && !reduceMotion && !document.hidden && app.childElementCount) {
    const t = document.startViewTransition(run);
    t.ready.catch(() => {});
    t.finished.catch(() => {});
    t.updateCallbackDone.catch(() => {});
  } else run();
}

// La valla del campo (en el pie): las frases de todos los diseños pasan como en la publicidad LED
// que rodea el césped. Cada frase lleva a su camiseta. Se alternan las secciones.
function montaValla() {
  const box = $('#valla');
  if (!box) return;
  const grupos = TEAMS.map(disenosDe), orden = [];
  for (let i = 0; grupos.some((g) => g[i]); i++) grupos.forEach((g) => { if (g[i]) orden.push(g[i]); });
  const frases = orden.map((d) => {
    const p = productById(idDe(d, 'camiseta'));
    return [hrefOf(p, p.colors[0], '', DISENO_SECCION[d]), DISENO_NOMBRE[d].replace(/[«»]/g, '')];
  });
  const sep = '<span class="valla-sep" aria-hidden="true">✦</span>';
  // Dos tiras iguales seguidas: al acabar la primera, la segunda ocupa su sitio y no se nota el salto
  const tira = (copia) => `<div class="valla-tira"${copia ? ' aria-hidden="true"' : ''}>${frases.map(([h, f]) => `<a href="${h}"${copia ? ' tabindex="-1"' : ''}>${esc(f)}</a>`).join(sep)}${sep}</div>`;
  box.innerHTML = `<div class="valla-pista">${tira(false)}${tira(true)}</div>`;
}
montaValla();

$('#cartBtn').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', closeCart);
$('#overlay').addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => {
  // En la ficha, las flechas giran la prenda (salvo con el carrito abierto o escribiendo)
  if (teclaFicha && !e.altKey && !e.ctrlKey && !e.metaKey && !$('#cart').classList.contains('open') && !e.target.closest?.('input, textarea, select')) teclaFicha(e);
  if (e.key !== 'Escape') return;
  closeCart();
  allRacks().forEach((R) => { if (R.mode === 'rail') rackSelect(R, null); });
});
$('#cartItems').addEventListener('click', (e) => {
  const b = e.target.closest('[data-qty]');
  if (b) changeQty(b.dataset.qty, Number(b.dataset.d));
  if (e.target.closest('a')) closeCart();
});
$('#checkoutBtn').addEventListener('click', () => {
  closeCart();
  if (location.hash === '#/lista') router(); else location.hash = '#/lista';
});
$('#cartNote').textContent = `${envioTexto()} Todavía no cobramos: apúntate y te avisamos del primer lanzamiento.`;
// Redes del pie: solo las que existan
$('#footerRedes').innerHTML = REDES.filter(([k]) => TIENDA[k]).map(([k, n, url]) => `<a href="${url}${TIENDA[k]}" target="_blank" rel="noopener">${n}</a>`).join('');

// Franja de aviso bajo la barra de arriba: el último aviso del calendario (con cuenta atrás si tiene «hasta»)
(() => {
  const a = avisoActual();
  if (!a && !SIMULADA) return;
  const hasta = a && a.hasta ? madrid(a.hasta).getTime() : 0;
  const texto = a ? (a.enlace ? `<a href="${a.enlace}">${esc(a.texto)}</a>` : esc(a.texto)) : '';
  $('.topbar').insertAdjacentHTML('afterend', `
    <div class="aviso-franja" role="note">
      ${texto}${hasta > ahora() ? ` <span class="aviso-cuenta">Cierra en <b data-cuenta="${hasta}">${cuentaAtras(hasta)}</b></span>` : ''}
      ${SIMULADA ? `<span class="aviso-sim">Simulando ${esc(fechaCorta(ahora()))}</span>` : ''}
    </div>`);
})();
// Un reloj para todas las cuentas atrás. Al llegar a cero se recarga y aparece lo nuevo (salvo simulando)
setInterval(() => {
  let fin = false;
  $$('[data-cuenta]').forEach((el) => {
    const h = Number(el.dataset.cuenta);
    el.textContent = cuentaAtras(h);
    if (h - ahora() <= 0 && h - ahora() > -1500) fin = true;
  });
  if (fin && !SIMULADA && !document.hidden) setTimeout(() => location.reload(), 1200);
}, 1000);

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => allRacks().forEach((R) => { rackLayout(R); rackWake(R); }), 120);
});

window.addEventListener('hashchange', router);
renderCart();
router();
// Modo captura (?shot): a los 6 s cambia cada lienzo 3D por una imagen fija,
// porque Chrome sin ventana no siempre enseña el WebGL en la captura
if (SHOT) {
  setTimeout(() => $$('canvas.gl').forEach((c) => {
    const img = new Image();
    img.src = c.toDataURL();
    img.className = 'gl';
    c.after(img);
    c.style.display = 'none';
  }), 6000);
}
