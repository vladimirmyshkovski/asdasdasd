select Account {
    id,
    code,
    verified,
    email,
    password
}
filter Account.user.email = <str>$email
limit 1;