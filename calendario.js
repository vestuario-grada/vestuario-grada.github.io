'use strict';
/* =========================================================
   CALENDARIO DE LA WEB: lo que se ve y cuándo
   La web cuenta lo mismo que las redes y en el mismo orden (redes/calendario.md).
   Cada entrada: { id, tipo, revela, texto, enlace?, hasta? }
   - tipo 'diseño'   → id del diseño (noventa, cana…). Antes de su fecha no sale en la tienda.
   - tipo 'sección'  → id de la sección (merengues…). Antes de su fecha no sale en la alineación.
   - tipo 'producto' → id del producto (noventa-camiseta…). Antes de su fecha no sale.
   - tipo 'aviso'    → la franja de arriba. Se ve el último aviso ya revelado. «hasta» pone cuenta atrás.
   revela: 'AAAA-MM-DDTHH:MM' en hora de Madrid.
   Lo que se revela en los próximos DIAS_PROXIMO días sale como «Próximamente» con cuenta atrás;
   lo que está más lejos no sale. No hace falta volver a subir la web: basta con que llegue la fecha.
   Para probar otro día: ?fecha=2026-12-20 (o ?fecha=2026-12-14T21:30) en la dirección.
   OJO: la web es estática; quien mire el código puede ver lo que viene.
   ========================================================= */

export const DIAS_PROXIMO = 7;

// El vídeo «Los 13 diseños» sale el sáb 5 dic, 12:00 (aviso), pero los diseños ya están en la tienda
// desde el 1 dic (Daniel, 2 dic: «tendría que haber ya diseños, luego sacaremos más»).
// Los diseños NUEVOS que vengan: una línea con su fecha de estreno y se revelan solos ese día.
const TRECE = '2026-12-05T12:00';
const peña = (id, texto) => ({ id, tipo: 'diseño', revela: '2026-12-01T00:00', texto });

export const CALENDARIO = [
  // Avisos de la franja (el último ya revelado es el que se ve)
  { id: 'lista', tipo: 'aviso', revela: '2026-12-01T00:00', texto: 'Primer drop antes de Reyes. Apúntate a la lista y te avisamos el primero.', enlace: '#/lista' },
  { id: 'abrimos', tipo: 'aviso', revela: '2026-12-03T21:00', texto: 'Ropa de fútbol sin un solo escudo. Primer drop antes de Reyes: apúntate a la lista.', enlace: '#/lista' },
  { id: 'trece', tipo: 'aviso', revela: TRECE, texto: '13 diseños para la grada. ¿Con cuál te quedas?', enlace: '#/tienda' },
  { id: 'calderon', tipo: 'aviso', revela: '2026-12-07T21:00', texto: 'Hay estadios que se derriban. Y estadios que se llevan puestos: Calderón 1903.', enlace: '#/e/colchoneros' },
  { id: 'vota-ab', tipo: 'aviso', revela: '2026-12-13T12:00', texto: 'Domingo de previa: ¿caña o vermut? Vota en Instagram y TikTok.', enlace: '#/tienda' },
  { id: 'reyes', tipo: 'aviso', revela: '2026-12-14T21:00', hasta: '2026-12-20T23:59', texto: 'Drop de Reyes: pedidos hasta el 20 de diciembre.', enlace: '#/lista' },
  { id: 'cerrado', tipo: 'aviso', revela: '2026-12-21T00:00', texto: 'Drop de Reyes cerrado. Gracias. Apúntate a la lista para el siguiente.', enlace: '#/lista' },
  { id: 'vota', tipo: 'aviso', revela: '2026-12-22T21:00', texto: 'El próximo drop lo eliges tú: vota en Instagram.', enlace: '#/lista' },
  { id: 'segundo', tipo: 'aviso', revela: '2027-01-04T21:00', texto: 'Segundo drop, pronto. Apúntate a la lista para enterarte antes que nadie.', enlace: '#/lista' },

  // Diseños
  peña('noventa', 'Merengues'), peña('cana', 'Merengues'), peña('cibeles', 'Merengues'),
  peña('tercio', 'Merengues'), peña('lisboa', 'Merengues'), peña('chamartin', 'Merengues'),
  peña('disfrutad', 'Culés'), peña('vermut', 'Culés'), peña('pa', 'Culés'),
  peña('remuntada', 'Culés'), peña('mosaico', 'Culés'),
  peña('ganar', 'La selección'), peña('cielo', 'La selección'),
];

/* ---------- La hora ---------- */

// 'AAAA-MM-DDTHH:MM' en hora de Madrid → Date (vale en invierno y en verano)
export function madrid(s) {
  const [d, h = '00:00'] = String(s).split('T');
  const guess = new Date(`${d}T${h}:00Z`);
  const partes = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(guess);
  const v = Object.fromEntries(partes.map((p) => [p.type, p.value]));
  const comoMadrid = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour % 24, +v.minute);
  return new Date(guess.getTime() - (comoMadrid - guess.getTime()));
}

// ?fecha= simula otro día (sin hora: las 12:00). El reloj sigue corriendo desde ahí
const pedida = new URLSearchParams(location.search).get('fecha');
const ARRANQUE = Date.now();
const BASE = pedida && /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(pedida)
  ? madrid(pedida.includes('T') ? pedida : `${pedida}T12:00`).getTime() : ARRANQUE;
export const SIMULADA = BASE !== ARRANQUE;
export const ahora = () => BASE + (Date.now() - ARRANQUE);

/* ---------- Qué se ve ---------- */

const cuando = (e) => madrid(e.revela).getTime();
const entrada = (tipo, id) => CALENDARIO.find((e) => e.tipo === tipo && e.id === id);

// 'visible' | 'proximo' | 'oculto'. Lo que no está en el calendario se ve siempre
export function estado(e, t = ahora()) {
  if (!e) return 'visible';
  const falta = cuando(e) - t;
  if (falta <= 0) return 'visible';
  return falta <= DIAS_PROXIMO * 864e5 ? 'proximo' : 'oculto';
}
export const revelado = (tipo, id) => estado(entrada(tipo, id)) === 'visible';
export const estadoDe = (tipo, id) => estado(entrada(tipo, id));

// Lo que aún no se ve pero ya se puede anunciar, en orden de fecha
export const proximos = (tipo) => CALENDARIO
  .filter((e) => (!tipo || e.tipo === tipo) && estado(e) === 'proximo')
  .sort((a, b) => cuando(a) - cuando(b));
export const fechaDe = (e) => cuando(e);

// El último aviso ya revelado (con «hasta» vencido sigue saliendo hasta que llegue el siguiente)
export function avisoActual() {
  const t = ahora();
  return CALENDARIO.filter((e) => e.tipo === 'aviso' && cuando(e) <= t).sort((a, b) => cuando(b) - cuando(a))[0] || null;
}

// «2 d 05 h 12 min» / «05:12:09» si queda menos de un día
export function cuentaAtras(hasta) {
  const ms = Math.max(0, hasta - ahora()), s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, ss = s % 60;
  const dd = (n) => String(n).padStart(2, '0');
  return d ? `${d} d ${dd(h)} h ${dd(m)} min` : `${dd(h)}:${dd(m)}:${dd(ss)}`;
}

// Fecha corta en español: «sáb 5 dic, 12:00»
export const fechaCorta = (ms) => new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short',
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(ms);
