# Accepting is one statement: the invitation update is the guard, and the
# member is inserted only for the invitation it matched. A plain `with`
# binding cannot be read from DML, but a loop over the DML result can.
with
  accepted := (
    update auth::Invitation
    filter .id = <uuid>$invitationId
      and not .accepted
      and .expiresAt > datetime_current()
    set { accepted := true }
  ),
  member := (
    for a in accepted union (
      insert auth::Member {
        organization := a.organization,
        account := (select auth::Account filter .id = <uuid>$accountId),
        role := a.role
      }
      unless conflict on ((.organization, .account)) else (
        select auth::Member
        filter .organization = a.organization
          and .account.id = <uuid>$accountId
      )
    )
  )
select {
  invitationId := accepted.id,
  memberId := member.id
}
