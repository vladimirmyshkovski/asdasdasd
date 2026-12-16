import { getCurrentAccount } from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import { permissionsForOrganization } from '../utils/permissions';

const fetchPolicy: FetchPolicy = 'network-only';

/** Session permissions for `organizationId`, or for the first membership. */
export async function loadPermissions(
  token: string,
  organizationId?: string | null,
): Promise<string[]> {
  const account = await getCurrentAccount({ token, fetchPolicy });
  return permissionsForOrganization(account?.memberships, organizationId);
}
