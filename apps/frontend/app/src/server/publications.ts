import {
  getPlansByChannelId,
  getPublicationsByChannelId,
  getPublicationsByPlanId,
  getTelegramChannelsByAccount,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';

const fetchPolicy: FetchPolicy = 'network-only';
const PAGE = 50;

/**
 * One list for every context: the channel and the plan are filters, not URL
 * segments. Unknown ids fall back to the first channel / "all plans" so a
 * stale link never renders an empty screen.
 */
export async function loadPublications(
  params: { channel?: string | null; plan?: string | null },
  token: string,
) {
  const channels =
    (await getTelegramChannelsByAccount({ token, fetchPolicy })) ?? [];
  const channelId =
    channels.find((channel) => channel.id === params.channel)?.id ??
    channels[0]?.id ??
    '';
  const plans = channelId
    ? ((await getPlansByChannelId({ channelId }, { token, fetchPolicy })) ?? [])
    : [];
  const planId =
    plans.find((plan) => plan.id === params.plan)?.id ?? '';

  let publications: NonNullable<
    Awaited<ReturnType<typeof getPublicationsByChannelId>>
  > = [];
  if (channelId) {
    publications = planId
      ? ((await getPublicationsByPlanId(
          { planId, offset: 0, limit: PAGE },
          { token, fetchPolicy },
        )) ?? [])
      : ((await getPublicationsByChannelId(
          { channelId, offset: 0, limit: PAGE },
          { token, fetchPolicy },
        )) ?? []);
  }

  return { channels, plans, channelId, planId, publications };
}

export type PublicationsData = Awaited<ReturnType<typeof loadPublications>>;
