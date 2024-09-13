select PaymentOperation {
  id,
  income,
  account,
  amountId := .amount.id,
  amount: {
    id,
    value,
    currency: {
      id,
      name,
      symbol
    }
  },
} filter .account = <uuid>$account
and .amount.currency.id = <uuid>$currencyId
offset <optional int32>$offset
limit <optional int32>$limit
