update MessageContent
filter .id = <uuid>$id
set{
    content := (( select Content filter .id = <uuid>$contentId )),
    text := <optional str>$text,
    url := <optional str>$url
}