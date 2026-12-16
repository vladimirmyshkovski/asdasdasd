import {
  createPlan,
  deletePlanById,
  getPlansByChannelId,
  getTelegramChannelsByAccount,
  updatePlanById,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import type { PlanFormValues } from '../utils/plan-form';
import { loadPermissions } from './access';

const fetchPolicy: FetchPolicy = 'network-only';

/**
 * One list for every context: the channel is a filter, not a URL segment.
 * An unknown channel falls back to the first one so a stale link never
 * renders an empty screen.
 */
export async function loadPlans(
  params: { channel?: string | null },
  token: string,
) {
  const channels =
    (await getTelegramChannelsByAccount({ token, fetchPolicy })) ?? [];
  const channelId =
    channels.find((channel) => channel.id === params.channel)?.id ??
    channels[0]?.id ??
    '';

  const selected = channels.find((channel) => channel.id === channelId);
  const [plans, permissions] = await Promise.all([
    channelId
      ? getPlansByChannelId({ channelId }, { token, fetchPolicy })
      : Promise.resolve([]),
    loadPermissions(token, selected?.organizationId),
  ]);

  return { channels, channelId, plans: plans ?? [], permissions };
}

export type PlansData = Awaited<ReturnType<typeof loadPlans>>;

/** Empty optional dates are omitted, not sent as an empty string. */
function planInput(values: PlanFormValues) {
  return {
    name: values.name.trim(),
    channelId: values.channelId,
    startDate: values.startDate || undefined,
    endDate: values.endDate || undefined,
  };
}

export async function createPlanFromForm(
  values: PlanFormValues,
  token: string,
) {
  const plan = await createPlan(
    { createPlanData: planInput(values) },
    { token },
  );
  if (!plan?.id) {
    throw new Error('Plan was not created.');
  }
  return { id: plan.id, channelId: values.channelId };
}

export async function updatePlanFromForm(
  id: string,
  values: PlanFormValues,
  token: string,
) {
  const plan = await updatePlanById(
    { updatePlanData: { id, ...planInput(values) } },
    { token },
  );
  if (!plan?.id) {
    throw new Error('Plan was not updated.');
  }
  return { id: plan.id, channelId: values.channelId };
}

export async function deletePlan(id: string, token: string) {
  await deletePlanById({ id }, { token });
}
