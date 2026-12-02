// Contador anónimo de Vestuario (para el panel «Vestuario en directo»).
// Sin cookies ni datos personales: solo suma +1 en contadores públicos de Abacus
// (abacus.jasoncameron.dev, gratis y sin cuenta). Solo cuenta en la web publicada.
// Para no contarte a ti mismo: abre una vez la web con ?yo=1 (?yo=0 lo quita).
(() => {
  'use strict';
  if (location.hostname !== 'vestuario-grada.github.io') return;
  const NS = 'vestuario-grada';
  const q = new URLSearchParams(location.search);
  try {
    if (q.get('yo') === '1') localStorage.setItem('vg-yo', '1');
    if (q.get('yo') === '0') localStorage.removeItem('vg-yo');
    if (localStorage.getItem('vg-yo')) return;
  } catch { /* sin almacenamiento: se cuenta igual */ }

  const dia = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date()).replaceAll('-', '');
  const sumar = (k) => fetch(`https://abacus.jasoncameron.dev/hit/${NS}/${k}`, { keepalive: true }).catch(() => {});
  // Cada evento suma en su total y en el de hoy (p. ej. visitas y visitas-20261202)
  const cuenta = (ev) => { sumar(ev); sumar(`${ev}-${dia()}`); };
  window.vgCuenta = cuenta;

  // Una visita por sesión del navegador, y de qué red llega (?o=instagram | tiktok)
  let nueva = true;
  try { nueva = !sessionStorage.getItem('vg-visto'); sessionStorage.setItem('vg-visto', '1'); } catch { /* cuenta igual */ }
  if (nueva) {
    cuenta('visitas');
    const o = (q.get('o') || '').toLowerCase();
    if (o === 'instagram' || o === 'tiktok') cuenta(`desde-${o}`);
  }

  // Clics hacia las redes, prendas al carrito, «pagar» y altas en la lista
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (a && /instagram\.com/.test(a.href)) cuenta('clic-instagram');
    else if (a && /tiktok\.com/.test(a.href)) cuenta('clic-tiktok');
    if (e.target.closest('#addBtn') && document.getElementById('buyError')?.hidden) cuenta('carrito');
    if (e.target.closest('#checkoutBtn')) cuenta('pagar');
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('.lista-form');
    if (f && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((f.email?.value || '').trim()) && f.ok?.checked) cuenta('lista');
  }, true);
})();
