select TelegramApp {
	id
}
filter .organizationId = <uuid>$organizationId
offset <optional int32>$offset
limit <optional int32>$limit