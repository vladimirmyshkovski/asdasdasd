using extension auth;
using extension ai;

module auth {
  global current_account := (
    assert_single((
      select Account
      filter .identity = global ext::auth::ClientTokenIdentity
    ))
  );

	type Account {
    required identity: ext::auth::Identity;
	}
}
