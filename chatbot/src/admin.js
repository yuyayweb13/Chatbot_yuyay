// src/admin.js - Modo Administrador por WhatsApp para Yuyay (admin:TU_CLAVE)
const U = require('./util');
const Catalog = require('./catalog');
const { YUYAY } = require('./config');

const AYUDA_ADMIN = `🔐 *Panel de Administrador – ${YUYAY.nombreCorto}*

Comandos disponibles por WhatsApp:
• *resumen* → Estadísticas de catálogo, solicitudes y mensajes.
• *catalogo* / *precios* → Lista de diseños con precios (Bs. 5 – Bs. 20) y dificultad.
• *solicitudes* / *pedidos* → Últimas cotizaciones y pedidos recibidos.
• *chats* → Últimos mensajes recibidos por WhatsApp.

Para salir del modo administrador escribe *salir* o *cierra el chat*.`;

function handle(store, text) {
    const norm = U.normalize(text);

    if (/\bresumen\b|\bestadistica|\breporte\b/.test(norm)) {
        const stats = store.getStats();
        return {
            text: `📊 *Resumen Operativo – ${YUYAY.nombreCorto}*\n\n` +
                `📂 *Categorías activas:* ${Catalog.CATEGORIES.length}\n` +
                `🎨 *Diseños en catálogo:* ${Catalog.PRODUCTS.length} (${YUYAY.rangoPrecios})\n` +
                `📝 *Solicitudes/Cotizaciones:* ${stats.quotesCount} (${stats.pendingQuotes} pendientes)\n` +
                `📦 *Pedidos registrados:* ${stats.ordersCount} (${stats.pendingOrders} pendientes)\n` +
                `💬 *Mensajes procesados:* ${stats.chatsCount}\n\n` +
                `Escribe *solicitudes*, *catalogo* o *chats* para ver el detalle.`
        };
    }

    if (/\bcatalogo\b|\bprecio|\bdiseno|\bproducto/.test(norm)) {
        let out = `🎨 *Catálogo y Precios Vigentes (${YUYAY.nombreCorto}):*\n\n`;
        for (const p of Catalog.PRODUCTS) {
            out += `• *${p.name}* — *${U.money(p.price)}* [${p.difficulty}]\n`;
        }
        return { text: out };
    }

    if (/\bsolicitud|\bcotizacion|\bpedido/.test(norm)) {
        const quotes = store.getQuotes(10);
        const orders = store.getOrders(10);
        if (!quotes.length && !orders.length) {
            return { text: '📭 No hay solicitudes de cotización ni pedidos registrados aún.' };
        }
        let out = `📝 *Últimas Solicitudes y Pedidos:*\n\n`;
        for (const q of quotes) {
            out += `• [${q.code}] *${q.clientName}* — ${q.productName || q.category} (${U.money(q.estimatedPrice)}) · *${q.status}*\n`;
        }
        for (const o of orders) {
            out += `• [${o.paymentId}] *${o.userName}* — ${U.money(o.total)} · *${o.status}*\n`;
        }
        return { text: out };
    }

    if (/\bchat|\bmensaje/.test(norm)) {
        const chats = store.getRecentChats(8);
        if (!chats.length) return { text: '💬 No hay mensajes en el historial todavía.' };
        let out = `💬 *Últimos Mensajes de WhatsApp:*\n\n`;
        for (const m of chats) {
            out += `• *${m.nombre || m.telefono || 'Cliente'}*: "${m.message}" (${U.fmtDateTime(m.createdAt)})\n`;
        }
        return { text: out };
    }

    return {
        text: `🤔 Comando no reconocido en el panel administrador.\n\n${AYUDA_ADMIN}`
    };
}

module.exports = {
    AYUDA_ADMIN,
    handle
};
