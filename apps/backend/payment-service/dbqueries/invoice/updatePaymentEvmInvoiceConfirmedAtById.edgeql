update PaymentEvmInvoice
filter .id = <uuid>$id
set {
    confirmedAt := <datetime>datetime_of_statement(),
}
