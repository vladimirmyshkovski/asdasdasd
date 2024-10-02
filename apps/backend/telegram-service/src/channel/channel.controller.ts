import { Controller } from '@nestjs/common';
import {
  TelegramChannelServiceController,
  TelegramChannelServiceControllerMethods,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  GetAdminedPublicChannelsByIdRequest,
  GetAdminedPublicChannelsByIdResponse,
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  GetMessageHistoryOfChannelByAppIdResponse,
  GetMessageHistoryOfChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
  InviteToTelegramChannelByUsernamesRequest,
  InviteToTelegramChannelByUsernamesResponse,
  GetChannelInfoRequest,
  GetChannelInfoResponse,
  GetChannelParticipantRequest,
  GetChannelParticipantResponse,
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  SendReactionRequest,
  SendReactionResponse,
  CheckReactionRequest,
  CheckReactionResponse,
  ReadMessagesRequest,
  ReadMessagesResponse,
  JoinLeaveChannelRequest,
  JoinLeaveChannelResponse,
  ForwardMessagesRequest,
  ForwardMessagesResponse,
  CancelReactionRequest,
  CancelReactionResponse,
  GetEmojisListRequest,
  GetEmojisListResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import {
  CreateTelegramChannelsRequestDto,
  CreateTelegramChannelsResponseDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
  GetTelegramChannelsByAppIdRequestDto,
  GetTelegramChannelsByAppIdResponseDto,
  GetTelegramChannelsCountByAccountRequestDto,
  GetTelegramChannelsCountByAccountResponseDto,
  SendMessageInChannelByAppIdRequestDto,
  UpdatePostByIdRequestDto,
} from './dto';
import { TelegramChannelService } from './channel.service';
import { MinioClientService } from 'modules/minio-client-module/dist';
import { Observable } from 'rxjs';

@Controller()
@TelegramChannelServiceControllerMethods()
export class TelegramChannelController
  implements TelegramChannelServiceController
{
  constructor(
    private readonly service: TelegramChannelService,
    private readonly minio: MinioClientService,
  ) {}

  async createTelegramChannels(
    request: CreateTelegramChannelsRequestDto,
  ): Promise<CreateTelegramChannelsResponseDto> {
    return await this.service.createTelegramChannel(request);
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
    return await this.service.updateTelegramChannelsById(request);
  }

  async deleteTelegramChannelById(
    request: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    return await this.service.deleteTelegramChannelsById(request);
  }

  async getAdminedPublicChannelsById(
    request: GetAdminedPublicChannelsByIdRequest,
  ): Promise<GetAdminedPublicChannelsByIdResponse> {
    return await this.service.getAdminedPublicChannelsById(request);
  }

  async sendMessageInChannelByAppId(
    request: SendMessageInChannelByAppIdRequest,
  ): Promise<SendMessageInChannelByAppIdResponse> {
    return await this.service.sendMessageToChannelsByAppId(
      new SendMessageInChannelByAppIdRequestDto(request),
    );
  }

  async getMessageHistoryOfChannelByAppId(
    request: GetMessageHistoryOfChannelByAppIdRequest,
  ): Promise<GetMessageHistoryOfChannelByAppIdResponse> {
    return await this.service.getMessageHistoryOfChannelByAppId(request);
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

  getEmojisList(request: GetEmojisListRequest): GetEmojisListResponse {
    return this.service.getEmojisList();
  }

  async sendReaction(
    request: SendReactionRequest,
  ): Promise<SendReactionResponse> {
    return await this.service.sendReaction({
      channelId: request.channelId,
      messageId: request.messageId,
      emoji: request.emoji,
    });
  }

  async cancelReaction(
    request: CancelReactionRequest,
  ): Promise<CancelReactionResponse> {
    return await this.service.cancelReaction(request);
  }

  async checkReaction(
    request: CheckReactionRequest,
  ): Promise<CheckReactionResponse> {
    return await this.service.ifUserReactedOnMessage({
      channelId: request.channelId,
      messageId: request.messageId,
      emoji: request.emoji,
    });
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
    // await this.service.sendReaction({
    //   channelId: request.channelId,
    //   msgId: 406,
    //   emoji: '\uD83D\uDC4D',
    //   //emoji: '\uD83D\uDD25',
    // });

    // const resp = await this.service.ifUserReactedOnMessage({
    //   channelId: request.channelId,
    //   messageId: '406',
    //   //emoji: '\uD83D\uDC4D',
    //   emoji: '\uD83D\uDD25',
    // });

    //console.log(resp);

    //try {
    // const resp = await this.service.editMessageInChannelsByAppId({
    //   channelId: request.channelId,
    //   message: {
    //   messageId: 372,
    //   newMessage: 'ggrtghfwe',
    //   newFileUrl: 'http://localhost:9000/bucket/dukov.png',
    // });
    //console.log(resp);
    // } catch (e: any) {
    //   console.log(e);
    // }

    // saveFileData(
    //   await getAllFileData('http://localhost:9000/bucket/blat.mp4'),
    //   'src/app/files/videos/blat_copy.mp4',
    // );

    // const res = await this.minio.presignedGetObject({
    //   account: '',
    //   bucketName: 'bucket',
    //   objectName: 'blat.mp4',
    // });

    // try {
    //   // const fmd = await FileMetadata.fromUrl(
    //   //   'http://localhost:9000/bucket/blat.mp4',
    //   // );
    //   console.log(res);
    // } catch (err) {
    //   console.log(err);
    // }

    return await this.service.getChannelParticipant(request);
  }
}
