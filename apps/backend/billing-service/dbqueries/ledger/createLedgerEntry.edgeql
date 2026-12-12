insert TransactionLedger {
  organizationId := <uuid>$organizationId,
  taskId := <uuid>$taskId,
  transactionType := <TransactionType>$transactionType,
  amountCents := <int64>$amountCents,
  resourceType := <ResourceType>$resourceType,
  status := <TransactionStatus>$status,
  currentBalanceCents := <int64>$currentBalanceCents,
  executorId := <optional uuid>$executorId,
  description := <optional str>$description
}