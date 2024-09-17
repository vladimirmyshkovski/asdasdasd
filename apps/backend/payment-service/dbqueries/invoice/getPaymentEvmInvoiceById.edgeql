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
  address,
  privateKey,
  transactionHash,
  payedAt
} filter .id = <uuid>$id
