select count (TelegramPost)
filter TelegramPost.channel.id = <uuid>$channelId
  and TelegramPost.organizationId = <uuid>$organizationId
