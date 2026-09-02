with
  raw_data := <json>$data,
for item in json_array_unpack(raw_data) union (
  select TelegramChannel {
    username
  } filter .username = <str>item['username'] and .app.organizationId = <uuid>$organizationId
);
