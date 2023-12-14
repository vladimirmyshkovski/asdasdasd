select TelegramApp {
  id,
  account,
  phone,
  active,
  apiHash,
  apiId,
  password
} filter .account = <uuid>$account
