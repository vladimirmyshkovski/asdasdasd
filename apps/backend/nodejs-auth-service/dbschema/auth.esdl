using extension auth;
using extension ai;

module auth {
  global current_user := (
    assert_single((
      select User
      filter .identity = global ext::auth::ClientTokenIdentity
    ))
  );

	type Account {
    required identity: ext::auth::Identity;
	}
}
