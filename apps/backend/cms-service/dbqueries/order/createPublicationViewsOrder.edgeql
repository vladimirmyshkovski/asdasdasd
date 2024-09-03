with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,

insert PublicationViewsOrder {
  publication := (( select Publication filter .id = <uuid>$publicationId )),
  count := <int32>$count,
  price := (( select Amount filter .id = <uuid>$priceId )),
  startAt := to_datetime(startDate) if len(startDate) > 5
    else datetime_of_statement(),
  endAt := to_datetime(endDate) if len(endDate) > 5
    else datetime_of_statement(),
}
