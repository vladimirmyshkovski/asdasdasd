select PaymentInvoice { * }
filter .organizationId = <uuid>$organizationId and .isDeleted = false
order by .createdAt desc
limit <int64>$limit