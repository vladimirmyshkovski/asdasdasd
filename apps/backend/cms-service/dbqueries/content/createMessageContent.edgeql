insert MessageContent {
  content := (( select Content filter .id = <uuid>$contentId )),
  prev := <optional uuid>$prevId,
  text := <optional str>$text,
  url := <optional str>$url
}
