import {
  deleteMember,
  getCurrentAccount,
  getMember,
  getOrganizations,
  listMembersByOrgId,
  listRolesByOrgId,
  updateMember,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import { permissionsForOrganization } from '../utils/permissions';

const fetchPolicy: FetchPolicy = 'network-only';

/**
 * The tenant comes from the session (decision A): the account is read from
 * the JWT, its first organization is the default, `?org=` picks another one.
 * Roles ride along because the list shows names and the update form needs the
 * options.
 */
export async function loadMembers(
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

  const [members, roles] = organizationId
    ? await Promise.all([
        listMembersByOrgId({ organizationId }, { token, fetchPolicy }),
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
    members: members ?? [],
    roles: roles ?? [],
    permissions,
  };
}

export type MembersData = Awaited<ReturnType<typeof loadMembers>>;

/** Null instead of a thrown GraphQL error, so pages can redirect/404. */
export async function loadMember(id: string, token: string) {
  try {
    return (await getMember({ id }, { token, fetchPolicy })) ?? null;
  } catch {
    return null;
  }
}

export async function updateMemberRole(
  id: string,
  roleId: string,
  token: string,
) {
  const member = await updateMember({ id, roleId }, { token });
  if (!member?.id) {
    throw new Error('Member was not updated.');
  }
  return member;
}

export async function deleteMemberById(id: string, token: string) {
  await deleteMember({ id }, { token });
}
