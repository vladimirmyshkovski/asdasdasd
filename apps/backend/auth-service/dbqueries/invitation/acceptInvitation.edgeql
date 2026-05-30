with
  account := (select auth::Account filter .id = <uuid>$account_id),
  updated := (
    update auth::Invitation
    filter .token = <str>$token
      and not .accepted
      and .expires_at > datetime_current()
    set {
      accepted := true
    }
  ),
  member := (
    insert auth::Member {
      organization := updated.organization,
      account := account,
      role := updated.role
    }
  )
select member { id };
