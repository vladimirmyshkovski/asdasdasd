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
} filter .channel.id = <uuid>$channelId and .channel.app.organizationId = <uuid>$organizationId
limit 1