select PaymentInvoice { * }
filter .organizationId = <uuid>$organization_id and .isDeleted = false
order by .createdAt desc
limit <int64>$limit