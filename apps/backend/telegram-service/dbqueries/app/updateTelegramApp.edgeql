update TelegramApp
filter .id = <uuid>$id
  and .organizationId = <uuid>$organizationId
  and .isDeleted = false
set {
  phone := <str>$phone,
  apiId := <str>$apiId,
  apiHash := <str>$apiHash,
  password := <str>$password,
  sessionString := <str>$sessionString,
  active := <bool>$active,
}
