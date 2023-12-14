select TelegramApp {
  id
}
filter .account = <uuid>$account and .apiId = <int64>$apiId and .apiHash = <str>$apiHash
limit 1;
