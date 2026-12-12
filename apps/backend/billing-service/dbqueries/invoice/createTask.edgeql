insert Task {
  organizationId := <uuid>$organizationId,
  taskType := <str>$taskType,
  status := TaskStatus.Pending,
  escrowAmountCents := <int64>$escrowAmountCents,
  resourceType := <ResourceType>$resourceType,
  executorId := <uuid>$executorId,
  platformFeeCents := <int64>$platformFeeCents,
  attempts := 0
}