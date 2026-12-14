select (
  update auth::Member
  filter .id = <uuid>$memberId
    and .organization.id = <uuid>$orgId
    and exists (
      select auth::CustomRole
      filter .id = <uuid>$roleId
        and .organization.id = <uuid>$orgId
    )
  set {
    role := (select auth::CustomRole
             filter .id = <uuid>$roleId
               and .organization.id = <uuid>$orgId)
  }
) {
  id,
  account: { id, email },
  organization: { id },
  role: { id, name },
  joinedAt
}
