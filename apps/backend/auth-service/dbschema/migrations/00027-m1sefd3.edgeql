CREATE MIGRATION m1sefd3odomf6jas5abjinq7x2iruzx4ll7sy7qv6k2hzduhe5mgma
    ONTO m1nuy43wnvyl4fi5kgj7j3ed27zpgelftlni5vtro3pjmzj5p5335a
{
  ALTER FUNCTION auth::create_admin_role(organization: auth::Organization) USING (('Admin', [auth::Permission.OrgInvite, auth::Permission.OrgRemoveMember, auth::Permission.OrgChangeRoles, auth::Permission.OrgUpdate, auth::Permission.OrgDelete, auth::Permission.ApiKeyManage, auth::Permission.BillingView, auth::Permission.BillingDeposit, auth::Permission.BillingWithdraw, auth::Permission.CmsAppConnect, auth::Permission.CmsAppDisconnect, auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate, auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore, auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead, auth::Permission.CmsPostResend, auth::Permission.TaskCreate, auth::Permission.TaskCancel, auth::Permission.TaskModerate, auth::Permission.TelegramAppCreate, auth::Permission.TelegramAppRead, auth::Permission.TelegramAppUpdate, auth::Permission.TelegramAppDelete, auth::Permission.TelegramChannelCreate, auth::Permission.TelegramChannelRead, auth::Permission.TelegramChannelUpdate, auth::Permission.TelegramChannelDelete, auth::Permission.TelegramBotCreate, auth::Permission.TelegramBotRead, auth::Permission.TelegramBotUpdate, auth::Permission.TelegramBotDelete, auth::Permission.MediaUpload, auth::Permission.MediaRead]));
  ALTER FUNCTION auth::create_manager_role(organization: auth::Organization) USING (('Manager', [auth::Permission.OrgInvite, auth::Permission.CmsPostCreate, auth::Permission.CmsPostUpdate, auth::Permission.CmsPostDelete, auth::Permission.CmsPostRestore, auth::Permission.CmsPostPublish, auth::Permission.CmsPostRead, auth::Permission.TaskCreate, auth::Permission.TaskCancel, auth::Permission.TaskModerate, auth::Permission.TelegramAppRead, auth::Permission.TelegramChannelRead, auth::Permission.TelegramChannelCreate, auth::Permission.TelegramChannelUpdate, auth::Permission.TelegramBotRead, auth::Permission.MediaUpload, auth::Permission.MediaRead]));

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
        auth::Permission.TelegramBotCreate, auth::Permission.TelegramBotRead,
        auth::Permission.TelegramBotUpdate, auth::Permission.TelegramBotDelete,
        auth::Permission.MediaUpload, auth::Permission.MediaRead,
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
        auth::Permission.TelegramBotCreate, auth::Permission.TelegramBotRead,
        auth::Permission.TelegramBotUpdate, auth::Permission.TelegramBotDelete,
        auth::Permission.MediaUpload, auth::Permission.MediaRead,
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
        auth::Permission.TelegramAppRead, auth::Permission.TelegramChannelRead,
        auth::Permission.TelegramChannelCreate, auth::Permission.TelegramChannelUpdate,
        auth::Permission.TelegramBotRead,
        auth::Permission.MediaUpload, auth::Permission.MediaRead,
      ]
    };
};
