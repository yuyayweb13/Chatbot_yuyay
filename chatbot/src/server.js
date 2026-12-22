// src/server.js - Servidor Web Express para QR de conexión WhatsApp (admin.html), catálogo y pedidos de Yuyay.
require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');

const { YUYAY } = require('./config');
const Catalog = require('./catalog');
const store = require('./store');

function createServer(whatsappBridge = null) {
    const app = express();

    // Permitir peticiones desde admin.html (file:// o cualquier servidor estático local)
    app.use((req, res, next) => {
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        if (req.method === 'OPTIONS') {
            return res.sendStatus(204);
        }
        next();
    });

    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    app.use('/uploads', express.static(uploadsDir));

    const storage = multer.diskStorage({
        destination: (_req, _file, cb) => cb(null, uploadsDir),
        filename: (_req, file, cb) => cb(null, `${uuidv4()}_${file.originalname}`)
    });
    const upload = multer({ storage });

    // 1. Estado de conexión y QR de WhatsApp para el panel admin.html
    app.get('/api/whatsapp/status', (_req, res) => {
        const waStatus = whatsappBridge
            ? whatsappBridge.getStatus()
            : {
                status: 'offline',
                targetNumber: YUYAY.telefono,
                targetDigits: YUYAY.whatsappDigits,
                qrDataUrl: null,
                connectedNumber: null,
                connectedName: null,
                message: 'El motor de WhatsApp no está iniciado en este proceso. Ejecuta "npm start" en chatbot/.'
            };

        res.json({
            ...waStatus,
            brand: YUYAY.nombreCorto,
            stats: store.getStats()
        });
    });

    app.post('/api/whatsapp/reconnect', async (_req, res) => {
        if (!whatsappBridge) {
            return res.status(503).json({ success: false, error: 'El servicio de WhatsApp no está activo en este proceso.' });
        }
        try {
            await whatsappBridge.reconnect();
            res.json({ success: true, message: 'Reconectando WhatsApp...' });
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    app.post('/api/whatsapp/logout', async (_req, res) => {
        if (!whatsappBridge) {
            return res.status(503).json({ success: false, error: 'El servicio de WhatsApp no está activo en este proceso.' });
        }
        try {
            await whatsappBridge.logout();
            res.json({ success: true, message: 'Sesión desvinculada. Generando nuevo código QR...' });
        } catch (e) {
            res.status(500).json({ success: false, error: e.message });
        }
    });

    // 2. Datos del catálogo (sin BD) y actividad reciente
    app.get('/api/catalog', (_req, res) => {
        res.json({
            brand: YUYAY,
            categories: Catalog.CATEGORIES,
            products: Catalog.PRODUCTS,
            customUpgrades: Catalog.CUSTOM_UPGRADES
        });
    });

    app.get('/api/chats', (_req, res) => {
        res.json({
            chats: store.getRecentChats(30),
            conversations: store.getConversations()
        });
    });

    app.get('/api/quotes', (_req, res) => {
        res.json({ quotes: store.getQuotes(30) });
    });

    // 3. Generación de orden de pedido con QR
    app.post('/api/pedidos', async (req, res) => {
        const { phone, nombre, items, total } = req.body || {};
        const paymentId = 'PED-' + Date.now().toString(36).toUpperCase();
        const qrData = `pago_yuyay:${paymentId}:monto=${total || 0}:moneda=BOB`;
        const qrFilename = `${paymentId}.png`;
        const qrFilePath = path.join(uploadsDir, qrFilename);

        await QRCode.toFile(qrFilePath, qrData);

        store.addOrder({
            id: uuidv4(),
            paymentId,
            userPhone: phone || '',
            userName: nombre || 'Cliente',
            items: items || [],
            total: total || 0,
            status: 'pendiente',
            qrImagePath: `/uploads/${qrFilename}`
        });

        res.json({
            success: true,
            paymentId,
            qrUrl: `/uploads/${qrFilename}`,
            banco: YUYAY.banco
        });
    });

    // 4. Subida de comprobante
    app.post('/api/comprobante', upload.single('comprobante'), (req, res) => {
        const { paymentId } = req.body || {};
        if (!req.file) return res.status(400).json({ error: 'Archivo de comprobante no adjuntado' });
        const relativePath = `/uploads/${req.file.filename}`;
        store.updateOrderProof(paymentId, relativePath);

        res.json({
            success: true,
            mensaje: 'Comprobante recibido y en revisión por el equipo de Yuyay',
            filePath: relativePath
        });
    });

    // 5. Consulta de estado de pedido
    app.get('/api/estado/:paymentId', (req, res) => {
        const found = store.findQuoteOrOrder(req.params.paymentId);
        if (!found) return res.status(404).json({ error: 'Pedido o solicitud no encontrada' });
        res.json(found.item);
    });

    // 6. Portal web auxiliar (incluye vista rápida de QR de conexión)
    app.get('/', (_req, res) => {
        res.send(`<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>YuyayBot · Conexión WhatsApp QR</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light p-4">
    <div class="container" style="max-width:640px">
        <div class="card shadow-sm p-4 border-0">
            <h3 style="color:#0E4D3A" class="mb-1">✨ ${YUYAY.nombreCorto} – ChatBot WhatsApp</h3>
            <p class="text-muted mb-3">${YUYAY.eslogan} · Número configurado: <strong>${YUYAY.telefono}</strong></p>
            <div id="status-box" class="alert alert-secondary">Cargando estado de WhatsApp...</div>
            <div id="qr-box" class="text-center my-3" style="display:none;">
                <p class="fw-semibold mb-2">Escanea este código QR desde WhatsApp → Dispositivos vinculados:</p>
                <img id="qr-img" src="" alt="QR WhatsApp Yuyay" style="max-width:260px; border:1px solid #ddd; border-radius:12px; padding:8px; background:#fff;" />
            </div>
            <div class="d-flex gap-2 mt-2">
                <button class="btn btn-success btn-sm" onclick="refreshStatus()">Actualizar estado</button>
                <button class="btn btn-outline-secondary btn-sm" onclick="reconnectWa()">Reconectar</button>
                <button class="btn btn-outline-danger btn-sm" onclick="logoutWa()">Nuevo QR / Desvincular</button>
            </div>
            <hr>
            <h6>Precios vigentes (Bs. 5 a Bs. 20 según dificultad)</h6>
            <p class="small text-muted mb-0">También puedes administrar y escanear el QR directamente desde <code>admin.html</code> en la pestaña <strong>WhatsApp Bot (QR)</strong>.</p>
        </div>
    </div>
    <script>
        async function refreshStatus() {
            try {
                const res = await fetch('/api/whatsapp/status');
                const data = await res.json();
                const box = document.getElementById('status-box');
                const qrBox = document.getElementById('qr-box');
                const qrImg = document.getElementById('qr-img');
                if (data.status === 'connected') {
                    box.className = 'alert alert-success';
                    box.innerHTML = '✅ <strong>Conectado</strong> a WhatsApp (' + (data.connectedNumber || data.targetNumber) + ')';
                    qrBox.style.display = 'none';
                } else if (data.status === 'qr' && data.qrDataUrl) {
                    box.className = 'alert alert-warning';
                    box.innerHTML = '📱 <strong>Esperando escaneo QR</strong> para el número ' + data.targetNumber;
                    qrImg.src = data.qrDataUrl;
                    qrBox.style.display = 'block';
                } else {
                    box.className = 'alert alert-info';
                    box.textContent = data.message || ('Estado: ' + data.status);
                    qrBox.style.display = 'none';
                }
            } catch (e) {
                document.getElementById('status-box').textContent = 'Error consultando estado: ' + e.message;
            }
        }
        async function reconnectWa() {
            await fetch('/api/whatsapp/reconnect', { method: 'POST' });
            setTimeout(refreshStatus, 1000);
        }
        async function logoutWa() {
            await fetch('/api/whatsapp/logout', { method: 'POST' });
            setTimeout(refreshStatus, 1500);
        }
        refreshStatus();
        setInterval(refreshStatus, 3000);
    </script>
</body>
</html>`);
    });

    return app;
}

if (require.main === module) {
    const PORT = process.env.PORT || 3001;
    const app = createServer(null);
    app.listen(PORT, () => console.log(`🌐 Servidor auxiliar Yuyay activo en http://localhost:${PORT}`));
}

module.exports = { createServer };
