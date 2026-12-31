# CodexMarket MTA:SA

Web completa en Next.js 14 + TypeScript + Tailwind CSS basada en el diseño de referencia, adaptada a **CodexMarket** con estética **negro y rojo degradado**.

## Incluido
- **Logo**: `public/logo.png` (reemplázalo por tu `logo.png` final).
- **Pagos**: Exclusivamente **PayPal** configurado en `contacto.rdmanuel@gmail.com`.
- **Discord**: `https://discord.gg/cFWFFSZKM`.
- **Menú de usuario**: Botón **Login** / menú desplegable con **Panel de Cliente** y botón **Panel de Admin** (solo para rol `admin`).
- **Panel de Cliente (`/client`)**: Mis productos comprados, descarga, pedidos, cambio de IP/puerto, planes mensuales y evaluaciones.
- **Panel de Admin (`/admin`)**: Solo los módulos solicitados:
  1. Compilador Lua MTA:SA a `.luac`
  2. Encriptador de modelos MTA (`.cmx`)
  3. Logs a Discord (Webhook)
  4. Cupones de descuento
  5. Agregar/editar rol `admin`
  6. Usuarios registrados
  7. Planes mensuales con scripts de la tienda

## Ejecutar en local
```bash
cp .env.example .env.local
npm install
npm run dev
```
