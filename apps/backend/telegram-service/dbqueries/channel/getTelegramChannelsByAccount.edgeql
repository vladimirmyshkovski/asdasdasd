select TelegramBot {
  id,
  account,
  name,
} filter .account = <uuid>$account
