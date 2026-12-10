update Content
filter .id = <uuid>$contentId and .organizationId = <uuid>$organizationId
set {
  messages += (
    select detached MessageContent { @position := <int64>$position }
    filter .id = <uuid>$messageId
  )
}
