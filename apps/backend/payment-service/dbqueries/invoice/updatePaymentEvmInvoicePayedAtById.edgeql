update PaymentEvmInvoice
filter .id = <uuid>$id
set {
    payedAt := <datetime>datetime_of_statement(),
}

