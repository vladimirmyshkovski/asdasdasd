select auth::Account {
  id,
  email
} filter .identity = global ext::auth::ClientTokenIdentity
limit 1
