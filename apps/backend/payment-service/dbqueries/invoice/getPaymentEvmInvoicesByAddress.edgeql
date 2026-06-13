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
  privateKey,
  address,
  transactionHash,
  payedAt,
  createdDate := to_str(.createdAt),
  updatedDate := to_str(.updatedAt),
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
} filter .address = <str>$address
offset <optional int32>$offset
limit <optional int32>$limit
