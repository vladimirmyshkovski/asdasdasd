select count (TelegramPost)
filter TelegramPost.channel.id = <uuid>$channelId
