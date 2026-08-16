const { Client, GatewayIntentBits, Events, REST, Routes, SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

const commands = [
  new SlashCommandBuilder().setName('event').setDescription('Gestion des événements')
    .addSubcommand(s => s.setName('creer').setDescription('Créer un événement').addStringOption(o => o.setName('nom').setDescription("Nom de l'événement").setRequired(true)).addStringOption(o => o.setName('date').setDescription("Date et heure").setRequired(true)))
    .addSubcommand(s => s.setName('liste').setDescription('Voir les prochains événements'))
    .addSubcommand(s => s.setName('rejoindre').setDescription('Participer à un événement').addStringOption(o => o.setName('nom').setDescription("Nom de l'événement").setRequired(true)))
    .addSubcommand(s => s.setName('annuler').setDescription("Annuler un événement").addStringOption(o => o.setName('nom').setDescription("Nom de l'événement").setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageEvents))
    .addSubcommand(s => s.setName('participants').setDescription('Voir les participants').addStringOption(o => o.setName('nom').setDescription("Nom de l'événement").setRequired(true)))
    .addSubcommand(s => s.setName('rappel').setDescription('Envoyer un rappel').addStringOption(o => o.setName('nom').setDescription("Nom de l'événement").setRequired(true)).setDefaultMemberPermissions(PermissionFlagsBits.ManageEvents)),
  new SlashCommandBuilder().setName('game').setDescription('Choisir ou afficher un jeu').addStringOption(o => o.setName('jeu').setDescription('Jeu recherché').setRequired(false)),
  new SlashCommandBuilder().setName('joueurs').setDescription('Trouver des joueurs').addStringOption(o => o.setName('jeu').setDescription('Jeu').setRequired(true))
].map(c => c.toJSON());

const events = new Map();

client.once(Events.ClientReady, async readyClient => {
  console.log(`Connecté en tant que ${readyClient.user.tag}`);
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    await rest.put(Routes.applicationCommands(readyClient.user.id), { body: commands });
    console.log('Commandes slash enregistrées.');
  } catch (error) { console.error(error); }
  readyClient.user.setActivity('Le QG', { type: 0 });
});

client.on(Events.GuildMemberAdd, async member => {
  const channel = member.guild.systemChannel;
  if (channel) channel.send(`Bienvenue ${member} sur **${member.guild.name}** !`).catch(() => {});
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'event') {
    const action = interaction.options.getSubcommand();
    const nom = interaction.options.getString('nom');

    if (action === 'creer') {
      const date = interaction.options.getString('date');
      events.set(nom.toLowerCase(), { nom, date, participants: new Set() });
      return interaction.reply(`📅 **Événement créé !**\n🎉 ${nom}\n🕒 ${date}`);
    }
    if (action === 'liste') {
      if (!events.size) return interaction.reply('📅 Aucun événement prévu pour le moment.');
      return interaction.reply([...events.values()].map(e => `🎉 **${e.nom}** — 🕒 ${e.date} — 👥 ${e.participants.size} participant(s)`).join('\n'));
    }
    const event = events.get(nom.toLowerCase());
    if (!event) return interaction.reply({ content: '❌ Cet événement n’existe pas.', ephemeral: true });
    if (action === 'rejoindre') {
      event.participants.add(interaction.user.id);
      return interaction.reply(`✅ Tu participes maintenant à **${event.nom}** !`);
    }
    if (action === 'participants') {
      const list = [...event.participants].map(id => `<@${id}>`).join(', ');
      return interaction.reply(`👥 Participants à **${event.nom}** :\n${list || 'Aucun participant.'}`);
    }
    if (action === 'annuler') {
      events.delete(nom.toLowerCase());
      return interaction.reply(`🗑️ L'événement **${event.nom}** a été annulé.`);
    }
    if (action === 'rappel') {
      return interaction.reply(`🔔 **Rappel : ${event.nom}** aura lieu le **${event.date}** !`);
    }
  }

  if (interaction.commandName === 'game') {
    const jeu = interaction.options.getString('jeu');
    if (!jeu) return interaction.reply('🎮 Utilise `/game <jeu>` pour indiquer le jeu auquel tu veux jouer.');
    return interaction.reply(`🎮 **${interaction.user.username}** cherche des joueurs sur **${jeu}** !`);
  }

  if (interaction.commandName === 'joueurs') {
    const jeu = interaction.options.getString('jeu');
    return interaction.reply(`🎮 **Recherche de joueurs : ${jeu}**\n${interaction.user} cherche des joueurs pour jouer à **${jeu}** !`);
  }
});

client.login(process.env.DISCORD_TOKEN);