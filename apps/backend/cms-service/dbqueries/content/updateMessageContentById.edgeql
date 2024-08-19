update MessageContent
filter .id = <uuid>$id
set{
    text := <str>$text,
    url := <str>$url
}