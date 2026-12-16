import { CmsServiceError } from '@kvads/common-module';
import { PublicationActionOrderService } from './order.service';
import { PublicationActionOrderController } from './order.controller';
import {
  PublicationActionOrderServiceErrorCode,
  type UpdatePublicationOrderRequest,
  type CancelPublicationOrderRequest,
  type UpdatePublicationOrderExecutionRequest,
  type CancelPublicationOrderExecutionRequest,
} from '@kvads/proto/target/cms/order/order.pb';

const CURRENT_ORDER = {
  id: 'order-1',
  status: 'Created' as const,
  startDate: '2026-12-12T00:00:00.000Z',
  endDate: '2026-12-13T00:00:00.000Z',
  publication: { id: 'pub-1' },
};

const CURRENT_EXECUTION = {
  id: 'exec-1',
  status: 'Created' as const,
  startDate: '2026-12-12T00:00:00.000Z',
  endDate: '2026-12-13T00:00:00.000Z',
  actor: { platform: 'Telegram' as const, actorId: 'app-1' },
  order: { id: 'order-1' },
  orderId: 'order-1',
};

describe('PublicationActionOrderService update/cancel', () => {
  function build() {
    const database = {
      getPublicationActionOrderById: jest.fn().mockResolvedValue(CURRENT_ORDER),
      updatePublicationOrder: jest.fn().mockResolvedValue({ id: 'order-1' }),
      cancelPublicationOrder: jest.fn().mockResolvedValue({ id: 'order-1' }),
      getPublicationActionOrderExecutionById: jest
        .fn()
        .mockResolvedValue(CURRENT_EXECUTION),
      updatePublicationOrderExecution: jest
        .fn()
        .mockResolvedValue({ id: 'exec-1' }),
      cancelPublicationOrderExecution: jest
        .fn()
        .mockResolvedValue({ id: 'exec-1' }),
    };
    const service = new PublicationActionOrderService(
      database as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );
    return { service, database };
  }

  it('merges a partial date patch with the stored schedule', async () => {
    const { service, database } = build();

    const result = await service.updatePublicationOrder({
      id: 'order-1',
      organizationId: 'org-1',
      endDate: '2026-12-14T00:00:00.000Z',
    } as UpdatePublicationOrderRequest);

    expect(result).toEqual({ id: 'order-1' });
    expect(database.updatePublicationOrder).toHaveBeenCalledWith({
      id: 'order-1',
      organizationId: 'org-1',
      startDate: '2026-12-12T00:00:00.000Z',
      endDate: '2026-12-14T00:00:00.000Z',
    });
  });

  it('rejects an inverted merged date range', async () => {
    const { service, database } = build();

    await expect(
      service.updatePublicationOrder({
        id: 'order-1',
        organizationId: 'org-1',
        startDate: '2026-12-15T00:00:00.000Z',
      } as UpdatePublicationOrderRequest),
    ).rejects.toMatchObject({ code: 'INVALID_START_DATE' });
    expect(database.updatePublicationOrder).not.toHaveBeenCalled();
  });

  it('rejects updating a canceled order', async () => {
    const { service, database } = build();
    database.getPublicationActionOrderById.mockResolvedValue({
      ...CURRENT_ORDER,
      status: 'Canceled',
    });

    await expect(
      service.updatePublicationOrder({
        id: 'order-1',
        organizationId: 'org-1',
        endDate: '2026-12-14T00:00:00.000Z',
      } as UpdatePublicationOrderRequest),
    ).rejects.toMatchObject({ code: 'INVALID_STATUS' });
    expect(database.updatePublicationOrder).not.toHaveBeenCalled();
  });

  it('cancels a pending order', async () => {
    const { service, database } = build();

    const result = await service.cancelPublicationOrder({
      id: 'order-1',
      organizationId: 'org-1',
    } as CancelPublicationOrderRequest);

    expect(result).toEqual({ id: 'order-1', status: 'Canceled' });
    expect(database.cancelPublicationOrder).toHaveBeenCalledWith({
      id: 'order-1',
      organizationId: 'org-1',
    });
  });

  it('rejects canceling a completed order', async () => {
    const { service, database } = build();
    database.getPublicationActionOrderById.mockResolvedValue({
      ...CURRENT_ORDER,
      status: 'Completed',
    });

    await expect(
      service.cancelPublicationOrder({
        id: 'order-1',
        organizationId: 'org-1',
      } as CancelPublicationOrderRequest),
    ).rejects.toMatchObject({ code: 'INVALID_STATUS' });
    expect(database.cancelPublicationOrder).not.toHaveBeenCalled();
  });

  it('treats canceling an already canceled order as success', async () => {
    const { service, database } = build();
    database.getPublicationActionOrderById.mockResolvedValue({
      ...CURRENT_ORDER,
      status: 'Canceled',
    });

    await expect(
      service.cancelPublicationOrder({
        id: 'order-1',
        organizationId: 'org-1',
      } as CancelPublicationOrderRequest),
    ).resolves.toEqual({ id: 'order-1', status: 'Canceled' });
    expect(database.cancelPublicationOrder).not.toHaveBeenCalled();
  });

  it('keeps the stored actor when the execution patch has none', async () => {
    const { service, database } = build();

    const result = await service.updatePublicationOrderExecution({
      id: 'exec-1',
      organizationId: 'org-1',
      startDate: '2026-12-12T01:00:00.000Z',
    } as UpdatePublicationOrderExecutionRequest);

    expect(result).toEqual({ id: 'exec-1' });
    expect(database.updatePublicationOrderExecution).toHaveBeenCalledWith({
      id: 'exec-1',
      organizationId: 'org-1',
      telegramAppId: 'app-1',
      startDate: '2026-12-12T01:00:00.000Z',
      endDate: '2026-12-13T00:00:00.000Z',
    });
  });

  it('updates the execution actor when provided', async () => {
    const { service, database } = build();

    await service.updatePublicationOrderExecution({
      id: 'exec-1',
      organizationId: 'org-1',
      actor: { platform: 'Telegram', actorId: 'app-2' },
    } as UpdatePublicationOrderExecutionRequest);

    expect(database.updatePublicationOrderExecution).toHaveBeenCalledWith(
      expect.objectContaining({ telegramAppId: 'app-2' }),
    );
  });

  it('cancels a pending execution and rejects a completed one', async () => {
    const { service, database } = build();

    await expect(
      service.cancelPublicationOrderExecution({
        id: 'exec-1',
        organizationId: 'org-1',
      } as CancelPublicationOrderExecutionRequest),
    ).resolves.toEqual({ id: 'exec-1', status: 'Canceled' });

    database.getPublicationActionOrderExecutionById.mockResolvedValue({
      ...CURRENT_EXECUTION,
      status: 'Completed',
    });
    await expect(
      service.cancelPublicationOrderExecution({
        id: 'exec-1',
        organizationId: 'org-1',
      } as CancelPublicationOrderExecutionRequest),
    ).rejects.toMatchObject({ code: 'INVALID_STATUS' });
  });

  it('maps errors to proto error responses at the controller boundary', async () => {
    const { service, database } = build();
    const controller = new PublicationActionOrderController(service);

    await expect(
      controller.updatePublicationOrder({
        id: 'order-1',
        organizationId: 'org-1',
        endDate: '2026-12-14T00:00:00.000Z',
      } as UpdatePublicationOrderRequest),
    ).resolves.toEqual({ success: { id: 'order-1' } });

    database.updatePublicationOrder.mockRejectedValue(
      new CmsServiceError({
        code: 'INVALID_START_DATE',
        message: 'bad range',
      }),
    );
    await expect(
      controller.updatePublicationOrder({
        id: 'order-1',
        organizationId: 'org-1',
        endDate: '2026-12-14T00:00:00.000Z',
      } as UpdatePublicationOrderRequest),
    ).resolves.toEqual({
      error: {
        code: PublicationActionOrderServiceErrorCode.PUBLICATION_ACTION_ORDER_INVALID_INPUT,
        message: 'bad range',
      },
    });
  });
});
