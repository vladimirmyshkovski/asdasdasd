with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,
  expireDate := <optional str>$expireDate,
insert PublicationViewsOrder {
  publication := (( select Publication filter .id = <uuid>$publicationId and .organizationId = <uuid>$organizationId )),
  count := <int32>$count,
  amountId := <uuid>$amountId,
  idempotencyKey := <optional str>$idempotencyKey,
  startAt := to_datetime(startDate) if len(startDate) > 5
    else datetime_of_statement(),
  endAt := to_datetime(endDate) if len(endDate) > 5
    else datetime_of_statement(),
  expireAt := to_datetime(expireDate)
}
