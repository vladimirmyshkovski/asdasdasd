import {
  CancelReactionRequest,
  CancelReactionResponse,
  CheckReactionRequest,
  CheckReactionResponse,
  CreateTelegramChannelRequest,
  CreateTelegramChannelResponse,
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  DownloadChannelPhotoByIdRequest,
  DownloadChannelPhotoByIdResponse,
  DownloadFileFromMessageRequest,
  DownloadFileFromMessageResponse,
  EditChannelPhotoByIdRequest,
  EditChannelPhotoByIdResponse,
  ForwardMessagesRequest,
  ForwardMessagesResponse,
  GetAdminedPublicChannelsByIdRequest,
  GetAdminedPublicChannelsByIdResponse,
  GetAllPinnedMessagesRequest,
  GetAllPinnedMessagesResponse,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetChannelParticipantRequest,
  GetChannelParticipantResponse,
  GetContentFromTgMessagesByIdRequest,
  GetContentFromTgMessagesByIdResponse,
  GetEmojisListResponse,
  GetMessageHistoryOfChannelByChannelIdRequest,
  GetMessageHistoryOfChannelByChannelUsernameRequest,
  GetMessageHistoryOfChannelResponse,
  GetPinnedMessageRequest,
  GetPinnedMessageResponse,
  InviteToTelegramChannelByUsernamesRequest,
  InviteToTelegramChannelByUsernamesResponse,
  JoinLeaveChannelRequest,
  JoinLeaveChannelResponse,
  PinMessageRequest,
  PinMessageResponse,
  ReadMessagesRequest,
  ReadMessagesResponse,
  SendMessageInChannelByChannelIdRequest,
  SendMessageInChannelByChannelIdResponse,
  SendReactionRequest,
  SendReactionResponse,
  TelegramChannelServiceController,
  TelegramChannelServiceControllerMethods,
  UnpinMessageRequest,
  UnpinMessageResponse,
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { Controller } from '@nestjs/common';
import {
  GetMessageHistoryOfChannelByChannelIdResponseDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
  GetTelegramChannelsByAppIdRequestDto,
  GetTelegramChannelsByAppIdResponseDto,
  GetTelegramChannelsCountByAccountRequestDto,
  GetTelegramChannelsCountByAccountResponseDto,
  SetAdminedPublicChannelsRequestDto,
  SetAdminedPublicChannelsResponseDto,
  UpdatePostByIdRequestDto,
} from './dto';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module/dist';
import { getLogger } from './channel.logger';
import { TelegramChannelHelper } from './channel.helper';
import { ProxyTelegramChannelService } from './service/proxy.service';
import { MessageAdapter } from './adapters/messageAdapter';
import { Observable } from 'rxjs';

@Logger()
@Controller()
@TelegramChannelServiceControllerMethods()
export class TelegramChannelController
  implements TelegramChannelServiceController
{
  private readonly logger = getLogger('TelegramChannelController');
  constructor(
    private readonly service: ProxyTelegramChannelService,
    private readonly helper: TelegramChannelHelper,
  ) {}

  async setAdminedPublicChannels(
    request: SetAdminedPublicChannelsRequestDto,
  ): Promise<SetAdminedPublicChannelsResponseDto> {
    return await this.service.createTelegramChannels(request);
  }

  async getTelegramChannelById(
    request: GetTelegramChannelByIdRequestDto,
  ): Promise<GetTelegramChannelByIdResponseDto> {
    return await this.service.getTelegramChannelById(request);
  }

  async getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequestDto,
  ): Promise<GetTelegramChannelsByAccountResponseDto> {
    return await this.service.getTelegramChannelsByAccount(request);
  }

  async getTelegramChannelsCountByAccount(
    request: GetTelegramChannelsCountByAccountRequestDto,
  ): Promise<GetTelegramChannelsCountByAccountResponseDto> {
    return await this.service.getTelegramChannelsCountByAccount(request);
  }

  async getTelegramChannelsByAppId(
    request: GetTelegramChannelsByAppIdRequestDto,
  ): Promise<GetTelegramChannelsByAppIdResponseDto> {
    return await this.service.getTelegramChannelsByAppId(request);
  }

  async updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ): Promise<UpdateTelegramChannelByIdResponse> {
    return await this.service.updateTelegramChannelById(request);
  }

  async deleteTelegramChannelById(
    request: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    return await this.service.deleteTelegramChannelById(request);
  }

  async getAdminedPublicChannelsById(
    request: GetAdminedPublicChannelsByIdRequest,
  ): Promise<GetAdminedPublicChannelsByIdResponse> {
    return await this.service.getAdminedPublicChannelsById(request);
  }

  async sendMessageInChannelByAppId(
    request: SendMessageInChannelByChannelIdRequest,
  ): Promise<SendMessageInChannelByChannelIdResponse> {
    return await this.service.sendMessageToChannelsByAppId(
      MessageAdapter.toSendMessageRequestDto(request),
    );
  }

  async getMessageHistoryOfChannelByChannelId(
    request: GetMessageHistoryOfChannelByChannelIdRequest,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    return await this.service.getMessageHistoryOfChannelByChannelId(request);
  }

  async getMessageHistoryOfChannelByChannelUsername(
    request: GetMessageHistoryOfChannelByChannelUsernameRequest,
  ): Promise<GetMessageHistoryOfChannelResponse> {
    return await this.service.getMessageHistoryOfChannelByChannelUsername(
      request,
    );
  }

  async deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequest,
  ): Promise<DeleteMessagesFromChannelByAppIdResponse> {
    return await this.service.deleteMessagesFromChannelByAppId(request);
  }

  async deletePostById(
    request: DeletePostByIdRequest,
  ): Promise<DeletePostByIdResponse> {
    return await this.service.deletePostById(request);
  }

  async updatePostById(
    request: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdResponse> {
    return await this.service.updatePostById(
      new UpdatePostByIdRequestDto(request),
    );
  }

  async inviteToTelegramChannelByUsernames(
    request: InviteToTelegramChannelByUsernamesRequest,
  ): Promise<InviteToTelegramChannelByUsernamesResponse> {
    return await this.service.inviteToChannelByUsernames(request);
  }

  async getChannelInfo(
    request: GetChannelInfoRequest,
  ): Promise<GetChannelInfoResponse> {
    return await this.service.getChannelInfo(request);
  }

  async readMessages(
    request: ReadMessagesRequest,
  ): Promise<ReadMessagesResponse> {
    return await this.service.readMessages(request);
  }

  getEmojisList(): GetEmojisListResponse {
    return this.helper.getEmojisList();
  }

  async sendReaction(
    request: SendReactionRequest,
  ): Promise<SendReactionResponse> {
    return await this.service.sendReaction(request);
  }

  async cancelReaction(
    request: CancelReactionRequest,
  ): Promise<CancelReactionResponse> {
    return await this.service.cancelReaction(request);
  }

  async checkReaction(
    request: CheckReactionRequest,
  ): Promise<CheckReactionResponse> {
    return await this.service.isUserReactedOnMessage(request);
  }

  async joinChannel(
    request: JoinLeaveChannelRequest,
  ): Promise<JoinLeaveChannelResponse> {
    return await this.service.joinChannel(request);
  }

  async leaveChannel(
    request: JoinLeaveChannelRequest,
  ): Promise<JoinLeaveChannelResponse> {
    return await this.service.leaveChannel(request);
  }

  async forwardMessages(
    request: ForwardMessagesRequest,
  ): Promise<ForwardMessagesResponse> {
    return await this.service.forwardMessages(request);
  }

  async getChannelParticipant(
    request: GetChannelParticipantRequest,
  ): Promise<GetChannelParticipantResponse> {
    return await this.service.getChannelParticipant(request);
  }

  async sendMessageInChannelByChannelId(
    request: SendMessageInChannelByChannelIdRequest,
  ): Promise<SendMessageInChannelByChannelIdResponse> {
    return await this.service.sendMessageToChannelsByAppId(
      MessageAdapter.toSendMessageRequestDto(request),
    );
  }

  async downloadFileFromMessage(
    request: DownloadFileFromMessageRequest,
  ): Promise<DownloadFileFromMessageResponse> {
    return await this.service.downloadFileFromMessage(request);
  }

  async downloadChannelPhotoById(
    request: DownloadChannelPhotoByIdRequest,
  ): Promise<DownloadChannelPhotoByIdResponse> {
    return await this.service.downloadChannelPhotoById(request);
  }

  async editChannelPhotoById(
    request: EditChannelPhotoByIdRequest,
  ): Promise<EditChannelPhotoByIdResponse> {
    return await this.service.editChannelPhotoById(request);
  }

  async getContentFromTgMessagesById(
    request: GetContentFromTgMessagesByIdRequest,
  ): Promise<GetContentFromTgMessagesByIdResponse> {
    return this.service.getContentFromTgMessagesById(request);
  }

  async createTelegramChannel(
    request: CreateTelegramChannelRequest,
  ): Promise<CreateTelegramChannelResponse> {
    return this.service.createTelegramChannel(request);
  }

  async pinMessage(request: PinMessageRequest): Promise<PinMessageResponse> {
    return this.service.pinMessage(request);
  }

  async unpinMessage(
    request: UnpinMessageRequest,
  ): Promise<UnpinMessageResponse> {
    return this.service.unpinMessage(request);
  }

  async getPinnedMessage(
    request: GetPinnedMessageRequest,
  ): Promise<GetPinnedMessageResponse> {
    return this.service.getPinnedMessage(request);
  }

  async getAllPinnedMessages(
    request: GetAllPinnedMessagesRequest,
  ): Promise<GetAllPinnedMessagesResponse> {
    return this.service.getAllPinnedMessages(request);
  }
}
