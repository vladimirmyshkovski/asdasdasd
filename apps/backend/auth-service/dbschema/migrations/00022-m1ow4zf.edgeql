CREATE MIGRATION m1ow4zfu7lq6soif2g5mcistycobxqwydekyemubeo3asbmz3xrxia
    ONTO m17d7cng6bmo5ondjzcfgukc2ifw77dhoi5bmgbhbo6g5k4rwmns2q
{
  ALTER SCALAR TYPE auth::Permission EXTENDING enum<Owner, OrgInvite, OrgRemoveMember, OrgChangeRoles, OrgUpdate, OrgDelete, ApiKeyManage, BillingView, BillingDeposit, BillingWithdraw, CmsAppConnect, CmsAppDisconnect, CmsPostCreate, CmsPostUpdate, CmsPostDelete, CmsPostRestore, CmsPostPublish, CmsPostRead, CmsPostResend, TaskCreate, TaskCancel, TaskModerate, TelegramAppCreate, TelegramAppRead, TelegramAppUpdate, TelegramAppDelete, TelegramChannelCreate, TelegramChannelRead, TelegramChannelUpdate, TelegramChannelDelete>;
};
