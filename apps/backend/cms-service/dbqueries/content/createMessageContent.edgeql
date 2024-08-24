insert MessageContent {
  content := (( select Content filter .id = <uuid>$contentId )),
  text := <optional str>$text,
  url := <optional str>$url
}
