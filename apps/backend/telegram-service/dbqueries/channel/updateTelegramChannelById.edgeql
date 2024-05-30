update TelegramChannel
filter .id = <uuid>$id
set{
  account := <uuid>$account,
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


