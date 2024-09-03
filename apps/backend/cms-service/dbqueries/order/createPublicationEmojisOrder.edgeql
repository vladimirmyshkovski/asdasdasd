with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,
  currency := ((
    select (
      insert Currency {
        name := <str>$name,
        symbol := <str>$symbol
      } unless conflict on .symbol else Currency
    ) {
      id,
      name,
      symbol
    }
  )),
  price := ((
    insert Amount {
      value := <int32>$amount,
      currency := currency,
    }
  ))
insert PublicationEmojisOrder {
  publication := (( select Publication filter .id = <uuid>$publicationId )),
  emoji := ((
    insert PublicationEmoji {
      emoji := <str>$emoji,
    } unless conflict on .emoji
      else (
        select PublicationEmoji filter .emoji = <str>$emoji
      )
  )),
  count := <int32>$count,
  price := price,
  startAt := to_datetime(startDate) if len(startDate) > 5
    else datetime_of_statement(),
  endAt := to_datetime(endDate) if len(endDate) > 5
    else datetime_of_statement(),
}
