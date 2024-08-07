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
} filter .account = <uuid>$account
