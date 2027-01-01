# Macro Quest — contexto para Claude

App para registrar calorías y macros con estética RPG (ventanas de "sistema", XP, niveles, misiones diarias, rachas).
En español, móvil primero. Hoy es una web React; el objetivo es publicarla como app Android (iOS más adelante).

## Dirección de producto (actualizada 2026-09-30, prevalece sobre docs/PRODUCTO.md donde choquen)
- Primero: que sustituya a MyFitnessPal para uso propio (diario, recetas, código de barras, objetivos de mantenimiento/volumen/definición según medidas).
- **Prioridad: funcionalidades en la web.** Pasar a app es secundario y se hará después.
- Más adelante: app Android publicada en Google Play → iOS si sale rentable. Framework: pendiente de decidir (propuesta: Capacitor sobre esta misma base React, para no reescribir).
- Usuarios con login de Google y datos en la nube; monetización con banner de anuncios.
- Futuro: más salud (rutinas de gimnasio).

**Visión, funcionalidades objetivo y hoja de ruta: `docs/PRODUCTO.md` (léelo antes de proponer cambios).**

## Reglas
- Responde en español, conciso, con código directo. Nada de explicaciones largas.
- Estética inspirada en anime RPG, pero **sin nombres, personajes, logos ni frases de obras existentes** (nada de Solo Leveling explícito).
- Mobile-first: todo debe funcionar a 375 px de ancho y con el pulgar.
- Antes de dar algo por terminado: `npm run build` y `npm test` deben pasar sin errores.
- Commits pequeños y descriptivos. No hagas push sin que te lo pida.
- Git: este repo usa mi cuenta personal (`core.sshCommand` local con `~/.ssh/id_ed25519_personal`). **No toques la config global de git** (el Mac es del trabajo).

## Stack
Vite 8 · React 19 · TypeScript 5.9 · Tailwind v4 · react-router-dom 7 · TanStack Query · recharts 3 · lucide-react · sonner · barcode-detector (ponyfill zxing-wasm, wasm autoalojado).

## Estructura
```
src/
  pages/        TodayPage (diario por días, ?fecha=), AddPage (?fecha=&comida=), RecipesPage, ProgressPage (lazy), CharacterPage (/ficha, lazy: ficha de personaje; se abre desde XPBar), ProfilePage,
                WelcomePage (/bienvenida: primera vez, 3 pasos → perfil y objetivo), LoginPage (página pública y puerta de entrada)
  static/       Páginas públicas sin React: calculator.ts (/calculadora), foodTable.ts (/alimentos), sus `.client.ts` (lo que corre en el
                navegador) y render.tsx (texto que el build escribe en el HTML, también la portada)
  components/   progress/ (ventanas de Progreso: peso, informe, calendario), SystemWindow, Sheet, BarcodeScanner (lazy), FoodPicker, MacroRing, XPBar, QuestItem…
  lib/
    types.ts      Modelos (Food, Entry, Recipe, Profile, Weight, Game…)
    nutrition.ts  Basal (Mifflin / Katch-McArdle con % de grasa), gasto, objetivos por día, % grasa (método Marina), macros de recetas
    goals.ts      Escenarios definición/mantenimiento/volumen, avisos de salud, plazo al peso objetivo, gasto real (TDEE adaptativo)
    progress.ts   Progreso: media móvil y ritmo del peso, proyección al objetivo, informe del periodo (con medias de micros), calendario del mes
    csv.ts        Diario en CSV para Excel en español («;», coma decimal, BOM, sin fórmulas)
    xp.ts         Misiones diarias, XP, niveles, racha con escudo, tabla de XP de semanales y logros, unión del juego entre dispositivos
    gamification.ts Misiones semanales y logros (definición, condiciones y reparto de XP)
    character.ts  Ficha de personaje: atributos FUE/VIT/DIS/INT (días acumulados, nunca bajan) + forma de 30 días, títulos por nivel
    off.ts        Cliente Open Food Facts (ODbL): pregunta a /api/off/* (worker) y, si no existe o falla, a OFF directo. Mínimo 3 letras
    offApi.ts     URLs y validación de OFF, compartidas entre la app y el worker
    basicFoods.ts Alimentos básicos sin marca incluidos en la app (id `base:<nombre>`, no cambiar ids publicados); una corrección del usuario los sustituye (`withBasics`)
    starters.ts   Alimentos comunes (ids de básicos, según la comida) que Añadir ofrece con menos de 5 recientes
    stores.ts     Supermercados habituales (ajuste `stores`): sus productos y marcas propias salen primero al buscar en OFF
    ads.ts        Banner de AdSense (carga del script, aviso de consentimiento); adsConfig.ts: validación de IDs y ads.txt (también lo usa el build)
    hooks.ts      Hooks React Query sobre los repos
    diary.ts      Copiar entradas, añadido rápido
    foods.ts      Recientes/frecuentes/última cantidad (derivados del diario), raciones, búsqueda unificada
    routes.ts     Rutas de la app, compartidas con el worker (lo que no esté aquí ni sea un archivo es un 404)
    auth.ts       Sesión (/api/auth/me), cuenta recordada en el dispositivo y puerta de entrada (`gate`)
    syncApi.ts    Protocolo de sincronización, compartido entre la app y el worker (tipos, límites, validación)
    syncStatus.ts Estado visible de la copia en la nube
    repos/        Capa de datos: types.ts (interfaces), local.ts (IndexedDB), idb.ts (envoltorio IndexedDB),
                  migrations.ts (versión de esquema, normalización, import/export), sync.ts (sincronización con la nube), index.ts (selector)
worker/         Cloudflare Worker. index.ts: /api/off/search y /api/off/product/:código (reintentos ante 503, caché de Cloudflare,
                España primero y luego todo el catálogo); lo demás lo sirve desde dist.
                auth.ts + store.ts: login con Google (/api/auth/login|callback|me|logout|delete), usuarios y sesiones en D1.
                sync.ts: POST /api/sync (copia de los datos de cada usuario en la tabla `records` de D1).
                fuerza.ts: GET /api/fuerza (entrenos de Cazador de Fuerza; ver Notas).
                Tests en worker/*.test.ts (los de auth y sync usan una D1 local real vía wrangler)
```

## Arquitectura de datos
- La UI **solo** accede a datos vía `src/lib/hooks.ts` → `src/lib/repos`.
- Para cambiar a backend: crear `repos/http.ts` implementando `repos/types.ts` y cambiarlo en `repos/index.ts`. No meter fetch de datos propios en componentes.
- Datos en IndexedDB (base `macro-quest`). Los datos de la versión antigua (localStorage `sysnutri:*`) se migran solos la primera vez y se conservan como copia.
- **Cualquier cambio de formato de datos lleva migración** (`SCHEMA_VERSION` + paso en `MIGRATIONS` + `onupgradeneeded` si cambian los stores) y test. Nunca perder datos del usuario.
- Cada entrada del diario guarda una copia de los macros (`per100g`): editar un alimento no reescribe el pasado.
- Entidades con `updatedAt` y borrados registrados en `tombstones`: es lo que usa la sincronización (gana el último cambio).
- **Login obligatorio** donde el servidor lo tiene configurado (`gate` en `lib/auth.ts`). Sin conexión abre la última cuenta que entró en el dispositivo (`mq:account`); sin servidor de login (`npm run dev`) la app funciona sin cuentas.
- **Sincronización** (`repos/sync.ts` ↔ `worker/sync.ts`): cada escritura local apunta su clave en el store `outbox` (`markDirty`, que ya llaman `tombstone`/`untombstone`/`putKv`); toda escritura nueva de datos del usuario debe pasar por ahí o no se subirá. Se sincroniza al abrir, tras cada cambio (2,5 s), al volver a la app y al recuperar conexión.
  - Registros: gana el `updatedAt` más reciente. `kv` (perfil, ajustes, favoritos) lleva su fecha en `stamp:<clave>`. El juego (XP) no se pisa: se une con `mergeGame`.
  - `kv.sync` guarda de qué cuenta son los datos del dispositivo y el cursor. Si entra otra cuenta, la app no mezcla: pide cerrar sesión o borrar los datos locales.
  - Importar una copia fecha todo como "ahora", marca como borrado lo que no venga en ella y lo sube: la copia manda en todos los dispositivos.
  - Lo que llega del servidor se valida con `normalizeRecord` y compañía antes de guardarse.
  - Límite del plan gratuito de D1: 50 consultas por petición; por eso los cambios se guardan en una sola sentencia (`json_each`).
- Perfil (desde el esquema v3): ritmo en kg/semana (`rateKgWeek`), medidas y % de grasa opcionales, `tdeeOverride` (gasto medido) y `weekdayKcal` (ajuste por día). Leer siempre con `normalizeProfile`.
- Sin perfil guardado (`isProfileSet` falso) la app lleva a `/bienvenida`; «Ahora no» vale solo esa sesión y Hoy avisa de que las kcal son de ejemplo. Nunca guardar el perfil de ejemplo por efecto secundario.
- Primera comida: la bienvenida acaba en Añadir y Hoy muestra «Primera misión» mientras no se haya registrado nada nunca (`game.activeDays` vacío).
- El pesaje más reciente actualiza `profile.weightKg` (y cambiar el peso en Perfil registra un pesaje).
- Avisos de salud del plan: informativos y en ámbar, nunca bloquean.
- Juego (esquema v4): `achievements` guarda id → fecha de cada logro. La racha con escudo y las misiones semanales no guardan nada: se derivan de los días activos, el diario y los pesajes. Toda recompensa nueva necesita su XP en `awardXp` (xp.ts), o no se contará al unir dos dispositivos.
- Ficha de personaje: todo derivado del diario, los pesajes y el juego (sin datos propios). Los atributos cuentan días acumulados de todo el historial y nunca bajan; solo la «forma» (últimos 30 días) refleja una mala racha.
- Gamificación: nunca quita XP ni castiga comer más; pasarse del objetivo se muestra en ámbar (`--over`), nunca en rojo.

## Comandos
- `npm run dev` · `npm run dev -- --host` (probar en el móvil por la red local)
- `NO_SSL=1 npm run dev` (sin HTTPS; para navegadores que rechazan el certificado autofirmado)
- `npm run build` (tsc + vite build) · `npm run preview`
- `npm run build && npx wrangler dev` (app compilada + worker en local, puerto 8787; con `.dev.vars` el login es obligatorio también ahí)
- `npm test` (Vitest; tests de la lógica pura de `lib/`: nutrición, objetivos, XP, diario, alimentos, migraciones)

## Notas
- Login: sesión en cookie `__Host-mq_session` (HttpOnly); en D1 solo se guarda el hash del token. Secretos `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` en el panel de Cloudflare (en local, `.dev.vars`, que no se sube). Sin ellos la app funciona sin cuentas. El esquema de D1 se crea solo (`ensureSchema`).
- El service worker nunca intercepta `/api/*` (el login es una navegación).
- PWA: `sw.js` se genera al compilar (plugin en `vite.config.ts` + `src/sw.template.js`, sin dependencias) y precachea todos los archivos de la versión. Solo en producción; probar con `npm run build && NO_SSL=1 npm run preview`.
- Preferencias por dispositivo (no son datos del usuario, no se exportan): localStorage `mq:*` (escaneo continuo, fecha de la última copia y del último aviso).
- Escáner: la cámara en directo en iOS requiere HTTPS; por http en la red local funciona el botón "Hacer foto".
- Anuncios: un solo banner 320×50 (`AdBanner`) al final de Hoy y Progreso; nunca en Añadir, escáner, bienvenida ni login. El banner solo sale en producción y con `VITE_ADSENSE_CLIENT` + `VITE_ADSENSE_SLOT` al compilar (sin ellos no se carga nada de Google). Con solo `VITE_ADSENSE_CLIENT` se generan `ads.txt` y la etiqueta de verificación del sitio (`google-adsense-account`), que AdSense pide antes de aprobar. El consentimiento RGPD lo muestra AdSense («Privacidad y mensajes»); se reabre desde Perfil → Datos.
- Donaciones: enlace discreto al final de Perfil («Invítame a un café») con `VITE_DONATE_URL` (`lib/donate.ts`: solo Ko-fi, Buy Me a Coffee o PayPal.me por https). Vacío: no sale nada.
- Páginas públicas (se leen sin cuenta y sin JavaScript):
  - Archivos sueltos en `public/`: privacidad, condiciones, `/sobre` y guías (`/guia`, `/proteina`, `/etiquetas`, `/definir-o-volumen`, `/comer-y-entrenar`, `/registrar`).
  - `calculadora.html` y `alimentos.html` en la raíz (entradas de Vite): usan el código de la app (`src/static/`). Las marcas `<!--nombre-->` las rellena el build con `src/static/render.tsx`.
  - Portada: `LoginPage` se escribe en `index.html` al compilar (marca `<!--portada-->`). React la sustituye por la misma, así que no lleva animación de entrada. Con cuenta en el dispositivo (`mq:account`) o al volver del login, un script de `index.html` la oculta.
  - Una página nueva necesita: descripción y `canonical`, estar en `PAGES` de `sw.template.js` (el service worker no las intercepta), en `sitemap.xml` y en `GUIDES` o `TOOLS` de `LoginPage`. `src/static/pages.test.ts` avisa si falta algo o hay un enlace roto.
  - `public/img/`: capturas de la portada (datos inventados) e imagen para compartir (`og.jpg`). No se precachean.
- Rutas: las de la app están en `lib/routes.ts` (el worker las lleva a `index.html`); cualquier otra dirección responde 404 con `public/404.html`. Una ruta nueva en `App.tsx` va también ahí (hay test).
- `_headers` sin caché larga para `/assets/*` a propósito: la regla se aplicaría también a los 404 y el navegador guardaría el error un año.
- Dominio: `macroquestapp.com` (ruta `custom_domain` en `wrangler.jsonc`). El viejo `workers.dev` sigue activo: sin sesión el worker redirige con 301; con sesión la app espera a no tener cambios pendientes y redirige (instalada, avisa para reinstalar). Lógica en `lib/domain.ts` + `DomainMove`. Por eso `run_worker_first` incluye las páginas (`/*` salvo `/assets/*` e `/img/*`).
- Deploy: Cloudflare Workers (`wrangler.jsonc`: worker en `worker/index.ts` para `/api/*`, sirve `dist`). Build `npm run build`, deploy `npx wrangler deploy`. No usar `_redirects` con `/* /index.html 200`: en Workers se rechaza por bucle.
- Cazador de Fuerza (`../cazador-de-fuerza`, fuerza.macroquestapp.com): app hermana de fuerza con su propio Worker enlazado a esta misma D1. Comparte `users`/`sessions` (misma cuenta de Google; su cookie es `__Host-fq_session`) y guarda sus datos en `fuerza_records`. Aquí solo se LEE esa tabla (`worker/fuerza.ts` → `FuerzaWindow` en Progreso, `lib/fuerzaApi.ts`); allí solo se lee `records`. Un trigger suyo borra `fuerza_records` al borrar la cuenta. Si cambia el esquema de `users`/`sessions`, cambiarlo también allí.
- Backend futuro: Go o PocketBase en una Orange Pi expuesta con Cloudflare Tunnel.
