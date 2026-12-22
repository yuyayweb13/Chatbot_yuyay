// src/store.js - Almacenamiento ligero en memoria y JSON local (sin base de datos).
// Guarda historial de mensajes de WhatsApp, solicitudes/cotizaciones pendientes y pedidos.
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const storeFile = path.join(dataDir, 'yuyay_store.json');

const state = {
    chats: [],
    quotes: [],
    orders: []
};

function load() {
    if (!fs.existsSync(storeFile)) return;
    try {
        const raw = fs.readFileSync(storeFile, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.chats)) state.chats = parsed.chats;
        if (Array.isArray(parsed.quotes)) state.quotes = parsed.quotes;
        if (Array.isArray(parsed.orders)) state.orders = parsed.orders;
    } catch (_) {
        // Si el archivo está corrupto o vacío, se inicia limpio en memoria
    }
}

function save() {
    try {
        fs.writeFileSync(storeFile, JSON.stringify(state, null, 2), 'utf8');
    } catch (_) {}
}

load();

function addChat({ waId, nombre, telefono, message }) {
    const entry = {
        id: state.chats.length + 1,
        waId,
        nombre: nombre || null,
        telefono: telefono || null,
        message,
        response: null,
        createdAt: new Date().toISOString()
    };
    state.chats.push(entry);
    if (state.chats.length > 500) {
        state.chats = state.chats.slice(-500);
    }
    save();
    return entry.id;
}

function setChatResponse(id, response) {
    const item = state.chats.find((c) => c.id === id);
    if (!item) return;
    item.response = String(response || '').slice(0, 60000);
    save();
}

function getRecentChats(limit = 15) {
    return state.chats.slice(-limit).reverse();
}

function formatPhoneLabel(telefono, waId) {
    const digits = String(telefono || '').replace(/\D/g, '');
    if (digits) return `+${digits}`;
    const jidUser = String(waId || '').split('@')[0];
    return jidUser || 'Desconocido';
}

function getConversations() {
    const byKey = new Map();
    for (const c of state.chats) {
        const digits = String(c.telefono || '').replace(/\D/g, '');
        const key = digits || String(c.waId || 'desconocido');
        if (!byKey.has(key)) {
            byKey.set(key, {
                key,
                waId: c.waId || '',
                telefono: formatPhoneLabel(c.telefono, c.waId),
                nombre: c.nombre || '',
                lastAt: c.createdAt,
                messageCount: 0,
                messages: []
            });
        }
        const conv = byKey.get(key);
        if (c.nombre) conv.nombre = c.nombre;
        if (c.telefono) conv.telefono = formatPhoneLabel(c.telefono, c.waId);
        if (c.createdAt >= conv.lastAt) conv.lastAt = c.createdAt;
        conv.messageCount += 1;
        conv.messages.push({
            id: c.id,
            message: c.message,
            response: c.response || null,
            createdAt: c.createdAt
        });
    }

    return Array.from(byKey.values()).sort((a, b) =>
        String(b.lastAt || '').localeCompare(String(a.lastAt || ''))
    );
}

function addQuote(quote) {
    const code = quote.code || ('YUY-' + Date.now().toString(36).toUpperCase());
    const entry = {
        id: 'cot-' + Date.now(),
        code,
        waId: quote.waId || null,
        clientName: quote.clientName || 'Cliente WhatsApp',
        clientPhone: quote.clientPhone || '',
        category: quote.category || 'general',
        productName: quote.productName || '',
        estimatedPrice: Number(quote.estimatedPrice) || 0,
        upgrades: Array.isArray(quote.upgrades) ? quote.upgrades : [],
        details: quote.details || '',
        status: quote.status || 'pendiente',
        createdAt: new Date().toISOString()
    };
    state.quotes.unshift(entry);
    save();
    return entry;
}

function getQuotes(limit = 20) {
    return state.quotes.slice(0, limit);
}

function findQuoteOrOrder(queryTerm) {
    const clean = String(queryTerm || '').trim().toLowerCase();
    const digits = clean.replace(/\D/g, '');
    if (!clean) return null;

    const order = state.orders.find((o) =>
        (o.paymentId && o.paymentId.toLowerCase().includes(clean)) ||
        (digits && o.userPhone && o.userPhone.replace(/\D/g, '').includes(digits))
    );
    if (order) return { type: 'order', item: order };

    const quote = state.quotes.find((q) =>
        (q.code && q.code.toLowerCase().includes(clean)) ||
        (digits && q.clientPhone && q.clientPhone.replace(/\D/g, '').includes(digits)) ||
        (q.waId && q.waId.toLowerCase().includes(clean))
    );
    if (quote) return { type: 'quote', item: quote };

    return null;
}

function addOrder(order) {
    const entry = {
        id: order.id,
        paymentId: order.paymentId,
        userPhone: order.userPhone || '',
        userName: order.userName || 'Cliente',
        items: order.items || [],
        total: Number(order.total) || 0,
        status: order.status || 'pendiente',
        qrImagePath: order.qrImagePath || null,
        proofImagePath: order.proofImagePath || null,
        createdAt: new Date().toISOString()
    };
    state.orders.unshift(entry);
    save();
    return entry;
}

function updateOrderProof(paymentId, proofImagePath) {
    const order = state.orders.find((o) => o.paymentId === paymentId);
    if (!order) return null;
    order.proofImagePath = proofImagePath;
    order.status = 'pendiente';
    save();
    return order;
}

function getOrders(limit = 20) {
    return state.orders.slice(0, limit);
}

function getStats() {
    return {
        chatsCount: state.chats.length,
        quotesCount: state.quotes.length,
        pendingQuotes: state.quotes.filter((q) => q.status === 'pendiente').length,
        ordersCount: state.orders.length,
        pendingOrders: state.orders.filter((o) => o.status === 'pendiente').length
    };
}

function clearRuntimeData() {
    state.chats = [];
    state.quotes = [];
    state.orders = [];
    save();
}

module.exports = {
    addChat,
    setChatResponse,
    getRecentChats,
    getConversations,
    addQuote,
    getQuotes,
    findQuoteOrOrder,
    addOrder,
    updateOrderProof,
    getOrders,
    getStats,
    clearRuntimeData
};
