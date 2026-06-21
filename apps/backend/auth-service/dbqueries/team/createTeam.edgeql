with
  org := (select auth::Organization filter .id = <uuid>$organizationId),
  creator_member := (select auth::Member filter .id = <uuid>$creatorMemberId),

team := (
  insert auth::Team {
    slug := <str>$teamSlug,
    name := <str>$teamName,
    organization := org,
    isPublic := <bool>$isPublic ?? false
  }
),

team_member := (
  insert auth::TeamMember {
    team := team,
    member := creator_member,
    teamRole := auth::TeamRole.Maintainer
  }
)

select team { id, slug, name, organization: { id, name } };
