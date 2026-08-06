import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Client, Collection, GatewayIntentBits } from 'discord.js';

// Recrear __dirname para ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const token = process.env.DISCORD_TOKEN;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,    // Para ver los miembros del servidor
        GatewayIntentBits.GuildVoiceStates // Para saber quién está en canales de voz
    ]
});

// Guardar los comandos en una colección de discord.js
client.commands = new Collection();

async function main() {
    // 1. Cargar comandos automáticamente desde /commands
    const commandsPath = path.join(__dirname, 'commands');
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        // Convertimos la ruta a URL para evitar fallos de import() en Windows
        const fileUrl = pathToFileURL(filePath).href;
        
        // Importación dinámica asíncrona
        const commandModule = await import(fileUrl);
        // Extraemos la exportación por defecto (export default)
        const command = commandModule.default || commandModule;

        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
            console.log(`[COMANDO] Cargado exitosamente: ${command.data.name}`);
        } else {
            console.warn(`[ADVERTENCIA] El comando en ${filePath} no tiene las propiedades "data" o "execute".`);
        }
    }

    // 2. Cargar eventos automáticamente desde /events
    const eventsPath = path.join(__dirname, 'events');
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

    for (const file of eventFiles) {
        const filePath = path.join(eventsPath, file);
        const fileUrl = pathToFileURL(filePath).href;
        
        // Importación dinámica asíncrona
        const eventModule = await import(fileUrl);
        const event = eventModule.default || eventModule;

        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args));
        } else {
            client.on(event.name, (...args) => event.execute(...args));
        }
        console.log(`[EVENTO] Cargado exitosamente: ${event.name}`);
    }

    // Iniciar sesión
    await client.login(token);
}

main().catch(console.error);