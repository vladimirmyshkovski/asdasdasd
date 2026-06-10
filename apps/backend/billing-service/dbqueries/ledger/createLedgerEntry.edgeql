insert TransactionLedger {
  organizationId := <uuid>$organization_id,
  taskId := <uuid>$task_id,
  transactionType := <TransactionType>$transaction_type,
  amountCents := <int64>$amount_cents,
  resourceType := <ResourceType>$resource_type,
  status := <TransactionStatus>$status,
  currentBalanceCents := <int64>$current_balance_cents,
  executorId := <optional uuid>$executor_id,
  description := <optional str>$description
}