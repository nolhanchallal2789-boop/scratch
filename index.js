const { Client, GatewayIntentBits, Events, REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

const commands = [
  new SlashCommandBuilder().setName('ping').setDescription('Affiche la latence du bot.'),
  new SlashCommandBuilder().setName('serveur').setDescription('Affiche les informations du serveur.'),
  new SlashCommandBuilder().setName('event').setDescription('Annonce un événement.').addStringOption(o => o.setName('nom').setDescription("Nom de l'événement").setRequired(true)).addStringOption(o => o.setName('date').setDescription("Date/heure de l'événement").setRequired(true)),
  new SlashCommandBuilder().setName('clear').setDescription('Supprime des messages.').addIntegerOption(o => o.setName('nombre').setDescription('Nombre de messages (1 à 100)').setMinValue(1).setMaxValue(100).setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
].map(command => command.toJSON());

client.once(Events.ClientReady, async readyClient => {
  console.log(`Connecté en tant que ${readyClient.user.tag}`);
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    await rest.put(Routes.applicationCommands(readyClient.user.id), { body: commands });
    console.log('Commandes slash enregistrées.');
  } catch (error) {
    console.error(error);
  }
  client.user.setActivity('Le QG • /help', { type: 0 });
});

client.on(Events.GuildMemberAdd, async member => {
  const channel = member.guild.systemChannel;
  if (channel) channel.send(`Bienvenue ${member} sur **${member.guild.name}** ! 🎉\nProfite du serveur multigaming et retrouve nos événements chaque semaine.`).catch(() => {});
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'ping') {
    return interaction.reply(`🏓 Pong ! ${client.ws.ping} ms`);
  }

  if (interaction.commandName === 'serveur') {
    return interaction.reply(`📊 **${interaction.guild.name}**\n👥 Membres : ${interaction.guild.memberCount}\n🆔 ID : ${interaction.guild.id}`);
  }

  if (interaction.commandName === 'event') {
    const nom = interaction.options.getString('nom');
    const date = interaction.options.getString('date');
    return interaction.reply(`📅 **Nouvel événement : ${nom}**\n🕒 **Date :** ${date}\n\nPréparez-vous et rendez-vous sur **Le QG** ! 🎮`);
  }

  if (interaction.commandName === 'clear') {
    const nombre = interaction.options.getInteger('nombre');
    const deleted = await interaction.channel.bulkDelete(nombre, true).catch(() => null);
    if (!deleted) return interaction.reply({ content: '❌ Impossible de supprimer les messages.', ephemeral: true });
    return interaction.reply({ content: `🧹 ${deleted.size} message(s) supprimé(s).`, ephemeral: true });
  }
});

client.login(process.env.DISCORD_TOKEN);