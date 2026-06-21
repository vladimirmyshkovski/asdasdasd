update auth::Invitation
filter .token = <str>$token
  and not .accepted
  and .expiresAt > datetime_current()
set {
  accepted := true
}
