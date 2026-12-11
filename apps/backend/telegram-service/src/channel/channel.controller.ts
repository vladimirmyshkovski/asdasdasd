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
  SetChannelAutoImportRequest,
  SetChannelAutoImportResponse,
  TelegramChannelServiceController,
  TelegramChannelServiceControllerMethods,
  UnpinMessageRequest,
  UnpinMessageResponse,
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
} from '@kvads/proto/target/telegram/channel.pb';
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
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { getLogger } from './channel.logger';
import { TelegramChannelHelper } from './channel.helper';
import { ProxyTelegramChannelService } from './service/proxy.service';
import { MessageAdapter } from './adapters/messageAdapter';
import { TelegramProxy } from '../common/decorators/telegram-proxy.decorator';
import { status } from '@grpc/grpc-js';
import { rpcError } from '../common/rpc-error';

@Logger()
@Controller()
@TelegramChannelServiceControllerMethods()
export class TelegramChannelController implements TelegramChannelServiceController {
  private readonly logger = getLogger('TelegramChannelController');
  constructor(
    private readonly service: ProxyTelegramChannelService,
    private readonly helper: TelegramChannelHelper,
  ) {}

  @TelegramProxy()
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

  async setChannelAutoImport(
    request: SetChannelAutoImportRequest,
  ): Promise<SetChannelAutoImportResponse> {
    return await this.service.setChannelAutoImport(request);
  }

  async deleteTelegramChannelById(
    request: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    return await this.service.deleteTelegramChannelById(request);
  }

  @TelegramProxy()
  async getAdminedPublicChannelsById(
    request: GetAdminedPublicChannelsByIdRequest,
  ): Promise<GetAdminedPublicChannelsByIdResponse> {
    return await this.service.getAdminedPublicChannelsById(request);
  }

  @TelegramProxy()
  async sendMessageInChannelByAppId(
    request: SendMessageInChannelByChannelIdRequest,
  ): Promise<SendMessageInChannelByChannelIdResponse> {
    return await this.service.sendMessageToChannelsByAppId(
      this.toSendMessageDto(request),
    );
  }

  @TelegramProxy()
  async getMessageHistoryOfChannelByChannelId(
    request: GetMessageHistoryOfChannelByChannelIdRequest,
  ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
    return await this.service.getMessageHistoryOfChannelByChannelId(request);
  }

  @TelegramProxy()
  async getMessageHistoryOfChannelByChannelUsername(
    request: GetMessageHistoryOfChannelByChannelUsernameRequest,
  ): Promise<GetMessageHistoryOfChannelResponse> {
    return await this.service.getMessageHistoryOfChannelByChannelUsername(
      request,
    );
  }

  @TelegramProxy()
  async deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequest,
  ): Promise<DeleteMessagesFromChannelByAppIdResponse> {
    return await this.service.deleteMessagesFromChannelByAppId(request);
  }

  @TelegramProxy()
  async deletePostById(
    request: DeletePostByIdRequest,
  ): Promise<DeletePostByIdResponse> {
    return await this.service.deletePostById(request);
  }

  @TelegramProxy()
  async updatePostById(
    request: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdResponse> {
    return await this.service.updatePostById(
      new UpdatePostByIdRequestDto(request),
    );
  }

  @TelegramProxy()
  async inviteToTelegramChannelByUsernames(
    request: InviteToTelegramChannelByUsernamesRequest,
  ): Promise<InviteToTelegramChannelByUsernamesResponse> {
    return await this.service.inviteToChannelByUsernames(request);
  }

  @TelegramProxy()
  async getChannelInfo(
    request: GetChannelInfoRequest,
  ): Promise<GetChannelInfoResponse> {
    return await this.service.getChannelInfo(request);
  }

  @TelegramProxy()
  async readMessages(
    request: ReadMessagesRequest,
  ): Promise<ReadMessagesResponse> {
    return await this.service.readMessages(request);
  }

  @TelegramProxy()
  getEmojisList(): GetEmojisListResponse {
    return this.helper.getEmojisList();
  }

  @TelegramProxy()
  async sendReaction(
    request: SendReactionRequest,
  ): Promise<SendReactionResponse> {
    return await this.service.sendReaction(request);
  }

  @TelegramProxy()
  async cancelReaction(
    request: CancelReactionRequest,
  ): Promise<CancelReactionResponse> {
    return await this.service.cancelReaction(request);
  }

  @TelegramProxy()
  async checkReaction(
    request: CheckReactionRequest,
  ): Promise<CheckReactionResponse> {
    return await this.service.isUserReactedOnMessage(request);
  }

  @TelegramProxy()
  async joinChannel(
    request: JoinLeaveChannelRequest,
  ): Promise<JoinLeaveChannelResponse> {
    return await this.service.joinChannel(request);
  }

  @TelegramProxy()
  async leaveChannel(
    request: JoinLeaveChannelRequest,
  ): Promise<JoinLeaveChannelResponse> {
    return await this.service.leaveChannel(request);
  }

  @TelegramProxy()
  async forwardMessages(
    request: ForwardMessagesRequest,
  ): Promise<ForwardMessagesResponse> {
    return await this.service.forwardMessages(request);
  }

  @TelegramProxy()
  async getChannelParticipant(
    request: GetChannelParticipantRequest,
  ): Promise<GetChannelParticipantResponse> {
    return await this.service.getChannelParticipant(request);
  }

  @TelegramProxy()
  async sendMessageInChannelByChannelId(
    request: SendMessageInChannelByChannelIdRequest,
  ): Promise<SendMessageInChannelByChannelIdResponse> {
    return await this.service.sendMessageToChannelsByAppId(
      this.toSendMessageDto(request),
    );
  }

  private toSendMessageDto(
    request: SendMessageInChannelByChannelIdRequest,
  ): ReturnType<typeof MessageAdapter.toSendMessageRequestDto> {
    try {
      return MessageAdapter.toSendMessageRequestDto(request);
    } catch (e) {
      throw rpcError(e.message, status.INVALID_ARGUMENT);
    }
  }

  @TelegramProxy()
  async downloadFileFromMessage(
    request: DownloadFileFromMessageRequest,
  ): Promise<DownloadFileFromMessageResponse> {
    return await this.service.downloadFileFromMessage(request);
  }

  @TelegramProxy()
  async downloadChannelPhotoById(
    request: DownloadChannelPhotoByIdRequest,
  ): Promise<DownloadChannelPhotoByIdResponse> {
    return await this.service.downloadChannelPhotoById(request);
  }

  @TelegramProxy()
  async editChannelPhotoById(
    request: EditChannelPhotoByIdRequest,
  ): Promise<EditChannelPhotoByIdResponse> {
    return await this.service.editChannelPhotoById(request);
  }

  @TelegramProxy()
  async getContentFromTgMessagesById(
    request: GetContentFromTgMessagesByIdRequest,
  ): Promise<GetContentFromTgMessagesByIdResponse> {
    return this.service.getContentFromTgMessagesById(request);
  }

  @TelegramProxy()
  async createTelegramChannel(
    request: CreateTelegramChannelRequest,
  ): Promise<CreateTelegramChannelResponse> {
    return this.service.createTelegramChannel(request);
  }

  @TelegramProxy()
  async pinMessage(request: PinMessageRequest): Promise<PinMessageResponse> {
    return this.service.pinMessage(request);
  }

  @TelegramProxy()
  async unpinMessage(
    request: UnpinMessageRequest,
  ): Promise<UnpinMessageResponse> {
    return this.service.unpinMessage(request);
  }

  @TelegramProxy()
  async getPinnedMessage(
    request: GetPinnedMessageRequest,
  ): Promise<GetPinnedMessageResponse> {
    return this.service.getPinnedMessage(request);
  }

  @TelegramProxy()
  async getAllPinnedMessages(
    request: GetAllPinnedMessagesRequest,
  ): Promise<GetAllPinnedMessagesResponse> {
    return this.service.getAllPinnedMessages(request);
  }
}
