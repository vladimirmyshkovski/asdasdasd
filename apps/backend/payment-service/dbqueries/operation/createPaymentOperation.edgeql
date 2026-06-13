insert PaymentOperation {
  amount := ((
    select PaymentAmount { id } filter .id = <uuid>$amountId
  )),
  from := <uuid>$from,
  to := <uuid>$to
}
