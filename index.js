const { Client, GatewayIntentBits, EmbedBuilder, ActivityType } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const sentUsers = new Set();

// إعدادات القنوات
const GAME_LOG_CHANNEL = '1486366474716057682'; // قناة What Playing
const CHAT_CHANNEL = '1398336021019496599';     // قناة الشات العام

client.on('ready', () => {
  console.log(`✅ ${client.user.tag} متصل وجاهز!`);
});

// 1. نظام إشعارات الألعاب
client.on('presenceUpdate', async (oldPresence, newPresence) => {
  if (!newPresence || !newPresence.user || newPresence.user.bot) return;

  const activity = newPresence.activities.find(a => a.type === ActivityType.Playing);

  if (activity && !sentUsers.has(newPresence.user.id)) {
    sentUsers.add(newPresence.user.id);

    const channel = client.channels.cache.get(GAME_LOG_CHANNEL);
    if (channel) {
      const embed = new EmbedBuilder()
        .setAuthor({ name: newPresence.user.username, iconURL: newPresence.user.displayAvatarURL() })
        .setTitle(`🎮 بدأ يلعب الآن`)
        .setDescription(`**${activity.name}**\n💬 إذا تحتاج مساعدة ادخل الشات!`)
        .setThumbnail(newPresence.user.displayAvatarURL())
        .setColor('#00ffcc')
        .setTimestamp();

      channel.send({ embeds: [embed] }).catch(() => null);
    }
  }

  if (!activity && sentUsers.has(newPresence.user.id)) {
    sentUsers.delete(newPresence.user.id);
  }
});

// 2. نظام إشعارات الفويس
client.on('voiceStateUpdate', (oldState, newState) => {
  if (!oldState.channelId && newState.channelId) {
    const channel = client.channels.cache.get(CHAT_CHANNEL);

    if (channel) {
      const voiceEmbed = new EmbedBuilder()
        .setAuthor({ name: newState.member.user.username, iconURL: newState.member.user.displayAvatarURL() })
        .setDescription(`🎙️ انضم إلى القناة الصوتية: **${newState.channel.name}**`)
        .setColor('#5865F2')
        .setTimestamp();

      channel.send({ 
        content: `**${newState.member.user.username}**`, 
        embeds: [voiceEmbed] 
      }).catch(err => console.log("خطأ في إرسال الفويس:", err));
    }
  }
});

client.login(process.env.TOKEN);