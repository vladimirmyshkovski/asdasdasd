import { PublicationActionOrderService } from './order.service';

const TREASURY = '11111111-1111-4111-8111-111111111111';
const DATES = {
  startDate: '2026-12-12T00:00:00.000Z',
  endDate: '2026-12-13T00:00:00.000Z',
};

describe('PublicationActionOrderService idempotency', () => {
  function build() {
    const database = {
      createPublicationJoinsOrder: jest
        .fn()
        .mockResolvedValue({ id: 'joins-order' }),
      createPublicationEmojisOrder: jest
        .fn()
        .mockResolvedValue({ id: 'emojis-order' }),
      getPublicationActionOrderByIdempotencyKey: jest
        .fn()
        .mockResolvedValue(null),
      deletePublicationActionOrderById: jest
        .fn()
        .mockResolvedValue({ id: 'joins-order' }),
    };
    const publicationService = {
      getPublicationById: jest
        .fn()
        .mockResolvedValue({ channelId: 'channel-1', postId: 'post-1' }),
    };
    const orderPaymentService = {
      getPaymentAmountById: jest
        .fn()
        .mockResolvedValue({ value: 100, currencyId: 'currency-1' }),
      getBalanceByAccount: jest.fn().mockResolvedValue({ balance: 10_000 }),
      createPaymentAmount: jest.fn().mockResolvedValue({ id: 'amount-1' }),
      createPaymentOperation: jest
        .fn()
        .mockResolvedValue({ id: 'operation-1' }),
    };
    const orderReactionService = {
      getTelegramChannelById: jest.fn().mockResolvedValue({}),
    };
    const orderLifecycleService = {
      createPublicationViewsOrder: jest
        .fn()
        .mockResolvedValue({ id: 'views-order' }),
    };
    const emitter = { emit: jest.fn() };

    const service = new PublicationActionOrderService(
      database as never,
      publicationService as never,
      orderPaymentService as never,
      orderReactionService as never,
      orderLifecycleService as never,
      emitter as never,
    );
    return { service, database, orderPaymentService, orderLifecycleService };
  }

  const joinsRequest = {
    ...DATES,
    organizationId: 'payer-org',
    publicationId: 'pub-1',
    count: 1,
    amountId: 'amount-1',
    idempotencyKey: 'retry-key-1',
  };

  beforeEach(() => {
    process.env.PLATFORM_TREASURY_ACCOUNT_ID = TREASURY;
  });

  afterEach(() => {
    delete process.env.PLATFORM_TREASURY_ACCOUNT_ID;
  });

  it('returns the stored order for a replayed key without charging again', async () => {
    const { service, database, orderPaymentService } = build();
    database.getPublicationActionOrderByIdempotencyKey.mockResolvedValue({
      id: 'existing-order',
    });

    const result = await service.createPublicationJoinsOrder(
      joinsRequest as never,
    );

    expect(result).toEqual({ id: 'existing-order' });
    expect(
      database.getPublicationActionOrderByIdempotencyKey,
    ).toHaveBeenCalledWith({
      idempotencyKey: 'retry-key-1',
      organizationId: 'payer-org',
    });
    expect(orderPaymentService.createPaymentOperation).not.toHaveBeenCalled();
    expect(database.createPublicationJoinsOrder).not.toHaveBeenCalled();
  });

  it('returns the winning order when a concurrent retry loses the insert race', async () => {
    const { service, database, orderPaymentService } = build();
    database.createPublicationJoinsOrder.mockRejectedValue(
      new Error('idempotencyKey violates exclusivity constraint'),
    );
    database.getPublicationActionOrderByIdempotencyKey
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'winner-order' });

    const result = await service.createPublicationJoinsOrder(
      joinsRequest as never,
    );

    expect(result).toEqual({ id: 'winner-order' });
    expect(
      database.getPublicationActionOrderByIdempotencyKey,
    ).toHaveBeenCalledTimes(2);
    expect(orderPaymentService.createPaymentOperation).not.toHaveBeenCalled();
  });

  it('deletes the order row when the charge fails, so a retry is not free', async () => {
    const { service, database, orderPaymentService } = build();
    orderPaymentService.createPaymentOperation.mockRejectedValue(
      new Error('payment down'),
    );

    await expect(
      service.createPublicationJoinsOrder(joinsRequest as never),
    ).rejects.toThrow('payment down');

    expect(database.deletePublicationActionOrderById).toHaveBeenCalledWith({
      id: 'joins-order',
      organizationId: 'payer-org',
    });
  });

  it('keeps the payment error when the rollback itself fails', async () => {
    const { service, database, orderPaymentService } = build();
    orderPaymentService.createPaymentOperation.mockRejectedValue(
      new Error('payment down'),
    );
    database.deletePublicationActionOrderById.mockRejectedValue(
      new Error('delete down'),
    );

    await expect(
      service.createPublicationJoinsOrder(joinsRequest as never),
    ).rejects.toThrow('payment down');
  });

  it('does not look up a key when the caller sends none', async () => {
    const { service, database } = build();

    await service.createPublicationJoinsOrder({
      ...DATES,
      organizationId: 'payer-org',
      publicationId: 'pub-1',
      count: 1,
      amountId: 'amount-1',
    } as never);

    expect(
      database.getPublicationActionOrderByIdempotencyKey,
    ).not.toHaveBeenCalled();
    expect(database.createPublicationJoinsOrder).toHaveBeenCalledWith({
      ...DATES,
      organizationId: 'payer-org',
      publicationId: 'pub-1',
      count: 1,
      amountId: 'amount-1',
    });
  });

  it('replays a views order without creating a second row', async () => {
    const { service, database, orderLifecycleService } = build();
    database.getPublicationActionOrderByIdempotencyKey.mockResolvedValue({
      id: 'existing-views-order',
    });

    const result = await service.createPublicationViewsOrder({
      ...DATES,
      organizationId: 'payer-org',
      publicationId: 'pub-1',
      count: 1,
      amountId: 'amount-1',
      idempotencyKey: 'retry-key-1',
    } as never);

    expect(result).toEqual({ id: 'existing-views-order' });
    expect(
      orderLifecycleService.createPublicationViewsOrder,
    ).not.toHaveBeenCalled();
  });
});
