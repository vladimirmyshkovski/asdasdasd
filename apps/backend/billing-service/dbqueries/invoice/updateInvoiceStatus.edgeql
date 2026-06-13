update PaymentInvoice
filter .id = <uuid>$id and .isDeleted = false
set {
  status := <PaymentStatus>$status,
  updatedAt := datetime_of_statement()
}