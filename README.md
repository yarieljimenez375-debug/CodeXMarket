# Underwater Resources — Vercel

Tienda Next.js con Discord OAuth, panel privado para el owner, uploads a Vercel Blob, catálogo Supabase y utilidad de minificación Lua.

## 1. Preparar servicios

1. Crea una aplicación en https://discord.com/developers/applications.
2. En OAuth2 > Redirects añade exactamente:
   `https://TU-DOMINIO.vercel.app/api/auth/discord/callback`
3. Copia Client ID y Client Secret a las variables de entorno de Vercel.
4. Crea un proyecto Supabase y ejecuta `supabase/schema.sql` en SQL Editor.
5. Crea un Blob Store en Vercel Storage y copia su token.
6. Importa este proyecto a GitHub y conéctalo en Vercel.

## 2. Variables de entorno

Configura todas las variables de `.env.example` en Vercel. En producción:
- `DISCORD_REDIRECT_URI` debe usar tu dominio HTTPS final.
- `SESSION_PASSWORD` debe ser aleatoria y tener al menos 32 caracteres.
- `OWNER_DISCORD_ID` ya está configurado en el ejemplo como `1367616344303992882`.
- No compartas ni publiques `DISCORD_CLIENT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY` ni `BLOB_READ_WRITE_TOKEN`.

Para desarrollo copia `.env.example` a `.env.local` y rellena valores reales.

## 3. Ejecutar

```bash
npm install
npm run dev
```

## 4. Discord login

El login usa OAuth2 `identify`. No necesita bot ni token de bot. El acceso de administración se determina comparando el ID del usuario autenticado con `OWNER_DISCORD_ID`.

## 5. Subidas

El archivo y la imagen se guardan en Vercel Blob. Los metadatos del producto van a Supabase. El límite de archivo configurado es 100 MB; revisa los límites vigentes de tu plan Vercel Blob y el límite de body de tu despliegue. Para archivos grandes, usa subida directa desde el navegador con token de cliente restringido.

## 6. Compilador MTA

La ruta `/lua` es una utilidad de minificación de fuente, NO un compilador de bytecode. Vercel serverless no trae `mtasa luac`. Para generar bytecode MTA real, despliega un microservicio separado en una máquina/contendor que tenga el compilador oficial compatible y conecta un endpoint autenticado desde la web. No subas scripts privados a servicios de compilación de terceros que no controles.

## Seguridad antes de vender

- Añade pagos (Stripe u otro proveedor) antes de ofrecer checkout; esta versión no procesa pagos.
- Configura límites/rate limits y revisión de archivos.
- Los enlaces de Blob son públicos: no subas contenido que deba permanecer privado.
- El endpoint de borrado y subida verifica el ID de Discord en servidor.
