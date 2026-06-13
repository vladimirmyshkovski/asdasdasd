insert PaymentAmount {
  currency := (select PaymentCurrency filter .id = <uuid>$currencyId),
  value := <int32>$value
}
