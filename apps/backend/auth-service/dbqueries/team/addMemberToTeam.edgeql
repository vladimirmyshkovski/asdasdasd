with
  team := (select auth::Team filter .id = <uuid>$teamId),
  member := (select auth::Member filter .id = <uuid>$memberId),

  # Validate member belongs to same organization as team
  _ := assert(
    member.organization.id = team.organization.id,
    message := 'Member must belong to the same organization as the team'
  ),

  # Check if already a member
  existing := assert(
    not exists (select auth::TeamMember filter .team = team and .member = member),
    message := 'Member is already in the team'
  )

insert auth::TeamMember {
  team := team,
  member := member,
  teamRole := <auth::TeamRole>$teamRole
};
