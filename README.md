# Discord Team Builder

Bot de Discord que divide automáticamente a los miembros de un canal de voz en equipos aleatorios. Ideal para armar partidas, dinámicas de grupo o cualquier actividad que requiera repartir gente en equipos de forma justa.

Construido con [discord.js](https://discord.js.org/) v14 usando slash commands.

## Características

- **Reparto aleatorio y equilibrado**: usa el algoritmo Fisher-Yates para mezclar y distribuye a los miembros de forma pareja entre la cantidad de equipos indicada.
- **Basado en canal de voz**: toma automáticamente a las personas conectadas al canal de voz de quien ejecuta el comando (ignora a los bots).
- **Modo público**: publica los equipos en un embed visible para todo el canal.
- **Modo anónimo**: envía a cada participante un mensaje directo con su equipo, sin revelar la conformación al resto.
- **Carga automática**: los comandos (`/commands`) y eventos (`/events`) se cargan dinámicamente al iniciar el bot.

## Comando disponible

### `/teams`

Divide a los miembros del canal de voz actual en equipos aleatorios.

| Opción | Tipo | Requerido | Descripción |
|--------|------|-----------|-------------|
| `cantidad` | Entero (mín. 2) | Sí | Número de equipos a crear. |
| `anonimo` | Booleano | No | Si es `true`, envía el equipo por mensaje directo a cada integrante (por defecto `false`). |

**Requisitos de uso:**

- Quien ejecuta el comando debe estar conectado a un canal de voz.
- Debe haber al menos tantas personas (no-bots) en el canal como equipos se quieran formar.

## Estructura del proyecto

```
├── commands/
│   └── teams.js            -> Slash command /teams (lógica de armado de equipos)
├── events/
│   ├── ready.js            -> Evento de arranque del bot
│   └── interactionCreate.js -> Router de interacciones (ejecuta el comando correspondiente)
├── index.js                -> Entrypoint: crea el cliente, carga comandos/eventos e inicia sesión
├── deploy-commands.js      -> Registra los slash commands en Discord (despliegue global)
├── .env                    -> Variables de entorno (no versionado)
├── .env.example            -> Ejemplo de variables de entorno
├── eslint.config.js
└── package.json
```

## Requisitos previos

- [Node.js](https://nodejs.org/) 18 o superior.
- Una [aplicación de Discord](https://discord.com/developers/applications) con un bot creado.

El bot requiere los siguientes **Privileged Gateway Intents** habilitados en el portal de desarrolladores de Discord:

- `Server Members Intent` (para ver los miembros del servidor).
- `Voice States` (para saber quién está en cada canal de voz).

Permisos/scopes al invitar el bot al servidor:

- `bot`
- `applications.commands`

## Instalación

Clonar el repositorio e instalar dependencias:

```bash
git clone <url-del-repositorio>
cd discord-team-builder
npm install
```

## Configuración

Crear un archivo `.env` en la raíz del proyecto con las credenciales de tu aplicación de Discord:

```env
DISCORD_TOKEN=tu_bot_token
APP_ID=tu_application_id
```

Podés obtener estos valores desde la [configuración de tu aplicación](https://discord.com/developers/applications):

- `DISCORD_TOKEN`: en la pestaña **Bot → Token**.
- `APP_ID`: en **General Information → Application ID**.

## Uso

### 1. Registrar los slash commands

Antes de usar el bot por primera vez (y cada vez que cambies la definición de un comando), registrá los comandos en Discord:

```bash
npm run deploy-commands
```

Esto registra los comandos de forma **global**. El registro global puede tardar unos minutos en propagarse en todos los servidores.

### 2. Iniciar el bot

```bash
npm start
```

Para desarrollo, con recarga automática ante cambios (requiere `nodemon`, incluido como dependencia de desarrollo):

```bash
npm run dev
```

Si todo funciona, verás en la consola un mensaje similar a `¡Bot encendido como <nombre-del-bot>!`.

## Scripts disponibles

| Script | Comando | Descripción |
|--------|---------|-------------|
| `start` | `node index.js` | Inicia el bot. |
| `dev` | `nodemon index.js` | Inicia el bot con recarga automática. |
| `deploy-commands` | `node deploy-commands.js` | Registra los slash commands en Discord. |

## Stack

- [discord.js](https://discord.js.org/) `^14.27.0`
- [dotenv](https://github.com/motdotla/dotenv) `^16.0.3`
- ES Modules (`"type": "module"`)
