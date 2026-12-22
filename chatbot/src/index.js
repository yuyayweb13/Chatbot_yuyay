// src/index.js - Arranque principal de YuyayBot: Conexión WhatsApp (Baileys) + Servidor QR para admin.html (sin BD).
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('baileys');
const qrcodeTerminal = require('qrcode-terminal');
const QRCode = require('qrcode');

const C = require('./config');
const U = require('./util');
const store = require('./store');
const ai = require('./ai');
const { createBot } = require('./bot');
const { createServer } = require('./server');

const { ADMIN_PASS = 'yuyay2026', PORT = 3001 } = process.env;
const SESSION_DIR = path.join(__dirname, '..', 'session_whatsapp_baileys');

let currentSock = null;
let reconnecting = false;
let reconnectTimer = null;
let autoResetCount = 0;

const waState = {
    status: 'starting', // starting | qr | connected | disconnected | logged_out | error
    targetNumber: C.YUYAY.telefono,
    targetDigits: C.YUYAY.whatsappDigits,
    qr: null,
    qrDataUrl: null,
    connectedNumber: null,
    connectedName: null,
    message: 'Iniciando conexión con WhatsApp...',
    updatedAt: new Date().toISOString()
};

function updateWaState(patch) {
    Object.assign(waState, patch, { updatedAt: new Date().toISOString() });
}

const bot = createBot({
    store,
    ai,
    adminPass: ADMIN_PASS
});

// Cola de mensajes por usuario para garantizar orden secuencial
const queues = new Map();
function enqueue(id, fn) {
    const prev = queues.get(id) || Promise.resolve();
    const next = prev
        .then(fn)
        .catch((e) => console.error('Error procesando mensaje:', e))
        .finally(() => {
            if (queues.get(id) === next) queues.delete(id);
        });
    queues.set(id, next);
}

function getText(message) {
    const msg = message?.ephemeralMessage?.message || message?.viewOnceMessage?.message || message;
    return msg?.conversation
        || msg?.extendedTextMessage?.text
        || msg?.buttonsResponseMessage?.selectedDisplayText
        || msg?.listResponseMessage?.title
        || msg?.imageMessage?.caption
        || '';
}

async function startWhatsApp() {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }
    if (currentSock) {
        try {
            currentSock.ev.removeAllListeners();
            currentSock.end();
        } catch (_) {}
        currentSock = null;
    }

    updateWaState({
        status: 'starting',
        qr: null,
        qrDataUrl: null,
        message: 'Generando sesión de WhatsApp...'
    });

    const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
    const { version } = await fetchLatestBaileysVersion();
    const sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        version
    });

    currentSock = sock;
    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
        if (sock !== currentSock) return;

        if (qr) {
            let qrDataUrl = null;
            try {
                qrDataUrl = await QRCode.toDataURL(qr, { width: 300, margin: 2 });
            } catch (_) {}

            updateWaState({
                status: 'qr',
                qr,
                qrDataUrl,
                connectedNumber: null,
                connectedName: null,
                message: `Escanea el código QR con el WhatsApp ${C.YUYAY.telefono} para vincular el bot.`
            });

            console.log(`\n📱 Escanea este código QR desde WhatsApp (${C.YUYAY.telefono}) o desde admin.html:`);
            qrcodeTerminal.generate(qr, { small: true });
        }

        if (connection === 'open') {
            reconnecting = false;
            autoResetCount = 0;
            const userJid = sock.user?.id || '';
            const connectedDigits = userJid.split(':')[0].split('@')[0];
            updateWaState({
                status: 'connected',
                qr: null,
                qrDataUrl: null,
                connectedNumber: connectedDigits ? `+${connectedDigits}` : C.YUYAY.telefono,
                connectedName: sock.user?.name || C.YUYAY.nombreCorto,
                message: 'WhatsApp conectado y respondiendo mensajes.'
            });
            console.log(`\n✅ YuyayBot conectado con éxito a WhatsApp [${waState.connectedNumber}]`);
        }

        if (connection === 'close') {
            const code = lastDisconnect?.error?.output?.statusCode;
            if (code === DisconnectReason.loggedOut) {
                try { sock.ev.removeAllListeners(); } catch (_) {}
                currentSock = null;

                // Si la sesión estaba vencida o cerrada desde el teléfono, limpiar y generar un nuevo QR automáticamente
                if (autoResetCount < 2) {
                    autoResetCount += 1;
                    updateWaState({
                        status: 'starting',
                        qr: null,
                        qrDataUrl: null,
                        connectedNumber: null,
                        connectedName: null,
                        message: 'Sesión anterior cerrada/vencida. Limpiando credenciales y generando nuevo código QR...'
                    });
                    console.log('🔒 Sesión vencida o cerrada. Limpiando session_whatsapp_baileys para generar nuevo QR...');
                    try {
                        if (fs.existsSync(SESSION_DIR)) {
                            fs.rmSync(SESSION_DIR, { recursive: true, force: true });
                        }
                    } catch (_) {}
                    reconnectTimer = setTimeout(() => {
                        startWhatsApp().catch((e) => {
                            updateWaState({ status: 'error', message: `Error generando nuevo QR: ${e.message}` });
                        });
                    }, 1200);
                    return;
                }

                updateWaState({
                    status: 'logged_out',
                    qr: null,
                    qrDataUrl: null,
                    connectedNumber: null,
                    connectedName: null,
                    message: 'Sesión cerrada desde el teléfono. Presiona "Nuevo QR / Desvincular" para generar un nuevo código QR.'
                });
                console.log('🔒 Sesión cerrada desde el teléfono. Presiona "Nuevo QR / Desvincular" en admin.html.');
                return;
            }
            if (reconnecting) return;
            reconnecting = true;
            updateWaState({
                status: 'disconnected',
                message: `Conexión cerrada (código ${code ?? '?'}). Reconectando en 3s...`
            });
            console.log(`🔄 Conexión de WhatsApp cerrada (código ${code ?? '?'}). Reconectando en 3s...`);
            reconnectTimer = setTimeout(() => {
                reconnecting = false;
                startWhatsApp().catch((e) => {
                    updateWaState({ status: 'error', message: `Error al reconectar: ${e.message}` });
                    console.error('Error al reconectar:', e);
                });
            }, 3000);
        }
    });

    sock.ev.on('messages.upsert', ({ messages, type }) => {
        if (type !== 'notify') return;
        for (const m of messages) {
            if (!m.message || m.key.fromMe) continue;
            const waId = m.key.remoteJid;

            // Solo chats privados
            if (!waId || !(waId.endsWith('@s.whatsapp.net') || waId.endsWith('@lid'))) continue;

            // Ignorar mensajes antiguos acumulados antes de encender el bot
            const ts = Number(m.messageTimestamp || 0);
            if (ts && Date.now() / 1000 - ts > C.MAX_MSG_AGE_SEC) continue;

            enqueue(waId, async () => {
                const text = getText(m.message).trim();
                if (!text) {
                    await sock.sendMessage(waId, {
                        text: `✨ ¡Hola! Por ahora proceso mensajes de texto en *${C.YUYAY.nombreCorto}*. Escribe *menu* para ver diseños y precios.`
                    });
                    return;
                }

                const alt = m.key.remoteJidAlt || '';
                const phoneJid = waId.endsWith('@s.whatsapp.net') ? waId : alt.endsWith('@s.whatsapp.net') ? alt : '';
                const phone = phoneJid.split('@')[0] || '';
                const name = m.pushName || '';
                console.log(`📩 [Mensaje] ${name || waId} (${phone || 'sin tel'}): ${text}`);

                const chatId = store.addChat({ waId, nombre: name, telefono: phone, message: text });

                try { await sock.sendPresenceUpdate('composing', waId); } catch (_) {}
                const replies = await bot.handle({ waId, text, name, phone });

                for (const reply of replies) {
                    for (const part of U.splitMessage(reply)) {
                        await sock.sendMessage(waId, { text: part });
                    }
                }
                try { await sock.sendPresenceUpdate('paused', waId); } catch (_) {}

                store.setChatResponse(chatId, replies.join('\n---\n'));
                console.log(`🤖 [Respuesta enviada a ${name || waId}]`);
            });
        }
    });
}

const whatsappBridge = {
    getStatus: () => ({ ...waState }),
    reconnect: async () => {
        reconnecting = false;
        autoResetCount = 0;
        await startWhatsApp();
    },
    logout: async () => {
        reconnecting = false;
        autoResetCount = 0;
        if (currentSock) {
            try { currentSock.ev.removeAllListeners(); } catch (_) {}
            if (waState.status === 'connected') {
                try {
                    await Promise.race([
                        currentSock.logout(),
                        new Promise((resolve) => setTimeout(resolve, 2000))
                    ]);
                } catch (_) {}
            }
            try { currentSock.end(); } catch (_) {}
            currentSock = null;
        }
        try {
            if (fs.existsSync(SESSION_DIR)) {
                fs.rmSync(SESSION_DIR, { recursive: true, force: true });
            }
        } catch (_) {}
        await startWhatsApp();
    }
};

const app = createServer(whatsappBridge);
app.listen(PORT, () => {
    console.log(`🌐 Panel API y QR disponible en http://localhost:${PORT} (conectado con admin.html)`);
});

console.log(`🚀 Iniciando YuyayBot (sin BD) para el número ${C.YUYAY.telefono}...`);
startWhatsApp().catch((e) => {
    updateWaState({ status: 'error', message: `Error al iniciar WhatsApp: ${e.message}` });
    console.error('Error fatal al iniciar WhatsApp:', e);
});
