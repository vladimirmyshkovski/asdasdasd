select PaymentEvmBill {
  id,
  account,
  amount: {
    value,
    currency: {
      name,
      symbol
    }
  },
  chainId,
  planId := .plan.id,
  plan: {
    id,
    name,
    duration
  }
} filter .plan.id = <uuid>$id
offset <optional int32>$offset
limit <optional int32>$limit
