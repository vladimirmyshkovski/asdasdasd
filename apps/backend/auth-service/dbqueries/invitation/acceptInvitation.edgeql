with
  inv := (
    select auth::Invitation
    filter .token = <str>$token
      and not .accepted
      and .expiresAt > datetime_current()
  )
for i in inv union (
  with
    member := (
      insert auth::Member {
        organization := i.organization,
        account := (select auth::Account filter .id = <uuid>$accountId),
        role := i.role
      }
      unless conflict on ((.organization, .account)) else (
        select auth::Member
        filter .organization = i.organization
          and .account.id = <uuid>$accountId
      )
    ),
    accepted := (update i set { accepted := true })
  select {
    invitationId := accepted.id,
    memberId := member.id
  }
)
