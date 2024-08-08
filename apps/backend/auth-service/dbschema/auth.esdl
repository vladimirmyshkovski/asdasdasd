using extension auth;
using extension ai;

module auth {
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
