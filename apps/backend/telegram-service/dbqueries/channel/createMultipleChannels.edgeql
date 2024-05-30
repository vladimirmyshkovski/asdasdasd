with
  raw_data := <json>$data,
for channel in json_array_unpack(raw_data) union (
  insert TelegramChannel {
    app := assert_single((
      select TelegramApp {
        id
      } filter .id = <uuid>channel['appId']
    )),
    account := <uuid>channel['account'],
    username := <str>channel['username'],
    raw := <json>channel['raw'],
    channelId := <str>channel['channelId'],
    accessHash := <str>channel['accessHash']
  }
);
