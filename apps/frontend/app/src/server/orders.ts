import {
  cancelPublicationOrder,
  cancelPublicationOrderExecution,
  createPublicationEmojisOrder,
  createPublicationEmojisOrderExecution,
  getPaymentCurrencies,
  getPublicationById,
  getPublicationEmojisOrderExecutionById,
  getPublicationOrderById,
  getTelegramAppsByAccount,
  updatePublicationOrder,
  updatePublicationOrderExecution,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';
import type {
  ExecutionUpdateValues,
  OrderFormValues,
  OrderUpdateValues,
} from '../utils/order-form';

const fetchPolicy: FetchPolicy = 'network-only';

/**
 * Orders exist only inside a publication, so the publication is the list
 * filter (`?publication=`, decision A). An unknown or missing publication
 * renders an empty state instead of an error page.
 */
export async function loadOrders(
  params: { publication?: string | null },
  token: string,
) {
  if (!params.publication) {
    return { publicationId: '', publication: null, orders: [] };
  }
  try {
    const publication = await getPublicationById(
      { id: params.publication },
      { token, fetchPolicy },
    );
    return {
      publicationId: publication?.id ?? '',
      publication: publication ?? null,
      orders: publication?.orders ?? [],
    };
  } catch {
    return { publicationId: '', publication: null, orders: [] };
  }
}

export type OrdersData = Awaited<ReturnType<typeof loadOrders>>;

/** Null instead of a thrown GraphQL error, so pages can redirect. */
export async function loadOrder(id: string, token: string) {
  try {
    return (await getPublicationOrderById({ id }, { token, fetchPolicy })) ?? null;
  } catch {
    return null;
  }
}

export async function loadOrderForm(publicationId: string, token: string) {
  if (!publicationId) {
    return null;
  }
  try {
    const [publication, currencies] = await Promise.all([
      getPublicationById({ id: publicationId }, { token, fetchPolicy }),
      getPaymentCurrencies(
        { getPaymentCurrenciesData: {} },
        { token, fetchPolicy },
      ),
    ]);
    if (!publication) {
      return null;
    }
    return { publication, currencies: currencies ?? [] };
  } catch {
    return null;
  }
}

export async function createOrderFromForm(
  values: OrderFormValues,
  token: string,
) {
  const order = await createPublicationEmojisOrder(
    {
      createPublicationEmojisOrderData: {
        publicationId: values.publicationId,
        emoji: { emoji: values.emoji.trim() },
        count: Number(values.count),
        paymentAmountValue: Number(values.paymentAmountValue),
        paymentCurrencyId: values.paymentCurrencyId,
        startDate: values.startDate,
        endDate: values.endDate,
      },
    },
    { token },
  );
  if (!order?.id) {
    throw new Error('Order was not created.');
  }
  return { id: order.id, publicationId: values.publicationId };
}

/**
 * Executions are loaded through the parent order: only emojis orders have
 * them, and the order lookup already returns the execution list.
 */
export async function loadExecutions(orderId: string, token: string) {
  if (!orderId) {
    return { order: null, executions: [] };
  }
  const order = await loadOrder(orderId, token);
  return { order, executions: order?.executions ?? [] };
}

export type ExecutionsData = Awaited<ReturnType<typeof loadExecutions>>;

/** Null instead of a thrown GraphQL error, so pages can redirect. */
export async function loadExecution(id: string, token: string) {
  try {
    return (
      (await getPublicationEmojisOrderExecutionById(
        { id },
        { token, fetchPolicy },
      )) ?? null
    );
  } catch {
    return null;
  }
}

/**
 * The actor is the first Telegram app of the account — the same default the
 * old nested page used. Empty dates make cms-service use the statement time.
 */
export async function createExecution(orderId: string, token: string) {
  const apps =
    (await getTelegramAppsByAccount({ token, fetchPolicy })) ?? [];
  const actorId = apps[0]?.id;
  if (!actorId) {
    throw new Error('Create a Telegram app before adding an execution.');
  }
  const execution = await createPublicationEmojisOrderExecution(
    {
      createPublicationEmojisOrderExecutionData: {
        orderId,
        actor: { platform: 'Telegram', actorId },
        startDate: '',
        endDate: '',
      },
    },
    { token },
  );
  if (!execution?.id) {
    throw new Error('Execution was not created.');
  }
  return { id: execution.id };
}

export async function updateOrderFromForm(
  values: OrderUpdateValues,
  id: string,
  token: string,
) {
  const order = await updatePublicationOrder(
    {
      updatePublicationOrderData: {
        id,
        startDate: values.startDate.trim(),
        endDate: values.endDate.trim(),
      },
    },
    { token },
  );
  if (!order?.id) {
    throw new Error('Order was not updated.');
  }
  return { id: order.id };
}

export async function cancelOrder(id: string, token: string) {
  const order = await cancelPublicationOrder({ id }, { token });
  if (!order?.id) {
    throw new Error('Order was not canceled.');
  }
  return { id: order.id };
}

export async function updateExecutionFromForm(
  values: ExecutionUpdateValues,
  id: string,
  token: string,
) {
  const execution = await updatePublicationOrderExecution(
    {
      updatePublicationOrderExecutionData: {
        id,
        actor: { platform: 'Telegram', actorId: values.actorId.trim() },
        startDate: values.startDate.trim(),
        endDate: values.endDate.trim(),
      },
    },
    { token },
  );
  if (!execution?.id) {
    throw new Error('Execution was not updated.');
  }
  return { id: execution.id };
}

export async function cancelExecution(id: string, token: string) {
  const execution = await cancelPublicationOrderExecution({ id }, { token });
  if (!execution?.id) {
    throw new Error('Execution was not canceled.');
  }
  return { id: execution.id };
}
