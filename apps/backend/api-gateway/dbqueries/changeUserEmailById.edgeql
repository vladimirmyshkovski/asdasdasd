with account := (
    select Account {
        user: {
            id
        }
    }
    filter .id = <uuid>$id
)
update User
filter .id = account.user.id
set {
    email := <str>$email
};