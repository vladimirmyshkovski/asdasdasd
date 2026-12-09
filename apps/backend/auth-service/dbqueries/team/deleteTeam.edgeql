with target := (select auth::Team
                filter .id = <uuid>$id
                  and .organization.id = <uuid>$organizationId
                limit 1)
delete auth::Team
filter .id = target.id
