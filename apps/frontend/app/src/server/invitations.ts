import {
  createInvitation,
  getCurrentAccount,
  getInvitation,
  getOrganizations,
  listInvitationsByOrgId,
  listRolesByOrgId,
  revokeInvitation,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import { permissionsForOrganization } from '../utils/permissions';
import type { InvitationFormValues } from '../utils/invitation-form';

const fetchPolicy: FetchPolicy = 'network-only';

/**
 * `listInvitationsByOrgId` returns pending invitations only (the auth-service
 * defaults the `accepted` filter to false), so this is the "waiting for an
 * answer" list; accepted ones stay reachable by id.
 */
export async function loadInvitations(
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

  const [invitations, roles] = organizationId
    ? await Promise.all([
        listInvitationsByOrgId({ organizationId }, { token, fetchPolicy }),
        listRolesByOrgId({ organizationId }, { token, fetchPolicy }),
      ])
    : [[], []];

  const permissions = permissionsForOrganization(
    account?.memberships,
    organizationId,
  );

  return {
    organizations,
    organizationId,
    invitations: invitations ?? [],
    roles: roles ?? [],
    permissions,
  };
}

export type InvitationsData = Awaited<ReturnType<typeof loadInvitations>>;

export async function loadInvitation(id: string, token: string) {
  try {
    return (await getInvitation({ id }, { token, fetchPolicy })) ?? null;
  } catch {
    return null;
  }
}

export async function createInvitationFromForm(
  values: InvitationFormValues,
  organizationId: string,
  token: string,
) {
  const invitation = await createInvitation(
    {
      createInvitationData: {
        email: values.email.trim(),
        organizationId,
        roleId: values.roleId,
      },
    },
    { token },
  );
  if (!invitation?.id) {
    throw new Error('Invitation was not created.');
  }
  return { id: invitation.id, token: invitation.token };
}

export async function revokeInvitationById(id: string, token: string) {
  await revokeInvitation({ id }, { token });
}
