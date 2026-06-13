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
filter .id = <uuid>$id
limit 1
