update Content
filter .id = <uuid>$contentId and .organizationId = <uuid>$organizationId
set {
  messages += (
    insert MessageContent {
      prev := <optional uuid>$prevId,
      text := <optional str>$text,
      url := <optional str>$url,
      @position := <int64>$position
    }
  )
}
