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
  transactionHash
} filter .address = <str>$address
