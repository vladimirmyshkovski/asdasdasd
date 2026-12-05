update PaymentInvoice
filter .id = <uuid>$id and .isDeleted = false and .status != PaymentStatus.Paid
set {
  status := PaymentStatus.Paid,
  updatedAt := datetime_of_statement()
}
