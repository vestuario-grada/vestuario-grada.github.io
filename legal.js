/* =========================================================
   DATOS DE LA TIENDA Y PÁGINAS DE INFORMACIÓN
   Rellena TIENDA antes de abrir la venta. Lo que esté vacío
   no se enseña (o sale «pendiente» en las páginas legales).
   ========================================================= */

export const TIENDA = {
  nombre: 'Vestuario',
  // Los datos del titular NO van aquí (este archivo es público): están en privado/titular.md
  email: 'vestuariooficial2026@gmail.com',          // correo de contacto (mejor uno solo para la tienda)
  instagram: 'vestuario.grada',   // usuario sin @
  tiktok: 'vestuario.grada',
  // Lista de espera con Google Forms (cuenta de la tienda): dirección «formResponse», campo del correo
  // y campo «origen» (instagram / tiktok / web, sale de ?o= en el enlace). Respuestas en una hoja de esa cuenta.
  lista: {
    action: 'https://docs.google.com/forms/d/e/1FAIpQLSd7RTIb-dub6YNxeaEcM56j76Q3tIFc5os2Ay9Um0BJxXZMLQ/formResponse',
    campo: 'entry.872914329',
    origen: 'entry.267302091',
  },
  envio: 4.95,          // € por pedido
  envioGratis: 80,      // € a partir de los cuales el envío es gratis
};

export const ACTUALIZADO = '1 de diciembre de 2026';

const contacto = () => (TIENDA.email ? `<a href="mailto:${TIENDA.email}">${TIENDA.email}</a>` : '<em class="pend">correo en preparación</em>');
const euros = (n) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });

// Medidas orientativas en cm (ancho de pecho de lado a lado × largo desde el hombro)
const TALLAS = {
  camiseta: [['XS', 42, 69], ['S', 46, 71], ['M', 51, 74], ['L', 56, 76], ['XL', 61, 79], ['XXL', 66, 81]],
  sudadera: [['XS', 48, 66], ['S', 51, 69], ['M', 56, 71], ['L', 61, 74], ['XL', 66, 76], ['XXL', 71, 79]],
};
const tablaTallas = (filas) => `
  <table class="tabla-tallas">
    <thead><tr><th>Talla</th><th>Pecho</th><th>Largo</th></tr></thead>
    <tbody>${filas.map(([t, a, l]) => `<tr><th>${t}</th><td>${a} cm</td><td>${l} cm</td></tr>`).join('')}</tbody>
  </table>`;

export const envioTexto = () => `Envío ${euros(TIENDA.envio)} a la península, gratis desde ${euros(TIENDA.envioGratis)}.`;

export const PAGINAS = {
  envios: {
    titulo: 'Envíos y devoluciones',
    html: () => `
      <h2>Plazos y precios</h2>
      <dl class="info-dl">
        <dt>Entrega en la península</dt><dd>De 4 a 10 días laborables. ${euros(TIENDA.envio)} por pedido, <strong>gratis desde ${euros(TIENDA.envioGratis)}</strong>.</dd>
        <dt>Baleares, Canarias y resto de Europa</dt><dd>El precio y el plazo se calculan al pagar.</dd>
        <dt>Seguimiento</dt><dd>Te llega por correo en cuanto sale el paquete.</dd>
      </dl>
      <h2>Devoluciones</h2>
      <p>Tienes <strong>14 días naturales</strong> desde que recibes el pedido para devolverlo sin dar explicaciones. Escríbenos a ${contacto()} con tu número de pedido. La prenda tiene que volver sin usar, sin lavar y con su etiqueta. Te devolvemos el dinero, con el mismo medio de pago, en un máximo de 14 días desde que nos llega. Los gastos de la devolución corren de tu cuenta.</p>
      <h2>Si llega mal</h2>
      <p>Si la prenda llega con un defecto, mal estampada o no es la que pediste, mándanos una foto en los 30 días siguientes y te enviamos otra sin coste o te devolvemos el dinero, lo que prefieras. Además tienes los 3 años de garantía que da la ley.</p>`,
  },
  tallas: {
    titulo: 'Guía de tallas',
    html: () => `
      <p>Medidas orientativas, en centímetros, con la prenda en plano: <strong>pecho</strong> de axila a axila y <strong>largo</strong> desde lo alto del hombro. Se confirmarán antes de abrir la venta.</p>
      <h2>Camiseta</h2>${tablaTallas(TALLAS.camiseta)}
      <h2>Sudadera</h2>${tablaTallas(TALLAS.sudadera)}
      <h2>¿Ceñida u oversize?</h2>
      <ul>
        <li><strong>Ceñida</strong>: tu talla de siempre. Si estás entre dos, la grande.</li>
        <li><strong>Oversize</strong>: ya viene amplia y con el hombro caído. Pide tu talla de siempre; una menos si la quieres menos suelta.</li>
      </ul>
      <p>Truco: mide una camiseta tuya que te quede bien y compárala con la tabla.</p>`,
  },
  'aviso-legal': {
    titulo: 'Aviso legal',
    html: () => `
      <p>En cumplimiento de la Ley 34/2002 de servicios de la sociedad de la información (LSSI):</p>
      <dl class="info-dl">
        <dt>Responsable</dt><dd>${TIENDA.nombre}, proyecto personal en pruebas que todavía no vende.</dd>
        <dt>Contacto</dt><dd>${contacto()}</dd>
      </dl>
      <p>Los datos completos del titular se publicarán aquí antes de abrir la venta.</p>
      <h2>Qué es esta web</h2>
      <p>${TIENDA.nombre} es una tienda de ropa de cultura futbolera. <strong>No es una tienda oficial ni tiene relación con ningún club, federación o jugador.</strong> Las referencias a ciudades, estadios, fechas o costumbres de afición son homenajes y no indican patrocinio.</p>
      <h2>Propiedad intelectual</h2>
      <p>Los diseños, textos y gráficos de esta web son de ${TIENDA.nombre} o se usan con permiso. No se pueden copiar ni vender sin autorización. Las marcas de terceros que se puedan mencionar pertenecen a sus dueños.</p>
      <h2>Responsabilidad</h2>
      <p>Cuidamos que la información sea correcta, pero puede haber errores puntuales de precio o de disponibilidad. Si los hay, te avisaremos antes de cobrar nada.</p>`,
  },
  privacidad: {
    titulo: 'Política de privacidad',
    html: () => `
      <dl class="info-dl">
        <dt>Responsable</dt><dd>${TIENDA.nombre} · ${contacto()}</dd>
        <dt>Qué datos</dt><dd>Tu correo si te apuntas a la lista de espera. Cuando abramos la venta, también nombre, dirección y teléfono para enviarte el pedido.</dd>
        <dt>Para qué</dt><dd>Avisarte de los lanzamientos y, si compras, preparar y enviar tu pedido. Nada más: no vendemos ni cedemos tus datos.</dd>
        <dt>Por qué podemos</dt><dd>Lista de espera: tu consentimiento. Pedidos: el contrato de compra.</dd>
        <dt>Cuánto tiempo</dt><dd>La lista, hasta que te des de baja. Los pedidos, lo que exige la ley fiscal (hasta 6 años).</dd>
        <dt>Quién más los ve</dt><dd>Solo quien nos ayuda a prestar el servicio: Google (formulario de la lista), los proveedores que preparan el pedido, la empresa de transporte y la plataforma de pago.</dd>
        <dt>Tus derechos</dt><dd>Puedes pedir ver, corregir o borrar tus datos, o darte de baja, escribiendo a ${contacto()}. Si no te atendemos bien, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</dd>
      </dl>
      <h2>Cookies</h2>
      <p>Esta web no usa cookies de publicidad ni de análisis. Cuenta de forma anónima las visitas y algunos clics (sin cookies ni datos tuyos) con el contador gratuito Abacus, que recibe tu dirección IP para poder sumarlos. Solo guarda tu carrito en tu propio navegador (almacenamiento local), que es necesario para que funcione. Las fuentes de letra se cargan desde Google Fonts y las librerías del 3D desde jsDelivr, que reciben tu dirección IP para poder enviarlas.</p>`,
  },
  condiciones: {
    titulo: 'Condiciones de compra',
    html: () => `
      <p><strong>La tienda está en pruebas y todavía no vende.</strong> Estas condiciones se aplicarán cuando abramos la venta.</p>
      <h2>Precios</h2>
      <p>Todos los precios llevan el IVA incluido. ${envioTexto()}</p>
      <h2>Cómo se compra</h2>
      <p>Eliges prenda, color, corte, talla y estampado, lo añades al carrito y pagas con tarjeta. El contrato se cierra cuando te llega el correo de confirmación.</p>
      <h2>Plazos</h2>
      <p>Plazos de entrega y devoluciones: <a href="#/info/envios">Envíos y devoluciones</a>.</p>
      <h2>Desistimiento y garantía</h2>
      <p>Tienes 14 días para desistir de la compra y 3 años de garantía legal. Para ejercerlos, escribe a ${contacto()}.</p>
      <h2>Ley aplicable</h2>
      <p>Se aplica la ley española. Si eres consumidor, también te protegen las normas de tu país de residencia.</p>`,
  },
};

export const ENLACES_INFO = [['envios', 'Envíos y devoluciones'], ['tallas', 'Guía de tallas'], ['condiciones', 'Condiciones'], ['privacidad', 'Privacidad'], ['aviso-legal', 'Aviso legal']];
