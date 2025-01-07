insert TelegramChannelInfo {
  channel := (
    select TelegramChannel {
      id
    } filter .id = <uuid>$channelId
  ),
  blocked := <bool>$blocked,
  hiddenPrehistory := <bool>$hiddenPrehistory,
  antispam := <bool>$antispam,
  participantsHidden := <bool>$participantsHidden,
  about := <str>$about,
  participantsCount := <str>$participantsCount,
  adminsCount := <str>$adminsCount,
  kickedCount := <str>$kickedCount,
  bannedCount := <str>$bannedCount,
  onlineCount := <str>$onlineCount,
  unreadCount := <str>$unreadCount,
  pinnedMsgId := <optional str>$pinnedMsgId,
  linkedChatId := <optional str>$linkedChatId,
  photo := <optional str>$photo
}