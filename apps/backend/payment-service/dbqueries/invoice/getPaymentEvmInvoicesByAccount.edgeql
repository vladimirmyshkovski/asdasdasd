select PaymentEvmInvoice {
  id,
  account,
  amount: {
    id,
    value,
    currency: {
      id,
      name,
      symbol
    }
  },
  amountId := .amount.id,
  chainId,
  privateKey,
  address,
  transactionHash,
  payedAt
} filter .account = <uuid>$account
offset <optional int32>$offset
limit <optional int32>$limit
