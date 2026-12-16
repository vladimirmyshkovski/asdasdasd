/**
 * `Owner` is the sentinel for "all permissions" in the auth permission model;
 * every other permission must be listed by name.
 */
export function hasPermission(
  permissions: readonly string[],
  permission: string,
): boolean {
  return permissions.includes('Owner') || permissions.includes(permission);
}

export type OrganizationMembership = {
  organizationId: string;
  permissions: readonly string[];
};

/** Permissions of the chosen organization, or of the first membership. */
export function permissionsForOrganization(
  memberships: readonly OrganizationMembership[] | null | undefined,
  organizationId?: string | null,
): string[] {
  const membership = organizationId
    ? memberships?.find((item) => item.organizationId === organizationId)
    : memberships?.[0];
  return membership ? [...membership.permissions] : [];
}
