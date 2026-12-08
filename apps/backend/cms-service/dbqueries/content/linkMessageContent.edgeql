update Content
filter .id = <uuid>$contentId
set {
  messages += (
    select detached MessageContent { @position := <int64>$position }
    filter .id = <uuid>$messageId
  )
}
