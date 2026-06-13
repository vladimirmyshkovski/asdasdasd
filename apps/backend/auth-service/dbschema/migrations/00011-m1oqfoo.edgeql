CREATE MIGRATION m1oqfoolvjnue6jouapqutoeih7y2caoscnguzrhjjdaakx7itud7q
    ONTO m1atgofsuejrwnytrwl5lhaagjrctd53ulftq55ky3vfpe6qhpwzza
{
  CREATE FUNCTION auth::create_accountant_role(organization: auth::Organization) ->  tuple<std::str, array<auth::Permission>> USING (('Accountant', [auth::Permission.BillingView, auth::Permission.BillingDeposit, auth::Permission.BillingWithdraw]));
  CREATE FUNCTION auth::create_admin_role(organization: auth::Organization) ->  tuple<std::str, array<auth::Permission>> USING (('Admin', [auth::Permission.OrgInvite, auth::Permission.OrgRemoveMember, auth::Permission.OrgChangeRoles, auth::Permission.BillingView, auth::Permission.BillingDeposit, auth::Permission.BillingWithdraw, auth::Permission.CmsAppConnect, auth::Permission.CmsAppDisconnect, auth::Permission.CmsPostCreate, auth::Permission.CmsPostDelete, auth::Permission.TaskCreate, auth::Permission.TaskCancel, auth::Permission.TaskModerate]));
  CREATE FUNCTION auth::create_manager_role(organization: auth::Organization) ->  tuple<std::str, array<auth::Permission>> USING (('Manager', [auth::Permission.OrgInvite, auth::Permission.CmsPostCreate, auth::Permission.CmsPostDelete, auth::Permission.TaskCreate, auth::Permission.TaskCancel, auth::Permission.TaskModerate]));
  CREATE FUNCTION auth::create_owner_role(organization: auth::Organization) ->  tuple<std::str, array<auth::Permission>> USING (('Owner', [auth::Permission.Owner]));
};
