select TelegramPost {
  channel: { 
    id 
  },
  channelId := .channel.id,
  messages: {
    id,
    messageContentId,
    tgId
  },
  url,
  raw,
  groupedId,
}
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
limit 1
