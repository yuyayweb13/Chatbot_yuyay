// src/ai.js - Integración con Inteligencia Artificial para YuyayBot (Ollama / OpenAI / Fallback inteligente).
require('dotenv').config();

const { YUYAY } = require('./config');

const {
    AI_PROVIDER = 'ollama',
    OLLAMA_MODEL = 'llama3.2',
    OLLAMA_HOST = 'http://127.0.0.1:11434',
    OPENAI_API_KEY = ''
} = process.env;

let ollamaClient = null;
let openaiClient = null;

if (AI_PROVIDER === 'ollama') {
    try {
        const { Ollama } = require('ollama');
        ollamaClient = new Ollama({ host: OLLAMA_HOST });
    } catch (_) {}
} else if (AI_PROVIDER === 'openai' && OPENAI_API_KEY) {
    try {
        const OpenAI = require('openai');
        openaiClient = new OpenAI({ apiKey: OPENAI_API_KEY });
    } catch (_) {}
}

/**
 * Consulta a la IA con el contexto del catálogo de Yuyay.
 */
async function ask({ system, history = [], user }) {
    if (ollamaClient) {
        try {
            const resp = await Promise.race([
                ollamaClient.chat({
                    model: OLLAMA_MODEL,
                    stream: false,
                    messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: user }],
                    options: { temperature: 0.3, num_predict: 320 }
                }),
                new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 35000))
            ]);
            const text = (resp?.message?.content || '').trim();
            if (text) return text;
        } catch (e) {
            console.log('Ollama no disponible:', e.message);
        }
    }

    if (openaiClient) {
        try {
            const resp = await openaiClient.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: user }],
                temperature: 0.3,
                max_tokens: 350
            });
            const text = resp.choices[0]?.message?.content?.trim();
            if (text) return text;
        } catch (e) {
            console.log('OpenAI error:', e.message);
        }
    }

    return generateSmartYuyayFallback(user);
}

function generateSmartYuyayFallback(text) {
    const t = String(text || '').toLowerCase();

    if (/boda|matrimonio/.test(t)) {
        return `💍 Nuestra *Invitación Digital de Boda Elegante* cuesta *Bs. 20* (dificultad alta: incluye cronograma, mapa de ceremonia/recepción y confirmación RSVP por WhatsApp). Escribe *bodas* o *cotizar* para pedirla.`;
    }
    if (/xv|quince/.test(t)) {
        return `👑 La *Invitación Digital de XV Años* cuesta *Bs. 18* (temática personalizada, cuenta regresiva, mapa y RSVP). Escribe *xv años* o *cotizar* para personalizarla.`;
    }
    if (/navidad|3d|carta verde|nochebuena/.test(t)) {
        return `🎄 En tarjetas navideñas tenemos desde *Bs. 5* (Clásica Dorada) y *Bs. 7* (Familiar con Foto) hasta opciones *3D interactivas* desde *Bs. 15* y *Bs. 18*. Escribe *navidad* para verlas todas.`;
    }
    if (/cumple|bautizo|graduacion/.test(t)) {
        return `🎉 Nuestras invitaciones de *Bautizo* (Bs. 9), *Cumpleaños* (Bs. 10) y *Graduación* (Bs. 11) se entregan en 24 horas listas para WhatsApp. Escribe *invitaciones* o *cotizar*.`;
    }
    if (/catalogo|pdf|negocio|empresa/.test(t)) {
        return `📘 Para negocios ofrecemos *Catálogo PDF Interactivo* (*Bs. 15*) y *Catálogo Digital Web por Categorías* (*Bs. 20*), además de invitaciones empresariales desde *Bs. 13*. Escribe *catalogos* para más info.`;
    }
    if (/precio|costo|cuanto|barato|rango/.test(t)) {
        return `💰 Nuestros precios van de *Bs. 5 a Bs. 20* según la dificultad del diseño:\n• Tarjetas básicas: Bs. 5 – Bs. 7\n• Invitaciones estándar: Bs. 9 – Bs. 13\n• Diseños 3D / Interactivos / Catálogos: Bs. 15 – Bs. 20\nEscribe *catalogo* para ver la lista completa.`;
    }
    if (/hora|tiempo|demora|entrega|cuando/.test(t)) {
        return `⏱️ El tiempo de entrega habitual es de *24 horas* para tarjetas e invitaciones estándar, y de *48 horas a 5 días* para bodas o catálogos web. También contamos con entrega exprés (+Bs. 4).`;
    }
    if (/numero|contacto|llamar|hablar|asesor/.test(t)) {
        return `📱 Puedes escribirnos o llamarnos al *${YUYAY.telefono}*. Con gusto personalizamos tu tarjeta, invitación o catálogo.`;
    }

    return null;
}

module.exports = { ask };
