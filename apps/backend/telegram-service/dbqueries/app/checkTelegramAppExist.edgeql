select TelegramApp {
  id
}
filter .organizationId = <uuid>$account and .apiId = <str>$apiId and .apiHash = <str>$apiHash
limit 1;
