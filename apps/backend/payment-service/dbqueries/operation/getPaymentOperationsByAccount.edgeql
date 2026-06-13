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
offset <optional int32>$offset
limit <optional int32>$limit
