update TelegramChannel
filter .id = <uuid>$id
set{
  account := <uuid>$account,
  username := <str>$username,
  raw := <json>$raw,
  selected := <bool>$selected,
  channelId := <int64>$channelId,
  accessHash := <str>$accessHash,
}