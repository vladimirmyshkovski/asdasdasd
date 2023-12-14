select TelegramBot {
  id,
  account,
} filter .account = <uuid>$account
