using extension auth;
using extension ai;

module auth {
  global current_user := (
    assert_single((
      select User
      filter .identity = global ext::auth::ClientTokenIdentity
    ))
  );

	type User {
    # required name: str;
    required identity: ext::auth::Identity;
    # required property email -> str { constraint exclusive };
		# required property password -> str;
	}

  # type Account {
  #     required link user -> User;
  #     required property code -> str;
  #     required property verified -> bool {
  #       default := false;
  #     }
  #     required property email := .user.email;
  #     required property password := .user.password;
  # }
}
