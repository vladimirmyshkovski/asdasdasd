insert MessageContent {
  content := (( select Content filter .id = <uuid>$contentId )),
  number := <str>$orderNumber,
  text := <optional str>$text,
  url := <optional str>$url
}
