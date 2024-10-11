select PaymentOperation {
  id,
  from,
  to,
  amountId := .amount.id,
  amount: {
    id,
    value,
    currency: {
      id,
      name,
      symbol,
      chainId
    }
  },
} filter .from = <uuid>$account or .to = <uuid>$account
and .amount.currency.id = <uuid>$currencyId
offset <optional int32>$offset
limit <optional int32>$limit
