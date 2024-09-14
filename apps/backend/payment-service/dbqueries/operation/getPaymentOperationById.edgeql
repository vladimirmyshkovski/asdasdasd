select PaymentOperation {
  income,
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
  account
} filter .id = <uuid>$id
