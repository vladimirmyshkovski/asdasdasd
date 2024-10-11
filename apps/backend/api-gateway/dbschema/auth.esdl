module auth {
	type User {
		required property email -> str {
		  constraint exclusive 
		};
		required property password -> str;
	}

  type Account {
      required link user -> User;
      required property code -> str;
      required property verified -> bool {
        default := false;
      }
      required property email := .user.email;
      required property password := .user.password;
  }
}
