# ✨ YuyayBot – ChatBot WhatsApp para Yuyay

ChatBot autónomo para **WhatsApp** desarrollado con **Baileys** y **Node.js**, adaptado al contexto de **Yuyay** (*"Momentos que cobran vida"*): **tarjetas electrónicas**, **invitaciones digitales (incluyendo 3D interactivas)** y **catálogos digitales**.

**Sin base de datos externa:** toda la estructura de datos del catálogo, categorías, precios por nivel de dificultad y mejoras vive directamente en `src/` (`src/catalog.js` y `src/config.js`), usando almacenamiento JSON local ligero (`data/yuyay_store.json`) para historial de chats y solicitudes.

---

## 📱 Número de WhatsApp Configurado y Conexión QR desde Admin
* **Número configurado:** `+591 69704255` (`+59169704255`)
* **Enlace directo:** [wa.me/59169704255](https://wa.me/59169704255)
* **Escaneo de QR desde el Panel Administrador:**
  Al iniciar el bot (`npm start`), se levanta una API local en `http://localhost:3001` que entrega el **código QR en tiempo real** directamente a la pestaña **WhatsApp Bot (QR)** de `../admin.html` (y también lo muestra en consola y en `http://localhost:3001`).

---

## 📁 Estructura del Proyecto (`chatbot/`)

```text
chatbot/
│   .env                        ← Número (+59169704255), proveedor IA, puerto (3001) y clave admin
│   .env.example                ← Plantilla de variables de entorno
│   .gitignore                  ← Excluye node_modules, session_whatsapp_baileys, uploads y JSON runtime
│   package.json                ← Dependencias y scripts (sin SQLite ni MySQL)
│   README.md                   ← Esta documentación
│
├───data/
│       yuyay_store.json        ← Registro local en JSON de chats, cotizaciones y pedidos
│
├───session_whatsapp_baileys/   ← Sesión persistente de WhatsApp tras escanear el QR
│
├───src/
│       index.js                ← Arranque unificado: Servidor API/QR + Motor WhatsApp (Baileys)
│       server.js               ← API REST para QR en admin.html (/api/whatsapp/status, reconnect, logout)
│       config.js               ← Datos de marca Yuyay, teléfono (+591 6970 4255), pagos QR y horarios
│       catalog.js              ← Catálogo en memoria (categorías, diseños, dificultad, precios Bs. 5–20 y mejoras)
│       store.js                ← Persistencia ligera en JSON (sin BD) para chats, solicitudes y pedidos
│       data.js                 ← Formateo de respuestas (catálogo, categorías, mejoras, pagos y seguimiento)
│       bot.js                  ← Lógica conversacional, menú interactivo y captura de cotizaciones
│       nlu.js                  ← Detección de intenciones (bodas, XV años, navidad 3D, catálogos, etc.)
│       ai.js                   ← Integración con IA (Ollama / OpenAI / Fallback inteligente para Yuyay)
│       admin.js                ← Modo administrador por WhatsApp (admin:yuyay2026)
│       util.js                 ← Normalización de texto, formato de fechas y moneda (Bs.)
│
└───test/
        bot.test.js             ← Pruebas automatizadas del catálogo, precios, NLU y flujos
```

---

## 💰 Tarifario en Bolivianos (Bs. 5 a Bs. 20 según dificultad)

Los precios base están definidos en `src/catalog.js` (y sincronizados con `../js/catalog-data.js`) de acuerdo con la complejidad técnica del diseño:

| Nivel de Dificultad | Ejemplos de Diseños | Precio (Bs.) |
| :--- | :--- | :---: |
| **Básica** (Tarjetas fijas / con foto) | Tarjeta Navideña Clásica Dorada, Tarjeta Familiar con Foto | **Bs. 5 – Bs. 7** |
| **Intermedia** (Invitaciones estándar y corporativas animadas) | Bautizo, Cumpleaños, Graduación, Navideña Corporativa, Inauguración | **Bs. 9 – Bs. 13** |
| **Avanzada** (Escenas 3D, PDF interactivo, eventos web) | Tarjeta Navideña 3D, Catálogo PDF Interactivo, Gala Empresarial, Evento 3D Nochebuena, XV Años | **Bs. 15 – Bs. 18** |
| **Premium** (Mayor complejidad) | Invitación Digital de Boda Elegante (cronograma + mapas + RSVP), Catálogo Digital Web por Categorías | **Bs. 20** |

Además, el bot informa las **mejoras personalizables opcionales** (+Bs. 2 a +Bs. 5: música, ubicación en Google Maps, cuenta regresiva, RSVP, galería de fotos, video MP4, entrega exprés, diseño desde cero).

---

## 🚀 Puesta en Marcha

### 1. Requisitos Previos
* **Node.js v20.9** o superior.
* No requiere instalar MySQL, SQLite ni ninguna base de datos.

### 2. Instalación de dependencias
```bash
cd chatbot
npm install
```

### 3. Variables de entorno (`.env`)
```env
WHATSAPP_NUMBER=+59169704255
AI_PROVIDER=ollama
OLLAMA_MODEL=llama3.2
OLLAMA_HOST=http://127.0.0.1:11434
ADMIN_PASS=yuyay2026
SERVER_URL=http://localhost:3001
PORT=3001
```

### 4. Iniciar el ChatBot y conectar el QR desde `admin.html`
```bash
npm start
```
1. Abre **`admin.html`** en tu navegador e inicia sesión (clave por defecto: `yuyay2026`).
2. Entra a la pestaña **WhatsApp Bot (QR)**.
3. Verás el **código QR en pantalla**: abre WhatsApp en el celular **`+591 69704255`**, ve a **Dispositivos vinculados > Vincular un dispositivo** y escanéalo.
4. *(Alternativa)* También puedes escanear el QR desde la terminal o abriendo `http://localhost:3001`.
5. La sesión queda guardada en `session_whatsapp_baileys/` para reconectarse automáticamente en futuros arranques.

### 5. Ejecutar Pruebas Automatizadas
```bash
npm test
```

---

## 🌟 Menú y Comandos del ChatBot

Cuando un cliente escribe por WhatsApp recibe el menú interactivo de **YuyayBot**:
1. **Catálogo Completo**
2. **Tarjetas Navideñas y Diseños 3D Interactivos**
3. **Invitaciones Digitales** (Bodas, XV años, Cumpleaños, Bautizos, Graduaciones, Empresariales)
4. **Catálogos Digitales para Negocios** (Web y PDF Interactivo)
5. **Mejoras Personalizables** (Música, MP4, Mapa, Galería, RSVP)
6. **Pagar con QR Bancario / Transferencia**
7. **Seguimiento de Solicitud o Pedido** (código `YUY-...` o celular)
8. **Horarios, Entrega y Contacto Directo** (`+591 69704255`)
9. **Consulta a la IA de Yuyay**

### 🔐 Modo Administrador por WhatsApp
Escribiendo `admin:yuyay2026` en el chat de WhatsApp:
* `resumen` → Totales de diseños, solicitudes, pedidos y chats.
* `catalogo` / `precios` → Lista de todos los diseños con precio en Bs. y dificultad.
* `solicitudes` / `pedidos` → Últimas cotizaciones capturadas por el bot.
* `chats` → Últimos mensajes recibidos.
* `salir` → Cierra el modo administrador.
