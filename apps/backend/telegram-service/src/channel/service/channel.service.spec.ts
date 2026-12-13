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

describe('ChannelTelegramChannelService.updateTelegramChannelById', () => {
  function buildService() {
    const database = {
      updateTelegramChannelById: jest.fn(),
      setChannelAutoImport: jest.fn(),
    };
    const service = new ChannelTelegramChannelService(
      {} as never,
      {} as never,
      database as never,
      {} as never,
    );
    return { service, database };
  }

  const request = {
    id: '11111111-1111-4111-8111-111111111111',
    appId: '22222222-2222-4222-8222-222222222222',
    organizationId: '33333333-3333-4333-8333-333333333333',
    username: 'channel',
    raw: '{}',
    selected: false,
    channelId: '44444444-4444-4444-8444-444444444444',
    accessHash: 'hash',
  };

  it('never passes the auto-import flag to the channel query', async () => {
    const { service, database } = buildService();
    database.updateTelegramChannelById.mockResolvedValue({ id: request.id });

    const response = await service.updateTelegramChannelById({
      ...request,
      autoImportEnabled: true,
    });

    // The EdgeQL query declares the channel columns only: an extra named
    // argument is rejected by the Gel client ("Unused named argument").
    expect(database.updateTelegramChannelById).toHaveBeenCalledWith(request);
    expect(database.setChannelAutoImport).toHaveBeenCalledWith({
      id: request.id,
      organizationId: request.organizationId,
      enabled: true,
    });
    expect(response.success).toBeDefined();
  });

  it('keeps the auto-import flag untouched when it is absent', async () => {
    const { service, database } = buildService();
    database.updateTelegramChannelById.mockResolvedValue({ id: request.id });

    await service.updateTelegramChannelById(request);

    expect(database.updateTelegramChannelById).toHaveBeenCalledWith(request);
    expect(database.setChannelAutoImport).not.toHaveBeenCalled();
  });
});
