update MessageContent
filter .id = <uuid>$id
set{
    contentId := <uuid>$contentId,
    text := <str>$text,
    url := <str>$url
}