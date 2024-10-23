import { Injectable } from '@nestjs/common';
import { ReactionEmoji_ReactionTypes } from '@kvads/proto/dist/target/telegram/channel.pb';
import { TelegramClient } from 'telegram';

import {
  CancelReactionRequestDto,
  CancelReactionResponseDto,
  CheckReactionRequestDto,
  CheckReactionResponseDto,
  SendReactionRequestDto,
  SendReactionResponseDto,
} from '../dto';
import { BaseTelegramChannelService } from './base.service';
import { ChannelTelegramChannelService } from './channel.service';
import { PostTelegramChannelService } from './post.service';

@Injectable()
export class ReactionTelegramChannelService {
  constructor(
    private readonly baseService: BaseTelegramChannelService,
    private readonly channelService: ChannelTelegramChannelService,
    private readonly postService: PostTelegramChannelService,
  ) {}

  async sendReaction(
    request: SendReactionRequestDto,
  ): Promise<SendReactionResponseDto> {
    let client: TelegramClient | undefined = undefined;
    const { postId, emoji } = request;
    const post = await this.postService.getTelegramPostById({ id: postId });
    const { channel, error } = await this.channelService.getChannelCredentials({
      channelId: String(post.channel),
    });

    if (!channel) return { error };

    client = channel.client;
    const ids = post.messages.map((message) => Number(message.tgId)) || [];
    const msgId = ids[0];
    const type = ReactionEmoji_ReactionTypes.STANDART;
    const { channelId, accessHash } = channel;

    try {
      if (msgId) {
        await this.baseService.client.connect(client);
        await this.channelService.channelClient.readMessageContents({
          client,
          channelId,
          accessHash,
          ids,
        });
        await this.channelService.channelClient.sendReaction({
          client,
          channelId,
          accessHash,
          msgId,
          reaction: {
            type,
            emoji,
          },
        });

        return {
          success: { emoji },
        };
      }
      return { error };
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      if (client) await this.baseService.client.disconnect(client);
    }
  }

  async cancelReaction(
    request: CancelReactionRequestDto,
  ): Promise<CancelReactionResponseDto> {
    let client: TelegramClient | undefined = undefined;
    const post = await this.postService.getTelegramPostById({
      id: request.postId,
    });
    const { channel, error } = await this.channelService.getChannelCredentials({
      channelId: String(post.channel),
    });

    if (!channel) return { error };

    const msgId = parseInt(post.messages[0].tgId);
    const { channelId, accessHash } = channel;
    client = channel.client;

    try {
      await this.baseService.client.connect(client);
      const response = await this.channelService.channelClient.cancelReaction({
        client,
        channelId,
        accessHash,
        msgId,
      });
      const succeed = Boolean(response);
      return {
        success: { succeed },
      };
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      if (client) await this.baseService.client.disconnect(client);
    }
  }
  async checkReaction(
    request: CheckReactionRequestDto,
  ): Promise<CheckReactionResponseDto> {
    return this.isUserReactedOnMessage(request);
  }

  async isUserReactedOnMessage(
    request: CheckReactionRequestDto,
  ): Promise<CheckReactionResponseDto> {
    const { postId, emoji } = request;
    let client: TelegramClient | undefined = undefined;
    const post = await this.postService.getTelegramPostById({ id: postId });
    const { channel, error } = await this.channelService.getChannelCredentials({
      channelId: String(post.channel),
    });

    if (!channel) return { error };

    client = channel.client;
    const msgId = Number(post.messages[0].tgId);
    const type = ReactionEmoji_ReactionTypes.STANDART;
    const { channelId, accessHash } = channel;

    try {
      await this.baseService.client.connect(client);
      const result = await this.channelService.channelClient.checkReacted({
        client,
        channelId,
        accessHash,
        msgId,
        reaction: {
          type,
          emoji,
        },
      });
      return {
        success: {
          isReacted: result,
        },
      };
    } catch (e) {
      return {
        error: this.baseService.helper.providerErrorsHandler({
          error: e,
        }),
      };
    } finally {
      if (client) await this.baseService.client.disconnect(client);
    }
  }
}
