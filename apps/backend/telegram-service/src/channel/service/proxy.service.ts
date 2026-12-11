import { Injectable, LoggerService } from '@nestjs/common';
import { getLogger } from '@kvads/common-module';
import { TelegramPostService } from '../../post';
import {
  CancelReactionRequestDto,
  CancelReactionResponseDto,
  ChannelCredentialsDto,
  ChannelDto,
  CheckReactionRequestDto,
  CheckReactionResponseDto,
  SetAdminedPublicChannelsRequestDto,
  SetAdminedPublicChannelsResponseDto,
  DeleteMessagesFromChannelByAppIdRequestDto,
  DeleteMessagesFromChannelByAppIdResponseDto,
  EditMessageInChannelByAppIdRequestDto,
  EditMessageInChannelByAppIdResponseDto,
  ForwardMessagesRequestDto,
  ForwardMessagesResponseDto,
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdOutputDto,
  GetChannelInfoRequestDto,
  GetChannelInfoResponseDto,
  GetChannelParticipantRequestDto,
  GetChannelParticipantResponseDto,
  GetContentFromTgMessagesByIdRequestDto,
  GetContentFromTgMessagesByIdResponseDto,
  GetMessageHistoryOfChannelByChannelIdRequestDto,
  GetMessageHistoryOfChannelByChannelIdResponseDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
  GetTelegramChannelsByAppIdRequestDto,
  GetTelegramChannelsByAppIdResponseDto,
  GetTelegramChannelsCountByAccountRequestDto,
  GetTelegramChannelsCountByAccountResponseDto,
  InviteToTelegramChannelByUsernamesRequestDto,
  InviteToTelegramChannelByUsernamesResponseDto,
  JoinLeaveChannelRequestDto,
  JoinLeaveChannelResponseDto,
  ReadMessagesRequestDto,
  ReadMessagesResponseDto,
  SendMessageInChannelByChannelIdRequestDto,
  SendMessageInChannelByChannelIdResponseDto,
  SendReactionRequestDto,
  SendReactionResponseDto,
  UpdatePostByIdRequestDto,
  UpdatePostByIdResponseDto,
  CreateTelegramChannelRequestDto,
  CreateTelegramChannelResponseDto,
  PinMessageRequestDto,
  PinMessageResponseDto,
  UnpinMessageRequestDto,
  UnpinMessageResponseDto,
  GetPinnedMessageRequestDto,
  GetPinnedMessageResponseDto,
  GetAllPinnedMessagesRequestDto,
  GetAllPinnedMessagesResponseDto,
} from './../dto';
import { TelegramAppService } from '../../app';
import { BaseTelegramChannelService } from './base.service';
import { MessageTelegramChannelService } from './message.service';
import { ReactionTelegramChannelService } from './reaction.service';
import { ChannelTelegramChannelService } from './channel.service';
import { PostTelegramChannelService } from './post.service';
import {
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  SetChannelAutoImportRequest,
  SetChannelAutoImportResponse,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
} from '@kvads/proto/target/telegram/channel.pb';
import { GetMessageHistoryOfChannelByChannelUsernameRequestDto } from '../dto/messageDto/getMessageHistoryOfChannelByChannelUsername.dto';
import { GetMessageHistoryOfChannelRequestDto } from '../dto/messageDto/getMessageHistoryOfChannel.dto';
import {
  DownloadFileFromMessageRequestDto,
  DownloadFileFromMessageResponseDto,
} from '../dto/filesDto/getFile.dto';
import {
  DownloadChannelPhotoByIdRequestDto,
  DownloadChannelPhotoByIdResponseDto,
} from '../dto/channelDto/tgChannelDto/downloadChannelPhotoById.dto';
import {
  EditChannelPhotoByIdRequestDto,
  EditChannelPhotoByIdResponseDto,
} from '../dto/channelDto/tgChannelDto/editChannelPhotoById.dto';

@Injectable()
export class ProxyTelegramChannelService {
  private readonly logger: LoggerService = getLogger('TelegramChannelService');

  constructor(
    readonly baseService: BaseTelegramChannelService,
    readonly messageService: MessageTelegramChannelService,
    readonly reactionService: ReactionTelegramChannelService,
    readonly channelService: ChannelTelegramChannelService,
    readonly postService: PostTelegramChannelService,

    readonly telegramPostService: TelegramPostService,
    readonly telegramAppService: TelegramAppService,
  ) {}

  /**
   * Channel methods
   */
  async createTelegramChannels(
    request: SetAdminedPublicChannelsRequestDto,
  ): Promise<SetAdminedPublicChannelsResponseDto> {
    return this.channelService.setAdminedPublicChannels(request);
  }

  async getTelegramChannelById(
    request: GetTelegramChannelByIdRequestDto,
  ): Promise<GetTelegramChannelByIdResponseDto> {
    return this.channelService.getTelegramChannelById(request);
  }

  async getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequestDto,
  ): Promise<GetTelegramChannelsByAccountResponseDto> {
    return this.channelService.getTelegramChannelsByAccount(request);
  }

  async getTelegramChannelsCountByAccount(
    request: GetTelegramChannelsCountByAccountRequestDto,
  ): Promise<GetTelegramChannelsCountByAccountResponseDto> {
    return this.channelService.getTelegramChannelsCountByAccount(request);
  }

  async getTelegramChannelsByAppId(
    request: GetTelegramChannelsByAppIdRequestDto,
  ): Promise<GetTelegramChannelsByAppIdResponseDto> {
    return this.channelService.getTelegramChannelsByAppId(request);
  }

  async updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ): Promise<UpdateTelegramChannelByIdResponse> {
    return this.channelService.updateTelegramChannelById(request);
  }

  async setChannelAutoImport(
    request: SetChannelAutoImportRequest,
  ): Promise<SetChannelAutoImportResponse> {
    return this.channelService.setChannelAutoImport(request);
  }

  async deleteTelegramChannelById(
    request: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    return this.channelService.deleteTelegramChannelById(request);
  }

  async getChannelCredentials(request: {
    channelId: string;
  }): Promise<ChannelCredentialsDto> {
    return this.channelService.getChannelCredentials(request);
  }

  async getAdminedPublicChannelsById(
    request: GetAdminedPublicChannelsByIdInputDto,
  ): Promise<GetAdminedPublicChannelsByIdOutputDto> {
    return this.channelService.getAdminedPublicChannelsById(request);
  }

  async inviteToChannelByUsernames(
    request: InviteToTelegramChannelByUsernamesRequestDto,
  ): Promise<InviteToTelegramChannelByUsernamesResponseDto> {
    return this.channelService.inviteToChannelByUsernames(request);
  }

  async getChannelInfo(
    request: GetChannelInfoRequestDto,
  ): Promise<GetChannelInfoResponseDto> {
    return this.channelService.getChannelInfo(request);
  }

  async joinChannel(
    request: JoinLeaveChannelRequestDto,
  ): Promise<JoinLeaveChannelResponseDto> {
    return this.channelService.joinChannel(request);
  }

  async leaveChannel(
    request: JoinLeaveChannelRequestDto,
  ): Promise<JoinLeaveChannelResponseDto> {
    return this.channelService.leaveChannel(request);
  }

  async getChannelParticipant(
    request: GetChannelParticipantRequestDto,
  ): Promise<GetChannelParticipantResponseDto> {
    return this.channelService.getChannelParticipant(request);
  }

  async checkExistingChannels(request: ChannelDto[]) {
    return this.channelService.checkExistingChannels(request);
  }

  /**
   * Post methods
   */
  async updatePostById(
    request: UpdatePostByIdRequestDto,
  ): Promise<UpdatePostByIdResponseDto> {
    return this.postService.updatePostById(request);
  }

  async deletePostById(
    request: DeletePostByIdRequest,
  ): Promise<DeletePostByIdResponse> {
    return this.postService.deletePostById(request);
  }

  /**
   * Message methods
   */
  async sendMessageToChannelsByAppId(
    request: SendMessageInChannelByChannelIdRequestDto,
  ): Promise<SendMessageInChannelByChannelIdResponseDto> {
    return this.messageService.sendMessageToChannelsByAppId(request);
  }

  async getMessageHistoryOfChannelByChannelId(
    request: GetMessageHistoryOfChannelByChannelIdRequestDto,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    return this.messageService.getMessageHistoryOfChannelByChannelId(request);
  }

  async getMessageHistoryOfChannelByChannelUsername(
    request: GetMessageHistoryOfChannelByChannelUsernameRequestDto,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    return this.messageService.getMessageHistoryOfChannelByChannelUsername(
      request,
    );
  }

  async getMessageHistoryOfChannel(
    request: GetMessageHistoryOfChannelRequestDto,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    return this.messageService.getMessageHistoryOfChannel(request);
  }

  async editMessageInChannelsByAppId(
    request: EditMessageInChannelByAppIdRequestDto,
  ): Promise<EditMessageInChannelByAppIdResponseDto> {
    return this.messageService.editMessageInChannelsByAppId(request);
  }

  async deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequestDto,
  ): Promise<DeleteMessagesFromChannelByAppIdResponseDto> {
    return this.messageService.deleteMessagesFromChannelByAppId(request);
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

  /**
   * Reaction methods
   */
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

  async checkReaction(
    request: CheckReactionRequestDto,
  ): Promise<CheckReactionResponseDto> {
    return await this.reactionService.checkReaction(request);
  }

  async isUserReactedOnMessage(
    request: CheckReactionRequestDto,
  ): Promise<CheckReactionResponseDto> {
    return this.reactionService.isUserReactedOnMessage(request);
  }

  async downloadFileFromMessage(
    request: DownloadFileFromMessageRequestDto,
  ): Promise<DownloadFileFromMessageResponseDto> {
    return this.messageService.downloadFileFromMessage(request);
  }

  async downloadChannelPhotoById(
    request: DownloadChannelPhotoByIdRequestDto,
  ): Promise<DownloadChannelPhotoByIdResponseDto> {
    return this.messageService.channelService.downloadChannelPhotoById(request);
  }

  async editChannelPhotoById(
    request: EditChannelPhotoByIdRequestDto,
  ): Promise<EditChannelPhotoByIdResponseDto> {
    return this.messageService.channelService.editChannelPhotoById(request);
  }

  async getContentFromTgMessagesById(
    request: GetContentFromTgMessagesByIdRequestDto,
  ): Promise<GetContentFromTgMessagesByIdResponseDto> {
    return this.messageService.getContentFromTgMessagesById(request);
  }

  async createTelegramChannel(
    request: CreateTelegramChannelRequestDto,
  ): Promise<CreateTelegramChannelResponseDto> {
    return this.channelService.createTelegramChannel(request);
  }

  async pinMessage(
    request: PinMessageRequestDto,
  ): Promise<PinMessageResponseDto> {
    return this.messageService.pinMessage(request);
  }

  async unpinMessage(
    request: UnpinMessageRequestDto,
  ): Promise<UnpinMessageResponseDto> {
    return this.messageService.unpinMessage(request);
  }

  async getPinnedMessage(
    request: GetPinnedMessageRequestDto,
  ): Promise<GetPinnedMessageResponseDto> {
    return this.messageService.getPinnedMessage(request);
  }

  async getAllPinnedMessages(
    request: GetAllPinnedMessagesRequestDto,
  ): Promise<GetAllPinnedMessagesResponseDto> {
    return this.messageService.getAllPinnedMessages(request);
  }
}
