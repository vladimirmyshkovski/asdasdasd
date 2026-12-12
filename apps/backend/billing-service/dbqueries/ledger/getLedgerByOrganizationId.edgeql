select TransactionLedger { * }
filter .organizationId = <uuid>$organizationId
order by .createdAt desc
limit <int64>$limit