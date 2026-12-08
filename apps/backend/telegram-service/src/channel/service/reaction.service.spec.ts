import * as bigInt from 'big-integer';
import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { ReactionTelegramChannelService } from './reaction.service';
import { TelegramChannelHelper } from '../channel.helper';

describe('ReactionTelegramChannelService MTProto paths', () => {
  function buildService() {
    const channelClient = {
      readMessageContents: jest.fn(),
      sendReaction: jest.fn(),
      cancelReaction: jest.fn(),
      checkReacted: jest.fn(),
    };
    const channelService = {
      channelClient,
      getChannelCredentials: jest.fn(),
    };
    const postService = { getTelegramPostById: jest.fn() };
    const baseService = {
      clientProvider: { connect: jest.fn() },
      helper: new TelegramChannelHelper(),
    };
    const service = new ReactionTelegramChannelService(
      baseService as never,
      channelService as never,
      postService as never,
    );
    const post = {
      channel: 'channel-db-id',
      messages: [{ tgId: '42' }],
    };
    const credentials = {
      channel: {
        client: { apiId: 123 },
        channelId: bigInt(1),
        accessHash: bigInt(2),
        username: 'channel',
        appId: 'app-id',
      },
    };
    postService.getTelegramPostById.mockResolvedValue(post);
    channelService.getChannelCredentials.mockResolvedValue(credentials);
    return {
      service,
      channelClient,
      channelService,
      postService,
      baseService,
      post,
      credentials,
    };
  }

  it('sends a reaction on the first post message', async () => {
    const { service, channelClient } = buildService();
    channelClient.sendReaction.mockResolvedValue(undefined);

    const response = await service.sendReaction({
      postId: 'post-id',
      emoji: '🔥',
    } as never);

    expect(channelClient.readMessageContents).toHaveBeenCalledWith(
      expect.objectContaining({ ids: [42] }),
    );
    expect(channelClient.sendReaction).toHaveBeenCalledWith(
      expect.objectContaining({ msgId: 42 }),
    );
    expect(response).toEqual({ success: { emoji: '🔥' } });
  });

  it('maps a Telegram rejection to an error envelope', async () => {
    const { service, channelClient } = buildService();
    channelClient.sendReaction.mockRejectedValue(new Error('REACTION_INVALID'));

    const response = await service.sendReaction({
      postId: 'post-id',
      emoji: '🔥',
    } as never);

    expect(response.error?.message).toContain('REACTION_INVALID');
  });

  it('returns the tenant error without a live call', async () => {
    const { service, channelService, channelClient } = buildService();
    const error = { code: 2, message: 'channel not found' };
    channelService.getChannelCredentials.mockResolvedValue({ error });

    const response = await service.sendReaction({
      postId: 'post-id',
      emoji: '🔥',
    } as never);

    expect(channelClient.sendReaction).not.toHaveBeenCalled();
    expect(response.error).toEqual(error);
  });

  it('propagates a structured NOT_FOUND for a missing post', async () => {
    const { service, postService, channelClient } = buildService();
    postService.getTelegramPostById.mockRejectedValue(
      new RpcException({ code: status.NOT_FOUND, message: 'post not found' }),
    );

    const error = await service
      .sendReaction({ postId: 'missing', emoji: '🔥' } as never)
      .catch((e) => e);

    expect(error).toBeInstanceOf(RpcException);
    expect(error.getError()).toEqual({
      code: status.NOT_FOUND,
      message: 'post not found',
    });
    expect(channelClient.sendReaction).not.toHaveBeenCalled();
  });

  it('cancels a reaction', async () => {
    const { service, channelClient } = buildService();
    channelClient.cancelReaction.mockResolvedValue(true);

    const response = await service.cancelReaction({
      postId: 'post-id',
    } as never);

    expect(channelClient.cancelReaction).toHaveBeenCalledWith(
      expect.objectContaining({ msgId: 42 }),
    );
    expect(response).toEqual({ success: { succeed: true } });
  });

  it('checks whether the account reacted', async () => {
    const { service, channelClient } = buildService();
    channelClient.checkReacted.mockResolvedValue(true);

    const response = await service.checkReaction({
      postId: 'post-id',
      emoji: '🔥',
    } as never);

    expect(channelClient.checkReacted).toHaveBeenCalled();
    expect(response.success).toBeDefined();
  });
});
