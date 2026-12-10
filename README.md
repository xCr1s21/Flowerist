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
| `FLOWERS_POST_URL` | Sí | URL de `POST /keepsakes/florist` en FlowersBackend |
| `FLOWERS_LOGIN_URL` | No | URL de `POST /auth/login` para administración; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_FLORIST_LOGIN_URL` | No | URL de `POST /auth/florist/login`; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_FLORIST_REGISTER_URL` | No | URL de `POST /auth/florist/register`; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_ADMIN_FLOWERS_URL` | No | URL de `POST /admin/flowers`; se deriva de `FLOWERS_GET_URL` si termina en `/flowers` |
| `FLOWERS_API_TOKEN` | No | Se envía como `Authorization: Bearer …` |

Las URLs se leen solo en el servidor: el navegador llama a `/api/flowers` y `/api/keepsakes`. Las rutas de florería están disponibles en `/florist/login` y `/florist/register`; el token JWT queda en una cookie `HttpOnly` y se reenvía desde el servidor al crear el obsequio. La persona que usa la aplicación no tiene que copiar ni enviar el token manualmente. El QR generado contiene el `claimToken` que devuelve FlowersBackend, con una expiración de 30 días.

La administración se inicia en `/login`. El acceso usa `identifier` y `password` de `FLOWERS_LOGIN_URL`; solo una cuenta con rol `admin` puede entrar. El JWT se guarda en una cookie `HttpOnly` y se reenvía desde el servidor a `FLOWERS_ADMIN_FLOWERS_URL` al registrar una flor. El endpoint de administración debe aceptar los campos `slug`, `name`, `accentColor`, `imageUrl` y `spriteUrl` definidos por FlowersBackend.

El endpoint `POST /keepsakes/florist` del backend requiere un JWT de florería y permisos `mid` o `high`. El registro crea cuentas con permiso `low`, por lo que un administrador debe habilitar el rango requerido antes de que esa florería pueda crear obsequios.

En `/admin`, los usuarios administradores y las florerías con permiso `high` pueden registrar flores. Al elegir una imagen y un sprite se suben a Cloudinary desde el servidor (máximo 10 MB por archivo; JPG, PNG, WebP o GIF). Las URLs HTTPS devueltas por Cloudinary se rellenan automáticamente y se envían a `POST /admin/flowers` al guardar la flor. Configura `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API` (API key) y `CLOUDINARY_API_SECRET` en `.env.local`; el secreto nunca se envía al navegador.

## Información que falta para cerrar la integración

1. URLs reales del catálogo y del endpoint `POST /keepsakes/florist`.
2. Forma de la respuesta del GET. Hoy se acepta un arreglo, o un objeto con `flowers`, `data`, `items`, `results` o `catalog`.
3. Nombres de campo de cada flor. Hoy se reconocen `id/_id/flowerId`, `name/title`, `image/imageUrl/photo…`, `description`. El ID debe ser el ObjectId de MongoDB (24 caracteres hexadecimales) que espera FlowersBackend. Si tu API usa otros nombres, edita las listas al inicio de `src/lib/normalize.ts`. Los demás atributos simples (precio, color…) se muestran automáticamente en la tarjeta.
4. El endpoint de creación acepta `{ flowerId, message, senderUsername, senderDisplayName }` y debe responder con el `claimToken` y `claimExpiresAt`.
5. El QR contiene el token de reclamación (no una URL de un sitio web).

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
