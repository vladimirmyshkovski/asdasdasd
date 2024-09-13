with
  currency := assert_single((
    select PaymentCurrency {
      name,
      symbol
    } limit 1
  )),
  amount := ((
    insert PaymentAmount {
      value := <int32>$value,
      currency := currency
    }
  ))
insert PaymentEvmInvoice {
  privateKey := <str>$privateKey,
  address := <str>$address,
  account := <uuid>$account,
  amount := amount,
  chainId := <str>$chainId,
  startAt := to_datetime(<optional str>$startDate),
  endAt := to_datetime(<optional str>$endDate)
}
