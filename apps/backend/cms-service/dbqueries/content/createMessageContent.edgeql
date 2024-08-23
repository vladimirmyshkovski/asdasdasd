insert MessageContent {
  content := (( select Content filter .id = <uuid>$contentId )),
  text := <str>$text,
  url := <str>$url
}
