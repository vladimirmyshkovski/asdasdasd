select TelegramChannelInfo {
  id,
  blocked,
  hiddenPrehistory,
  antispam,
  participantsHidden,
  about,
  participantsCount,
  adminsCount,
  kickedCount,
  bannedCount,
  onlineCount,
  unreadCount,
  pinnedMsgId,
  linkedChatId,
  photo
} filter .channel.id = <uuid>$channelId
limit 1