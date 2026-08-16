const { Client, GatewayIntentBits, Events } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

client.once(Events.ClientReady, readyClient => {
  console.log(`Connecté en tant que ${readyClient.user.tag}`);
  readyClient.user.setActivity('Le QG', { type: 0 });
});

client.on(Events.GuildMemberAdd, async member => {
  const channel = member.guild.systemChannel;
  if (channel) {
    channel.send(`Bienvenue ${member} sur **${member.guild.name}** !`).catch(() => {});
  }
});

client.login(process.env.DISCORD_TOKEN);