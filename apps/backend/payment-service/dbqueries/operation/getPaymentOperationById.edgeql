select PaymentOperation {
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
  }
} filter .id = <uuid>$id
