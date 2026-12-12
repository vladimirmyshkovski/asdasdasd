import { PublicationActionOrderService } from './order.service';

const TREASURY = '11111111-1111-4111-8111-111111111111';
const DATES = {
  startDate: '2026-12-12T00:00:00.000Z',
  endDate: '2026-12-13T00:00:00.000Z',
};

describe('PublicationActionOrderService payment routing', () => {
  function build() {
    const database = {
      createPublicationJoinsOrder: jest
        .fn()
        .mockResolvedValue({ id: 'joins-order' }),
      createPublicationEmojisOrder: jest
        .fn()
        .mockResolvedValue({ id: 'emojis-order' }),
      createPublicationEmojisOrderExecution: jest
        .fn()
        .mockResolvedValue({ id: 'emojis-execution' }),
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
      getTelegramAppById: jest
        .fn()
        .mockResolvedValue({ organizationId: 'app-owner' }),
      sendReaction: jest.fn().mockResolvedValue(undefined),
      addResender: jest.fn(),
    };
    const orderLifecycleService = {
      getPublicationEmojisOrderById: jest.fn().mockResolvedValue({
        amountId: 'amount-1',
        publicationId: 'pub-1',
        emoji: { emoji: '👍' },
      }),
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
    return { service, orderPaymentService };
  }

  const originalTreasury = process.env.PLATFORM_TREASURY_ACCOUNT_ID;

  beforeEach(() => {
    process.env.PLATFORM_TREASURY_ACCOUNT_ID = TREASURY;
  });

  afterEach(() => {
    if (originalTreasury === undefined) {
      delete process.env.PLATFORM_TREASURY_ACCOUNT_ID;
    } else {
      process.env.PLATFORM_TREASURY_ACCOUNT_ID = originalTreasury;
    }
  });

  it('credits the treasury for a joins order instead of looping back', async () => {
    const { service, orderPaymentService } = build();

    await service.createPublicationJoinsOrder({
      ...DATES,
      organizationId: 'payer-org',
      publicationId: 'pub-1',
      count: 1,
      amountId: 'amount-1',
    } as never);

    expect(orderPaymentService.createPaymentOperation).toHaveBeenCalledWith({
      amountId: 'amount-1',
      from: 'payer-org',
      to: TREASURY,
    });
  });

  it('credits the treasury for an emojis order instead of looping back', async () => {
    const { service, orderPaymentService } = build();

    await service.createPublicationEmojisOrder({
      ...DATES,
      organizationId: 'payer-org',
      publicationId: 'pub-1',
      count: 1,
      amountId: 'amount-1',
    } as never);

    expect(orderPaymentService.createPaymentOperation).toHaveBeenCalledWith({
      amountId: 'amount-1',
      from: 'payer-org',
      to: TREASURY,
    });
  });

  it('pays the app owner once when an emojis order executes', async () => {
    const { service, orderPaymentService } = build();

    await service.createPublicationEmojisOrderExecution({
      ...DATES,
      organizationId: 'payer-org',
      orderId: 'emojis-order',
      telegramAppId: 'app-1',
    } as never);

    expect(orderPaymentService.createPaymentOperation).toHaveBeenCalledTimes(1);
    expect(orderPaymentService.createPaymentOperation).toHaveBeenCalledWith({
      amountId: 'amount-1',
      from: 'payer-org',
      to: 'app-owner',
    });
  });

  it('refuses to charge when the treasury is not configured', async () => {
    delete process.env.PLATFORM_TREASURY_ACCOUNT_ID;
    const { service, orderPaymentService } = build();

    await expect(
      service.createPublicationJoinsOrder({
        ...DATES,
        organizationId: 'payer-org',
        publicationId: 'pub-1',
        count: 1,
        amountId: 'amount-1',
      } as never),
    ).rejects.toThrow('PLATFORM_TREASURY_ACCOUNT_ID is not set');
    expect(orderPaymentService.createPaymentOperation).not.toHaveBeenCalled();
  });
});
