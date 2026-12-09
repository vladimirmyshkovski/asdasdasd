delete auth::TeamMember
filter .member.id = <uuid>$memberId
  and .member.organization.id = <uuid>$orgId
