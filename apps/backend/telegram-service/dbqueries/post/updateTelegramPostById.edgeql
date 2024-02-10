update TelegramPost
filter .id = <uuid>$id
set{
  channel := <uuid>$channel,
  url := <str>$url
}
