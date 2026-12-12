# Regalar un recuerdo (Next.js + TypeScript + Tailwind)

Aplicación que lee el catálogo de flores desde una API existente y crea un recuerdo pendiente en FlowersBackend. Al finalizar, muestra un código QR con el `claimToken` que el destinatario usa para reclamarlo. No envía la flor directamente.

## Instalación y ejecución

```bash
npm install
cp .env.example .env.local   # luego edita las URLs
npm run dev                  # http://localhost:3000
```

Otros comandos: `npm run build`, `npm start`, `npm run typecheck`.

## Qué debes configurar (`.env.local`)

| Variable | Obligatoria | Uso |
|---|---|---|
| `FLOWERS_GET_URL` | Sí | `GET` del catálogo de flores |
| `FLOWERS_POST_URL` | No | URL de `POST /keepsakes/florist`; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_LOGIN_URL` | No | URL de `POST /auth/login` para administración; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_FLORIST_LOGIN_URL` | No | URL de `POST /auth/florist/login`; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_FLORIST_REGISTER_URL` | No | URL de `POST /auth/florist/register`; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_ADMIN_FLOWERS_URL` | No | URL de `POST /admin/flowers`; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_ADMIN_NOTIFICATIONS_URL` | No | URL de `POST /admin/notifications`; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_ADMIN_GLOBAL_PUSH_URL` | No | URL de `POST /admin/notifications/global-push` para avisos globales con push; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_API_TOKEN` | No | Se envía como `Authorization: Bearer …` |

Las URLs se leen solo en el servidor: el navegador llama a `/api/flowers` y `/api/keepsakes`. La página principal muestra el inicio de sesión; luego, las cuentas de florería con permiso `mid` o `high` pueden crear recuerdos y las cuentas `admin` o de florería `high` pueden abrir `/admin`. Las rutas de florería también están disponibles en `/florist/login` y `/florist/register`; el token JWT queda en una cookie `HttpOnly` y se reenvía desde el servidor al crear el obsequio. La persona que usa la aplicación no tiene que copiar ni enviar el token manualmente. El QR generado contiene el `claimToken` que devuelve FlowersBackend, con una expiración de 30 días.

El inicio de sesión usa `identifier` y `password` de `FLOWERS_LOGIN_URL`; acepta administradores y florerías con permiso `high`. El JWT se guarda en una cookie `HttpOnly` y se reenvía desde el servidor a `FLOWERS_ADMIN_FLOWERS_URL` al registrar una flor. El endpoint de administración acepta los campos `slug`, `name`, `accentColor`, `imageUrl` y `spriteUrl` definidos por FlowersBackend.

El endpoint `POST /keepsakes/florist` del backend requiere un JWT de florería y permisos `mid` o `high`. El registro crea cuentas con permiso `low`, por lo que un administrador debe habilitar el rango requerido antes de que esa florería pueda crear obsequios.

En `/admin`, los usuarios administradores y las florerías con permiso `high` pueden registrar flores y enviar avisos globales o a un usuario específico desde `/admin/notifications`. Los avisos globales se guardan en la bandeja de notificaciones y el backend intenta enviarlos como push a los usuarios con notificaciones habilitadas; los avisos individuales se guardan en la bandeja del usuario. Al elegir la imagen, el sprite y el sprite de crecimiento se suben a Cloudinary desde el servidor (máximo 10 MB por archivo; JPG, PNG, WebP o GIF). El sprite de crecimiento es opcional en la API. Las URLs HTTPS devueltas por Cloudinary se rellenan automáticamente y se envían a `POST /admin/flowers` al guardar la flor. Configura `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API` (API key) y `CLOUDINARY_API_SECRET` en `.env.local`; el secreto nunca se envía al navegador.

## Información que falta para cerrar la integración

1. Define la URL desplegada de FlowersBackend en `FLOWERS_GET_URL`, por ejemplo `https://<host>/flowers`; las demás rutas se derivan de esa base cuando no tienen una variable específica.
2. El catálogo del backend devuelve una lista de flores con `_id`, `name`, `imageUrl` y `spriteUrl`; el frontend usa `_id` como ObjectId y muestra el sprite cuando está disponible.
3. La creación del recuerdo envía `{ flowerId, message, senderUsername, senderDisplayName }` a `POST /keepsakes/florist` y muestra el `claimToken` devuelto.

## Estructura

```
src/
├─ app/
│  ├─ admin/page.tsx              # formulario protegido para registrar flores
│  ├─ login/page.tsx              # acceso de administradores
│  ├─ api/admin/flowers/route.ts  # proxy autenticado para crear flores
│  ├─ api/admin/flowers/upload/route.ts # subida firmada a Cloudinary
│  ├─ api/auth/login/route.ts     # proxy del login y cookie HttpOnly
│  ├─ api/flowers/route.ts        # proxy GET catálogo
│  ├─ api/keepsakes/route.ts      # proxy POST creación de recuerdo
│  ├─ layout.tsx · page.tsx · globals.css
├─ components/                    # FlowerSender, FlowerCatalog, FlowerCard, CreateKeepsakeForm, KeepsakeQr, Alert, Spinner
├─ hooks/                         # useFlowers, useCreateKeepsake
├─ lib/
│  ├─ api/client.ts               # fetch al backend de Next (sin UI)
│  ├─ config.ts                   # lectura de variables de entorno
│  ├─ normalize.ts                # adapta la respuesta de la API
│  └─ validation.ts               # validación compartida
└─ types/flower.ts
```
