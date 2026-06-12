select TransactionLedger { * }
filter .organizationId = <uuid>$organization_id
order by .createdAt desc
limit <int64>$limit