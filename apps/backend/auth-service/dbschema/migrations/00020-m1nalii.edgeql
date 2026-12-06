CREATE MIGRATION m1naliiwjeerq6n3qqcywfw4lrmrxr3e3u2rogavrg4xxi6xnkrt7a
    ONTO m1ztmejbuqjpgf6uiicbvmgyyx53dpcvnin5rnta2ofpcg5bjfpfga
{
  ALTER SCALAR TYPE auth::Permission EXTENDING enum<Owner, OrgInvite, OrgRemoveMember, OrgChangeRoles, BillingView, BillingDeposit, BillingWithdraw, CmsAppConnect, CmsAppDisconnect, CmsPostCreate, CmsPostUpdate, CmsPostDelete, CmsPostRestore, CmsPostPublish, CmsPostRead, CmsPostResend, TaskCreate, TaskCancel, TaskModerate, TelegramAppCreate, TelegramAppRead, TelegramAppUpdate, TelegramAppDelete, TelegramChannelCreate, TelegramChannelRead, TelegramChannelUpdate, TelegramChannelDelete>;
};
