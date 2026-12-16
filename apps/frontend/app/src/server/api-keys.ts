import {
  createApiKey,
  getCurrentAccount,
  getOrganizations,
  listApiKeys,
  revokeApiKey,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import { permissionsForOrganization } from '../utils/permissions';

const fetchPolicy: FetchPolicy = 'network-only';

/**
 * Keys belong to the session organization (decision A); `?org=` picks another
 * one when the account has more than one.
 */
export async function loadApiKeys(
  params: { org?: string | null },
  token: string,
) {
  const account = await getCurrentAccount({ token, fetchPolicy });
  const organizations = account?.id
    ? ((await getOrganizations({ accountId: account.id }, { token, fetchPolicy })) ??
      [])
    : [];
  const organizationId =
    organizations.find((org) => org.id === params.org)?.id ??
    organizations[0]?.id ??
    '';

  const keys = organizationId
    ? ((await listApiKeys({ organizationId }, { token, fetchPolicy })) ?? [])
    : [];

  const permissions = permissionsForOrganization(
    account?.memberships,
    organizationId,
  );

  return { organizations, organizationId, keys, permissions };
}

export type ApiKeysData = Awaited<ReturnType<typeof loadApiKeys>>;

/** The plaintext key exists only in this response; the caller shows it once. */
export async function createApiKeyFromForm(
  name: string,
  organizationId: string,
  token: string,
) {
  const created = await createApiKey(
    { input: { name: name.trim(), organizationId } },
    { token },
  );
  if (!created?.id) {
    throw new Error('API key was not created.');
  }
  return created;
}

export async function revokeApiKeyById(
  id: string,
  organizationId: string,
  token: string,
) {
  await revokeApiKey({ id, organizationId }, { token });
}
