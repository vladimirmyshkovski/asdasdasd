import { PublicationActionOrderService } from './order.service';

describe('PublicationActionOrderService.getPublicationOrderById', () => {
  function build() {
    // The gRPC clients are only touched by the concrete lookups, which every
    // test replaces, so the constructor deps stay empty.
    return new PublicationActionOrderService({} as never, {} as never);
  }

  it('returns the first concrete lookup that resolves, with its kind', async () => {
    const service = build();
    jest
      .spyOn(service, 'getPublicationEmojisOrderById')
      .mockRejectedValue(new Error('not an emoji order'));
    jest
      .spyOn(service, 'getPublicationJoinsOrderById')
      .mockResolvedValue({ success: { id: 'order-1' } } as never);

    const result = await service.getPublicationOrderById('order-1');

    expect(result).toEqual({ success: { id: 'order-1', kind: 'Joins' } });
  });

  it('resolves views when emojis and joins do not match', async () => {
    const service = build();
    jest
      .spyOn(service, 'getPublicationEmojisOrderById')
      .mockRejectedValue(new Error('no'));
    jest
      .spyOn(service, 'getPublicationJoinsOrderById')
      .mockRejectedValue(new Error('no'));
    jest
      .spyOn(service, 'getPublicationViewsOrderById')
      .mockResolvedValue({ success: { id: 'order-1' } } as never);

    const result = await service.getPublicationOrderById('order-1');

    expect(result).toEqual({ success: { id: 'order-1', kind: 'Views' } });
  });

  it('reports not found when every concrete lookup fails', async () => {
    const service = build();
    for (const method of [
      'getPublicationEmojisOrderById',
      'getPublicationJoinsOrderById',
      'getPublicationViewsOrderById',
    ] as const) {
      jest.spyOn(service, method).mockRejectedValue(new Error('no'));
    }

    await expect(service.getPublicationOrderById('order-1')).rejects.toThrow(
      'Publication order not found',
    );
  });
});
