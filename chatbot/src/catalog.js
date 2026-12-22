// src/catalog.js - Datos del catálogo de Yuyay en memoria (sin BD).
// Precios en Bolivianos (Bs. 5 a Bs. 20) asignados según el nivel de dificultad del diseño.

const CATEGORIES = [
    {
        id: 'tarjetas-navidenas',
        name: 'Tarjetas navideñas',
        shortName: 'Navidad',
        description: 'Tarjetas digitales de Navidad, Año Nuevo, corporativas y tarjetas 3D interactivas.'
    },
    {
        id: 'bodas',
        name: 'Bodas',
        shortName: 'Bodas',
        description: 'Invitaciones elegantes para bodas con cronograma, mapa, galería, música y RSVP.'
    },
    {
        id: 'xv-anos',
        name: 'XV años',
        shortName: 'XV años',
        description: 'Invitaciones modernas y temáticas para celebrar XV años inolvidables.'
    },
    {
        id: 'cumpleanos',
        name: 'Cumpleaños',
        shortName: 'Cumpleaños',
        description: 'Invitaciones digitales para cumpleaños infantiles, juveniles y adultos.'
    },
    {
        id: 'bautizos',
        name: 'Bautizos',
        shortName: 'Bautizos',
        description: 'Diseños delicados y personalizados para bautizos y celebraciones familiares.'
    },
    {
        id: 'graduaciones',
        name: 'Graduaciones',
        shortName: 'Graduaciones',
        description: 'Invitaciones sobrias y elegantes para celebrar tu logro académico.'
    },
    {
        id: 'eventos-empresariales',
        name: 'Eventos empresariales',
        shortName: 'Empresariales',
        description: 'Invitaciones para galas, inauguraciones, conferencias y lanzamientos.'
    },
    {
        id: 'catalogos-digitales',
        name: 'Catálogos digitales',
        shortName: 'Catálogos',
        description: 'Catálogos web interactivos y PDF clicables por categorías para tu negocio.'
    }
];

// Escala de precios (Bs. 5 a Bs. 20) según dificultad:
// - Básica (Bs. 5 - Bs. 8): Tarjetas digitales fijas o con edición básica de foto.
// - Intermedia (Bs. 9 - Bs. 13): Invitaciones personalizadas con botones, mapa o animación simple.
// - Avanzada (Bs. 15 - Bs. 18): Tarjetas/Invitaciones 3D interactivas, PDF clicable, eventos completos.
// - Premium (Bs. 20): Invitaciones web integrales de boda y catálogos web completos por categorías.
const PRODUCTS = [
    // --- Tarjetas navideñas ---
    {
        id: 'nav-clasica-dorada',
        name: 'Tarjeta Navideña Clásica Dorada',
        category: 'tarjetas-navidenas',
        price: 5,
        oldPrice: 7,
        difficulty: 'Básica',
        difficultyLevel: 1,
        format: 'Imagen HD + PDF + Enlace web',
        delivery: '24 horas',
        description: 'Diseño elegante en verde esmeralda y dorado con mensaje personalizable para Navidad y Año Nuevo.',
        features: [
            'Personalización de texto, nombres y logotipo',
            'Formato vertical listo para WhatsApp'
        ]
    },
    {
        id: 'nav-familiar-foto',
        name: 'Tarjeta Navideña Familiar con Foto',
        category: 'tarjetas-navidenas',
        price: 7,
        oldPrice: 0,
        difficulty: 'Básica (con edición de foto)',
        difficultyLevel: 1,
        format: 'Imagen HD + PDF imprimible',
        delivery: '24 horas',
        description: 'Combina tu fotografía familiar favorita con un marco festivo cálido y una dedicatoria especial.',
        features: [
            'Edición básica de luz y recorte de foto',
            'Lista para enviar por WhatsApp o imprimir'
        ]
    },
    {
        id: 'nav-corporativa-logo',
        name: 'Tarjeta Navideña Corporativa',
        category: 'tarjetas-navidenas',
        price: 12,
        oldPrice: 15,
        difficulty: 'Intermedia (animación + marca)',
        difficultyLevel: 2,
        format: 'Imagen HD + Versión Animada (MP4)',
        delivery: '24 a 48 horas',
        description: 'Ideal para empresas que desean saludar a sus clientes y colaboradores con una imagen navideña profesional.',
        features: [
            'Integración de logotipo y paleta corporativa',
            'Incluye versión fija y animada'
        ]
    },
    {
        id: 'nav-carta-verde-3d',
        name: 'Tarjeta Navideña 3D — La Carta Verde',
        category: 'tarjetas-navidenas',
        price: 15,
        oldPrice: 18,
        difficulty: 'Avanzada (escena 3D interactiva)',
        difficultyLevel: 3,
        format: 'Tarjeta Web 3D Interactiva + Enlace único',
        delivery: '24 horas',
        demoUrl: 'demos/tarjeta-navidad-carta-verde.html',
        description: 'Sobre y tarjeta navideña interactiva en 3D con nieve animada, sello dorado y apertura realista. Ideal para WhatsApp.',
        features: [
            'Animación 3D interactiva al tocar o arrastrar',
            'Personalización de remitente, destinatario y dedicatoria'
        ]
    },
    {
        id: 'nav-invitacion-evento-3d',
        name: 'Invitación Navideña 3D — Evento de Nochebuena',
        category: 'tarjetas-navidenas',
        price: 18,
        oldPrice: 20,
        difficulty: 'Avanzada (escena 3D + RSVP)',
        difficultyLevel: 3,
        format: 'Invitación Web 3D + Confirmación WhatsApp',
        delivery: '24 horas',
        demoUrl: 'demos/invitacion-navidad-3d.html',
        description: 'Invitación navideña en 3D para fiestas o cenas de Nochebuena con escena interactiva y botón de confirmación.',
        features: [
            'Escena 3D interactiva con tarjeta abatible',
            'Incluye fecha, hora, lugar y confirmación RSVP por WhatsApp'
        ]
    },

    // --- Bautizos ---
    {
        id: 'esp-bautizo-baby',
        name: 'Invitación Digital de Bautizo',
        category: 'bautizos',
        price: 9,
        oldPrice: 11,
        difficulty: 'Intermedia',
        difficultyLevel: 2,
        format: 'Imagen HD + PDF',
        delivery: '24 horas',
        description: 'Tonos suaves y diseño delicado para anunciar un momento inolvidable en familia.',
        features: [
            'Colores personalizables',
            'Sección para iglesia y recepción'
        ]
    },

    // --- Cumpleaños ---
    {
        id: 'esp-cumpleanos-general',
        name: 'Invitación de Cumpleaños Personalizada',
        category: 'cumpleanos',
        price: 10,
        oldPrice: 0,
        difficulty: 'Intermedia',
        difficultyLevel: 2,
        format: 'Imagen HD + Versión con botones',
        delivery: '24 horas',
        description: 'Personalizable para cualquier edad y temática: infantil, juvenil o adultos.',
        features: [
            'Diseño adaptado a la temática elegida',
            'Ubicación, horario y confirmación rápida vía WhatsApp'
        ]
    },

    // --- Graduaciones ---
    {
        id: 'evt-graduacion-moderna',
        name: 'Invitación Digital de Graduación',
        category: 'graduaciones',
        price: 11,
        oldPrice: 0,
        difficulty: 'Intermedia',
        difficultyLevel: 2,
        format: 'Imagen HD + Enlace con ubicación',
        delivery: '24 horas',
        description: 'Celebra tu logro académico con una invitación sobria, elegante y fácil de compartir.',
        features: [
            'Botón directo al mapa del salón o auditorio',
            'Espacio para foto, frase y código de vestimenta'
        ]
    },

    // --- Eventos empresariales ---
    {
        id: 'evt-inauguracion',
        name: 'Invitación de Inauguración / Lanzamiento',
        category: 'eventos-empresariales',
        price: 13,
        oldPrice: 16,
        difficulty: 'Intermedia-Alta (doble formato)',
        difficultyLevel: 2,
        format: 'Imagen HD + Historia para Instagram/WhatsApp',
        delivery: '24 a 48 horas',
        description: 'Ideal para aperturas de tiendas, lanzamientos de productos, ferias o charlas abiertas.',
        features: [
            'Adaptación en formato post e historia',
            'Botón de registro o confirmación con tu logotipo'
        ]
    },
    {
        id: 'evt-gala-empresarial',
        name: 'Invitación para Gala y Evento Empresarial',
        category: 'eventos-empresariales',
        price: 17,
        oldPrice: 20,
        difficulty: 'Avanzada (web + mapa + RSVP)',
        difficultyLevel: 3,
        format: 'Tarjeta Web Interactiva + Imagen HD',
        delivery: '48 horas',
        description: 'Invitación digital moderna para conferencias, cenas de gala, aniversarios e inauguraciones.',
        features: [
            'Ubicación interactiva en Google Maps y RSVP',
            'Identidad visual adaptable a tu empresa'
        ]
    },

    // --- XV años ---
    {
        id: 'esp-xv-sonados',
        name: 'Invitación Digital de XV Años',
        category: 'xv-anos',
        price: 18,
        oldPrice: 20,
        difficulty: 'Avanzada (web temática + cuenta regresiva)',
        difficultyLevel: 3,
        format: 'Tarjeta Web Interactiva + Imagen HD',
        delivery: '48 horas',
        description: 'Diseño personalizado según la temática, colores y estilo de la quinceañera, con mapa y confirmación rápida.',
        features: [
            'Colores, tipografía y cuenta regresiva a elección',
            'Código de vestimenta, mapa y RSVP por WhatsApp'
        ]
    },

    // --- Bodas ---
    {
        id: 'esp-boda-elegante',
        name: 'Invitación Digital de Boda Elegante',
        category: 'bodas',
        price: 20,
        oldPrice: 24,
        difficulty: 'Premium (cronograma + mapas + RSVP)',
        difficultyLevel: 4,
        format: 'Tarjeta Web Interactiva + Imagen HD',
        delivery: '48 a 72 horas',
        description: 'Invitación digital completa para bodas con diseño romántico, cronograma, mapa y confirmación por WhatsApp.',
        features: [
            'Confirmación de asistencia (RSVP) integrada',
            'Ubicación de ceremonia y recepción'
        ]
    },

    // --- Catálogos digitales ---
    {
        id: 'cat-pdf-interactivo',
        name: 'Catálogo PDF Interactivo',
        category: 'catalogos-digitales',
        price: 15,
        oldPrice: 0,
        difficulty: 'Avanzada (índice clicable multipágina)',
        difficultyLevel: 3,
        format: 'PDF con enlaces clicables',
        delivery: '2 a 4 días',
        description: 'Catálogo liviano para enviar por WhatsApp con índice interactivo y botones que llevan directo a tu contacto.',
        features: [
            'Índice clicable por categorías',
            'Botones directos a WhatsApp y redes'
        ]
    },
    {
        id: 'cat-emprendedor-basico',
        name: 'Catálogo Digital por Categorías',
        category: 'catalogos-digitales',
        price: 20,
        oldPrice: 25,
        difficulty: 'Premium (catálogo web interactivo)',
        difficultyLevel: 4,
        format: 'Catálogo Web Interactivo',
        delivery: '3 a 5 días',
        description: 'Catálogo web adaptable a celular y computadora con categorías ampliables, buscador y pedido directo por WhatsApp.',
        features: [
            'Organizado por categorías con búsqueda rápida y filtros',
            'Colores y logotipo de tu empresa'
        ]
    }
];

// Mejoras personalizables adicionales (costos referenciales en Bs.)
const CUSTOM_UPGRADES = [
    { id: 'musica', label: 'Música de fondo personalizada', extraPrice: 2 },
    { id: 'mapa', label: 'Ubicación interactiva (Google Maps)', extraPrice: 2 },
    { id: 'countdown', label: 'Cuenta regresiva al evento', extraPrice: 2 },
    { id: 'rsvp', label: 'Confirmación de asistencia (RSVP) por WhatsApp', extraPrice: 3 },
    { id: 'galeria', label: 'Galería de fotos integrada', extraPrice: 3 },
    { id: 'edicion-foto', label: 'Edición / retoque profesional de fotografía', extraPrice: 3 },
    { id: 'redes', label: 'Adaptación para historias y publicaciones de redes', extraPrice: 3 },
    { id: 'animacion', label: 'Versión animada / video (MP4)', extraPrice: 4 },
    { id: 'urgente', label: 'Entrega exprés (mismo día / menos de 12 h)', extraPrice: 4 },
    { id: 'colores-marca', label: 'Diseño 100% desde cero con colores propios', extraPrice: 5 }
];

function getCategoryName(categoryId) {
    const cat = CATEGORIES.find((c) => c.id === categoryId);
    return cat ? cat.name : 'General';
}

function findCategory(term = '') {
    const t = String(term).toLowerCase().trim();
    if (!t) return null;
    return CATEGORIES.find(
        (c) =>
            c.id.toLowerCase() === t ||
            c.name.toLowerCase().includes(t) ||
            c.shortName.toLowerCase().includes(t)
    ) || null;
}

function normText(str = '') {
    return String(str)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

const SEARCH_STOPWORDS = new Set([
    'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas',
    'para', 'por', 'con', 'sin', 'sobre', 'quiero', 'necesito', 'busco',
    'tienen', 'tiene', 'hay', 'como', 'cual', 'cuales', 'cuanto', 'cuesta',
    'vale', 'precio', 'precios', 'info', 'informacion', 'diseño', 'diseno',
    'tarjeta', 'invitacion', 'hola', 'buenas', 'gracias'
]);

function searchProducts(term = '') {
    const t = normText(term);
    if (!t) return [...PRODUCTS];

    // Coincidencia directa por frase completa en nombre o id
    const direct = PRODUCTS.filter((p) => {
        const name = normText(p.name);
        return name.includes(t) || p.id.toLowerCase() === t;
    });
    if (direct.length) return direct;

    // Coincidencia por palabras clave significativas (ignorando conectores)
    const words = t
        .split(/\s+/)
        .map((w) => w.replace(/[^a-z0-9]/g, ''))
        .filter((w) => (w.length >= 3 || w === '3d' || w === 'xv') && !SEARCH_STOPWORDS.has(w));

    if (!words.length) return [];

    return PRODUCTS
        .map((p) => {
            const haystack = normText(`${p.name} ${p.format} ${getCategoryName(p.category)} ${p.description}`);
            const score = words.reduce((acc, w) => acc + (haystack.includes(w) ? 1 : 0), 0);
            return { p, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.p);
}

module.exports = {
    CATEGORIES,
    PRODUCTS,
    CUSTOM_UPGRADES,
    getCategoryName,
    findCategory,
    searchProducts
};
