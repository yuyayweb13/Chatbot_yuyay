// test/bot.test.js - Pruebas automatizadas de YuyayBot (sin base de datos)
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { createBot } = require('../src/bot');
const { createServer } = require('../src/server');
const Catalog = require('../src/catalog');
const store = require('../src/store');
const { detectIntent, extractTrackingCode } = require('../src/nlu');

test.beforeEach(() => {
    store.clearRuntimeData();
});

test('Catálogo: todos los precios están en el rango de Bs. 5 a Bs. 20 según dificultad', () => {
    assert.ok(Catalog.PRODUCTS.length >= 14);
    for (const p of Catalog.PRODUCTS) {
        assert.ok(p.price >= 5 && p.price <= 20, `Precio fuera de rango en ${p.id}: ${p.price}`);
        assert.ok(p.difficulty && p.difficulty.length > 0);
    }
    const basica = Catalog.PRODUCTS.find((p) => p.id === 'nav-clasica-dorada');
    const boda = Catalog.PRODUCTS.find((p) => p.id === 'esp-boda-elegante');
    assert.ok(basica.price < boda.price, 'Las invitaciones complejas deben costar más que las tarjetas básicas');
});

test('NLU: detecta intenciones del contexto Yuyay correctamente', () => {
    assert.equal(detectIntent('que precios y disenos tienen?'), 'productos');
    assert.equal(detectIntent('quiero una invitacion para mi boda'), 'cat:bodas');
    assert.equal(detectIntent('invitacion de 15'), 'cat:xv-anos');
    assert.equal(detectIntent('tarjeta para 15'), 'cat:xv-anos');
    assert.equal(detectIntent('invitacion de boda con musica'), 'cat:bodas');
    assert.equal(detectIntent('tienen tarjetas de navidad 3d?'), 'cat:tarjetas-navidenas');
    assert.equal(detectIntent('necesito invitacion de xv anos'), 'cat:xv-anos');
    assert.equal(detectIntent('que mejoras con musica o mapa tienen?'), 'mejoras');
    assert.equal(detectIntent('como puedo pagar con qr o transferencia?'), 'pagar');
    assert.equal(detectIntent('hola buenas tardes'), 'saludo');
});

test('Extracción de código de seguimiento Yuyay', () => {
    assert.equal(extractTrackingCode('seguimiento YUY-ABC123'), 'YUY-ABC123');
    assert.equal(extractTrackingCode('pedido PED-9988AA'), 'PED-9988AA');
});

test('Flujo del Bot: Menú inicial, catálogo y consulta de bodas', async () => {
    const mockAi = { ask: async () => 'Respuesta IA Yuyay' };
    const bot = createBot({ store, ai: mockAi, adminPass: 'yuyay2026' });

    const res1 = await bot.handle({ waId: 'user-1@s.whatsapp.net', text: 'hola', name: 'Lucía' });
    assert.ok(res1.length >= 1);
    assert.match(res1[0], /Yuyay/);
    assert.doesNotMatch(res1[0], /6970/);
    assert.doesNotMatch(res1[0], /Asistente oficial/);
    assert.doesNotMatch(res1[0], /Bs\. 5 a Bs\. 20/);

    const res2 = await bot.handle({ waId: 'user-1@s.whatsapp.net', text: '1', name: 'Lucía' });
    assert.match(res2[0], /Catálogo Digital Yuyay/);
    assert.match(res2[0], /Bs\. 5/);
    assert.match(res2[0], /Bs\. 20/);

    const res3 = await bot.handle({ waId: 'user-1@s.whatsapp.net', text: 'bodas', name: 'Lucía' });
    assert.match(res3[0], /Invitación Digital de Boda Elegante/);
    assert.match(res3[0], /Bs\. 20/);
});

test('Flujo del Bot: Consulta puntual como "invitacion de 15" responde solo esa info sin menú ni otras categorías', async () => {
    const mockAi = { ask: async () => 'Respuesta IA Yuyay' };
    const bot = createBot({ store, ai: mockAi, adminPass: 'yuyay2026' });

    const res = await bot.handle({ waId: 'user-15@s.whatsapp.net', text: 'invitacion de 15', name: 'Sofía' });
    assert.equal(res.length, 1);
    assert.match(res[0], /XV años/);
    assert.match(res[0], /Bs\. 18/);
    assert.doesNotMatch(res[0], /Catálogo Completo/);
    assert.doesNotMatch(res[0], /Invitación Digital de Boda/);

    const resCarta = await bot.handle({ waId: 'user-15@s.whatsapp.net', text: 'carta verde', name: 'Sofía' });
    assert.equal(resCarta.length, 1);
    assert.match(resCarta[0], /Tarjeta Navideña 3D — La Carta Verde/);
    assert.match(resCarta[0], /Bs\. 15/);
});

test('Flujo del Bot: Registro de solicitud/cotización y seguimiento sin BD', async () => {
    const mockAi = { ask: async () => 'Respuesta IA Yuyay' };
    const bot = createBot({ store, ai: mockAi, adminPass: 'yuyay2026' });

    const r1 = await bot.handle({ waId: 'user-2@s.whatsapp.net', text: 'cotizar', name: 'Carlos', phone: '59170000002' });
    assert.match(r1.join('\n'), /Solicitud de Diseño \/ Cotización/);

    const r2 = await bot.handle({
        waId: 'user-2@s.whatsapp.net',
        text: 'Invitación de XV años con música y mapa',
        name: 'Carlos',
        phone: '59170000002'
    });
    assert.match(r2[0], /Solicitud registrada con éxito/);
    const codeMatch = r2[0].match(/YUY-[A-Z0-9]+/);
    assert.ok(codeMatch, 'Debe generar un código de seguimiento YUY-...');

    const r3 = await bot.handle({
        waId: 'user-2@s.whatsapp.net',
        text: codeMatch[0],
        name: 'Carlos',
        phone: '59170000002'
    });
    assert.match(r3[0], /Estado de Solicitud/);
    assert.match(r3[0], /Pendiente/);
});

test('Flujo del Bot: Modo Administrador por WhatsApp', async () => {
    const mockAi = { ask: async () => 'Respuesta IA Yuyay' };
    const bot = createBot({ store, ai: mockAi, adminPass: 'yuyay2026' });

    const r1 = await bot.handle({ waId: 'admin@s.whatsapp.net', text: 'admin:yuyay2026', name: 'Admin' });
    assert.match(r1[0], /Acceso de Administrador Concedido/);

    const r2 = await bot.handle({ waId: 'admin@s.whatsapp.net', text: 'resumen', name: 'Admin' });
    assert.match(r2[0], /Resumen Operativo/);

    const r3 = await bot.handle({ waId: 'admin@s.whatsapp.net', text: 'salir', name: 'Admin' });
    assert.match(r3[0], /Modo administrador cerrado/);
});

test('Servidor API QR: expone /api/whatsapp/status y /api/catalog con CORS', async () => {
    const mockBridge = {
        getStatus: () => ({
            status: 'qr',
            targetNumber: '+591 6970 4255',
            qrDataUrl: 'data:image/png;base64,TESTQR',
            message: 'Esperando QR'
        }),
        reconnect: async () => {},
        logout: async () => {}
    };
    const app = createServer(mockBridge);
    const server = app.listen(0);
    const port = server.address().port;

    try {
        const res = await new Promise((resolve, reject) => {
            http.get(`http://127.0.0.1:${port}/api/whatsapp/status`, (r) => {
                let body = '';
                r.on('data', (chunk) => { body += chunk; });
                r.on('end', () => resolve({ statusCode: r.statusCode, headers: r.headers, body: JSON.parse(body) }));
            }).on('error', reject);
        });
        assert.equal(res.statusCode, 200);
        assert.equal(res.headers['access-control-allow-origin'], '*');
        assert.equal(res.body.status, 'qr');
        assert.equal(res.body.qrDataUrl, 'data:image/png;base64,TESTQR');

        const catRes = await new Promise((resolve, reject) => {
            http.get(`http://127.0.0.1:${port}/api/catalog`, (r) => {
                let body = '';
                r.on('data', (chunk) => { body += chunk; });
                r.on('end', () => resolve({ statusCode: r.statusCode, body: JSON.parse(body) }));
            }).on('error', reject);
        });
        assert.equal(catRes.statusCode, 200);
        assert.equal(catRes.body.products.length, Catalog.PRODUCTS.length);

        store.addChat({ waId: '59170000011@s.whatsapp.net', nombre: 'Ana', telefono: '59170000011', message: 'hola' });
        store.addChat({ waId: '59170000022@s.whatsapp.net', nombre: 'Luis', telefono: '59170000022', message: 'bodas' });
        store.addChat({ waId: '59170000011@s.whatsapp.net', nombre: 'Ana', telefono: '59170000011', message: 'invitacion de 15' });

        const chatsRes = await new Promise((resolve, reject) => {
            http.get(`http://127.0.0.1:${port}/api/chats`, (r) => {
                let body = '';
                r.on('data', (chunk) => { body += chunk; });
                r.on('end', () => resolve({ statusCode: r.statusCode, body: JSON.parse(body) }));
            }).on('error', reject);
        });
        assert.equal(chatsRes.statusCode, 200);
        assert.equal(chatsRes.body.conversations.length, 2);
        const anaConv = chatsRes.body.conversations.find((c) => c.key === '59170000011');
        const luisConv = chatsRes.body.conversations.find((c) => c.key === '59170000022');
        assert.equal(anaConv.messages.length, 2);
        assert.equal(luisConv.messages.length, 1);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});
