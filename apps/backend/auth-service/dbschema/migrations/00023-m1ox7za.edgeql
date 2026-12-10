CREATE MIGRATION m1ox7zavdglziqvobp7heophybgph5r54nvgqco3yhsg5c67ury6wa
    ONTO m1ow4zfu7lq6soif2g5mcistycobxqwydekyemubeo3asbmz3xrxia
{
  ALTER FUNCTION auth::create_admin_role(organization: auth::Organization) USING ((
    'Admin',
    [
      auth::Permission.OrgInvite, auth::Permission.OrgRemoveMember,
      auth::Permission.OrgChangeRoles, auth::Permission.OrgUpdate,
      auth::Permission.OrgDelete, auth::Permission.ApiKeyManage,
      auth::Permission.BillingView, auth::Permission.BillingDeposit,
      auth::Permission.BillingWithdraw,
      auth::Permission.CmsAppConnect, auth::Permission.CmsAppDisconnect,
      auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate,
      auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore,
      auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead,
      auth::Permission.CmsPostResend,
      auth::Permission.TaskCreate, auth::Permission.TaskCancel,
      auth::Permission.TaskModerate,
      auth::Permission.TelegramAppCreate, auth::Permission.TelegramAppRead,
      auth::Permission.TelegramAppUpdate, auth::Permission.TelegramAppDelete,
      auth::Permission.TelegramChannelCreate, auth::Permission.TelegramChannelRead,
      auth::Permission.TelegramChannelUpdate, auth::Permission.TelegramChannelDelete,
    ]
  ));

  # Backfill existing orgs: the role functions only run at org bootstrap.
  UPDATE auth::CustomRole
    FILTER .name = 'Owner'
    SET {
      permissions := <array<auth::Permission>>[
        auth::Permission.Owner,
        auth::Permission.OrgInvite, auth::Permission.OrgRemoveMember,
        auth::Permission.OrgChangeRoles, auth::Permission.OrgUpdate,
        auth::Permission.OrgDelete, auth::Permission.ApiKeyManage,
        auth::Permission.BillingView, auth::Permission.BillingDeposit,
        auth::Permission.BillingWithdraw,
        auth::Permission.CmsAppConnect, auth::Permission.CmsAppDisconnect,
        auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate,
        auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore,
        auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead,
        auth::Permission.CmsPostResend,
        auth::Permission.TaskCreate, auth::Permission.TaskCancel,
        auth::Permission.TaskModerate,
        auth::Permission.TelegramAppCreate, auth::Permission.TelegramAppRead,
        auth::Permission.TelegramAppUpdate, auth::Permission.TelegramAppDelete,
        auth::Permission.TelegramChannelCreate, auth::Permission.TelegramChannelRead,
        auth::Permission.TelegramChannelUpdate, auth::Permission.TelegramChannelDelete,
      ]
    };

  UPDATE auth::CustomRole
    FILTER .name = 'Admin'
    SET {
      permissions := <array<auth::Permission>>[
        auth::Permission.OrgInvite, auth::Permission.OrgRemoveMember,
        auth::Permission.OrgChangeRoles, auth::Permission.OrgUpdate,
        auth::Permission.OrgDelete, auth::Permission.ApiKeyManage,
        auth::Permission.BillingView, auth::Permission.BillingDeposit,
        auth::Permission.BillingWithdraw,
        auth::Permission.CmsAppConnect, auth::Permission.CmsAppDisconnect,
        auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate,
        auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore,
        auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead,
        auth::Permission.CmsPostResend,
        auth::Permission.TaskCreate, auth::Permission.TaskCancel,
        auth::Permission.TaskModerate,
        auth::Permission.TelegramAppCreate, auth::Permission.TelegramAppRead,
        auth::Permission.TelegramAppUpdate, auth::Permission.TelegramAppDelete,
        auth::Permission.TelegramChannelCreate, auth::Permission.TelegramChannelRead,
        auth::Permission.TelegramChannelUpdate, auth::Permission.TelegramChannelDelete,
      ]
    };
};
