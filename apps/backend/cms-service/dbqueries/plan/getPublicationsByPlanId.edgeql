select Plan {
  publications: {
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
      id,
      status,
      count,
      executions: {
        id,
        status
      } offset <optional int32>$executionsOffset
      limit <optional int32>$executionsLimit,
      completed,
      totalExecutionsCount,
      archivedExecutionsCount,
      createdExecutionsCount,
      processedExecutionsCount,
      completedExecutionsCount,
      canceledExecutionsCount
    } offset <optional int32>$ordersOffset
    limit <optional int32>$ordersLimit,
    totalOrdersCount,
    archivedOrdersCount,
    createdOrdersCount,
    processedOrdersCount,
    completedOrdersCount,
    canceledOrdersCount
  }
  offset <optional int32>$offset
  limit <optional int32>$limit
}
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
