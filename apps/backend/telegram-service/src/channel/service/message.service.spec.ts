import * as bigInt from 'big-integer';
import { status } from '@grpc/grpc-js';
import { MessageTelegramChannelService } from './message.service';
import { TelegramChannelHelper } from '../channel.helper';

describe('MessageTelegramChannelService MTProto paths', () => {
  function buildService() {
    const channelClient = {
      checkUsername: jest.fn(),
      forwardMessages: jest.fn(),
      readMessageContents: jest.fn(),
      getMessage: jest.fn(),
      pinMessage: jest.fn(),
      editMessageInChannelByChannelId: jest.fn(),
      deleteMessagesFromChannelByChannelId: jest.fn(),
    };
    const channelService = {
      channelClient,
      getChannelCredentials: jest.fn(),
      getTelegramChannelById: jest.fn(),
      getTelegramClientByChannelId: jest.fn(),
    };
    const baseService = {
      clientProvider: { connect: jest.fn() },
      helper: new TelegramChannelHelper(),
      getTelegramClientByAppId: jest.fn(),
    };
    const fileService = { saveTgFileToMinio: jest.fn() };
    const service = new MessageTelegramChannelService(
      baseService as never,
      channelService as never,
      fileService as never,
    );
    const credentials = {
      channel: {
        client: { apiId: 123 },
        channelId: bigInt(1),
        accessHash: bigInt(2),
        username: 'channel',
        appId: 'app-id',
      },
    };
    channelService.getChannelCredentials.mockResolvedValue(credentials);
    return {
      service,
      channelClient,
      channelService,
      baseService,
      fileService,
      credentials,
    };
  }

  describe('forwardMessages', () => {
    it('forwards messages between channels', async () => {
      const { service, channelClient, baseService } = buildService();
      baseService.getTelegramClientByAppId.mockResolvedValue({
        client: { apiId: 123 },
      });
      channelClient.checkUsername.mockResolvedValue(false);
      channelClient.forwardMessages.mockResolvedValue(987654321);

      const response = await service.forwardMessages({
        appId: 'app-id',
        fromChannelUsername: 'source',
        toChannelUsername: 'target',
        messageIds: ['1', '2'],
      } as never);

      expect(channelClient.forwardMessages).toHaveBeenCalledWith(
        expect.objectContaining({
          usernameFrom: 'source',
          usernameTo: 'target',
          ids: [1, 2],
        }),
      );
      expect(response).toEqual({ success: { newMessageId: '987654321' } });
    });

    it('returns an error when a channel username does not exist', async () => {
      const { service, channelClient, baseService } = buildService();
      baseService.getTelegramClientByAppId.mockResolvedValue({
        client: { apiId: 123 },
      });
      channelClient.checkUsername
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce(false);

      const response = await service.forwardMessages({
        appId: 'app-id',
        fromChannelUsername: 'missing',
        toChannelUsername: 'target',
        messageIds: ['1'],
      } as never);

      expect(channelClient.forwardMessages).not.toHaveBeenCalled();
      expect(response.error?.message).toContain(
        'TELEGRAM_CHANNEL_DOES_NOT_EXIST',
      );
    });

    it('returns the app error without a client', async () => {
      const { service, baseService } = buildService();
      const error = { code: 1, message: 'app not found' };
      baseService.getTelegramClientByAppId.mockResolvedValue({ error });

      const response = await service.forwardMessages({
        appId: 'foreign',
      } as never);

      expect(response.error).toEqual(error);
    });
  });

  describe('readMessages', () => {
    it('marks messages as read', async () => {
      const { service, channelClient } = buildService();
      channelClient.readMessageContents.mockResolvedValue(true);

      const response = await service.readMessages({
        channelId: 'channel-id',
        messageIds: ['10', '11'],
      } as never);

      expect(channelClient.readMessageContents).toHaveBeenCalledWith(
        expect.objectContaining({ ids: [10, 11] }),
      );
      expect(response).toEqual({ success: { read: true } });
    });

    it('returns an error envelope when Telegram rejects the call', async () => {
      const { service, channelClient } = buildService();
      channelClient.readMessageContents.mockRejectedValue(
        new Error('CHANNEL_INVALID'),
      );

      const response = await service.readMessages({
        channelId: 'channel-id',
        messageIds: ['10'],
      } as never);

      expect(response.error?.message).toContain('CHANNEL_INVALID');
    });
  });

  describe('editMessageInChannelsByAppId', () => {
    it('returns a success envelope after editing a text message', async () => {
      const { service, channelClient } = buildService();
      channelClient.getMessage.mockResolvedValue({ media: null });
      channelClient.editMessageInChannelByChannelId = jest
        .fn()
        .mockResolvedValue(undefined);

      const response = await service.editMessageInChannelsByAppId({
        channelId: 'channel-id',
        messageId: 7,
        newMessage: 'edited',
      } as never);

      expect(response).toEqual({
        success: { appId: 'app-id', channelId: '1' },
      });
    });

    it('rejects removing media without a replacement file', async () => {
      const { service, channelClient } = buildService();
      channelClient.getMessage.mockResolvedValue({ media: {} });

      const response = await service.editMessageInChannelsByAppId({
        channelId: 'channel-id',
        messageId: 7,
        newMessage: 'edited',
      } as never);

      expect(
        channelClient.editMessageInChannelByChannelId,
      ).not.toHaveBeenCalled();
      expect(response.error?.message).toContain(
        'CAN_NOT_DELETE_FILE_WHILE_EDITING',
      );
    });
  });

  describe('deleteMessagesFromChannelByAppId', () => {
    it('returns the deleted amount', async () => {
      const { service, channelClient } = buildService();
      channelClient.deleteMessagesFromChannelByChannelId.mockResolvedValue(3);

      const response = await service.deleteMessagesFromChannelByAppId({
        channelId: 'channel-id',
        messageIds: ['1', '2', '3'],
      } as never);

      expect(response).toEqual({ success: { deletedAmount: 3 } });
    });
  });

  describe('downloadFileFromMessage', () => {
    it('returns an error envelope when the message has no media', async () => {
      const { service, channelClient } = buildService();
      channelClient.getMessage.mockResolvedValue({ id: 1, media: null });

      const response = await service.downloadFileFromMessage({
        channelId: 'channel-id',
        messageId: '1',
      } as never);

      expect(response.error?.message).toContain('MESSAGE_NOT_HAS_FILE');
    });
  });

  describe('pinMessage', () => {
    it('pins a message', async () => {
      const { service, channelClient } = buildService();
      channelClient.pinMessage.mockResolvedValue(undefined);

      const response = await service.pinMessage({
        channelId: 'channel-id',
        messageId: '42',
        silent: true,
      } as never);

      expect(channelClient.pinMessage).toHaveBeenCalledWith(
        expect.objectContaining({ id: 42, silent: true }),
      );
      expect(response).toEqual({ success: { succeed: true } });
    });

    it('returns the tenant error without a live call', async () => {
      const { service, channelService } = buildService();
      const error = { code: 2, message: 'channel not found' };
      channelService.getChannelCredentials.mockResolvedValue({ error });

      const response = await service.pinMessage({
        channelId: 'foreign',
        messageId: '42',
      } as never);

      expect(response.error).toEqual(error);
    });
  });

  describe('message history', () => {
    it('marks the username-based history RPC as UNIMPLEMENTED', async () => {
      const { service } = buildService();

      const error = await service
        .getMessageHistoryOfChannelByChannelUsername({} as never)
        .catch((e) => e);

      expect(error.getError()).toEqual({
        code: status.UNIMPLEMENTED,
        message:
          'getMessageHistoryOfChannelByChannelUsername is not implemented',
      });
    });

    it('returns an error envelope when the channel has no client', async () => {
      const { service, channelService } = buildService();
      channelService.getTelegramChannelById.mockResolvedValue({
        success: { username: 'channel' },
      });
      channelService.getTelegramClientByChannelId.mockResolvedValue({
        client: null,
      });

      const response = await service.getMessageHistoryOfChannelByChannelId({
        channelId: 'channel-id',
      } as never);

      expect(response.success).toBeUndefined();
      expect(response.error).toBeDefined();
    });
  });
});
