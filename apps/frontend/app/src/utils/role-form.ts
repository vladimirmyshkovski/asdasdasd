/**
 * Mirrors the `Permission` enum in the api-gateway
 * (`apps/backend/api-gateway/src/auth/auth.interfaces.ts`); the custom role
 * `permissions` property is `array<Permission>` in the auth-service schema.
 */
export const PERMISSIONS = [
  'Owner',
  'OrgInvite',
  'OrgRemoveMember',
  'OrgChangeRoles',
  'BillingView',
  'BillingDeposit',
  'BillingWithdraw',
  'CmsAppConnect',
  'CmsAppDisconnect',
  'CmsPostCreate',
  'CmsPostUpdate',
  'CmsPostDelete',
  'CmsPostRestore',
  'CmsPostPublish',
  'CmsPostRead',
  'CmsPostResend',
  'TaskCreate',
  'TaskCancel',
  'TaskModerate',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export type RoleFormValues = { name: string; permissions: string[] };
export type RoleFormErrors = {
  name?: string;
  permissions?: string;
  form?: string;
};

export function validateRole(values: RoleFormValues): RoleFormErrors {
  const errors: RoleFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Enter a role name.';
  } else if (name.length > 64) {
    errors.name = 'Use 64 characters or fewer.';
  }

  const unknown = values.permissions.filter(
    (permission) => !(PERMISSIONS as readonly string[]).includes(permission),
  );
  if (unknown.length > 0) {
    errors.permissions = `Unknown permission: ${unknown.join(', ')}.`;
  }

  return errors;
}
