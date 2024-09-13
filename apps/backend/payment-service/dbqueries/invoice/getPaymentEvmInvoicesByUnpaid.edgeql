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
  payedAt,
  transactionHash
} filter .payedAt < <datetime>datetime_of_statement() - <duration>"30 minutes" and .transactionHash != ""
offset <optional int32>$offset
limit <optional int32>$limit
