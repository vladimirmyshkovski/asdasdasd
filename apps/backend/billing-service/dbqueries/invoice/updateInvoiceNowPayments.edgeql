update PaymentInvoice
filter .id = <uuid>$id and .isDeleted = false
set {
  nowpaymentsInvoiceId := <str>$npInvoiceId,
  nowpaymentsPaymentUrl := <str>$npPaymentUrl,
  updatedAt := datetime_of_statement()
}