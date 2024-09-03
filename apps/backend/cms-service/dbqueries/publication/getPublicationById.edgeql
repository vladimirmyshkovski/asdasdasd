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
    id,
    status,
    count,
    price: {
      value,
      currency: {
        name,
        symbol,
      }
    },
    executions: {
      id,
      telegramAppId,
      status
    } offset <optional int32>$executionsOffset limit <optional int32>$executionsLimit,
    completed,
    totalExecutionsCount,
    archivedExecutionsCount,
    createdExecutionsCount,
    processedExecutionsCount,
    completedExecutionsCount,
    canceledExecutionsCount,
    processedExecutionsAmount,
  } offset <optional int32>$ordersOffset limit <optional int32>$ordersLimit,
  totalOrdersCount,
  archivedOrdersCount,
  createdOrdersCount,
  processedOrdersCount,
  completedOrdersCount,
  canceledOrdersCount
}
filter .id = <uuid>$id
