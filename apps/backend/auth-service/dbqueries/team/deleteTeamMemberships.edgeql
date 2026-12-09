delete auth::TeamMember
filter .team.id = <uuid>$id
  and .team.organization.id = <uuid>$organizationId
