update MessageContent
filter .id = <uuid>$id
set{
    content := (( select Content filter .id = <uuid>$contentId )),
    text := <str>$text,
    url := <str>$url
}