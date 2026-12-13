select Publication {
  id,
  plan: {
    id
  },
  postId,
  channelId,
  content: {
    id
  },
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
  status,
  orders: {
    __type__: { name },
    id,
    status,
    count,
    amountId,
    executions: {
      id,
      status
    } offset <optional int32>$executionsOffset limit <optional int32>$executionsLimit,
    completed,
    totalExecutionsCount,
    archivedExecutionsCount,
    createdExecutionsCount,
    processedExecutionsCount,
    completedExecutionsCount,
    canceledExecutionsCount,
  } offset <optional int32>$ordersOffset limit <optional int32>$ordersLimit,
  totalOrdersCount,
  archivedOrdersCount,
  createdOrdersCount,
  processedOrdersCount,
  completedOrdersCount,
  canceledOrdersCount
}
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
