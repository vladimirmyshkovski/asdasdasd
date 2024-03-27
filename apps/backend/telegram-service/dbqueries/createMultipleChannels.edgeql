with
  raw_data := <json>$data,
for channel in json_array_unpack(raw_data) union (
  insert TelegramChannel {
    account := <uuid>channel['account'],
    username := <str>channel['username'],
    raw := <json>channel['raw'],
    channelId := <int64>channel['channelId'],
    accessHash := <str>channel['accessHash']
  }
);
