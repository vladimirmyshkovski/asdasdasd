insert PaymentOperation {
  income := <bool>$income,
  amount := ((
    select PaymentAmount { id } filter .id = <uuid>$amountId
  )),
  account := <uuid>$account
}
