import {
  createRole,
  deleteRole,
  getCurrentAccount,
  getOrganizations,
  getRole,
  listRolesByOrgId,
  updateRole,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import { permissionsForOrganization } from '../utils/permissions';
import type { RoleFormValues } from '../utils/role-form';

const fetchPolicy: FetchPolicy = 'network-only';

export async function loadRoles(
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

  const roles = organizationId
    ? ((await listRolesByOrgId({ organizationId }, { token, fetchPolicy })) ?? [])
    : [];

  const permissions = permissionsForOrganization(
    account?.memberships,
    organizationId,
  );

  return { organizations, organizationId, roles, permissions };
}

export type RolesData = Awaited<ReturnType<typeof loadRoles>>;

export async function loadRole(id: string, token: string) {
  try {
    return (await getRole({ id }, { token, fetchPolicy })) ?? null;
  } catch {
    return null;
  }
}

export async function createRoleFromForm(
  values: RoleFormValues,
  organizationId: string,
  token: string,
) {
  const role = await createRole(
    {
      createRoleData: {
        name: values.name.trim(),
        organizationId,
        permissions: values.permissions,
      },
    },
    { token },
  );
  if (!role?.id) {
    throw new Error('Role was not created.');
  }
  return { id: role.id, organizationId };
}

export async function updateRoleFromForm(
  id: string,
  values: RoleFormValues,
  token: string,
) {
  const role = await updateRole(
    {
      updateRoleData: {
        id,
        name: values.name.trim(),
        permissions: values.permissions,
      },
    },
    { token },
  );
  if (!role?.id) {
    throw new Error('Role was not updated.');
  }
  return { id: role.id };
}

export async function deleteRoleById(id: string, token: string) {
  await deleteRole({ id }, { token });
}
