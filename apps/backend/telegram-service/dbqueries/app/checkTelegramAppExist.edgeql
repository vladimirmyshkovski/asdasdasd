select TelegramApp {
  id
}
filter .organizationId = <uuid>$organizationId and .apiId = <str>$apiId and .apiHash = <str>$apiHash
limit 1;
