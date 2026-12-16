import {
  createContent,
  createPublication,
  deletePublicationById,
  getPlanById,
  getPlansByChannelId,
  getPublicationsByChannelId,
  getPublicationsByPlanId,
  getTelegramChannelsByAccount,
  updatePublicationById,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import type { PublicationFormValues } from '../utils/publication-form';
import { loadPermissions } from './access';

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

  const selected = channels.find((channel) => channel.id === channelId);
  const permissions = await loadPermissions(token, selected?.organizationId);

  return { channels, plans, channelId, planId, publications, permissions };
}

export type PublicationsData = Awaited<ReturnType<typeof loadPublications>>;

/**
 * A publication edit is a new CMS content row; the publication points at the
 * latest one, which keeps the version history intact.
 */
async function createContentForPlan(
  values: PublicationFormValues,
  planId: string,
  token: string,
) {
  const plan = await getPlanById({ id: planId }, { token, fetchPolicy });
  if (!plan) {
    throw new Error('Plan not found.');
  }
  const channelId = plan.channel?.id ?? '';
  if (!channelId) {
    throw new Error('The plan has no channel.');
  }
  const raw = JSON.stringify({
    appId: plan.channel?.app?.id ?? '',
    message: values.text,
    files: [{ text: values.text }],
    channelId,
  });

  const content = await createContent(
    { createContentData: { raw, versionId: '1' } },
    { token },
  );
  const contentId = content?.id;
  if (!contentId) {
    throw new Error('Content was not created.');
  }
  return { contentId, channelId };
}

export async function createPublicationFromForm(
  values: PublicationFormValues,
  planId: string,
  token: string,
) {
  const { contentId, channelId } = await createContentForPlan(
    values,
    planId,
    token,
  );

  const publication = await createPublication(
    {
      createPublicationData: {
        planId,
        contentId,
        channelId,
        startDate: values.startDate,
        endDate: values.endDate,
      },
    },
    { token },
  );
  if (!publication?.id) {
    throw new Error('Publication was not created.');
  }

  return { id: publication.id, channelId, planId };
}

export async function updatePublicationFromForm(
  values: PublicationFormValues,
  publication: { id: string; planId: string },
  token: string,
) {
  const { contentId, channelId } = await createContentForPlan(
    values,
    publication.planId,
    token,
  );

  const updated = await updatePublicationById(
    {
      updatePublicationData: {
        id: publication.id,
        planId: publication.planId,
        contentId,
        channelId,
        startDate: values.startDate,
        endDate: values.endDate,
      },
    },
    { token },
  );
  if (!updated?.id) {
    throw new Error('Publication was not updated.');
  }

  return { id: updated.id, channelId, planId: publication.planId };
}

export async function deletePublication(id: string, token: string) {
  await deletePublicationById({ id }, { token });
}
