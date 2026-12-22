// src/data.js - Consultas y formateo de respuestas del catálogo Yuyay (sin base de datos).
const { YUYAY } = require('./config');
const Catalog = require('./catalog');
const U = require('./util');

// ---------------- 1. CATÁLOGO COMPLETO Y POR CATEGORÍA ----------------

function catalogoResumenText() {
    let out = `✨ *Catálogo Digital ${YUYAY.nombreCorto} – "${YUYAY.eslogan}"*\n`;
    out += `_Precios en Bolivianos (Bs. 5 a Bs. 20) según nivel de dificultad_\n\n`;

    for (const cat of Catalog.CATEGORIES) {
        const items = Catalog.PRODUCTS.filter((p) => p.category === cat.id);
        if (!items.length) continue;
        const minP = Math.min(...items.map((p) => p.price));
        const maxP = Math.max(...items.map((p) => p.price));
        const priceRange = minP === maxP ? U.money(minP) : `${U.money(minP)} – ${U.money(maxP)}`;

        out += `📂 *${cat.name}* (${items.length} diseño${items.length > 1 ? 's' : ''} | ${priceRange})\n`;
        for (const p of items) {
            out += `  • *${p.name}* — *${U.money(p.price)}*\n`;
            out += `    _Dificultad: ${p.difficulty} · Entrega: ${p.delivery}_\n`;
        }
        out += `\n`;
    }

    out += `🎨 ¿Quieres agregar música, animación MP4, mapa o galería? Escribe *mejoras*.\n`;
    out += `💳 Para solicitar o pagar un diseño escribe *cotizar* o *pagar*.`;
    return out;
}

function productosPorCategoriaText(categoryId) {
    const cat = Catalog.CATEGORIES.find((c) => c.id === categoryId);
    if (!cat) return catalogoResumenText();

    const items = Catalog.PRODUCTS.filter((p) => p.category === categoryId);
    let out = `📂 *${cat.name} – ${YUYAY.nombreCorto}*\n`;
    out += `_${cat.description}_\n\n`;

    for (const p of items) {
        const oldTxt = p.oldPrice ? ` ~(antes ${U.money(p.oldPrice)})~` : '';
        out += `✨ *${p.name}*\n`;
        out += `• Precio: *${U.money(p.price)}*${oldTxt}\n`;
        out += `• Dificultad: ${p.difficulty}\n`;
        out += `• Formato: ${p.format}\n`;
        out += `• Entrega: ${p.delivery}\n`;
        out += `• ${p.description}\n\n`;
    }

    out += `📝 Para pedir alguno de estos diseños escribe *cotizar ${cat.shortName.toLowerCase()}* o *pagar*.`;
    return out;
}

function tarjetasNavidadText() {
    return productosPorCategoriaText('tarjetas-navidenas');
}

function invitacionesEventosText() {
    const eventCats = ['bodas', 'xv-anos', 'cumpleanos', 'bautizos', 'graduaciones', 'eventos-empresariales'];
    let out = `💌 *Invitaciones Digitales por Evento – ${YUYAY.nombreCorto}*\n`;
    out += `_Precios entre Bs. 9 y Bs. 20 según dificultad (interactivas, mapa y RSVP)_\n\n`;

    for (const catId of eventCats) {
        const cat = Catalog.CATEGORIES.find((c) => c.id === catId);
        const items = Catalog.PRODUCTS.filter((p) => p.category === catId);
        if (!cat || !items.length) continue;
        out += `🎉 *${cat.name}:*\n`;
        for (const p of items) {
            out += `  • *${p.name}* — *${U.money(p.price)}*\n`;
            out += `    _${p.format} · Dificultad: ${p.difficulty}_\n`;
        }
        out += `\n`;
    }

    out += `💡 Escribe el nombre de tu evento (ej: *bodas*, *xv años*, *cumpleaños*, *bautizo*, *graduacion*) para ver más detalles.`;
    return out;
}

function catalogosDigitalesText() {
    return productosPorCategoriaText('catalogos-digitales');
}

function formatProductDetail(p) {
    const catName = Catalog.getCategoryName(p.category);
    const feats = (p.features || []).map((f) => `  ✓ ${f}`).join('\n');

    return `🎨 *Detalle del Diseño – ${YUYAY.nombreCorto}*\n\n` +
        `• *Nombre:* ${p.name}\n` +
        `• *Categoría:* ${catName}\n` +
        `• *Precio:* *${U.money(p.price)}*${p.oldPrice ? ` (antes ${U.money(p.oldPrice)})` : ''}\n` +
        `• *Nivel de dificultad:* ${p.difficulty}\n` +
        `• *Formato:* ${p.format}\n` +
        `• *Tiempo de entrega:* ${p.delivery}\n` +
        `• *Descripción:* ${p.description}\n` +
        (feats ? `\n*Incluye:*\n${feats}\n` : '') +
        `\n📝 Escribe *cotizar* para pedir este diseño o *mejoras* para ver extras opcionales.`;
}

function detalleProductoExacto(queryTerm) {
    const q = U.normalize(queryTerm);
    if (!q) return null;
    const triggers = [
        { match: /carta verde/, id: 'nav-carta-verde-3d' },
        { match: /nochebuena/, id: 'nav-invitacion-evento-3d' },
        { match: /clasica dorada/, id: 'nav-clasica-dorada' },
        { match: /familiar.*foto|con foto/, id: 'nav-familiar-foto' },
        { match: /navidena corporativa/, id: 'nav-corporativa-logo' },
        { match: /pdf interactivo/, id: 'cat-pdf-interactivo' },
        { match: /catalogo web|por categorias/, id: 'cat-emprendedor-basico' },
        { match: /gala/, id: 'evt-gala-empresarial' },
        { match: /inauguracion|lanzamiento/, id: 'evt-inauguracion' }
    ];
    for (const item of triggers) {
        if (item.match.test(q)) {
            const p = Catalog.PRODUCTS.find((x) => x.id === item.id);
            if (p) return formatProductDetail(p);
        }
    }
    return null;
}

function detalleProducto(queryTerm) {
    const matches = Catalog.searchProducts(queryTerm);
    if (!matches.length) return null;
    return formatProductDetail(matches[0]);
}

// ---------------- 2. MEJORAS PERSONALIZABLES ----------------

function mejorasText() {
    let out = `✨ *Mejoras Personalizables Opcionales*\n`;
    out += `_Puedes añadir cualquiera de estas mejoras a tu tarjeta o invitación:_\n\n`;

    for (const u of Catalog.CUSTOM_UPGRADES) {
        out += `• *${u.label}* — +${U.money(u.extraPrice)}\n`;
    }

    out += `\n📌 _Los diseños base cuestan entre Bs. 5 y Bs. 20 según su complejidad._\n`;
    out += `Para solicitar una cotización personalizada escribe *cotizar*.`;
    return out;
}

// ---------------- 3. PAGOS QR Y TRANSFERENCIA ----------------

function pagoQRText() {
    const port = process.env.PORT || 3001;
    return `💳 *Información para Pago con QR / Transferencia* 📱\n\n` +
        `Nuestros diseños tienen precios accesibles desde *Bs. 5 hasta Bs. 20* según su dificultad.\n\n` +
        `🏦 *${YUYAY.banco.nombre}*\n` +
        `• Cuenta: *${YUYAY.banco.cuenta}*\n` +
        `• Titular: *${YUYAY.banco.titular}*\n` +
        `• Moneda: Bolivianos (Bs.)\n\n` +
        `📌 *Pasos para confirmar tu pedido:*\n` +
        `1️⃣ Confirma el diseño que deseas (ej. *Tarjeta Navideña 3D* o *Invitación de Boda*).\n` +
        `2️⃣ Envía la captura de tu comprobante de pago por este chat de WhatsApp.\n` +
        `3️⃣ Iniciamos la personalización con tus datos, nombres, fecha y fotos.\n\n` +
        `🌐 Portal auxiliar local: http://localhost:${port}\n` +
        `Para revisar el estado de tu solicitud escribe *seguimiento*.`;
}

// ---------------- 4. SEGUIMIENTO DE SOLICITUDES / PEDIDOS ----------------

function seguimientoText(store, queryTerm) {
    if (!queryTerm) {
        return `📦 *Seguimiento de Solicitud o Pedido*\n\nPor favor escribe tu número de celular o código (ej: *YUY-...* o *PED-...*) para buscarlo.`;
    }

    const found = store.findQuoteOrOrder(queryTerm);
    if (!found) {
        return `📦 *Seguimiento de Solicitud*\n\nNo encontramos registros con "*${queryTerm}*".\n` +
            `Si deseas iniciar un pedido nuevo, escribe *cotizar* o contáctanos al *${YUYAY.telefono}*.`;
    }

    if (found.type === 'order') {
        const o = found.item;
        return `📦 *Estado de Pedido ${o.paymentId}*\n\n` +
            `• Cliente: *${o.userName}*\n` +
            `• Monto: *${U.money(o.total)}*\n` +
            `• Estado: *${U.cap(o.status)}*\n` +
            `• Fecha: ${U.fmtDateTime(o.createdAt)}`;
    }

    const q = found.item;
    return `📝 *Estado de Solicitud ${q.code}*\n\n` +
        `• Cliente: *${q.clientName}*\n` +
        `• Categoría / Diseño: *${q.productName || Catalog.getCategoryName(q.category)}*\n` +
        (q.estimatedPrice ? `• Precio estimado: *${U.money(q.estimatedPrice)}*\n` : '') +
        `• Estado: *${U.cap(q.status)}*\n` +
        `• Fecha: ${U.fmtDateTime(q.createdAt)}\n\n` +
        `Si necesitas ajustar algún detalle, escribe al *${YUYAY.telefono}*.`;
}

// ---------------- 5. CONTACTO Y HORARIOS ----------------

function contactoText() {
    return `🤝 *Contacto Directo – ${YUYAY.nombreCorto}*\n` +
        `_"${YUYAY.eslogan}"_\n\n` +
        `📱 WhatsApp Oficial: *${YUYAY.telefono}*\n` +
        `🔗 Enlace directo: ${YUYAY.whatsappEnlace}\n` +
        `📧 Correo: ${YUYAY.emailContacto}\n` +
        `📍 Cobertura: ${YUYAY.ubicacion}\n` +
        `🕒 Horario de atención: ${YUYAY.horarioAtencion}\n\n` +
        `_Escríbenos qué evento tienes y te ayudamos a elegir el mejor diseño._`;
}

module.exports = {
    catalogoResumenText,
    productosPorCategoriaText,
    tarjetasNavidadText,
    invitacionesEventosText,
    catalogosDigitalesText,
    detalleProducto,
    detalleProductoExacto,
    mejorasText,
    pagoQRText,
    seguimientoText,
    contactoText
};
