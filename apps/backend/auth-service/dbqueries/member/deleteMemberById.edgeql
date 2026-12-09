with target := (select auth::Member
                filter .id = <uuid>$memberId
                  and .organization.id = <uuid>$orgId
                limit 1)
delete auth::Member
filter .id = target.id
