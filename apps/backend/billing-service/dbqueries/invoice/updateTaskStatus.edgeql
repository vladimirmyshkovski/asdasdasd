update Task
filter .id = <uuid>$id and .isDeleted = false
set {
  status := <TaskStatus>$status,
  error := <optional str>$error,
  resultJson := <optional str>$result_json,
  attempts := <int64>$attempts,
  updatedAt := datetime_of_statement()
}