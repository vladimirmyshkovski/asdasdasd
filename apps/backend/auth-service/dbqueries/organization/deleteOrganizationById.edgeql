delete auth::TeamMember
filter .team.organization.id = <uuid>$id;

delete auth::Team
filter .organization.id = <uuid>$id;

delete auth::Invitation
filter .organization.id = <uuid>$id;

delete auth::ApiKey
filter .organization.id = <uuid>$id;

delete auth::Member
filter .organization.id = <uuid>$id;

delete auth::CustomRole
filter .organization.id = <uuid>$id;

delete auth::Organization
filter .id = <uuid>$id;
