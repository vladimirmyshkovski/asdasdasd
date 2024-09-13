select PaymentAmount {
  id,
  currency: {
    id,
    name,
    symbol
  },
  value
} filter .id = <uuid>$id;

