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

@Injectable()
export class ReactionTelegramChannelService {
  constructor(readonly baseService: BaseTelegramChannelService) {}

  async sendReaction(
    input: SendReactionRequestDto,
  ): Promise<SendReactionResponseDto> {
    let client: TelegramClient | undefined = undefined;
    const { postId, emoji } = input;
    const post = await this.baseService.getTelegramPostById({ id: postId });
    const { channel, error } = await this.baseService.getChannelCredentials({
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
        await this.baseService.channelClient.readMessageContents({
          client,
          channelId,
          accessHash,
          ids,
        });
        await this.baseService.channelClient.sendReaction({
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
    input: CancelReactionRequestDto,
  ): Promise<CancelReactionResponseDto> {
    let client: TelegramClient | undefined = undefined;
    const post = await this.baseService.getTelegramPostById({
      id: input.postId,
    });
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: String(post.channel),
    });

    if (!channel) return { error };
    const msgId = parseInt(post.messages[0].tgId);
    const { channelId, accessHash } = channel;
    client = channel.client;

    try {
      await this.baseService.client.connect(client);
      const response = await this.baseService.channelClient.cancelReaction({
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

  async isUserReactedOnMessage(
    input: CheckReactionRequestDto,
  ): Promise<CheckReactionResponseDto> {
    const { postId, emoji } = input;
    let client: TelegramClient | undefined = undefined;
    const post = await this.baseService.getTelegramPostById({ id: postId });
    const { channel, error } = await this.baseService.getChannelCredentials({
      channelId: String(post.channel),
    });

    if (!channel) return { error };
    client = channel.client;
    const msgId = Number(post.messages[0].tgId);
    const type = ReactionEmoji_ReactionTypes.STANDART;
    const { channelId, accessHash } = channel;

    try {
      await this.baseService.client.connect(client);
      const result = await this.baseService.channelClient.checkReacted({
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
