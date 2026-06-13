select Task { * }
filter .status = TaskStatus.Pending and .isDeleted = false
order by .createdAt asc
limit 100