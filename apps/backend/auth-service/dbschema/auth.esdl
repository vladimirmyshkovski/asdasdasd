using extension auth;
using extension ai;

module auth {
	# Атомарные права. Owner — sentinel-значение "все права"
	scalar type Permission extending enum<
		Owner,
		OrgInvite, OrgRemoveMember, OrgChangeRoles, OrgUpdate, OrgDelete, ApiKeyManage,
		BillingView, BillingDeposit, BillingWithdraw,
		CmsAppConnect, CmsAppDisconnect,
		CmsPostCreate, CmsPostUpdate, CmsPostDelete, CmsPostRestore, CmsPostPublish,
		CmsPostRead, CmsPostResend,
		TaskCreate, TaskCancel, TaskModerate,
		TelegramAppCreate, TelegramAppRead, TelegramAppUpdate, TelegramAppDelete,
		TelegramChannelCreate, TelegramChannelRead, TelegramChannelUpdate, TelegramChannelDelete,
		TelegramBotCreate, TelegramBotRead, TelegramBotUpdate, TelegramBotDelete,
		MediaUpload, MediaRead
	>;

	scalar type TeamRole extending enum<Maintainer, Contributor, Viewer>;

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
		required property createdAt -> datetime {
			default := datetime_current();
		};
		required property isDeleted -> bool {
			default := false;
		};
		property deletedAt -> datetime;

		multi link custom_roles := .<organization[is CustomRole];
		multi link members := .<organization[is Member];
		multi link invitations := .<organization[is Invitation];
		multi link teams := .<organization[is Team];
	}

	type Team {
		required property slug -> str;
		required property name -> str;
		required link organization -> Organization;
		required property isPublic -> bool { default := false };
		multi link members := .<team[is TeamMember];

		constraint exclusive on ((.organization, .slug));
	}

	type TeamMember {
		required link team -> Team;
		required link member -> Member;
		required property teamRole -> TeamRole;
		required property joinedAt -> datetime { default := datetime_current(); };

		constraint exclusive on ((.team, .member));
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
		required property joinedAt -> datetime {
			default := datetime_current();
		};

		constraint exclusive on ((.organization, .account));
	}

	type Invitation {
		required property email -> str;
		required link organization -> Organization;
		required link role -> CustomRole;
		required property token -> str { constraint exclusive; };
		required property expiresAt -> datetime;
		required property accepted -> bool { default := false; };
	}

	type ApiKey {
		required link organization -> Organization;
		required property keyHash -> str;
		required property keyPrefix -> str;
		required property name -> str;
		required property isActive -> bool { default := true; };
		required property createdAt -> datetime { default := datetime_current(); };
		required link createdBy -> Account;

		constraint exclusive on (.keyHash);
		constraint exclusive on ((.organization, .name));
	}

	function create_owner_role(organization: Organization) -> tuple<str, array<Permission>>
		using (('Owner', [Permission.Owner]));

	function create_admin_role(organization: Organization) -> tuple<str, array<Permission>>
		using (('Admin', [
			Permission.OrgInvite, Permission.OrgRemoveMember, Permission.OrgChangeRoles,
			Permission.OrgUpdate, Permission.OrgDelete, Permission.ApiKeyManage,
			Permission.BillingView, Permission.BillingDeposit, Permission.BillingWithdraw,
			Permission.CmsAppConnect, Permission.CmsAppDisconnect,
			Permission.CmsPostCreate, Permission.CmsPostUpdate, Permission.CmsPostDelete,
			Permission.CmsPostRestore, Permission.CmsPostPublish,
			Permission.CmsPostRead, Permission.CmsPostResend,
			Permission.TaskCreate, Permission.TaskCancel, Permission.TaskModerate,
			Permission.TelegramAppCreate, Permission.TelegramAppRead,
			Permission.TelegramAppUpdate, Permission.TelegramAppDelete,
			Permission.TelegramChannelCreate, Permission.TelegramChannelRead,
			Permission.TelegramChannelUpdate, Permission.TelegramChannelDelete,
			Permission.TelegramBotCreate, Permission.TelegramBotRead,
			Permission.TelegramBotUpdate, Permission.TelegramBotDelete,
			Permission.MediaUpload, Permission.MediaRead,
		]));

	function create_manager_role(organization: Organization) -> tuple<str, array<Permission>>
		using (('Manager', [
			Permission.OrgInvite,
			Permission.CmsPostCreate, Permission.CmsPostUpdate, Permission.CmsPostDelete,
			Permission.CmsPostRestore, Permission.CmsPostPublish, Permission.CmsPostRead,
			Permission.TaskCreate, Permission.TaskCancel, Permission.TaskModerate,
			Permission.TelegramAppRead, Permission.TelegramChannelRead,
			Permission.TelegramChannelCreate, Permission.TelegramChannelUpdate,
			Permission.TelegramBotRead,
			Permission.MediaUpload, Permission.MediaRead,
		]));

	function create_accountant_role(organization: Organization) -> tuple<str, array<Permission>>
		using (('Accountant', [
			Permission.BillingView, Permission.BillingDeposit, Permission.BillingWithdraw,
		]));

	scalar type AuditAction extending enum<
		OrganizationCreate,
		OrganizationUpdate,
		OrganizationDelete,
		MemberInvite,
		MemberJoin,
		MemberRemove,
		MemberRoleChange,
		InvitationCreate,
		InvitationAccept,
		InvitationRevoke,
		ApiKeyCreate,
		ApiKeyRevoke
	>;

	type AuditLogEntry {
		required link actor -> Account {
			on target delete allow;
		};
		required property action -> AuditAction;
		required property resourceType -> str {
			constraint max_len_value(64);
		};
		required property resourceId -> uuid;
		link organization -> Organization {
			on target delete allow;
		};
		property metadata -> json;
		required property createdAt -> datetime {
			default := std::datetime_current();
		};

		index on ((.organization, .createdAt));
		index on ((.actor, .createdAt));
	}
}
