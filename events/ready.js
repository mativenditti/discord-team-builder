// Ejemplo de evento en ES Modules (events/ready.js)
import { Events } from 'discord.js';

export default {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.log(`¡Bot encendido como ${client.user.tag}!`);
    },
};