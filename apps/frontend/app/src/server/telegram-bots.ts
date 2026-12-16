import {
  createTelegramBot,
  deleteTelegramBot,
  getCurrentAccount,
  getOrganizations,
  getTelegramBotById,
  getTelegramBotsByAccount,
  updateTelegramBot,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import type { BotFormValues } from '../utils/bot-form';
import { permissionsForOrganization } from '../utils/permissions';

const fetchPolicy: FetchPolicy = 'network-only';

/**
 * Bots belong to the session organization (decision A): `?org=` picks
 * another one when the account has more than one. The bot token is
 * write-only and never comes back from GraphQL.
 */
export async function loadBots(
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

  const bots = organizationId
    ? ((await getTelegramBotsByAccount({ organizationId }, { token, fetchPolicy })) ??
      [])
    : [];

  const permissions = permissionsForOrganization(
    account?.memberships,
    organizationId,
  );

  return { organizations, organizationId, bots, permissions };
}

export type BotsData = Awaited<ReturnType<typeof loadBots>>;

/** Null instead of a thrown GraphQL error, so pages can redirect/404. */
export async function loadBot(
  id: string,
  organizationId: string,
  token: string,
) {
  if (!organizationId) return null;
  try {
    return (
      (await getTelegramBotById({ id, organizationId }, { token, fetchPolicy })) ??
      null
    );
  } catch {
    return null;
  }
}

export async function createBotFromForm(
  values: BotFormValues,
  organizationId: string,
  token: string,
) {
  const bot = await createTelegramBot(
    {
      createTelegramBotData: {
        organizationId,
        name: values.name.trim(),
        token: values.token.trim(),
      },
    },
    { token },
  );
  if (!bot?.id) {
    throw new Error('Telegram bot was not created.');
  }
  return { id: bot.id, organizationId };
}

export async function updateBotFromForm(
  id: string,
  values: BotFormValues,
  organizationId: string,
  token: string,
) {
  const bot = await updateTelegramBot(
    {
      updateTelegramBotData: {
        id,
        organizationId,
        name: values.name.trim(),
        token: values.token.trim() || undefined,
      },
    },
    { token },
  );
  if (!bot?.id) {
    throw new Error('Telegram bot was not updated.');
  }
  return { id: bot.id, organizationId };
}

export async function deleteBotById(
  id: string,
  organizationId: string,
  token: string,
) {
  await deleteTelegramBot({ id, organizationId }, { token });
}
