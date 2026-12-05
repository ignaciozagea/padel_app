# 🎾 Pádel GO · Liga de pádel

<div align="center">
  <img src="https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white"/>
  <img src="https://img.shields.io/badge/Cloudflare_D1-SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white"/>
  <img src="https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black"/>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white"/>
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white"/>
  <img src="https://img.shields.io/badge/Responsive-Yes-4ADE80?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/License-MIT-4ADE80?style=for-the-badge"/>
</div>

## 📋 Descripción

Aplicación web para llevar una **liga de pádel en la que las parejas cambian cada jornada**: cada jugador puntúa por su cuenta y, en cada grupo de 4 de la clasificación, el 1º y el 3º juegan contra el 2º y el 4º.

> Hay dos ligas con las mismas reglas y los datos separados: **liga masculina** (`/masculina/...`) y **liga femenina** (`/femenina/...`). La portada lleva a cada una, y cada liga tiene tres páginas: **Clasificación** (`/masculina/clasificacion`: la tabla y, para el administrador, los jugadores), **Calendario** (`/calendario`: un botón por jornada, del 1 al 10, que muestra los partidos y resultados de esa jornada y, para el administrador, generar, deshacer, archivar o resetear jornadas) e **Historial** (`/masculina/historial`: las ligas archivadas). Las tres páginas están una sola vez en `public/ligas/` y `public/_redirects` las sirve para las dos ligas; la liga sale de la dirección y viaja a la API como `?liga=masculina|femenina` (sin ella, la masculina). La liga por parejas y el torneo se han quitado de la web; su API y sus datos se conservan en el servidor. Las direcciones antiguas (`/clasificacion`, `/calendario`, `/historial`, `/liga`, `/individual`, `/torneo`) redirigen; las de la liga, a la masculina, que es donde quedó la liga única de antes.

El frontend es HTML/CSS/JavaScript estático y el backend es una API serverless en **Cloudflare Pages Functions** con base de datos **Cloudflare D1** (SQLite).
<br>

### 🎯 Características Principales

- ✅ **Parejas nuevas cada jornada**: En cada grupo de 4 de la clasificación, el 1º y el 3º juegan contra el 2º y el 4º (jornada 1 con el orden que fija el administrador). 10 jornadas, jugadores en múltiplos de 4
- ✅ **Resultados al mejor de 3 sets**: Registro detallado por set; solo se aceptan sets reales de pádel (6-0 a 6-4, 7-5 o 7-6)
- ✅ **Súper tie-break opcional**: El tercer set se puede jugar como súper tie-break (a 10 puntos, diferencia de 2)
- ✅ **Corrección de resultados**: Los resultados se pueden corregir o anular, y se puede deshacer la última jornada
- ✅ **Clasificación automática**: Se calcula a partir de los resultados, así que siempre es coherente
- ✅ **Fotos y avatares**: El administrador pone una foto a cada jugador; el móvil la recorta y la reduce (256 px, unos 10-40 KB) antes de subirla. Sin foto se muestran las iniciales en un círculo de color
- ✅ **Comentarios en cada partido**: Cualquier persona que entre puede comentar escribiendo solo su nombre (como mucho 10 comentarios cada 10 minutos por persona, para evitar abusos). Cada partido muestra el número de comentarios y el último, y marca los recientes; el administrador puede borrarlos
- ✅ **Ficha de cada jugador**: Estadísticas, partidos jugados y pendientes
- ✅ **Historial de ligas**: Al terminar una liga, el administrador la archiva con un nombre: se guardan la clasificación final y todos los resultados (con los nombres de ese momento) y las jornadas se vacían para empezar otra con los mismos jugadores. La página Historial muestra el podio de cada liga y, al pulsarla, la clasificación final y los resultados por jornada
- ✅ **Compartir por WhatsApp**: Clasificación, jornadas y fichas en texto listo para pegar (o copiar)
- ✅ **Ajustes en la portada**: El botón del engranaje abre el idioma, el acceso de administrador y las instrucciones para instalar la app
- ✅ **Español e inglés**: El idioma se elige en los ajustes y se guarda en el dispositivo. Los textos del código pasan por `t()` (`public/js/i18n.js`); los errores del servidor se traducen en el navegador. Un test comprueba que no falta ninguna traducción
- ✅ **App instalable (PWA)**: En Android (Chrome) con el botón *Instalar app* o desde el menú ⋮; en iPhone/iPad desde Safari con *Compartir → Añadir a pantalla de inicio*. Abre sin conexión con los últimos datos guardados
- ✅ **Login seguro**: Contraseña verificada en el servidor, token firmado con caducidad y límite de intentos
- ✅ **Persistencia de datos**: Base de datos Cloudflare D1
- ✅ **Diseño responsive**: Adaptado a móviles, tablets y ordenadores
<br>

## 🚀 Demo

> **URL de producción:** [https://padel-app-401.pages.dev](https://padel-app-401.pages.dev)

| Rol | Usuario | Contraseña |
|-----|---------|------------|
| Administrador | - | `*****` |
| Público | - | Sin autenticación |
<br>

## 📸 Capturas de Pantalla

<div align="center">
  
| Liga | Móvil |
|:---:|:---:|
| ![Liga](./docs/capturas/individual.png) | <img src="./docs/capturas/movil.png" alt="Móvil" width="260"> |

> Algunas capturas son de antes de quitar la liga por parejas y el torneo de la web.

</div>
<br>

## 🛠️ Tecnologías Utilizadas

| Tecnología | Uso |
|------------|-----|
| HTML5 | Estructura de la aplicación |
| CSS3 | Diseño, animaciones, responsive |
| JavaScript (ES6) | Lógica frontend, peticiones a la API |
| Cloudflare Pages | Hosting del frontend |
| Cloudflare Pages Functions | API serverless (`/api/*`) |
| Cloudflare D1 | Base de datos SQLite |
| Wrangler | CLI de despliegue y desarrollo local |
| Git | Control de versiones |

## 📁 Estructura del Proyecto

```text
padel_app/
|
├──📁 public/                 # Lo único que se publica como web estática
|   ├──📄 index.html          # Portada (ajustes: acceso de administrador e instalar la app)
|   ├──📂 ligas/              # Páginas de cada liga (servidas como /masculina/... y /femenina/...)
|   |   ├──📄 clasificacion.html  # Clasificación y, para el administrador, los jugadores
|   |   ├──📄 calendario.html     # Jornadas, partidos y resultados, y su gestión
|   |   └──📄 historial.html      # Ligas archivadas: podio, clasificación final y resultados
|   ├──📄 _redirects          # Sirve las páginas de cada liga y redirige las direcciones antiguas
|   ├──📁 js/
|   |   ├──📄 i18n.js         # Idioma: diccionario español → inglés y t()
|   |   ├──📄 api.js          # Sesión, llamadas a la API y validación (compartido)
|   |   ├──📄 ui.js           # Iconos, avisos, ventanas, carga y compartir (compartido)
|   |   ├──📄 index.js
|   |   ├──📄 liga.js         # Lógica de la liga (la usan clasificación y calendario)
|   |   ├──📄 historial.js    # Historial de ligas
|   |   └──📄 comentarios.js  # Comentarios en los partidos
|   ├──📁 css/
|   |   ├──📄 base.css        # Diseño común: barra de navegación, tarjetas, botones, iconos
|   |   ├──📄 comun.css       # Avisos, ventanas, ficha de pareja
|   |   ├──📄 index.css
|   |   └──📄 liga.css        # Estilos de clasificación y calendario
|   ├──📁 img/                # iconos.svg (iconos de la interfaz) e icons/ (iconos de la app)
|   ├──📄 manifest.webmanifest # Datos para instalar la web como app
|   └──📄 sw.js               # Service worker: funcionamiento sin conexión
|
├──📁 functions/
|   └──📁 api/
|       └──📄 [[path]].js     # API: /api/login, /api/liga, /api/torneo
|
├──📁 migrations/             # Migraciones de la base de datos D1 (se aplican en orden)
|   ├──📄 0001_esquema_inicial.sql
|   ├──📄 0002_equipos_por_id.sql
|   ├──📄 0003_login_intentos.sql
|   ├──📄 0004_historial_torneos.sql
|   ├──📄 0005_ligas.sql
|   ├──📄 0006_super_tiebreak.sql
|   ├──📄 0007_nombres_ligas_sin_emoji.sql
|   ├──📄 0008_liga_individual.sql
|   ├──📄 0009_comentarios.sql
|   ├──📄 0010_fotos.sql
|   ├──📄 0011_historial_ligas.sql
|   └──📄 0012_liga_masculina_femenina.sql
|
├──📁 docs/capturas/          # Capturas de pantalla del README (no se publican)
├──📁 tests/                  # Tests automáticos (node:test + SQLite en memoria)
├──📁 .github/workflows/      # GitHub Actions: ejecuta los tests en cada push y PR
├──📄 package.json            # Script `npm test`
├──📄 wrangler.toml           # Configuración de Cloudflare (producción y previews)
└──📄 README.md               # Documentación
```
<br>

## 🗄️ Base de Datos

El esquema se gestiona con las migraciones de la carpeta [`migrations/`](migrations/). Los partidos referencian a los equipos por **id**, así que una pareja se puede renombrar sin perder sus resultados.

| Tabla | Descripción |
|-------|-------------|
| `ligas` | Ligas disponibles (`slug`, nombre visible, orden y si el tercer set es súper tie-break) |
| `liga_equipos` | Equipos participantes en cada liga |
| `liga_calendario` | Partidos y resultados de las ligas (`local_id`, `visitante_id`) |
| `torneo` | Torneos: el actual (`configuracion` / `activo`) y los archivados en el historial |
| `individual_jugadores` | Jugadores de la liga individual y su orden inicial |
| `individual_partidos` | Partidos de la liga individual (cuatro jugadores por partido) |
| `individual_config` | Opciones de la liga individual (súper tie-break) |
| `individual_historial` | Ligas archivadas: podio, y la clasificación final y los partidos en JSON |
| `comentarios` | Comentarios de los partidos (de la liga, la liga individual y el torneo) |
| `ajustes` | Ajustes generales (antes guardaba el código para comentar, que ya no se usa) |
| `fotos` | Fotos de las parejas y los jugadores (JPEG 256x256 en base64) |
| `torneo_equipos` | Equipos inscritos en el torneo |
| `torneo_partidos` | Partidos del torneo por rondas (`equipo1_id`, `equipo2_id`, `ganador_id`) |
| `login_intentos` | Intentos fallidos de login por IP |

La clasificación de la liga y el campeón del torneo no se guardan: se calculan a partir de los resultados, por lo que siempre son coherentes al corregir o anular un partido.
<br>

## 🔌 API

Todas las rutas devuelven JSON con la forma `{ success, data?, error? }`.

| Ruta | Acción | Método | Admin |
|------|--------|--------|:-----:|
| `/api/login` | — | POST | — |
| `/api/liga` | `getLigas`, `getEquipos`, `getCalendario` | GET | ❌ |
| `/api/liga` | `crearLiga`, `renombrarLiga`, `eliminarLiga`, `configurarLiga`, `addEquipo`, `renameEquipo`, `deleteEquipo`, `generarCalendario`, `guardarResultado`, `anularResultado`, `resetLiga` | POST | ✅ |
| `/api/torneo` | `getTorneo` (con `&id=` para un torneo del historial), `getHistorial` | GET | ❌ |
| `/api/individual` | `getEstado` (jugadores, clasificación y jornadas), `getHistorial`, `getLigaArchivada` (con `&id=`) | GET | ❌ |
| `/api/individual` | `addJugador`, `renameJugador`, `deleteJugador`, `ordenarJugadores`, `generarJornada`, `deshacerJornada`, `guardarResultado`, `anularResultado`, `resetIndividual`, `configurar`, `archivarLiga`, `borrarLigaArchivada` | POST | ✅ |
| `/api/comentarios` | `getConteo` (número y último comentario de cada partido), `getComentarios` | GET | ❌ |
| `/api/comentarios` | `comentar` (cualquiera, con límite de envíos seguidos; sin límite para el administrador) | POST | — |
| `/api/comentarios` | `borrarComentario` | POST | ✅ |
| `/api/fotos` | `ver` (imagen JPEG; la URL lleva la versión, se guarda en caché) | GET | ❌ |
| `/api/fotos` | `subir`, `borrar` | POST | ✅ |
| `/api/torneo` | `addEquipo`, `renameEquipo`, `deleteEquipo`, `crearTorneo`, `guardarPartido`, `anularPartido`, `archivarTorneo`, `configurarTorneo`, `resetTorneo` | POST | ✅ |

La acción se indica con `?action=...`. Las acciones de administrador requieren la cabecera `Authorization: Bearer <token>` obtenida en `/api/login`. `guardarResultado` y `guardarPartido` sirven tanto para registrar un resultado como para corregirlo. `getEquipos` devuelve los equipos ya ordenados por clasificación. `resetTorneo` borra solo el torneo actual; el historial se conserva.

Tras **5 intentos fallidos** de login en 15 minutos, la IP queda bloqueada 15 minutos (respuesta `429` con cabecera `Retry-After`).
<br>

## 🛠️ Instalación y Configuración

### Requisitos Previos

- [Node.js](https://nodejs.org/) 22.13 o superior
- Una cuenta de [Cloudflare](https://dash.cloudflare.com/) (para desplegar)

### Desarrollo Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/ignaciozagea/padel_app.git
cd padel_app

# 2. Crear las tablas en la base de datos local
npx wrangler d1 migrations apply padel-db --local

# 3. Definir la contraseña de administrador para desarrollo
echo "ADMIN_PASSWORD=tu_contraseña" > .dev.vars

# 4. Arrancar el servidor local (frontend + API + D1)
npx wrangler pages dev
# Abrir http://localhost:8788
```

> ⚠️ No subas `.dev.vars` al repositorio.

### Tests

```bash
npm test
```

Prueban la API completa (login y límite de intentos, liga, desempates, torneo, historial), las migraciones (incluida la conversión de datos antiguos) y la validación de resultados del navegador. Usan SQLite en memoria, así que no necesitan Cloudflare ni instalar dependencias. GitHub Actions los ejecuta en cada push a `main` y en cada pull request.

### Despliegue en Cloudflare

```bash
# 1. Crear la base de datos (solo la primera vez) y poner su id en wrangler.toml
npx wrangler d1 create padel-db

# 2. Hacer una copia de seguridad y aplicar las migraciones pendientes
npx wrangler d1 export padel-db --remote --output=backup.sql
npx wrangler d1 migrations apply padel-db --remote

# 3. Configurar la contraseña de administrador como secreto
npx wrangler pages secret put ADMIN_PASSWORD

# 4. Desplegar
npx wrangler pages deploy
```

> ℹ️ La migración `0002` convierte los datos existentes (nombres → ids) sin perderlos. De paso recalcula los puntos de los partidos de liga ya jugados a partir de sus sets, fusiona equipos duplicados y vuelve a crear los equipos que se borraron teniendo partidos.

### Despliegue automático desde GitHub (configuración actual)

El proyecto de Cloudflare Pages está conectado a este repositorio:

| Rama | Despliegue | Base de datos D1 |
|------|------------|------------------|
| `main` | Producción | `padel-db` |
| Cualquier otra | Vista previa (`<rama>.padel-app-401.pages.dev`) | `padel-db-preview` |

Así, probar una rama nunca toca los datos reales. El secreto `ADMIN_PASSWORD` hay que configurarlo en los dos entornos (Production y Preview).

**Cloudflare no aplica las migraciones automáticamente.** Cuando una rama añade una migración:

```bash
# Antes de probar la rama en su vista previa
npx wrangler d1 migrations apply padel-db-preview --remote --env preview

# Al fusionar en main (con copia de seguridad antes)
npx wrangler d1 export padel-db --remote --output=backup.sql
npx wrangler d1 migrations apply padel-db --remote
```
<br>

### 🔐 Seguridad
- ✅ **Autenticación en el servidor**: la contraseña se guarda como secreto de Cloudflare (`ADMIN_PASSWORD`), nunca en el código
- ✅ **Token firmado (HMAC-SHA256)**: caduca a las 8 horas; se guarda en `sessionStorage`
- ✅ **Límite de intentos**: 5 fallos de login en 15 minutos bloquean la IP durante 15 minutos
- ✅ **Acciones protegidas**: toda modificación de datos exige token válido y método POST
- ✅ **Validación**: nombres, ligas y resultados se validan en el servidor
- ✅ **Prepared Statements**: protección contra SQL injection
- ✅ **Escapado de HTML**: protección frente a XSS en nombres de equipos
- ✅ **Sin CORS**: la API solo acepta llamadas desde la propia web
- ✅ **Solo se publica `public/`**: el código de la API, las migraciones y los tests no son descargables
<br>

## 👤 Autor

**Ignacio Zamora Gea**

- GitHub: [@ignaciozagea](https://github.com/ignaciozagea)
- Demo: [https://padel-app-401.pages.dev](https://padel-app-401.pages.dev)
