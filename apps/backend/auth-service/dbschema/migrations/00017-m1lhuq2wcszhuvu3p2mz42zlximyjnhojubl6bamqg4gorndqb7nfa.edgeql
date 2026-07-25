CREATE MIGRATION m16pbno2nx6cgf736utzbnbmztsrcs4vyazv5xkwmqctyaduf7awea
    ONTO m1725azhqse23szknf6kw73szysycr5y4bqh4ocujuok2zcemuosrq
{
  ALTER SCALAR TYPE auth::Permission
    EXTENDING enum<
      Owner,
      OrgInvite, OrgRemoveMember, OrgChangeRoles,
      BillingView, BillingDeposit, BillingWithdraw,
      CmsAppConnect, CmsAppDisconnect,
      CmsPostCreate, CmsPostUpdate, CmsPostDelete, CmsPostRestore, CmsPostPublish,
      CmsPostRead, CmsPostResend,
      TaskCreate, TaskCancel, TaskModerate
    >;

  ALTER FUNCTION auth::create_admin_role(organization: auth::Organization) USING ((
    'Admin',
    [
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
  ));

  ALTER FUNCTION auth::create_manager_role(organization: auth::Organization) USING ((
    'Manager',
    [
      auth::Permission.OrgInvite,
      auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate,
      auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore,
      auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead,
      auth::Permission.TaskCreate, auth::Permission.TaskCancel,
      auth::Permission.TaskModerate,
    ]
  ));

  ALTER FUNCTION auth::create_accountant_role(organization: auth::Organization) USING ((
    'Accountant',
    [
      auth::Permission.BillingView, auth::Permission.BillingDeposit,
      auth::Permission.BillingWithdraw,
    ]
  ));

  UPDATE auth::CustomRole
    FILTER .name = 'Owner'
    SET {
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
    };

  UPDATE auth::CustomRole
    FILTER .name = 'Admin'
    SET {
      permissions := <array<auth::Permission>>[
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
    };

  UPDATE auth::CustomRole
    FILTER .name = 'Manager'
    SET {
      permissions := <array<auth::Permission>>[
        auth::Permission.OrgInvite,
        auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate,
        auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore,
        auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead,
        auth::Permission.TaskCreate, auth::Permission.TaskCancel,
        auth::Permission.TaskModerate,
      ]
    };
};