# Yuyay: panel administrador y chatbot de WhatsApp

- `admin.html`: panel administrador (cotizaciones, catálogo, colores y conexión por QR).
- `chatbot/`: bot de WhatsApp (Node.js + Baileys). Detalles en `chatbot/README.md`.
- `css/`, `js/`, `fonts/`, `img/`: archivos que usa el panel.
- `demos/`: diseños de muestra enlazados en el catálogo.

## Cómo ejecutarlo
Requiere Node.js 20.9 o superior.

```bash
cd chatbot
cp .env.example .env   # y cambia ADMIN_PASS
npm install
npm start
```

Luego abre `admin.html`, entra a **WhatsApp Bot (QR)** y escanea el código.
