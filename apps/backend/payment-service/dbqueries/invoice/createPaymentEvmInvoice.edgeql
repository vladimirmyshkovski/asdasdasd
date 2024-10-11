insert PaymentEvmInvoice {
  privateKey := <str>$privateKey,
  address := <str>$address,
  account := <uuid>$account,
  amount := ((
    select PaymentAmount filter .id = <uuid>$amountId
  )),
  transactionHash := <str>$transactionHash,
  startAt := to_datetime(<optional str>$startDate),
  endAt := to_datetime(<optional str>$endDate)
}
