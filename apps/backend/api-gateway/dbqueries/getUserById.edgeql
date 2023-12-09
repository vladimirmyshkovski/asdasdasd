select Account {
    id,
    code,
    verified,
    email,
    password
}
filter .id = <uuid>$id