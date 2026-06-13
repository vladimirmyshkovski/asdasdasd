with account := (select auth::Account filter .id = <uuid>$account_id),
org := (
  insert auth::Organization {
    name := <str>$name
  }
),
owner_role := (
  insert auth::CustomRole {
    organization := org,
    name := 'Owner',
    permissions := array_agg(auth::Permission.Owner)
  }
),
member := (
  insert auth::Member {
    organization := org,
    account := account,
    role := owner_role
  }
)
select org { id };