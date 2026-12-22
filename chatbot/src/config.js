// src/config.js - Configuración general del ChatBot YuyayBot y datos del sistema.
// Sin base de datos externa: toda la configuración de marca, WhatsApp y pagos vive aquí.

const whatsappNumero = (process.env.WHATSAPP_NUMBER || '+59169704255').trim();
const whatsappDigits = whatsappNumero.replace(/\D/g, '') || '59169704255';

const YUYAY = {
    nombre: 'Yuyay – Tarjetas Electrónicas, Invitaciones y Catálogos Digitales',
    nombreCorto: 'Yuyay',
    eslogan: 'Momentos que cobran vida',
    ubicacion: 'Bolivia (Atención 100% digital en todo el país)',
    telefono: '+591 6970 4255',
    whatsappNumero,
    whatsappDigits,
    whatsappEnlace: `https://wa.me/${whatsappDigits}`,
    horarioAtencion: 'Lunes a Sábado 08:30 – 20:00 (Entregas digitales en 24 a 72 horas)',
    emailContacto: 'contacto@yuyay.com',
    moneda: 'Bs.',
    rangoPrecios: 'Bs. 5 a Bs. 20 (según nivel de dificultad y personalización)',
    banco: {
        nombre: 'Banco Unión (Pago QR / Transferencia)',
        cuenta: '1-6102534-0-1',
        titular: 'Yuyay Diseño Digital',
        tipo: 'Cuenta en Bolivianos (Bs.)'
    }
};

const SESSION_MINUTES = 30;
const MAX_MSG_AGE_SEC = 180;
const ADMIN_MAX_FAILS = 3;
const ADMIN_BLOCK_MINUTES = 15;

module.exports = {
    YUYAY,
    SESSION_MINUTES,
    MAX_MSG_AGE_SEC,
    ADMIN_MAX_FAILS,
    ADMIN_BLOCK_MINUTES
};
