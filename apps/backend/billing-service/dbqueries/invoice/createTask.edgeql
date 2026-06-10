insert Task {
  organizationId := <uuid>$organization_id,
  taskType := <str>$task_type,
  status := TaskStatus.Pending,
  escrowAmountCents := <int64>$escrow_amount_cents,
  resourceType := <ResourceType>$resource_type,
  executorId := <uuid>$executor_id,
  platformFeeCents := <int64>$platform_fee_cents,
  attempts := 0
}