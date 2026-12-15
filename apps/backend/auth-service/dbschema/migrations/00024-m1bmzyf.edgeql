CREATE MIGRATION m1bmzyfmjs2s55lzjibheib45uekgu5zwvj74mslpzlrxg4a6lpf3a
    ONTO m1ox7zavdglziqvobp7heophybgph5r54nvgqco3yhsg5c67ury6wa
{
  ALTER SCALAR TYPE auth::Permission EXTENDING enum<Owner, OrgInvite, OrgRemoveMember, OrgChangeRoles, OrgUpdate, OrgDelete, ApiKeyManage, BillingView, BillingDeposit, BillingWithdraw, CmsAppConnect, CmsAppDisconnect, CmsPostCreate, CmsPostUpdate, CmsPostDelete, CmsPostRestore, CmsPostPublish, CmsPostRead, CmsPostResend, TaskCreate, TaskCancel, TaskModerate, TelegramAppCreate, TelegramAppRead, TelegramAppUpdate, TelegramAppDelete, TelegramChannelCreate, TelegramChannelRead, TelegramChannelUpdate, TelegramChannelDelete, TelegramBotCreate, TelegramBotRead, TelegramBotUpdate, TelegramBotDelete>;
};
