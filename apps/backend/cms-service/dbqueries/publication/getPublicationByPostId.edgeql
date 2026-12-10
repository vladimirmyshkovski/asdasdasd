# Publication that was created for the given telegram post. Used by the
# auto-import to detect that the messages were imported before.
select Publication {
  id,
  postId,
  channelId,
  status,
  autoImported
}
filter .postId = <uuid>$postId and .organizationId = <uuid>$organizationId
limit 1
