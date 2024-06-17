select TelegramApp {
  id
}
filter .account = <uuid>$account and .apiId = <str>$apiId and .apiHash = <str>$apiHash
limit 1;
