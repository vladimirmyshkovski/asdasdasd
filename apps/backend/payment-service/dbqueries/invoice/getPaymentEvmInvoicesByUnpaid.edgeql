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
  payedAt,
  transactionHash,
  createdDate := to_str(.createdAt),
  updatedDate := to_str(.updatedAt),
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
} filter .payedAt < <datetime>datetime_of_statement() - <duration>"30 minutes" and .transactionHash != ""
offset <optional int32>$offset
limit <optional int32>$limit
