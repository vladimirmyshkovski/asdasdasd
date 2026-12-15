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
