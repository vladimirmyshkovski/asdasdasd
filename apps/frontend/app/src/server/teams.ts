import {
  createTeam,
  deleteTeam,
  getCurrentAccount,
  getOrganizations,
  getTeamById,
  getTeamsByOrgId,
  updateTeam,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import { permissionsForOrganization } from '../utils/permissions';
import type { TeamFormValues } from '../utils/team-form';

const fetchPolicy: FetchPolicy = 'network-only';

/**
 * The tenant comes from the session (decision A): the account is read from
 * the JWT, its first organization is the default, `?org=` picks another one.
 * Teams are only loaded once an organization is known.
 */
export async function loadTeams(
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

  const teams = organizationId
    ? ((await getTeamsByOrgId({ organizationId }, { token, fetchPolicy })) ?? [])
    : [];

  const permissions = permissionsForOrganization(
    account?.memberships,
    organizationId,
  );

  return { organizations, organizationId, teams, permissions };
}

export type TeamsData = Awaited<ReturnType<typeof loadTeams>>;

/** Null instead of a thrown GraphQL error, so pages can redirect/404. */
export async function loadTeam(id: string, token: string) {
  try {
    return (await getTeamById({ id }, { token, fetchPolicy })) ?? null;
  } catch {
    return null;
  }
}

function teamInput(values: TeamFormValues) {
  return {
    name: values.name.trim(),
    slug: values.slug.trim() || undefined,
    isPublic: values.isPublic,
  };
}

export async function createTeamFromForm(
  values: TeamFormValues,
  organizationId: string,
  token: string,
) {
  const team = await createTeam(
    { createTeamData: { ...teamInput(values), organizationId } },
    { token },
  );
  if (!team?.id) {
    throw new Error('Team was not created.');
  }
  return { id: team.id, organizationId };
}

export async function updateTeamFromForm(
  id: string,
  values: TeamFormValues,
  token: string,
) {
  const team = await updateTeam(
    { updateTeamData: { id, ...teamInput(values) } },
    { token },
  );
  if (!team?.id) {
    throw new Error('Team was not updated.');
  }
  return { id: team.id };
}

export async function deleteTeamById(id: string, token: string) {
  await deleteTeam({ id }, { token });
}
