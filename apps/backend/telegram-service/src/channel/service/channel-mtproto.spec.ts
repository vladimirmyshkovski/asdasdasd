import * as bigInt from 'big-integer';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { ChannelTelegramChannelService } from './channel.service';
import { TelegramChannelHelper } from '../channel.helper';

describe('ChannelTelegramChannelService MTProto paths', () => {
  function buildService() {
    const channelClient = {
      getChannelInfo: jest.fn(),
      getFullChannelInfo: jest.fn(),
      getChannelParticipant: jest.fn(),
      joinChannel: jest.fn(),
      leaveChannel: jest.fn(),
      createChannel: jest.fn(),
      getAdminedPublicChannels: jest.fn(),
      getInputChannel: jest.fn(),
    };
    const baseService = {
      clientProvider: {
        connect: jest.fn(),
        getClient: jest.fn(),
      },
      helper: new TelegramChannelHelper(),
      getTelegramClientByAppId: jest.fn(),
    };
    const database = { createTelegramChannel: jest.fn() };
    const fileService = { saveTgFileToMinio: jest.fn() };
    const appService = { getTelegramAppSuccessById: jest.fn() };
    const service = new ChannelTelegramChannelService(
      channelClient as never,
      baseService as never,
      database as never,
      fileService as never,
    );
    (service as unknown as { appService: typeof appService }).appService =
      appService;
    const credentials = {
      channel: {
        client: { apiId: 123 },
        channelId: bigInt(1),
        accessHash: bigInt(2),
        username: 'channel',
        appId: 'app-id',
      },
    };
    jest
      .spyOn(service, 'getChannelCredentials')
      .mockResolvedValue(credentials as never);
    return {
      service,
      channelClient,
      baseService,
      database,
      fileService,
      appService,
      credentials,
    };
  }

  describe('joinChannel', () => {
    it('joins when the account is not a participant yet', async () => {
      const { service, channelClient, baseService } = buildService();
      // `member` mirrors Api.Channel.left: true means the account has left.
      channelClient.getChannelInfo.mockResolvedValue({ member: true });
      channelClient.joinChannel.mockResolvedValue(undefined);

      const response = await service.joinChannel({
        channelId: 'channel-id',
      } as never);

      expect(baseService.clientProvider.connect).toHaveBeenCalledWith(123);
      expect(channelClient.joinChannel).toHaveBeenCalled();
      expect(response).toEqual({ success: { succeed: true } });
    });

    it('returns an error envelope when already a participant', async () => {
      const { service, channelClient } = buildService();
      channelClient.getChannelInfo.mockResolvedValue({ member: false });

      const response = await service.joinChannel({
        channelId: 'channel-id',
      } as never);

      expect(channelClient.joinChannel).not.toHaveBeenCalled();
      expect(response.error?.message).toContain('USER_ALREADY_PARTICIPANT');
    });

    it('returns an error envelope when the Telegram call fails', async () => {
      const { service, channelClient } = buildService();
      channelClient.getChannelInfo.mockRejectedValue(new Error('MTProto down'));

      const response = await service.joinChannel({
        channelId: 'channel-id',
      } as never);

      expect(response.error).toMatchObject({ message: 'MTProto down' });
    });

    it('passes the tenant error through without touching Telegram', async () => {
      const { service, baseService } = buildService();
      jest.spyOn(service, 'getChannelCredentials').mockResolvedValue({
        error: { code: 1, message: 'not found' },
      } as never);

      const response = await service.joinChannel({
        channelId: 'foreign',
      } as never);

      expect(baseService.clientProvider.connect).not.toHaveBeenCalled();
      expect(response.error).toEqual({ code: 1, message: 'not found' });
    });
  });

  describe('leaveChannel', () => {
    it('leaves when the account is a regular participant', async () => {
      const { service, channelClient } = buildService();
      channelClient.getChannelInfo.mockResolvedValue({
        creator: false,
        member: false,
      });

      const response = await service.leaveChannel({
        channelId: 'channel-id',
      } as never);

      expect(channelClient.leaveChannel).toHaveBeenCalled();
      expect(response).toEqual({ success: { succeed: true } });
    });

    it('refuses when the account is the creator', async () => {
      const { service, channelClient } = buildService();
      channelClient.getChannelInfo.mockResolvedValue({
        creator: true,
        member: false,
      });

      const response = await service.leaveChannel({
        channelId: 'channel-id',
      } as never);

      expect(channelClient.leaveChannel).not.toHaveBeenCalled();
      expect(response.error?.message).toContain('USER_CREATOR');
    });
  });

  describe('getChannelInfo', () => {
    it('returns live channel info', async () => {
      const { service, channelClient } = buildService();
      channelClient.getFullChannelInfo.mockResolvedValue({
        id: '1',
        title: 'Title',
      });

      const response = await service.getChannelInfo({
        channelId: 'channel-id',
      } as never);

      expect(response.success).toMatchObject({ id: '1', title: 'Title' });
    });

    it('maps a provider failure to an error envelope', async () => {
      const { service, channelClient } = buildService();
      channelClient.getFullChannelInfo.mockRejectedValue(
        new Error('CHANNEL_INVALID'),
      );

      const response = await service.getChannelInfo({
        channelId: 'channel-id',
      } as never);

      expect(response.error?.message).toContain('CHANNEL_INVALID');
    });
  });

  describe('getAdminedPublicChannelsById', () => {
    it('returns channels with a photo placeholder', async () => {
      const { service, channelClient, baseService, appService } =
        buildService();
      appService.getTelegramAppSuccessById.mockResolvedValue({
        sessionString: 'session',
        apiHash: 'hash',
        apiId: '123',
      });
      const client = { apiId: 123 };
      baseService.clientProvider.getClient.mockReturnValue(client);
      channelClient.getAdminedPublicChannels.mockResolvedValue([
        { channelId: '1', accessHash: '2', username: 'news', photo: null },
      ]);

      const response = await service.getAdminedPublicChannelsById({
        id: 'app-id',
        organizationId: 'org-id',
      } as never);

      expect(baseService.clientProvider.connect).toHaveBeenCalledWith(123);
      expect(response.success?.channels).toEqual([
        {
          channelId: '1',
          accessHash: '2',
          username: 'news',
          photo: 'no_photo',
        },
      ]);
    });

    it('returns a structured error when the app is not the caller tenant', async () => {
      const { service, appService, baseService } = buildService();
      appService.getTelegramAppSuccessById.mockRejectedValue(
        new RpcException({ code: status.NOT_FOUND, message: 'not found' }),
      );

      const response = await service.getAdminedPublicChannelsById({
        id: 'foreign-app',
        organizationId: 'org-id',
      } as never);

      expect(baseService.clientProvider.connect).not.toHaveBeenCalled();
      expect(response.error).toBeDefined();
    });
  });

  describe('createTelegramChannel', () => {
    it('creates the channel and stores its access hash', async () => {
      const { service, channelClient, baseService, database } = buildService();
      baseService.getTelegramClientByAppId.mockResolvedValue({
        client: { apiId: 123 },
      });
      channelClient.createChannel.mockResolvedValue(bigInt(555));
      channelClient.getChannelInfo.mockResolvedValue({ accessHash: 'hash' });
      database.createTelegramChannel.mockResolvedValue({ id: 'db-id' });

      const response = await service.createTelegramChannel({
        appId: 'app-id',
        username: 'news',
        title: 'News',
        about: 'about',
      } as never);

      expect(database.createTelegramChannel).toHaveBeenCalledWith(
        expect.objectContaining({
          appId: 'app-id',
          channelId: '555',
          accessHash: 'hash',
        }),
      );
      expect(response).toEqual({ success: { id: 'db-id' } });
    });

    it('returns an error envelope when channel creation fails', async () => {
      const { service, channelClient, baseService } = buildService();
      baseService.getTelegramClientByAppId.mockResolvedValue({
        client: { apiId: 123 },
      });
      channelClient.createChannel.mockRejectedValue(
        new Error('USERNAME_OCCUPIED'),
      );

      const response = await service.createTelegramChannel({
        appId: 'app-id',
        username: 'taken',
      } as never);

      expect(response.error?.message).toContain('USERNAME_OCCUPIED');
    });
  });
});
