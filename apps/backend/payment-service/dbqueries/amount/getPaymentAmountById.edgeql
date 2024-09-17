select PaymentAmount {
  id,
  currency: {
    id,
    name,
    symbol
  },
  currencyId := .currency.id,
  value
} filter .id = <uuid>$id;

