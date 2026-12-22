// src/bot.js - Motor conversacional y flujo de cotizaciones de YuyayBot (sin BD).
const C = require('./config');
const U = require('./util');
const D = require('./data');
const Catalog = require('./catalog');
const Admin = require('./admin');
const { detectIntent, extractTrackingCode } = require('./nlu');

const { YUYAY } = C;
const SESSION_MS = C.SESSION_MINUTES * 60 * 1000;
const FOOTER = '\n\n_Escribe *menu* para volver a las opciones._';

const MENU_MAP = {
    1: 'productos',
    2: 'cat:tarjetas-navidenas',
    3: 'invitaciones',
    4: 'cat:catalogos-digitales',
    5: 'mejoras',
    6: 'pagar',
    7: 'seguimiento',
    8: 'contacto',
    9: 'ia'
};

function menuText(name) {
    const saludo = name ? `¡Hola *${name.split(' ')[0]}*! 👋` : '¡Hola! 👋';
    return `${saludo}\nBienvenido a *${YUYAY.nombreCorto}* ✨ _"${YUYAY.eslogan}"_\n\n` +
        `_¿Qué diseño digital estás buscando hoy? Elige una opción:_ 👇\n\n` +
        `1️⃣  *Catálogo Completo*\n` +
        `2️⃣  *Tarjetas Navideñas y Diseños 3D Interactivos*\n` +
        `3️⃣  *Invitaciones Digitales* (Bodas, XV años, Cumpleaños, Bautizos, Graduaciones)\n` +
        `4️⃣  *Catálogos Digitales para Negocios* (Web y PDF Interactivo)\n` +
        `5️⃣  *Mejoras Personalizables* (Música, MP4, Mapa, Galería, RSVP)\n` +
        `6️⃣  *Pagar con QR Bancario / Transferencia*\n` +
        `7️⃣  *Seguimiento de Solicitud o Pedido*\n` +
        `8️⃣  *Horarios, Entrega y Contacto*\n` +
        `9️⃣  *Consulta con el Asistente IA*\n\n` +
        `Responde con el *número* o escribe directamente lo que buscas (ej: _"invitación de 15"_, _"boda"_, _"navidad 3d"_) 😉`;
}

function createBot({ store, ai, adminPass }) {
    const sessions = new Map();
    const fails = new Map();

    function getSession(id) {
        const now = Date.now();
        let s = sessions.get(id);
        let isNew = false;
        if (!s || now - s.last > SESSION_MS) {
            s = {
                last: now,
                admin: false,
                awaitingTracking: false,
                awaitingQuote: false,
                history: []
            };
            sessions.set(id, s);
            isNew = true;
        }
        s.last = now;
        return { s, isNew };
    }

    function catalogContext() {
        const lines = [
            `Marca: ${YUYAY.nombre} ("${YUYAY.eslogan}"). WhatsApp: ${YUYAY.telefono}. Cobertura: ${YUYAY.ubicacion}. Horario: ${YUYAY.horarioAtencion}. Moneda: ${YUYAY.moneda} (Bolivianos).`,
            'Catálogo de diseños (precios entre Bs. 5 y Bs. 20 según dificultad):'
        ];
        for (const p of Catalog.PRODUCTS) {
            lines.push(`- ${p.name} [${Catalog.getCategoryName(p.category)}]: Bs. ${p.price} (Dificultad: ${p.difficulty}, Formato: ${p.format}, Entrega: ${p.delivery})`);
        }
        lines.push('Mejoras adicionales: ' + Catalog.CUSTOM_UPGRADES.map((u) => `${u.label} (+Bs. ${u.extraPrice})`).join(', '));
        return lines.join('\n');
    }

    async function askAI(s, text) {
        const system = `Eres YuyayBot, el asistente virtual oficial por WhatsApp de ${YUYAY.nombreCorto} ("${YUYAY.eslogan}") en Bolivia (${YUYAY.telefono}).
Responde en español, de forma cálida, clara y breve (máximo 6 líneas).
Nuestros productos son tarjetas electrónicas, invitaciones digitales (incluyendo escenas 3D interactivas) y catálogos digitales.
Todos los diseños tienen precios entre Bs. 5 y Bs. 20 según su nivel de dificultad (tarjetas simples Bs. 5-7, invitaciones estándar Bs. 9-13, diseños 3D/interactivos Bs. 15-18, bodas completas y catálogos web Bs. 20).
No inventes productos fuera del catálogo. Si preguntan cómo pedir o pagar, indícales escribir "cotizar" o "pagar".

CONTEXTO DEL SISTEMA:
${catalogContext()}`;

        const answer = await ai.ask({ system, history: s.history.slice(-6), user: text });
        if (answer) {
            s.history.push({ role: 'user', content: text }, { role: 'assistant', content: answer });
            if (s.history.length > 8) s.history = s.history.slice(-8);
        }
        return answer;
    }

    function adminLogin(waId, s, pass) {
        const f = fails.get(waId) || { n: 0, until: 0 };
        if (f.until > Date.now()) return '⛔ Demasiados intentos fallidos. Intenta más tarde.';
        if (adminPass && pass === adminPass) {
            fails.delete(waId);
            s.admin = true;
            return `🔐 *Acceso de Administrador Concedido*\n\n${Admin.AYUDA_ADMIN}`;
        }
        f.n += 1;
        if (f.n >= C.ADMIN_MAX_FAILS) {
            f.until = Date.now() + C.ADMIN_BLOCK_MINUTES * 60000;
            f.n = 0;
        }
        fails.set(waId, f);
        return '⚠️ Clave de administrador incorrecta.';
    }

    function adminReply(s, text) {
        if (/cierra el chat|cerrar sesion|salir|logout|exit/i.test(text)) {
            s.admin = false;
            return '✅ Modo administrador cerrado. Has vuelto al modo cliente.';
        }
        return Admin.handle(store, text).text;
    }

    function saveQuoteFromMessage({ waId, name, phone, raw }) {
        const matched = Catalog.searchProducts(raw);
        const cat = Catalog.findCategory(raw);
        const product = matched[0] || (cat ? Catalog.PRODUCTS.find((p) => p.category === cat.id) : null);

        const quote = store.addQuote({
            waId,
            clientName: name || 'Cliente WhatsApp',
            clientPhone: phone || '',
            category: product ? product.category : (cat ? cat.id : 'personalizado'),
            productName: product ? product.name : raw.slice(0, 80),
            estimatedPrice: product ? product.price : 0,
            details: raw
        });

        return `✅ *¡Solicitud registrada con éxito!*\n\n` +
            `🏷️ Código de seguimiento: *${quote.code}*\n` +
            `🎨 Diseño / Referencia: *${quote.productName}*\n` +
            (quote.estimatedPrice ? `💵 Precio base referencial: *${U.money(quote.estimatedPrice)}*\n` : '') +
            `📌 Estado: *Pendiente*\n\n` +
            `Nuestro equipo revisará los detalles contigo por este chat (${YUYAY.telefono}).\n` +
            `Si deseas ver los datos para adelanto o pago, escribe *pagar*.`;
    }

    async function handle({ waId, text, name = '', phone = '' }) {
        const raw = String(text || '').trim();
        if (!raw) return [];
        const { s, isNew } = getSession(waId);

        // 1. Acceso administrador: admin:CLAVE
        const mAdmin = raw.match(/^\s*admin\s*[:：]\s*(.+?)\s*$/i);
        if (mAdmin) {
            return [adminLogin(waId, s, mAdmin[1])];
        }

        if (s.admin) {
            return [adminReply(s, raw)];
        }

        const norm = U.normalize(raw);
        const digit = raw.match(/^\s*([1-9])\s*[.)\-]?\s*$/);
        const intent = digit ? MENU_MAP[digit[1]] : detectIntent(norm);
        const out = [];

        // Si el usuario solo saluda o pide el menú, enviar el menú de bienvenida
        if (intent === 'menu' || intent === 'saludo') {
            out.push(menuText(name));
            return out;
        }

        // Espera de código o teléfono para seguimiento
        if (s.awaitingTracking) {
            s.awaitingTracking = false;
            const code = extractTrackingCode(raw) || raw;
            out.push(D.seguimientoText(store, code) + FOOTER);
            return out;
        }

        // Espera de detalle para cotización rápida
        if (s.awaitingQuote) {
            s.awaitingQuote = false;
            if (/^(cancelar|salir|no|menu)$/i.test(norm)) {
                out.push('❌ Solicitud cancelada.\n\n' + menuText(name));
                return out;
            }
            out.push(saveQuoteFromMessage({ waId, name, phone, raw }) + FOOTER);
            return out;
        }

        // Si envía directamente un código YUY-XXXX o PED-XXXX
        const directCode = extractTrackingCode(raw);
        if (directCode) {
            out.push(D.seguimientoText(store, directCode) + FOOTER);
            return out;
        }

        // Si menciona un diseño específico por nombre (ej: "carta verde", "nochebuena", "pdf interactivo")
        const specificProduct = !digit ? D.detalleProductoExacto(raw) : null;
        if (specificProduct) {
            out.push(specificProduct + FOOTER);
            return out;
        }

        let reply;
        if (intent && intent.startsWith('cat:')) {
            const catId = intent.slice(4);
            reply = D.productosPorCategoriaText(catId);
            out.push(reply + FOOTER);
            return out;
        }

        switch (intent) {

            case 'logout':
                s.admin = false;
                out.push('✅ Sesión reiniciada. Escribe *menu* cuando quieras volver.');
                return out;

            case 'gracias':
                out.push(`¡Con mucho gusto! ✨ En *${YUYAY.nombreCorto}* estamos para hacer que tus momentos cobren vida. Escribe *menu* si necesitas algo más.`);
                return out;

            case 'despedida':
                out.push(`¡Hasta pronto! 👋 Cuando necesites una tarjeta, invitación o catálogo digital, aquí estaremos en *${YUYAY.nombreCorto}*.`);
                return out;

            case 'productos':
                reply = D.catalogoResumenText();
                break;

            case 'invitaciones':
                reply = D.invitacionesEventosText();
                break;

            case 'mejoras':
                reply = D.mejorasText();
                break;

            case 'cotizar': {
                const extra = raw.replace(/^(cotizar|cotizacion|solicitar|pedir|encargar)\s*/i, '').trim();
                if (extra.length >= 3) {
                    reply = saveQuoteFromMessage({ waId, name, phone, raw: extra });
                } else {
                    s.awaitingQuote = true;
                    reply = `📝 *Solicitud de Diseño / Cotización*\n\n` +
                        `Cuéntame en un solo mensaje qué diseño necesitas, la fecha de tu evento y si deseas alguna mejora (ej: _"Invitación de XV años con música y mapa para el 15 de enero"_).\n\n` +
                        `_También puedes escribir *cancelar* para volver al menú._`;
                }
                break;
            }

            case 'pagar':
                reply = D.pagoQRText();
                break;

            case 'seguimiento':
                s.awaitingTracking = true;
                reply = `📦 *Seguimiento de Solicitud o Pedido*\n\nEscribe tu código (ej. *YUY-XXXX*) o número de celular para consultar el estado.`;
                break;

            case 'contacto':
                reply = D.contactoText();
                break;

            case 'ia':
                out.push(`🤖 *Asistente IA de ${YUYAY.nombreCorto}:*\n\nPregúntame qué diseño te conviene según tu evento, tiempos de entrega, costos o mejoras personalizables.`);
                return out;

            default: {
                const detalle = D.detalleProducto(raw);
                if (detalle) {
                    reply = detalle;
                    break;
                }

                const answer = await askAI(s, raw);
                if (!answer) {
                    out.push(`🤔 No estoy seguro de haber entendido tu consulta.\nElige una opción del menú o escribe el evento que buscas:\n\n${menuText(name)}`);
                    return out;
                }
                reply = answer;
            }
        }

        out.push(reply + FOOTER);
        return out;
    }

    return {
        handle,
        _sessions: sessions
    };
}

module.exports = {
    createBot,
    menuText
};
