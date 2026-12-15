select auth::Account {
  id,
  email,
  memberships: {
    organization: {
      id,
      name,
    },
    role: {
      id,
      name,
      permissions,
    },
  },
} filter .identity = global ext::auth::ClientTokenIdentity
limit 1
