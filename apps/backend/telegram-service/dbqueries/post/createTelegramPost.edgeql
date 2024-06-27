insert TelegramPost {
  channel := assert_single((
    select TelegramChannel filter .id = <uuid>$channel
  )),
  platform := Platform.Telegram,
  url := <str>$url,
  raw := <json>$raw
}
