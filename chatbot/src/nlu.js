// src/nlu.js - Detección intuitiva de intenciones en lenguaje natural para YuyayBot.
const { normalize, tokens, lev } = require('./util');

function matchKw(tok, kw) {
    if (kw.endsWith('*')) {
        const stem = kw.slice(0, -1);
        if (tok.startsWith(stem)) return true;
        return stem.length >= 4 && tok.length >= stem.length - 1 && lev(tok.slice(0, stem.length), stem) <= 1;
    }
    if (tok === kw) return true;
    return kw.length >= 5 && tok.length >= 4 && Math.abs(tok.length - kw.length) <= 1 && lev(tok, kw) <= 1;
}

function has(norm, toks, list) {
    const padded = ` ${norm} `;
    return list.some((kw) => (kw.includes(' ') ? padded.includes(` ${kw} `) : toks.some((t) => matchKw(t, kw))));
}

function matchesXv(norm, toks) {
    if (has(norm, toks, ['xv', 'xv anos', 'quince', 'quinceanera', 'quinceaneras', '15 anos'])) {
        return true;
    }
    // Frases naturales como "invitacion de 15", "tarjeta para 15", "mis 15", "fiesta de 15" o simplemente "15"
    if (/^\s*15\s*$/.test(norm)) return true;
    return /\b(?:de|para|mis|los|fiesta(?:\s+de)?|invitacion(?:\s+de|\s+para)?|tarjeta(?:\s+de|\s+para)?|evento(?:\s+de)?)\s+15\b/.test(norm);
}

const K = {
    logout: ['cerrar sesion', 'salir', 'logout', 'cierra el chat', 'cerrar chat'],
    menu: ['menu', 'menus', 'opciones', 'opcion*', 'ayuda', 'inicio', 'comenzar', 'empezar', 'comandos', 'volver'],

    // Categorías específicas de Yuyay
    navidad: ['navidad', 'navidena*', 'navideno*', 'nochebuena', 'ano nuevo', 'fin de ano', 'carta verde', '3d'],
    bodas: ['boda', 'bodas', 'matrimonio', 'casamiento', 'novios', 'me caso', 'nos casamos'],
    cumpleanos: ['cumple', 'cumpleanos', 'fiesta infantil', 'infantil', 'aniversario'],
    bautizos: ['bautizo', 'bautizos', 'bautismo', 'bautizar', 'baby shower'],
    graduaciones: ['graduacion*', 'egreso', 'promocion', 'promo', 'titulo'],
    empresariales: ['empresarial*', 'corporativ*', 'gala', 'inauguracion*', 'lanzamiento*', 'conferencia*', 'empresa'],
    catalogos: ['catalogo digital', 'catalogos digitales', 'pdf interactivo', 'catalogo web', 'mi negocio'],

    // Invitaciones generales (sin evento específico) y catálogo completo
    invitaciones: ['invitacion', 'invitaciones'],
    productos: [
        'catalogo', 'catalogos', 'diseno*', 'tarjeta*', 'precio*', 'costo*',
        'cuanto cuesta', 'cuanto vale', 'tarifa*', 'lista de precios', 'que ofrecen', 'que venden',
        'bolivianos', 'modelos'
    ],

    // Mejoras personalizables y cotización
    mejoras: [
        'mejora*', 'personaliz*', 'musica', 'animad*', 'video', 'mp4', 'rsvp', 'mapa',
        'galeria', 'cuenta regresiva', 'expres', 'extra*'
    ],
    cotizar: ['cotizar', 'cotizacion', 'solicitar', 'pedir', 'encargar'],

    // Pagos y seguimiento
    pagar: ['pagar', 'pago', 'transferencia', 'banco', 'qr', 'donde deposito', 'como pago', 'numero de cuenta'],
    seguimiento: ['seguimiento', 'estado de pedido', 'mi pedido', 'mi solicitud', 'comprobante', 'codigo'],

    // Contacto y horarios
    contacto: ['contacto*', 'telefono*', 'celular', 'whatsapp', 'llamar', 'numero', 'correo', 'email', 'horario*', 'ubicacion', 'donde quedan', 'atencion'],

    // Cortesía
    saludo: ['hola', 'ola', 'buenas', 'buenos dias', 'buenas tardes', 'buenas noches', 'saludos', 'hey'],
    gracias: ['gracias', 'muchas gracias', 'perfecto', 'excelente', 'listo', 'ok', 'entendido'],
    despedida: ['chau', 'chao', 'adios', 'hasta luego', 'nos vemos', 'hasta pronto']
};

function detectIntent(norm) {
    if (!norm) return null;
    const toks = tokens(norm);
    const h = (list) => has(norm, toks, list);

    if (h(K.logout)) return 'logout';
    if (h(K.menu)) return 'menu';
    if (h(K.seguimiento)) return 'seguimiento';
    if (h(K.pagar)) return 'pagar';
    if (h(K.cotizar)) return 'cotizar';

    // Categorías específicas primero (para responder solo sobre lo que preguntó el usuario)
    if (h(K.bodas)) return 'cat:bodas';
    if (matchesXv(norm, toks)) return 'cat:xv-anos';
    if (h(K.cumpleanos)) return 'cat:cumpleanos';
    if (h(K.bautizos)) return 'cat:bautizos';
    if (h(K.graduaciones)) return 'cat:graduaciones';
    if (h(K.empresariales)) return 'cat:eventos-empresariales';
    if (h(K.catalogos)) return 'cat:catalogos-digitales';
    if (h(K.navidad)) return 'cat:tarjetas-navidenas';

    if (h(K.mejoras)) return 'mejoras';
    if (h(K.invitaciones)) return 'invitaciones';
    if (h(K.productos)) return 'productos';
    if (h(K.contacto)) return 'contacto';

    if (h(K.saludo)) return 'saludo';
    if (h(K.gracias)) return 'gracias';
    if (h(K.despedida)) return 'despedida';

    return null;
}

function extractTrackingCode(text) {
    const m = String(text || '').match(/\b((?:YUY|PED)-[A-Z0-9]{4,14})\b/i);
    return m ? m[1].toUpperCase() : null;
}

module.exports = {
    detectIntent,
    extractTrackingCode,
    normalize
};
