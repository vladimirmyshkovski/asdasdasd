select PaymentCurrency {
  name,
  symbol,
  chainId
} filter .id = <uuid>$id

