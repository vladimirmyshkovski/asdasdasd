select (
  update TelegramBot
  filter .id = <uuid>$id
    and .organizationId = <uuid>$organizationId
    and .isDeleted = false
  set {
    # Empty name/token keep the stored values.
    name := <str>$name if <str>$name != '' else .name,
    token := <str>$token if <str>$token != '' else .token,
  }
) {
  id,
};
