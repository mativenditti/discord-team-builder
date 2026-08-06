import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const commands = [];
const foldersPath = path.join(__dirname, 'commands');

(async () => {
    try {
        // 1. Verificar si existe la carpeta /commands antes de leerla
        if (!fs.existsSync(foldersPath)) {
            console.error(`[ERROR] La carpeta de comandos no existe en: ${foldersPath}`);
            return;
        }

        const commandFiles = fs.readdirSync(foldersPath).filter(file => file.endsWith('.js'));

        // 2. Cargar los comandos dinámicamente
        for (const file of commandFiles) {
            const filePath = path.join(foldersPath, file);
            const fileUrl = pathToFileURL(filePath).href;

            const commandModule = await import(fileUrl);
            const command = commandModule.default || commandModule;

            if ('data' in command && 'execute' in command) {
                commands.push(command.data.toJSON());
                console.log(`[Cargado] Comando preparado para despliegue: /${command.data.name}`);
            } else {
                console.warn(`[ADVERTENCIA] El comando en ${filePath} no tiene las propiedades "data" o "execute".`);
            }
        }

        if (commands.length === 0) {
            console.warn('[AVISO] No se encontraron comandos válidos para registrar.');
            return;
        }

        // 3. Inicializar el cliente REST
        const rest = new REST().setToken(process.env.DISCORD_TOKEN);

        console.log(`\nIniciando actualización de ${commands.length} comandos de aplicación (/).`);

        // 4. Registrar comandos en Discord (globales)
        const data = await rest.put(
            Routes.applicationCommands(process.env.APP_ID || process.env.CLIENT_ID),
            { body: commands },
        );

        console.log(`\n¡Éxito! Se registraron ${data.length} comandos de aplicación (/) globalmente.`);
    } catch (error) {
        console.error('Error al desplegar comandos:', error);
    }
})();