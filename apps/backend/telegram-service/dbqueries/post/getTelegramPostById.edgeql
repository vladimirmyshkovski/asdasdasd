select TelegramPost {
  organizationId,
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
filter .id = <uuid>$id and (
  not exists <optional uuid>$organizationId
  or .organizationId = <uuid>$organizationId
)
limit 1
