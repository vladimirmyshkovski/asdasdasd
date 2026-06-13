insert TelegramPost {
  channel := assert_single((
    select TelegramChannel filter .id = <uuid>$channel
  )),
  platform := Platform.Telegram,
  url := <str>$url,
  groupedId := <optional str>$groupedId,
  raw := <json>$raw
}
