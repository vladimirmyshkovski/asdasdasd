using extension auth;
using extension ai;

module auth {
	# Атомарные права. Owner — sentinel-значение "все права"
	scalar type Permission extending enum<
		Owner,
		OrgInvite, OrgRemoveMember, OrgChangeRoles,
		BillingView, BillingDeposit, BillingWithdraw,
		CmsAppConnect, CmsAppDisconnect, CmsPostCreate, CmsPostDelete,
		TaskCreate, TaskCancel, TaskModerate
	>;

	type Account {
		required identity: ext::auth::Identity;
		email := assert_single((
			select ext::auth::EmailPasswordFactor {
				id,
				email
			} filter .identity.id = Account.identity.id
		)).email;

		multi link memberships := .<account[is Member];
	}

	type Organization {
		required property name -> str;
		required property created_at -> datetime {
			default := datetime_current();
		};

		multi link custom_roles := .<organization[is CustomRole];
		multi link members := .<organization[is Member];
		multi link invitations := .<organization[is Invitation];
	}

	type CustomRole {
		required link organization -> Organization;
		required property name -> str;
		required property permissions -> array<Permission>;

		constraint exclusive on ((.organization, .name));
	}

	type Member {
		required link organization -> Organization;
		required link account -> Account;
		required link role -> CustomRole;
		required property joined_at -> datetime {
			default := datetime_current();
		};

		constraint exclusive on ((.organization, .account));
	}

	type Invitation {
		required property email -> str;
		required link organization -> Organization;
		required link role -> CustomRole;
		required property token -> str { constraint exclusive; };
		required property expires_at -> datetime;
		required property accepted -> bool { default := false; };
	}
}
