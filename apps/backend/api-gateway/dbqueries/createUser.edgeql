with user := (
    insert User {
        email := <str>$email,
        password := <str>$password
    }
)
insert Account {
    user := user,
    code := <str>$code
}
