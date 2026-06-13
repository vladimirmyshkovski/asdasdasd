update PaymentEvmInvoice
filter .id = <uuid>$id
set {
    transactionHash := <str>$transactionHash
}
