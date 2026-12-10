# Posts of a channel that contain at least one of the given telegram message
# ids. Used to detect that a group of messages was imported before.
select TelegramPost {
  id,
  groupedId,
  messages: {
    id,
    tgId
  }
}
filter .channel.id = <uuid>$channelId
  and .organizationId = <uuid>$organizationId
  and exists (
    select .messages filter .tgId in array_unpack(<array<str>>$tgIds)
  )
