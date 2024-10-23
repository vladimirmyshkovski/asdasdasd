import { Injectable } from '@nestjs/common';
import { TelegramClientProvider } from '../../common/provider/client.provider';
import { TelegramPostService } from '../../post';
import { TelegramChannelHelper } from '../channel.helper';
import {
  TelegramChannelClientProvider,
  TelegramChannelDatabaseProvider,
} from '../provider';
import {
  CancelReactionRequestDto,
  CancelReactionResponseDto,
  ChannelDto,
  CheckReactionRequestDto,
  CheckReactionResponseDto,
  ForwardMessagesRequestDto,
  ForwardMessagesResponseDto,
  ReadMessagesRequestDto,
  ReadMessagesResponseDto,
  SendReactionRequestDto,
  SendReactionResponseDto,
} from './../dto';
import { BaseTelegramChannelService } from './base.service';
import { MessageTelegramChannelService } from './message.service';
import { ReactionTelegramChannelService } from './reaction.service';
import { TelegramAppService } from '../../app';

@Injectable()
export class ProxyTelegramChannelService {
  readonly client: TelegramClientProvider;
  readonly helper: TelegramChannelHelper;
  readonly channelClient: TelegramChannelClientProvider;
  readonly database: TelegramChannelDatabaseProvider;

  constructor(
    readonly baseService: BaseTelegramChannelService,
    readonly postService: TelegramPostService,
    readonly appService: TelegramAppService,
    readonly messageService: MessageTelegramChannelService,
    readonly reactionService: ReactionTelegramChannelService,
  ) {}

  async checkExistingChannels(request: ChannelDto[]) {
    return this.baseService.checkExistingChannels(request);
  }

  async readMessages(
    request: ReadMessagesRequestDto,
  ): Promise<ReadMessagesResponseDto> {
    return this.messageService.readMessages(request);
  }

  async forwardMessages(
    request: ForwardMessagesRequestDto,
  ): Promise<ForwardMessagesResponseDto> {
    return this.messageService.forwardMessages(request);
  }

  async sendReaction(
    request: SendReactionRequestDto,
  ): Promise<SendReactionResponseDto> {
    return this.reactionService.sendReaction(request);
  }

  async cancelReaction(
    request: CancelReactionRequestDto,
  ): Promise<CancelReactionResponseDto> {
    return this.reactionService.cancelReaction(request);
  }

  async isUserReactedOnMessage(
    request: CheckReactionRequestDto,
  ): Promise<CheckReactionResponseDto> {
    return this.reactionService.isUserReactedOnMessage(request);
  }
}
