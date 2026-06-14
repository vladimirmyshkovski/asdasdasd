update auth::Invitation
filter .token = <str>$token
  and not .accepted
  and .expires_at > datetime_current()
set {
  accepted := true
}
