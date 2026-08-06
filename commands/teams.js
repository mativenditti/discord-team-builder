import { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } from 'discord.js';

// Función para mezclar un array (Algoritmo Fisher-Yates)
function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

export default {
    data: new SlashCommandBuilder()
        .setName('teams')
        .setDescription('Divide a los miembros del canal de voz actual en equipos aleatorios.')
        .addIntegerOption(option =>
            option.setName('cantidad')
                .setDescription('Número de equipos a crear')
                .setRequired(true)
                .setMinValue(2)
        )
        .addBooleanOption(option =>
            option.setName('anonimo')
                .setDescription('Si es true, se enviará el equipo por MD a cada miembro en privado.')
                .setRequired(false)
        ),

    async execute(interaction) {
        const numTeams = interaction.options.getInteger('cantidad');
        const isAnonymous = interaction.options.getBoolean('anonimo') ?? false;

        // 1. Obtener el canal de voz del usuario que ejecutó el comando
        const voiceChannel = interaction.member.voice.channel;

        if (!voiceChannel) {
            return interaction.reply({
                content: '❌ Debes estar conectado a un canal de voz para usar este comando.',
                ephemeral: true
            });
        }

        // 2. Obtener los miembros del canal de voz (filtrando bots)
        const members = Array.from(voiceChannel.members.values()).filter(member => !member.user.bot);

        if (members.length < numTeams) {
            return interaction.reply({
                content: `❌ Hay solo **${members.length}** personas en el canal. Necesitas al menos **${numTeams}** para formar los equipos.`,
                ephemeral: true
            });
        }

        // Diferimos la respuesta para prevenir timeouts si enviar DMs tarda unos segundos
        await interaction.deferReply({ ephemeral: isAnonymous });

        // 3. Mezclar miembros y repartir en N equipos
        const shuffledMembers = shuffle(members);
        const teams = Array.from({ length: numTeams }, () => []);

        shuffledMembers.forEach((member, index) => {
            teams[index % numTeams].push(member);
        });

        // 4. MODO ANÓNIMO (Envió por Mensaje Directo)
        if (isAnonymous) {
            const failedDMs = [];

            for (let i = 0; i < teams.length; i++) {
                const teamNumber = i + 1;
                const teamMembers = teams[i];
                
                // Lista de nombres de compañeros de este equipo
                const teamListText = teamMembers.map(m => `• ${m.displayName}`).join('\n');

                const dmEmbed = new EmbedBuilder()
                    .setTitle(`🤫 ¡Tus equipos anónimos para "${voiceChannel.name}"!`)
                    .setColor(0x9b59b6)
                    .addFields(
                        { name: 'Tu Equipo', value: `**Equipo ${teamNumber}**`, inline: true },
                        { name: 'Integrantes de tu equipo', value: teamListText }
                    )
                    .setFooter({ text: 'Los equipos se han enviado de forma privada a cada jugador.' });

                // Enviar mensaje privado a cada participante de este equipo
                for (const member of teamMembers) {
                    try {
                        await member.send({ embeds: [dmEmbed] });
                    } catch (err) {
                        // Ocurre si el usuario tiene los DMs bloqueados para el servidor
                        failedDMs.push(member.displayName);
                    }
                }
            }

            let responseText = `✅ Los **${numTeams} equipos** se armaron de forma **anónima**. Se le envió un mensaje directo a cada integrante con su equipo.`;
            
            if (failedDMs.length > 0) {
                responseText += `\n\n⚠️ **Nota:** No se le pudo enviar MD a: ${failedDMs.map(name => `\`${name}\``).join(', ')} (tienen los DMs bloqueados).`;
            }

            return interaction.editReply({ content: responseText });
        }

        // 5. MODO PÚBLICO (Comportamiento por defecto)
        const publicEmbed = new EmbedBuilder()
            .setTitle(`🎲 Equipos para: ${voiceChannel.name}`)
            .setColor(0x3498db)
            .setTimestamp();

        teams.forEach((teamMembers, index) => {
            const memberList = teamMembers.map(m => `• ${m.displayName}`).join('\n');
            publicEmbed.addFields({
                name: `Equipo ${index + 1} (${teamMembers.length})`,
                value: memberList || 'Vacío',
                inline: true
            });
        });

        return interaction.editReply({ embeds: [publicEmbed] });
    }
};