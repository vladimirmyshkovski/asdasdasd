CREATE MIGRATION m1nuy43wnvyl4fi5kgj7j3ed27zpgelftlni5vtro3pjmzj5p5335a
    ONTO m1y3b4jswaud2gdftcyxfv4l5fryyusovthvevkjq5i5xmtj2kjtnq
{
  ALTER SCALAR TYPE auth::Permission EXTENDING enum<Owner, OrgInvite, OrgRemoveMember, OrgChangeRoles, OrgUpdate, OrgDelete, ApiKeyManage, BillingView, BillingDeposit, BillingWithdraw, CmsAppConnect, CmsAppDisconnect, CmsPostCreate, CmsPostUpdate, CmsPostDelete, CmsPostRestore, CmsPostPublish, CmsPostRead, CmsPostResend, TaskCreate, TaskCancel, TaskModerate, TelegramAppCreate, TelegramAppRead, TelegramAppUpdate, TelegramAppDelete, TelegramChannelCreate, TelegramChannelRead, TelegramChannelUpdate, TelegramChannelDelete, TelegramBotCreate, TelegramBotRead, TelegramBotUpdate, TelegramBotDelete, MediaUpload, MediaRead>;
};
