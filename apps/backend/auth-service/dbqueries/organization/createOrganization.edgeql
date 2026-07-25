with account := (select auth::Account filter .id = <uuid>$accountId),
org := (
  insert auth::Organization {
    name := <str>$name
  }
),
owner_role := (
  insert auth::CustomRole {
    organization := org,
    name := 'Owner',
    permissions := <array<auth::Permission>>[
      auth::Permission.Owner,
      auth::Permission.OrgInvite, auth::Permission.OrgRemoveMember,
      auth::Permission.OrgChangeRoles,
      auth::Permission.BillingView, auth::Permission.BillingDeposit,
      auth::Permission.BillingWithdraw,
      auth::Permission.CmsAppConnect, auth::Permission.CmsAppDisconnect,
      auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate,
      auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore,
      auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead,
      auth::Permission.CmsPostResend,
      auth::Permission.TaskCreate, auth::Permission.TaskCancel,
      auth::Permission.TaskModerate,
    ]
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