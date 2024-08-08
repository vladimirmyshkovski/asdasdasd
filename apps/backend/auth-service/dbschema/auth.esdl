using extension auth;
using extension ai;

module auth {
  global current_account := (
    assert_single((
      select Account {
        id,
        email
      } filter .identity = global ext::auth::ClientTokenIdentity
    ))
  );

	type Account {
    required identity: ext::auth::Identity;
    email := assert_single((
      select ext::auth::EmailPasswordFactor {
        id,
        email
      } filter .identity = global ext::auth::ClientTokenIdentity
    )).email
	}
}
