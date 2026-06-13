update PaymentInvoice
filter .id = <uuid>$id and .isDeleted = false
set {
  nowpaymentsInvoiceId := <str>$np_invoice_id,
  nowpaymentsPaymentUrl := <str>$np_payment_url,
  updatedAt := datetime_of_statement()
}