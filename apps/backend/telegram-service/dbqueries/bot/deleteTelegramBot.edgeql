update TelegramBot
filter .id = <uuid>$id
  and .organizationId = <uuid>$organizationId
  and .isDeleted = false
set {
  isDeleted := <bool>true,
  deletedAt := datetime_of_statement(),
};
