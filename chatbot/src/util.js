// src/util.js - Funciones auxiliares de formateo, textos y normalización.
const { YUYAY } = require('./config');

function normalize(s = '') {
    return String(s)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9@._:\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function tokens(norm) {
    return norm
        .split(' ')
        .map((t) => t.replace(/^[.:_-]+|[.:_-]+$/g, ''))
        .filter(Boolean);
}

function lev(a, b) {
    if (a === b) return 0;
    const m = a.length;
    const n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
        const cur = [i];
        for (let j = 1; j <= n; j++) {
            cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        prev = cur;
    }
    return prev[n];
}

function fmtDate(s, long = false) {
    if (!s) return '';
    try {
        const d = s instanceof Date ? s : new Date(s);
        return d.toLocaleDateString('es-BO', long
            ? { weekday: 'long', day: 'numeric', month: 'long' }
            : { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
        return String(s).slice(0, 10);
    }
}

function fmtDateTime(s) {
    if (!s) return '';
    const str = String(s);
    if (str.length >= 16 && str.includes('T')) {
        return `${fmtDate(str)} ${str.slice(11, 16)}`;
    }
    return fmtDate(str);
}

const money = (n) => `${YUYAY.moneda} ${Number(n || 0).toFixed(2).replace(/\.00$/, '')}`;
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

function splitMessage(text, max = 3500) {
    if (text.length <= max) return [text];
    const parts = [];
    let cur = '';
    for (const line of text.split('\n')) {
        if ((cur + '\n' + line).length > max) {
            parts.push(cur);
            cur = line;
        } else {
            cur = cur ? cur + '\n' + line : line;
        }
    }
    if (cur) parts.push(cur);
    return parts;
}

function toWaNumber(tel) {
    const d = String(tel || '').replace(/\D/g, '');
    if (!d) return null;
    if (d.length === 8 && /^[67]/.test(d)) return `591${d}`;
    if (d.startsWith('591') && d.length === 11) return d;
    if (d.length >= 10 && d.length <= 15) return d;
    return null;
}

module.exports = {
    normalize,
    tokens,
    lev,
    fmtDate,
    fmtDateTime,
    money,
    cap,
    splitMessage,
    toWaNumber
};
