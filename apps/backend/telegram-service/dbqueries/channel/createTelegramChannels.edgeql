with
  raw_data := <json>$data,
for item in json_array_unpack(raw_data) union (
  insert TelegramChannel {
    app := assert_single((
      select TelegramApp {
        id
      } filter .id = <uuid>item['appId']
    )),
    account := <uuid>$account,
    username := <str>item['username'],
    raw := <json>item['raw'],
    selected := <bool>item['selected'],
    channelId := <str>item['channelId'],
    accessHash := <str>item['accessHash'],
    }
);
