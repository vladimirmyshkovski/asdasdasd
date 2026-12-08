import { ChannelTelegramChannelService } from './channel.service';

describe('ChannelTelegramChannelService.setAdminedPublicChannels', () => {
  function buildService() {
    const appService = {
      getTelegramAppSuccessById: jest.fn(),
    };
    const database = {
      createTelegramChannels: jest.fn(),
    };
    const service = new ChannelTelegramChannelService(
      {} as never,
      {} as never,
      database as never,
      {} as never,
    );
    // appService is property-injected with forwardRef in the real module.
    (service as unknown as { appService: typeof appService }).appService =
      appService;
    return { service, appService, database };
  }

  const request = {
    organizationId: '11111111-1111-1111-1111-111111111111',
    channels: [
      {
        appId: '22222222-2222-2222-2222-222222222222',
        username: 'foreign-channel',
        raw: '{}',
        selected: false,
        channelId: '33333333-3333-3333-3333-333333333333',
        accessHash: 'hash',
      },
    ],
  };

  it('rejects an appId that does not belong to the request organization', async () => {
    const { service, appService, database } = buildService();
    appService.getTelegramAppSuccessById.mockRejectedValue(
      new Error('Telegram app not found'),
    );

    const response = await service.setAdminedPublicChannels(request);

    expect(appService.getTelegramAppSuccessById).toHaveBeenCalledWith({
      id: request.channels[0].appId,
      organizationId: request.organizationId,
    });
    expect(response.error).toBeDefined();
    expect(database.createTelegramChannels).not.toHaveBeenCalled();
  });
});
