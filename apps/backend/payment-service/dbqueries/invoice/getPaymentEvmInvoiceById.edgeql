select PaymentEvmInvoice {
  id,
  account,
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
  amountId := .amount.id,
  address,
  privateKey,
  transactionHash,
  payedAt,
  createdDate := to_str(.createdAt),
  updatedDate := to_str(.updatedAt),
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
} filter .id = <uuid>$id
