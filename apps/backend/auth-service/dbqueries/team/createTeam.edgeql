with
  org := (select auth::Organization filter .id = <uuid>$organization_id),
  creator_member := (select auth::Member filter .id = <uuid>$creator_member_id),

team := (
  insert auth::Team {
    slug := <str>$team_slug,
    name := <str>$team_name,
    organization := org,
    is_public := <bool>$is_public ?? false
  }
),

team_member := (
  insert auth::TeamMember {
    team := team,
    member := creator_member,
    team_role := auth::TeamRole.Maintainer
  }
)

select team { id, slug, name, organization: { id, name } };
