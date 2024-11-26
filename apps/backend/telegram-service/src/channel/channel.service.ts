import {
  DeletePostByIdRequest,
  DeletePostByIdResponse,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  GetMessageHistoryOfChannelByChannelIdRequest,
  ReactionEmoji_ReactionTypes,
  TelegramChannelServiceErrorCode,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { forwardRef, Inject, Injectable, LoggerService } from '@nestjs/common';
import * as bigInt from 'big-integer';
import { ConstraintViolationError } from 'edgedb/dist/errors';
import { Api, TelegramClient } from 'telegram';
import { RPCError } from 'telegram/errors';

import { TelegramAppService } from '../app';
import { TelegramClientProvider } from '../common/provider/client.provider';
import {
  CreateTelegramPostRequestDto,
  GetTelegramPostByIdResponseDto,
  GetTelegramPostByIdSuccessResponseDto,
  TelegramPostService,
} from '../post';

import { TelegramChannelHelper } from './channel.helper';
import { getLogger } from './channel.logger';
import {
  CancelReactionRequestDto,
  CancelReactionResponseDto,
  ChannelCredentialsDto,
  ChannelDto,
  ChannelErrors,
  CheckReactionRequestDto,
  CheckReactionResponseDto,
  SetAdminedPublicChannelsErrorResponseDto,
  SetAdminedPublicChannelsRequestDto,
  SetAdminedPublicChannelsResponseDto,
  DeleteMessagesFromChannelByAppIdRequestDto,
  DeleteMessagesFromChannelByAppIdResponseDto,
  EditMessageInChannelByAppIdRequestDto,
  EditMessageInChannelByAppIdResponseDto,
  FileDto,
  FileMetadata,
  ForwardMessagesRequestDto,
  ForwardMessagesResponseDto,
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdOutputDto,
  GetChannelInfoRequestDto,
  GetChannelInfoResponseDto,
  GetChannelParticipantSuccessResponseDto,
  GetChannelParticipantRequestDto,
  GetChannelParticipantResponseDto,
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
  SendMessageInChannelByChannelIdOutputDto,
  SendMessageInChannelByChannelIdRequestDto,
  SendMessageInChannelByChannelIdResponseDto,
  SendReactionRequestDto,
  SendReactionResponseDto,
  TelegramClientResponseDto,
  UpdatePostByIdRequestDto,
  UpdatePostByIdResponseDto,
  UpdateTelegramChannelByIdRequestDto,
  UpdateTelegramChannelByIdResponseDto,
  GetChannelInfoSuccessResponseDto,
  ChannelCredentials,
  ContentDiff,
  GetAdminedPublicChannelByIdSuccessResponseDto,
} from './dto';
import {
  GetMessageHistoryOfChannelRequestDto,
  GetMessageHistoryOfChannelSuccessResponseDto,
} from './dto/messageDto/getMessageHistoryOfChannel.dto';
import { GetMessageHistoryOfChannelByChannelUsernameRequestDto } from './dto/messageDto/getMessageHistoryOfChannelByChannelUsername.dto';
import { TelegramChannelClientProvider } from './provider/client.provider';
import { TelegramChannelDatabaseProvider } from './provider/db.provider';
import {
  GetTelegramChannelByUsernameArgs,
  GetTelegramChannelByUsernameReturns,
} from '../../edgeql/queries';
import { GetFullChannelInfoAdapter } from './adapters/fullChannelAdapter';
import { ContentComparor } from './comparors/ContentComparor';
import { FileTelegramChannelService } from './service';

@Injectable()
export class TelegramChannelService {
  private readonly logger: LoggerService = getLogger('TelegramChannelService');
  @Inject(forwardRef(() => TelegramPostService))
  private readonly postService: TelegramPostService;
  @Inject(forwardRef(() => TelegramAppService))
  private readonly appService: TelegramAppService;

  constructor(
    private readonly client: TelegramClientProvider,
    private readonly channelClient: TelegramChannelClientProvider,
    private readonly helper: TelegramChannelHelper,
    private readonly database: TelegramChannelDatabaseProvider,
    readonly fileService: FileTelegramChannelService,
  ) {}

  // async checkExistingChannels(request: ChannelDto[]) {
  //   const { client, error } = await this.getTelegramClientByAppId(
  //     request[0].appId,
  //   );
  //   if (!client) {
  //     if (error) throw new Error(error.message);
  //     else throw new Error('UNRECOGNIZED');
  //   }
  //   const existingUsernames: string[] = [];
  //   try {
  //     await client.connect();
  //     for (const { username } of request) {
  //       const usernameFree: boolean = await this.channelClient.checkUsername({
  //         client,
  //         username,
  //       });
  //       if (!usernameFree) {
  //         existingUsernames.push(username);
  //       }
  //     }
  //   } catch (e) {
  //     throw new Error(e.message);
  //   } finally {
  //     await client.disconnect();
  //   }

  //   if (existingUsernames.length > 0) {
  //     const existingUsernamesStr = existingUsernames.join(', ');
  //     const error: CreateTelegramChannelsErrorResponseDto = {
  //       code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_ALREADY_EXISTS,
  //       message: `channels with usernames: ${existingUsernamesStr} already exists`,
  //     };
  //     throw error;
  //   }
  // }

  // async createTelegramChannel(
  //   request: CreateTelegramChannelsRequestDto,
  // ): Promise<CreateTelegramChannelsResponseDto> {
  //   try {
  //     await this.checkExistingChannels(request.channels);

  //     request.channels.map(
  //       (channel) =>
  //         (channel.selected = channel.selected === undefined ? false : true), // костыль
  //     );

  //     return {
  //       success: {
  //         channels: this.helper.paresChannelOutputDto(
  //           request.channels,
  //           await this.database.createTelegramChannel({
  //             account: request.account,
  //             data: request.channels,
  //           }),
  //         ),
  //       },
  //     };
  //   } catch (e: any) {
  //     if (
  //       e.code !== undefined &&
  //       e.code ===
  //         TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST
  //     ) {
  //       return {
  //         error: e,
  //       };
  //     } else if (e instanceof ConstraintViolationError) {
  //       return {
  //         error: {
  //           message: e.message,
  //           code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //         },
  //       };
  //     } else {
  //       return {
  //         error: {
  //           message: e,
  //           code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //         },
  //       };
  //     }
  //   }
  // }

  // async getTelegramChannelById(
  //   input: GetTelegramChannelByIdRequestDto,
  // ): Promise<GetTelegramChannelByIdResponseDto> {
  //   try {
  //     const channel = await this.database.getTelegramChannelById({
  //       id: input.id,
  //     });

  //     if (channel) {
  //       const raw = String(channel.raw);
  //       const appId = channel.app.id;
  //       return {
  //         success: {
  //           ...channel,
  //           raw,
  //           appId,
  //         },
  //       };
  //     }
  //     return {
  //       error: {
  //         message: 'CHANNEL_DOES_NOT_EXIST',
  //         code: TelegramChannelServiceErrorCode.TELEGRAM_CHANNEL_DOES_NOT_EXIST,
  //       },
  //     };
  //   } catch (e) {
  //     if (e instanceof ConstraintViolationError) {
  //       return {
  //         error: {
  //           message: e.message,
  //           code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //         },
  //       };
  //     } else {
  //       return {
  //         error: {
  //           message: e,
  //           code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //         },
  //       };
  //     }
  //   }
  // }

  // async getTelegramChannelsCountByAccount(
  //   input: GetTelegramChannelsCountByAccountRequestDto,
  // ): Promise<GetTelegramChannelsCountByAccountResponseDto> {
  //   const { account } = input;
  //   const success = await this.database.getTelegramChannelsCountByAccount({
  //     account,
  //   });
  //   if (success) {
  //     return {
  //       success,
  //     };
  //   }
  //   return {
  //     error: {
  //       message: 'UNRECOGNIZED',
  //       code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //     },
  //   };
  // }

  // async getTelegramChannelsByAccount(
  //   input: GetTelegramChannelsByAccountRequestDto,
  // ): Promise<GetTelegramChannelsByAccountResponseDto> {
  //   const { account } = input;
  //   const channels = await this.database.getTelegramChannelsByAccount({
  //     account,
  //   });
  //   if (channels) {
  //     return {
  //       success: { channels },
  //     };
  //   }
  //   return {
  //     error: {
  //       message: 'UNRECOGNIZED',
  //       code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //     },
  //   };
  // }

  // async getTelegramChannelsByAppId(
  //   input: GetTelegramChannelsByAppIdRequestDto,
  // ): Promise<GetTelegramChannelsByAppIdResponseDto> {
  //   const channels = await this.database.getTelegramChannelsByAppId(input);

  //   if (channels) {
  //     return {
  //       success: { channels },
  //     };
  //   } else {
  //     return {
  //       error: {
  //         message: 'TELEGRAM_APP_DOES_NOT_EXIST',
  //         code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
  //       },
  //     };
  //   }
  // }

  // async updateTelegramChannelsById(
  //   input: UpdateTelegramChannelByIdRequestDto,
  // ): Promise<UpdateTelegramChannelByIdResponseDto> {
  //   const success = await this.database.updateTelegramChannelById(input);
  //   if (success) {
  //     return {
  //       success,
  //     };
  //   }
  //   return {
  //     error: {
  //       message: 'UNRECOGNIZED',
  //       code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //     },
  //   };
  // }

  // async deleteTelegramChannelsById(
  //   input: DeleteTelegramChannelByIdRequest,
  // ): Promise<DeleteTelegramChannelByIdResponse> {
  //   const success = await this.database.deleteTelegramChannelById(input);
  //   if (success) {
  //     return {
  //       success,
  //     };
  //   }
  //   return {
  //     error: {
  //       message: 'UNRECOGNIZED',
  //       code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //     },
  //   };
  // }

  // async getAdminedPublicChannelsById(
  //   input: GetAdminedPublicChannelsByIdInputDto,
  // ): Promise<GetAdminedPublicChannelsByIdOutputDto> {
  //   try {
  //     const { id } = input;
  //     const app = await this.appService.getTelegramAppById({ id });
  //     if (!app) {
  //       throw new Error('Telegram App does not exist');
  //     }
  //     const { sessionString, apiHash } = app;
  //     const apiId = parseInt(app.apiId);
  //     const client = this.client.getClient({
  //       stringSession: sessionString,
  //       apiId,
  //       apiHash,
  //       options: {
  //         connectionRetries: 5,
  //       },
  //     });

  //     try {
  //       await this.client.connect(client);
  //       const channelsInfo = await this.channelClient.getAdminedPublicChannels({
  //         ...input,
  //         client,
  //       });
  //       const channels: GetAdminedPublicChannelByIdSuccessResponseDto[] = [];
  //       for (const channel of channelsInfo) {
  //         let url = 'no_photo';
  //         if (channel.photo) {
  //           const peer = this.channelClient.getInputChannel({
  //             channelId: bigInt(channel.channelId),
  //             accessHash: bigInt(channel.accessHash),
  //           });
  //           const savedFile = await this.fileService.saveTgFileToMinio({
  //             client,
  //             media: new Api.MessageMediaPhoto({}),
  //             location: new Api.InputPeerPhotoFileLocation({
  //               peer,
  //               photoId: channel.photo.id,
  //             }),
  //             objectName: channel.photo.id.toString(),
  //           });
  //           url = savedFile.url;
  //         }
  //         channels.push({ ...channel, photo: url });
  //       }
  //       return {
  //         success: { channels },
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }
  //   } catch (error) {
  //     return {
  //       error: {
  //         code: TelegramChannelServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST,
  //         message: 'CHANNELS_NOT_EXISTS',
  //       },
  //     };
  //   }
  // }

  // private async getTelegramClientByChannelId(
  //   channelId: string,
  // ): Promise<TelegramClientResponseDto> {
  //   const { success, error } = await this.getTelegramChannelById({
  //     id: channelId,
  //   });
  //   if (!success || error) {
  //     throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
  //   }
  //   return await this.getTelegramClientByAppId(success.app.id);
  // }

  // private async getTelegramClientByAppId(
  //   appId: string,
  // ): Promise<TelegramClientResponseDto> {
  //   const app = await this.appService.getTelegramAppById({ id: appId });
  //   if (!app) {
  //     throw new Error('TELEGRAM_APP_IS_NOT_EXISTS');
  //   }
  //   const { sessionString, apiHash } = app;
  //   const apiId = parseInt(app.apiId);
  //   const client = this.client.getClient({
  //     stringSession: sessionString,
  //     apiId,
  //     apiHash,
  //     options: {
  //       connectionRetries: 5,
  //     },
  //   });
  //   if (!client) throw new Error(`Invalid client: ${client}`);
  //   return { client };
  // }

  // ParseClientResponse(
  //   clientResponse: TelegramClientResponseDto,
  // ): TelegramClient {
  //   if (!clientResponse.client) {
  //     if (clientResponse.error) throw new Error(clientResponse.error.message);
  //     else throw new Error('UNRECOGNIZED');
  //   }
  //   return clientResponse.client;
  // }

  // async getChannelCredentials({
  //   channelIdStr,
  // }: {
  //   channelIdStr: string;
  // }): Promise<ChannelCredentialsDto> {
  //   const { success } = await this.getTelegramChannelById({
  //     id: channelIdStr,
  //   });
  //   if (!success) {
  //     return {
  //       error: {
  //         code: ChannelErrors.getErrorValue('TELEGRAM_CHANNEL_IS_NOT_EXISTS'),
  //         message: 'TELEGRAM_CHANNEL_IS_NOT_EXISTS',
  //       },
  //     };
  //   }

  //   const { channelId, accessHash, username, appId } = success;
  //   const { client, error } = await this.getTelegramClientByAppId(appId);
  //   if (!client) {
  //     if (error) {
  //       return { error };
  //     } else
  //       return {
  //         error: {
  //           code: ChannelErrors.getErrorValue('UNRECOGNIZED'),
  //           message: 'UNRECOGNIZED',
  //         },
  //       };
  //   }
  //   return {
  //     channel: {
  //       client,
  //       channelId: bigInt(channelId),
  //       accessHash: bigInt(accessHash),
  //       username,
  //       appId,
  //     },
  //   };
  // }

  // async sendSinlgeMessage(
  //   request: SendMessageInChannelByChannelIdRequestDto,
  //   channel: ChannelCredentials,
  // ): Promise<SendMessageInChannelByChannelIdOutputDto> {
  //   const { channelId, username, accessHash, client } = channel;
  //   const message = request.files[0].text ? request.files[0].text : '';
  //   let resp: number;
  //   if (!request.files[0].url || request.files[0].url == '') {
  //     resp = await this.channelClient.sendMessageInChannelByChannelId({
  //       client,
  //       message,
  //       channelId,
  //       accessHash,
  //     });
  //   } else {
  //     const fileMetadata = await FileMetadata.fromUrl(request.files[0].url);
  //     resp = await this.channelClient.sendFile({
  //       sendMessageInput: {
  //         client,
  //         channelId,
  //         accessHash,
  //         message,
  //       },
  //       fileMetadata,
  //     });
  //   }

  //   return {
  //     url: `https://t.me/${username}/${resp}`,
  //     fileIds: [
  //       {
  //         messageContentId: request.files[0].id,
  //         tgId: resp.toString(),
  //       },
  //     ],
  //   };
  // }

  // async sendGroupOfMessages(
  //   request: SendMessageInChannelByChannelIdRequestDto,
  //   channel: ChannelCredentials,
  // ): Promise<SendMessageInChannelByChannelIdOutputDto> {
  //   const { channelId, username, accessHash, client } = channel;
  //   const files: FileDto[] = await this.helper.groupMessages(request.files);
  //   const resp = await this.channelClient.sendFiles({
  //     client,
  //     channelId,
  //     accessHash,
  //     files,
  //   });
  //   const tgId = resp.fileIds.length > 0 ? resp.fileIds[0].tgId : '';
  //   const url = `https://t.me/${username}/${tgId}`;
  //   return {
  //     ...resp,
  //     url,
  //   };
  // }

  // async sendMessages(
  //   request: SendMessageInChannelByChannelIdRequestDto,
  //   channel: ChannelCredentials,
  // ): Promise<SendMessageInChannelByChannelIdResponseDto> {
  //   let response: SendMessageInChannelByChannelIdOutputDto = {
  //     url: ``,
  //     fileIds: [],
  //   };
  //   if (request.files.length == 1) {
  //     response = await this.sendSinlgeMessage(request, channel);
  //   } else {
  //     response = await this.sendGroupOfMessages(request, channel);
  //   }

  //   const { groupedId, fileIds } = response;
  //   const postId = await this.savePostInfoAndGetId({
  //     channel: request.channelId,
  //     url: response.url,
  //     raw: JSON.stringify({ groupedId, fileIds }),
  //   });
  //   return { success: { postId } };
  // }

  // async sendMessageToChannelsByAppId(
  //   request: SendMessageInChannelByChannelIdRequestDto,
  // ): Promise<SendMessageInChannelByChannelIdResponseDto> {
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: request.channelId,
  //     });
  //   if (channel) {
  //     const { client } = channel;
  //     try {
  //       await this.client.connect(client);
  //       return await this.sendMessages(request, channel);
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }
  //   }
  //   return { error };
  // }

  // private async savePostInfoAndGetId({
  //   channel,
  //   url,
  //   raw,
  // }: CreateTelegramPostRequestDto): Promise<string> {
  //   const postId = await this.postService.createTelegramPost({
  //     channel,
  //     url,
  //     raw,
  //   });
  //   if (!postId.success) {
  //     if (postId.error) throw new Error(postId.error.message);
  //     else throw new Error('UNRECOGNIZED');
  //   }
  //   return postId.success.id;
  // }

  // async getMessageHistoryOfChannelByChannelUsername(
  //   input: GetMessageHistoryOfChannelByChannelUsernameRequestDto,
  // ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
  //   const username = input.channelUsername;
  //   const { offset, limit } = input;
  //   let client: TelegramClient | undefined;
  //   try {
  //     client = this.ParseClientResponse(
  //       await this.getTelegramClientByUsername(username),
  //     );
  //     return await this.getMessageHistoryOfChannel({
  //       client,
  //       username,
  //       offset,
  //       limit,
  //     });
  //   } catch (e) {
  //     return {
  //       error: this.helper.providerErrorsHandler({
  //         error: e,
  //       }),
  //     };
  //   } finally {
  //     if (client) await this.client.disconnect(client);
  //   }
  // }

  // async getMessageHistoryOfChannelByChannelId(
  //   input: GetMessageHistoryOfChannelByChannelIdRequest,
  // ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
  //   const { channelId, offset, limit } = input;
  //   const { success } = await this.getTelegramChannelById({
  //     id: channelId,
  //   });
  //   let username = '';
  //   if (success) {
  //     username = success.username;
  //   }

  //   const { client } = await this.getTelegramClientByChannelId(channelId);
  //   if (!client) {
  //     throw new Error();
  //   }

  //   const result = await this.getMessageHistoryOfChannel({
  //     client,
  //     username,
  //     limit,
  //     offset,
  //   });
  //   return result;
  // }

  // async getMessageHistoryOfChannel(
  //   input: GetMessageHistoryOfChannelRequestDto,
  // ): Promise<GetMessageHistoryOfChannelByChannelIdResponseDto> {
  //   try {
  //     await this.client.connect(input.client);
  //     const ifExists = await this.channelClient.checkUsername({
  //       client: input.client,
  //       username: input.username,
  //     });
  //     if (!ifExists) {
  //       throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
  //     }
  //   } catch (error) {
  //     return {
  //       error: this.helper.providerErrorsHandler({
  //         error,
  //       }),
  //     };
  //   }

  //   const result: GetMessageHistoryOfChannelSuccessResponseDto[] = [];

  //   try {
  //     const resultOutput =
  //       await this.channelClient.getMessagesHistoryOfChannelByChannelId({
  //         client: input.client,
  //         username: input.username,
  //         limit: input.limit,
  //         offset: input.offset,
  //       });
  //     for (const messageOutput of resultOutput) {
  //       const message: GetMessageHistoryOfChannelSuccessResponseDto = {
  //         id: messageOutput.id,
  //         type: messageOutput.type,
  //         text: messageOutput.text,
  //         reactions: messageOutput.reactions,
  //       };
  //       if (messageOutput.forwardedFrom) {
  //         let channelUsername = 'dont have access';
  //         try {
  //           const channel = await this.channelClient.getChannelInfo({
  //             client: input.client,
  //             channelId: messageOutput.forwardedFrom.channelId,
  //           });
  //           channelUsername = channel.username;
  //         } catch (e) {
  //           channelUsername = this.helper.providerErrorsHandler({
  //             error: e,
  //           }).message;
  //         }
  //         message.forwardedFrom = {
  //           originalMessageId: messageOutput.forwardedFrom.originalMessageId,
  //           channelUsername: channelUsername,
  //         };
  //       }
  //       // if (messageOutput.media) {
  //       //   const file = await this.channelClient.getFile({
  //       //     client: input.client,
  //       //     media: messageOutput.media,
  //       //     channelUsername: input.channelUsername,
  //       //     messageId: messageOutput.id,
  //       //   });
  //       //   await saveFileData(
  //       //     file.buffer,
  //       //     join(
  //       //       process.cwd(),
  //       //       'testPhotoDownload.' + FileMetadata.GetFileExt(file.mimeType),
  //       //     ),
  //       //   );
  //       // }
  //       result.push(message);
  //     }
  //   } catch (e) {
  //     return {
  //       error: this.helper.providerErrorsHandler({
  //         error: e,
  //       }),
  //     };
  //   } finally {
  //     await this.client.disconnect(input.client);
  //   }

  //   return {
  //     success: {
  //       messages: result,
  //     },
  //   };
  // }

  // async deleteMessagesFromChannelByAppId(
  //   deleteMessagesInput: DeleteMessagesFromChannelByAppIdRequestDto,
  // ): Promise<DeleteMessagesFromChannelByAppIdResponseDto> {
  //   const channelCredentials: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: deleteMessagesInput.channelId,
  //     });

  //   let result;
  //   if (channelCredentials.channel) {
  //     try {
  //       await this.client.connect(channelCredentials.channel.client);
  //       result = await this.channelClient.deleteMessagesFromChannelByChannelId({
  //         client: channelCredentials.channel.client,
  //         channelId: channelCredentials.channel.channelId,
  //         accessHash: channelCredentials.channel.accessHash,
  //         messageIds: deleteMessagesInput.messageIds,
  //       });
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(channelCredentials.channel.client);
  //     }

  //     return {
  //       success: {
  //         deletedAmount: result,
  //       },
  //     };
  //   }
  //   return { error: channelCredentials.error };
  // }

  // private async getPostAndHandleRequest(
  //   postId: string,
  // ): Promise<GetTelegramPostByIdSuccessResponseDto> {
  //   const post = await this.postService.getTelegramPostById({
  //     id: postId,
  //   });

  //   if (!post.success) {
  //     if (!post.error) throw new Error('UNRECOGNIZED');
  //     throw new Error(post.error.message);
  //   }

  //   return post.success;
  // }

  // async deletePostById(
  //   deletePostInput: DeletePostByIdRequest,
  // ): Promise<DeletePostByIdResponse> {
  //   try {
  //     const post = await this.getPostAndHandleRequest(deletePostInput.postId);

  //     const messageIds: number[] = post.messages.map((msg) => Number(msg.tgId));

  //     const resp = await this.deleteMessagesFromChannelByAppId({
  //       channelId: post.channel,
  //       messageIds,
  //     });
  //     await this.deletePostInfo(deletePostInput.postId);

  //     if (resp.success) {
  //       return {
  //         success: {
  //           deletedMessagesAmount: resp.success?.deletedAmount,
  //         },
  //       };
  //     } else {
  //       if (resp.error) return { error: resp.error };
  //       else
  //         return {
  //           error: {
  //             code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //             message: 'UNRECOGNIZED',
  //           },
  //         };
  //     }
  //   } catch (e) {
  //     return {
  //       error: this.helper.providerErrorsHandler({
  //         error: e,
  //       }),
  //     };
  //   }
  // }

  // private async deletePostInfo(id: string): Promise<string> {
  //   const postId = await this.postService.deleteTelegramPostById({
  //     id,
  //   });
  //   if (!postId.success) {
  //     if (postId.error) throw new Error(postId.error.message);
  //     else throw new Error('UNRECOGNIZED');
  //   }
  //   return postId.success.id;
  // }

  // async editMessageInChannelsByAppId(
  //   input: EditMessageInChannelByAppIdRequestDto,
  // ): Promise<EditMessageInChannelByAppIdResponseDto> {
  //   const { channelId, newMessage, newFileMetadata } = input;
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: channelId,
  //     });

  //   if (channel) {
  //     const { client, channelId, accessHash } = channel;
  //     const id = Number(input.messageId);
  //     try {
  //       await this.client.connect(client);
  //       const msg = await this.channelClient.getMessage({
  //         client,
  //         channelId,
  //         accessHash,
  //         id,
  //       });
  //       if (!msg.media && input.newFileMetadata !== undefined) {
  //         throw new RPCError(
  //           'CAN_NOT_ADD_FILE_WHILE_EDITING',
  //           new Api.messages.SendMultiMedia({}),
  //         );
  //       }
  //       if (msg.media && input.newFileMetadata == undefined) {
  //         throw new RPCError(
  //           'CAN_NOT_DELETE_FILE_WHILE_EDITING',
  //           new Api.messages.SendMultiMedia({}),
  //         );
  //       }
  //       await this.channelClient.editMessageInChannelByChannelId({
  //         client,
  //         messageId: id,
  //         newMessage,
  //         newFileMetadata,
  //         channelId,
  //         accessHash,
  //       });
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }
  //   }
  //   return { error };
  // }

  // async GetPostAndHandleError(
  //   id: string,
  // ): Promise<GetTelegramPostByIdSuccessResponseDto> {
  //   const postResp = await this.postService.getTelegramPostById({
  //     id,
  //   });
  //   if (!postResp.success) {
  //     if (!postResp.error) throw new Error('UNRECOGNIZED');
  //     throw new Error('POST_IS_NOT_EXISTS, ' + postResp.error.message);
  //   }
  //   return postResp.success;
  // }

  // async editMessagesInPost(
  //   diff: ContentDiff,
  //   post: GetTelegramPostByIdSuccessResponseDto,
  //   newFiles: FileDto[],
  // ) {
  //   for (const file of diff.mutatedFiles) {
  //     const newFile = newFiles.find((newFile) => newFile.id == file.id);
  //     await this.editMessageInChannelsByAppId({
  //       channelId: post.channel,
  //       messageId: Number(
  //         post.messages.filter((x) => {
  //           if (x.messageContentId == file.prev) {
  //             return x;
  //           }
  //         })[0].tgId,
  //       ),
  //       newMessage: file.text,
  //       newFileMetadata: newFile ? newFile.fileMetadata : undefined,
  //     });
  //   }
  // }

  // updateMessageContentIdInPost(
  //   diff: ContentDiff,
  //   post: GetTelegramPostByIdSuccessResponseDto,
  // ) {
  //   for (const file of diff.mutatedFiles) {
  //     post.messages.map((x) => {
  //       if (x.messageContentId == file.prev) {
  //         x.messageContentId = file.id;
  //       }
  //     });
  //   }
  // }

  // async updatePostById(
  //   input: UpdatePostByIdRequestDto,
  // ): Promise<UpdatePostByIdResponseDto> {
  //   const { oldContent, newContent, postId } = input;
  //   if (!oldContent || !newContent)
  //     return {
  //       error: {
  //         code: TelegramChannelServiceErrorCode.UNRECOGNIZED,
  //         message: 'CONTENT_UNDEFINED',
  //       },
  //     };

  //   const post = await this.GetPostAndHandleError(postId);
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: post.channel,
  //     });

  //   if (channel) {
  //     const { client } = channel;
  //     try {
  //       const newFiles = await this.helper.groupMessages(newContent.files);
  //       const diff = ContentComparor.calcDiff(oldContent, newContent);
  //       await this.client.connect(client);
  //       await this.deleteMessagesFromChannelByAppId({
  //         channelId: post.channel,
  //         messageIds: diff.deletedFiles.map((file) => Number(file.id)),
  //       });

  //       await this.editMessagesInPost(diff, post, newFiles);
  //       this.updateMessageContentIdInPost(diff, post);
  //       await this.postService.updateTelegramPostById({
  //         id: postId,
  //         url: post.url,
  //         channel: post.channel,
  //         raw: '{}',
  //         messages: post.messages,
  //       });

  //       return {
  //         success: { postId: postId },
  //       };
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }
  //   }
  //   return { error };
  // }

  // async inviteToChannelByUsernames(
  //   input: InviteToTelegramChannelByUsernamesRequestDto,
  // ): Promise<InviteToTelegramChannelByUsernamesResponseDto> {
  //   const { id, usernames } = input;
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: id,
  //     });

  //   if (channel) {
  //     const { client, channelId, accessHash } = channel;
  //     try {
  //       await this.client.connect(client);
  //       await this.channelClient.inviteToChannelByUsernames({
  //         client,
  //         usernames,
  //         channelId,
  //         accessHash,
  //       });
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }
  //     return {
  //       success: {
  //         id,
  //       },
  //     };
  //   }
  //   return { error };
  // }

  // async getChannelInfo(
  //   input: GetChannelInfoRequestDto,
  // ): Promise<GetChannelInfoResponseDto> {
  //   const { channelId } = input;
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: channelId,
  //     });
  //   if (channel) {
  //     const { client, channelId, accessHash } = channel;
  //     let success: GetChannelInfoSuccessResponseDto;
  //     try {
  //       await this.client.connect(client);
  //       success = await this.channelClient.getFullChannelInfo({
  //         client,
  //         channelId,
  //         accessHash,
  //       });
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }

  //     return {
  //       success,
  //     };
  //   }
  //   return { error };
  // }

  // async getChannelParticipant(
  //   request: GetChannelParticipantRequestDto,
  // ): Promise<GetChannelParticipantResponseDto> {
  //   const { username, channelId } = request;
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: channelId,
  //     });

  //   let success: GetChannelParticipantSuccessResponseDto;
  //   if (channel) {
  //     const { client, channelId, accessHash } = channel;
  //     try {
  //       await this.client.connect(client);
  //       success = await this.channelClient.getChannelParticipant({
  //         client,
  //         channelId,
  //         accessHash,
  //         username,
  //       });
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }

  //     return {
  //       success,
  //     };
  //   }
  //   return { error };
  // }

  // async readMessages(
  //   readMessagesInput: ReadMessagesRequestDto,
  // ): Promise<ReadMessagesResponseDto> {
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: readMessagesInput.channelId,
  //     });

  //   let read: boolean;
  //   if (channel) {
  //     const { client, channelId, accessHash } = channel;
  //     const ids = readMessagesInput.messageIds.map((id) => Number(id));
  //     try {
  //       await this.client.connect(client);
  //       read = await this.channelClient.readMessageContents({
  //         client,
  //         channelId,
  //         accessHash,
  //         ids,
  //       });
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }

  //     return {
  //       success: { read },
  //     };
  //   }
  //   return { error };
  // }

  // async sendReaction(
  //   input: SendReactionRequestDto,
  // ): Promise<SendReactionResponseDto> {
  //   let client: TelegramClient | undefined = undefined;
  //   const { postId, emoji } = input;
  //   try {
  //     const post = await this.getPostAndHandleRequest(postId);
  //     const { channel, error }: ChannelCredentialsDto =
  //       await this.getChannelCredentials({
  //         channelIdStr: post.channel,
  //       });

  //     if (channel) {
  //       const { channelId, accessHash } = channel;
  //       const type = ReactionEmoji_ReactionTypes.STANDART;
  //       client = channel.client;
  //       const ids = post.messages.map((message) => Number(message.tgId));
  //       const msgId = Number(post.messages[0].tgId);
  //       await this.client.connect(client);
  //       await this.channelClient.readMessageContents({
  //         client,
  //         channelId,
  //         accessHash,
  //         ids,
  //       });
  //       await this.channelClient.sendReaction({
  //         client,
  //         channelId,
  //         accessHash,
  //         msgId,
  //         reaction: {
  //           type,
  //           emoji,
  //         },
  //       });

  //       return {
  //         success: { emoji },
  //       };
  //     }
  //     return { error };
  //   } catch (e) {
  //     return {
  //       error: this.helper.providerErrorsHandler({
  //         error: e,
  //       }),
  //     };
  //   } finally {
  //     if (client) await this.client.disconnect(client);
  //   }
  // }

  // async cancelReaction(
  //   cancelReactionInput: CancelReactionRequestDto,
  // ): Promise<CancelReactionResponseDto> {
  //   let client: TelegramClient | undefined = undefined;
  //   try {
  //     const post = await this.getPostAndHandleRequest(
  //       cancelReactionInput.postId,
  //     );
  //     const { channel, error }: ChannelCredentialsDto =
  //       await this.getChannelCredentials({
  //         channelIdStr: post.channel,
  //       });

  //     if (channel) {
  //       const msgId = Number(post.messages[0].tgId);
  //       const { channelId, accessHash } = channel;
  //       client = channel.client;
  //       await this.client.connect(client);
  //       const resp = await this.channelClient.cancelReaction({
  //         client,
  //         channelId,
  //         accessHash,
  //         msgId,
  //       });
  //       const succeed = Boolean(resp);
  //       return {
  //         success: { succeed },
  //       };
  //     }
  //     return { error };
  //   } catch (e) {
  //     return {
  //       error: this.helper.providerErrorsHandler({
  //         error: e,
  //       }),
  //     };
  //   } finally {
  //     if (client) await this.client.disconnect(client);
  //   }
  // }

  // async isUserReactedOnMessage(
  //   input: CheckReactionRequestDto,
  // ): Promise<CheckReactionResponseDto> {
  //   const { postId, emoji } = input;
  //   let client: TelegramClient | undefined = undefined;
  //   try {
  //     const post = await this.getPostAndHandleRequest(postId);
  //     const { channel, error }: ChannelCredentialsDto =
  //       await this.getChannelCredentials({
  //         channelIdStr: post.channel,
  //       });

  //     if (channel) {
  //       const msgId = Number(post.messages[0].tgId);
  //       const { channelId, accessHash } = channel;
  //       const type = ReactionEmoji_ReactionTypes.STANDART;
  //       client = channel.client;
  //       await this.client.connect(client);
  //       const result = await this.channelClient.checkReacted({
  //         client,
  //         channelId,
  //         accessHash,
  //         msgId,
  //         reaction: {
  //           type,
  //           emoji,
  //         },
  //       });
  //       return {
  //         success: {
  //           isReacted: result,
  //         },
  //       };
  //     }
  //     return { error };
  //   } catch (e) {
  //     return {
  //       error: this.helper.providerErrorsHandler({
  //         error: e,
  //       }),
  //     };
  //   } finally {
  //     if (client) await this.client.disconnect(client);
  //   }
  // }

  // async joinChannel({
  //   channelId,
  // }: JoinLeaveChannelRequestDto): Promise<JoinLeaveChannelResponseDto> {
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: channelId,
  //     });

  //   if (channel) {
  //     const { client, channelId, accessHash } = channel;

  //     try {
  //       await this.client.connect(client);
  //       const channelInfo = await this.channelClient.getChannelInfo({
  //         client,
  //         channelId,
  //       });
  //       if (!channelInfo.member) throw new Error('USER_ALREADY_PARTICIPANT');
  //       await this.channelClient.joinChannel({
  //         client,
  //         channelId,
  //         accessHash,
  //       });
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(client);
  //     }
  //     return {
  //       success: {
  //         succeed: true,
  //       },
  //     };
  //   }
  //   return { error };
  // }

  // async leaveChannel({
  //   channelId,
  // }: JoinLeaveChannelRequestDto): Promise<JoinLeaveChannelResponseDto> {
  //   const { channel, error }: ChannelCredentialsDto =
  //     await this.getChannelCredentials({
  //       channelIdStr: channelId,
  //     });

  //   if (channel) {
  //     const { client, channelId, accessHash } = channel;
  //     try {
  //       await this.client.connect(channel.client);
  //       const channelInfo = await this.channelClient.getChannelInfo({
  //         client: channel.client,
  //         channelId: channel.channelId,
  //       });
  //       // TODO: Need to return errors bellow throw gRPC
  //       if (channelInfo.creator) throw new Error('USER_CREATOR');
  //       if (channelInfo.member) throw new Error('USER_NOT_PARTICIPANT');
  //       await this.channelClient.leaveChannel({
  //         client,
  //         channelId,
  //         accessHash,
  //       });
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(channel.client);
  //     }

  //     return {
  //       success: {
  //         succeed: true,
  //       },
  //     };
  //   }
  //   return { error };
  // }

  // async forwardMessages({
  //   appId,
  //   fromChannelUsername,
  //   toChannelUsername,
  //   messageIds,
  // }: ForwardMessagesRequestDto): Promise<ForwardMessagesResponseDto> {
  //   const clientResponse = await this.getTelegramClientByAppId(appId);
  //   if (!clientResponse.client) {
  //     return {
  //       error: {
  //         ...this.helper.getTelegramClientHandlingError(clientResponse),
  //       },
  //     };
  //   } else {
  //     try {
  //       await this.client.connect(clientResponse.client);

  //       const fromNotExist = await this.channelClient.checkUsername({
  //         client: clientResponse.client,
  //         username: fromChannelUsername,
  //       });
  //       if (fromNotExist) {
  //         throw new Error(
  //           'TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + fromChannelUsername,
  //         );
  //       }

  //       const toNotExist = await this.channelClient.checkUsername({
  //         client: clientResponse.client,
  //         username: toChannelUsername,
  //       });
  //       if (toNotExist) {
  //         throw new Error(
  //           'TELEGRAM_CHANNEL_DOES_NOT_EXIST: ' + toChannelUsername,
  //         );
  //       }

  //       const newMessageId = await this.channelClient.forwardMessages({
  //         client: clientResponse.client,
  //         usernameFrom: fromChannelUsername,
  //         usernameTo: toChannelUsername,
  //         ids: messageIds.map((id) => Number(id)),
  //       });
  //       return { success: { newMessageId: newMessageId.toString() } };
  //     } catch (e) {
  //       return {
  //         error: this.helper.providerErrorsHandler({
  //           error: e,
  //         }),
  //       };
  //     } finally {
  //       await this.client.disconnect(clientResponse.client);
  //     }
  //   }
  // }

  // async getTelegramChannelByUsername(
  //   input: GetTelegramChannelByUsernameArgs,
  // ): Promise<GetTelegramChannelByUsernameReturns> {
  //   return this.database.getTelegramChannelByUsername(input);
  // }

  // async getTelegramClientByUsername(
  //   username: string,
  // ): Promise<TelegramClientResponseDto> {
  //   const channel = await this.getTelegramChannelByUsername({
  //     username,
  //   });
  //   if (!channel) {
  //     throw new Error('TELEGRAM_CHANNEL_IS_NOT_EXISTS');
  //   }
  //   return await this.getTelegramClientByAppId(channel.app.id);
  // }
}
