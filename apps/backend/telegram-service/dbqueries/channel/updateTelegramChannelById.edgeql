update TelegramChannel
filter .id = <uuid>$id and .app.organizationId = <uuid>$organizationId
set{
  app := (
    select TelegramApp {
      id
    } filter .id = <uuid>$appId
  ),
  username := <str>$username,
  raw := <json>$raw,
  selected := <bool>$selected,
  channelId := <str>$channelId,
  accessHash := <str>$accessHash,
}


