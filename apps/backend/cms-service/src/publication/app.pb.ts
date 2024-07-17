/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "telegram";

export interface CreateTelegramAppRequest {
  account: string;
  phone: string;
  apiId: string;
  apiHash: string;
  password: string;
}

export interface CreateTelegramAppSuccessResponse {
  id: string;
}

export interface CreateTelegramAppErrorResponse {
  code: CreateTelegramAppErrorResponse_ErrorCode;
  message: string;
}

export enum CreateTelegramAppErrorResponse_ErrorCode {
  TELEGRAM_APP_ALREADY_EXISTS = 0,
  TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS = 1,
  TELEGRAM_APP_WITH_PHONE_NUMBER_ALREADY_EXISTS = 2,
  UNRECOGNIZED = -1,
}

export interface CreateTelegramAppResponse {
  success?: CreateTelegramAppSuccessResponse | undefined;
  error?: CreateTelegramAppErrorResponse | undefined;
}

export interface GetTelegramAppByIdRequest {
  id: string;
}

export interface GetTelegramAppByIdSuccessResponse {
  id: string;
  account: string;
  phone: string;
  apiId: string;
  apiHash: string;
  active: boolean;
  password?: string | undefined;
}

export interface GetTelegramAppByIdErrorResponse {
  code: GetTelegramAppByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetTelegramAppByIdErrorResponse_ErrorCode {
  ACCOUNT_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetTelegramAppByIdResponse {
  success?: GetTelegramAppByIdSuccessResponse | undefined;
  error?: GetTelegramAppByIdErrorResponse | undefined;
}

export interface UpdateTelegramAppByIdRequest {
  id: string;
  sessionString: string;
  password: string;
}

export interface UpdateTelegramAppByIdSuccessResponse {
  id: string;
}

export interface UpdateTelegramAppByIdErrorResponse {
  code: UpdateTelegramAppByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdateTelegramAppByIdErrorResponse_ErrorCode {
  APP_NOT_EXIST = 0,
  INVALID_APP_SESSION = 1,
  INVALID_APP_PASSWORD = 2,
  UNRECOGNIZED = -1,
}

export interface UpdateTelegramAppByIdResponse {
  success?: UpdateTelegramAppByIdSuccessResponse | undefined;
  error?: UpdateTelegramAppByIdErrorResponse | undefined;
}

export interface GetTelegramAppsByAccountRequest {
  account: string;
  offset?: number | undefined;
  limit?: number | undefined;
}

export interface GetTelegramAppsByAccountApp {
  id: string;
  account: string;
  phone: string;
  apiId: string;
  apiHash: string;
  active: boolean;
  password: string;
}

export interface GetTelegramAppsByAccountSuccessResponse {
  apps: GetTelegramAppsByAccountApp[];
}

export interface GetTelegramAppsByAccountErrorResponse {
  code: GetTelegramAppsByAccountErrorResponse_ErrorCode;
  message: string;
}

export enum GetTelegramAppsByAccountErrorResponse_ErrorCode {
  ACCOUNT_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetTelegramAppsByAccountResponse {
  success?: GetTelegramAppsByAccountSuccessResponse | undefined;
  error?: GetTelegramAppsByAccountErrorResponse | undefined;
}

export interface SendCodeByAppIdRequest {
  id: string;
}

export interface SendCodeByAppIdSuccessResponse {
  sent: boolean;
}

export interface SendCodeByAppIdErrorResponse {
  code: SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode;
  message: string;
}

export enum SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode {
  APP_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface SendCodeByAppIdResponse {
  success?: SendCodeByAppIdSuccessResponse | undefined;
  error?: SendCodeByAppIdErrorResponse | undefined;
}

export interface VerifyCodeByAppIdRequest {
  id: string;
  code: string;
}

export interface VerifyCodeByAppIdSuccessResponse {
  verified: boolean;
}

export interface VerifyCodeByAppIdErrorResponse {
  code: VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode;
  message: string;
}

export enum VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode {
  APP_DOES_NOT_EXIST = 0,
  INVALID_CODE = 1,
  UNRECOGNIZED = -1,
}

export interface VerifyCodeByAppIdResponse {
  success?: VerifyCodeByAppIdSuccessResponse | undefined;
  error?: VerifyCodeByAppIdErrorResponse | undefined;
}

export interface GetAdminedPublicChannelsByAppIdRequest {
  id: string;
  byLocation?: boolean | undefined;
  checkLimit?: boolean | undefined;
}

export interface GetAdminedPublicChannelsByAppIdPhoto {
  id: string;
  buffer: string;
}

export interface GetAdminedPublicChannelByAppIdSuccessResponse {
  title: string;
  participantsCount: number;
  creator: boolean;
  date: string;
  username: string;
  channelId: string;
  accessHash: string;
  photo: GetAdminedPublicChannelsByAppIdPhoto | undefined;
}

export interface GetAdminedPublicChannelsByAppIdSuccessResponse {
  channels: GetAdminedPublicChannelByAppIdSuccessResponse[];
}

export interface GetAdminedPublicChannelsByAppIdErrorResponse {
  code: GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetAdminedPublicChannelsByAppIdErrorResponse_ErrorCode {
  CHANNELS_NOT_EXISTS = 0,
  UNRECOGNIZED = -1,
}

export interface GetAdminedPublicChannelsByAppIdResponse {
  success?: GetAdminedPublicChannelsByAppIdSuccessResponse | undefined;
  error?: GetAdminedPublicChannelsByAppIdErrorResponse | undefined;
}

export interface SendMessageInChannelByAppIdRequest {
  appId: string;
  channelId: string;
  message: string;
  files: FileRequest[];
}

export interface FileRequest {
  text: string;
  url: string;
  id: string;
}

export interface SendMessageInChannelByAppIdResponse {
  success?: SendMessageInChannelByAppIdSuccessResponse | undefined;
  error?: SendMessageInChannelByAppIdErrorResponse | undefined;
}

export interface SendMessageInChannelByAppIdErrorResponse {
  code: SendMessageInChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export enum SendMessageInChannelByAppIdErrorResponse_ErrorCode {
  TELEGRAM_APP_IS_NOT_EXISTS = 0,
  TELEGRAM_CHANNEL_IS_NOT_EXISTS = 1,
  FILE_IS_TOO_BIG = 2,
  CAN_NOT_GROUP_DIFFERENT_FILES = 3,
  WRONG_FILE_URL = 4,
  CAN_NOT_SEND_EMPTY_FILE = 5,
  UNRECOGNIZED = -1,
}

export interface SendMessageInChannelByAppIdSuccessResponse {
  postId: string;
}

export interface RestoreMessagesByPostIdRequest {
  postId: string;
  content: string;
}

export interface RestoreMessagesByPostIdResponse {
  success?: RestoreMessagesByPostIdSuccessResponse | undefined;
  error?: RestoreMessagesByPostIdErrorResponse | undefined;
}

export interface RestoreMessagesByPostIdErrorResponse {
  code: RestoreMessagesByPostIdErrorResponse_ErrorCode;
  message: string;
}

export enum RestoreMessagesByPostIdErrorResponse_ErrorCode {
  TELEGRAM_APP_IS_NOT_EXISTS = 0,
  TELEGRAM_CHANNEL_IS_NOT_EXISTS = 1,
  POST_IS_NOT_EXISTS = 2,
  UNRECOGNIZED = -1,
}

export interface RestoreMessagesByPostIdSuccessResponse {
  postId: string;
}

export interface GetMessageHistoryOfChannelByAppIdRequest {
  appId: string;
  channelId: string;
  limit: number;
  offset: number;
}

export interface GetMessageHistoryOfChannelByAppIdResponse {
  success?: MessagesHistoryOfChannelByAppIdSuccessResponse | undefined;
  error?: GetMessageHistoryOfChannelByAppIdErrorResponse | undefined;
}

export interface GetMessageHistoryOfChannelByAppIdErrorResponse {
  code: GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode {
  TELEGRAM_APP_IS_NOT_EXISTS = 0,
  TELEGRAM_CHANNEL_IS_NOT_EXISTS = 1,
  UNRECOGNIZED = -1,
}

export interface MessagesHistoryOfChannelByAppIdSuccessResponse {
  messages: GetMessageHistoryOfChannelByAppIdSuccessResponse[];
}

export interface GetMessageHistoryOfChannelByAppIdSuccessResponse {
  id: number;
  type: GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType;
  text: string;
  reactions: ReactionFromMessage[];
}

export enum GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType {
  REGULAR = 0,
  SERVICE = 1,
  UNRECOGNIZED = -1,
}

export interface ReactionFromMessage {
  count: number;
  reactionEmoji: ReactionEmoji | undefined;
}

export interface ReactionEmoji {
  type: ReactionEmoji_ReactionTypes;
  emoji?: string | undefined;
}

export enum ReactionEmoji_ReactionTypes {
  EMPTY = 0,
  STANDART = 1,
  CUSTOM = 2,
  UNRECOGNIZED = -1,
}

export interface DeleteMessagesFromChannelByAppIdRequest {
  postId: string;
  messageIds: number[];
}

export interface DeleteMessagesFromChannelByAppIdResponse {
  success?: DeleteMessagesFromChannelByAppIdSuccessResponse | undefined;
  error?: DeleteMessagesFromChannelByAppIdErrorResponse | undefined;
}

export interface DeleteMessagesFromChannelByAppIdErrorResponse {
  code: DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export enum DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode {
  TELEGRAM_APP_IS_NOT_EXISTS = 0,
  TELEGRAM_CHANNEL_IS_NOT_EXISTS = 1,
  MESSAGE_ID_INVALID = 2,
  MESSAGE_DELETE_FORBIDDEN = 3,
  UNRECOGNIZED = -1,
}

export interface DeleteMessagesFromChannelByAppIdSuccessResponse {
  deletedAmount: number;
}

/** ////// */
export interface EditMessageInChannelByAppIdRequest {
  appId: string;
  channelId: string;
  messageId: number;
  newMessage?: string | undefined;
  newFileUrl?: string | undefined;
}

export interface EditMessageInChannelByAppIdResponse {
  success?: EditMessageInChannelByAppIdSuccessResponse | undefined;
  error?: EditMessageInChannelByAppIdErrorResponse | undefined;
}

export interface EditMessageInChannelByAppIdErrorResponse {
  code: EditMessageInChannelByAppIdErrorResponse_ErrorCode;
  message: string;
}

export enum EditMessageInChannelByAppIdErrorResponse_ErrorCode {
  TELEGRAM_APP_IS_NOT_EXISTS = 0,
  TELEGRAM_CHANNEL_IS_NOT_EXISTS = 1,
  MESSAGE_IS_NOT_EXISTS = 2,
  MESSAGE_IS_NOT_MODIFIED = 3,
  CAN_NOT_CHANGE_ON_THIS_FILE = 4,
  WRONG_FILE_URL = 5,
  UNRECOGNIZED = -1,
}

export interface EditMessageInChannelByAppIdSuccessResponse {
  appId: string;
  channelId: string;
}

/** ////// */
export interface InviteToChannelByUsernamesRequest {
  appId: string;
  channelId: string;
  usernames: string[];
}

export interface InviteToChannelByUsernamesResponse {
  success?: InviteToChannelByUsernamesSuccessResponse | undefined;
  error?: InviteToChannelByUsernamesErrorResponse | undefined;
}

export interface InviteToChannelByUsernamesErrorResponse {
  code: InviteToChannelByUsernamesErrorResponse_ErrorCode;
  message: string;
}

export enum InviteToChannelByUsernamesErrorResponse_ErrorCode {
  TELEGRAM_APP_IS_NOT_EXISTS = 0,
  TELEGRAM_CHANNEL_IS_NOT_EXISTS = 1,
  USER_IS_NOT_EXISTS = 2,
  UNRECOGNIZED = -1,
}

export interface InviteToChannelByUsernamesSuccessResponse {
  appId: string;
  channelId: string;
}

/** ////// */
export interface GetChannelInfoRequest {
  appId: string;
  channelId: string;
}

export interface GetChannelInfoResponse {
  success?: GetChannelInfoSuccessResponse | undefined;
  error?: GetChannelInfoErrorResponse | undefined;
}

export interface GetChannelInfoErrorResponse {
  code: GetChannelInfoErrorResponse_ErrorCode;
  message: string;
}

export enum GetChannelInfoErrorResponse_ErrorCode {
  TELEGRAM_APP_IS_NOT_EXISTS = 0,
  TELEGRAM_CHANNEL_IS_NOT_EXISTS = 1,
  UNRECOGNIZED = -1,
}

export interface GetChannelInfoSuccessResponse {
  blocked: boolean;
  hiddenPrehistory: boolean;
  antispam: boolean;
  participantsHidden: boolean;
  about: string;
  participantsCount: number;
  adminsCount: number;
  kickedCount: number;
  bannedCount: number;
  onlineCount?: number | undefined;
  unreadCount: number;
  pinnedMsgId?: number | undefined;
  linkedChatId?: number | undefined;
}

/** ///// */
export interface GetChannelParticipantRequest {
  appId: string;
  channelId: string;
  username: string;
}

export interface GetChannelParticipantResponse {
  success?: GetChannelParticipantSuccessResponse | undefined;
  error?: GetChannelParticipantErrorResponse | undefined;
}

export interface GetChannelParticipantErrorResponse {
  code: GetChannelParticipantErrorResponse_ErrorCode;
  message: string;
}

export enum GetChannelParticipantErrorResponse_ErrorCode {
  TELEGRAM_APP_IS_NOT_EXISTS = 0,
  TELEGRAM_CHANNEL_IS_NOT_EXISTS = 1,
  USER_IS_NOT_EXISTS = 2,
  USER_IS_NOT_PARTICIPANT = 3,
  CHAT_ADMIN_REQUIRED = 4,
  UNRECOGNIZED = -1,
}

export interface GetChannelParticipantSuccessResponse {
  dateJoined: string;
}

export interface CheckFileLoadingProgressRequest {
  url: string;
}

export interface CheckFileLoadingProgressResponse {
  success?: CheckFileLoadingProgressSuccessResponse | undefined;
  error?: CheckFileLoadingProgressErrorResponse | undefined;
}

export interface CheckFileLoadingProgressErrorResponse {
  code: CheckFileLoadingProgressErrorResponse_ErrorCode;
  message: string;
}

export enum CheckFileLoadingProgressErrorResponse_ErrorCode {
  FILES_ARE_NOT_LOADING_NOW = 0,
  UNRECOGNIZED = -1,
}

export interface CheckFileLoadingProgressSuccessResponse {
  progress: number;
}

export const TELEGRAM_PACKAGE_NAME = "telegram";

export interface TelegramAppServiceClient {
  createTelegramApp(request: CreateTelegramAppRequest): Observable<CreateTelegramAppResponse>;

  getTelegramAppById(request: GetTelegramAppByIdRequest): Observable<GetTelegramAppByIdResponse>;

  updateTelegramAppById(request: UpdateTelegramAppByIdRequest): Observable<UpdateTelegramAppByIdResponse>;

  getTelegramAppsByAccount(request: GetTelegramAppsByAccountRequest): Observable<GetTelegramAppsByAccountResponse>;

  sendCodeByAppId(request: SendCodeByAppIdRequest): Observable<SendCodeByAppIdResponse>;

  verifyCodeByAppId(request: VerifyCodeByAppIdRequest): Observable<VerifyCodeByAppIdResponse>;

  /**
   * rpc SendCodeByAppId (SendCodeByAppIdRequest) returns (SendCodeByAppIdResponse) {}
   * rpc SignInByAppId(SignInByAppIdRequest) returns (SignInByAppIdResponse) {}
   * rpc SignInWithPasswordByAppId(SignInWithPasswordByAppIdRequest) returns (SignInWithPasswordByAppIdResponse) {}
   */

  getAdminedPublicChannelsByAppId(
    request: GetAdminedPublicChannelsByAppIdRequest,
  ): Observable<GetAdminedPublicChannelsByAppIdResponse>;

  sendMessageInChannelByAppId(
    request: SendMessageInChannelByAppIdRequest,
  ): Observable<SendMessageInChannelByAppIdResponse>;

  getMessageHistoryOfChannelByAppId(
    request: GetMessageHistoryOfChannelByAppIdRequest,
  ): Observable<GetMessageHistoryOfChannelByAppIdResponse>;

  deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequest,
  ): Observable<DeleteMessagesFromChannelByAppIdResponse>;

  editMessageInChannelByAppId(
    request: EditMessageInChannelByAppIdRequest,
  ): Observable<EditMessageInChannelByAppIdResponse>;

  inviteToChannelByUsernames(
    request: InviteToChannelByUsernamesRequest,
  ): Observable<InviteToChannelByUsernamesResponse>;

  getChannelInfo(request: GetChannelInfoRequest): Observable<GetChannelInfoResponse>;

  getChannelParticipant(request: GetChannelParticipantRequest): Observable<GetChannelParticipantResponse>;

  checkFileLoadingProgress(request: CheckFileLoadingProgressRequest): Observable<CheckFileLoadingProgressResponse>;

  restoreMessagesByPostId(request: RestoreMessagesByPostIdRequest): Observable<RestoreMessagesByPostIdResponse>;
}

export interface TelegramAppServiceController {
  createTelegramApp(
    request: CreateTelegramAppRequest,
  ): Promise<CreateTelegramAppResponse> | Observable<CreateTelegramAppResponse> | CreateTelegramAppResponse;

  getTelegramAppById(
    request: GetTelegramAppByIdRequest,
  ): Promise<GetTelegramAppByIdResponse> | Observable<GetTelegramAppByIdResponse> | GetTelegramAppByIdResponse;

  updateTelegramAppById(
    request: UpdateTelegramAppByIdRequest,
  ): Promise<UpdateTelegramAppByIdResponse> | Observable<UpdateTelegramAppByIdResponse> | UpdateTelegramAppByIdResponse;

  getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountRequest,
  ):
    | Promise<GetTelegramAppsByAccountResponse>
    | Observable<GetTelegramAppsByAccountResponse>
    | GetTelegramAppsByAccountResponse;

  sendCodeByAppId(
    request: SendCodeByAppIdRequest,
  ): Promise<SendCodeByAppIdResponse> | Observable<SendCodeByAppIdResponse> | SendCodeByAppIdResponse;

  verifyCodeByAppId(
    request: VerifyCodeByAppIdRequest,
  ): Promise<VerifyCodeByAppIdResponse> | Observable<VerifyCodeByAppIdResponse> | VerifyCodeByAppIdResponse;

  /**
   * rpc SendCodeByAppId (SendCodeByAppIdRequest) returns (SendCodeByAppIdResponse) {}
   * rpc SignInByAppId(SignInByAppIdRequest) returns (SignInByAppIdResponse) {}
   * rpc SignInWithPasswordByAppId(SignInWithPasswordByAppIdRequest) returns (SignInWithPasswordByAppIdResponse) {}
   */

  getAdminedPublicChannelsByAppId(
    request: GetAdminedPublicChannelsByAppIdRequest,
  ):
    | Promise<GetAdminedPublicChannelsByAppIdResponse>
    | Observable<GetAdminedPublicChannelsByAppIdResponse>
    | GetAdminedPublicChannelsByAppIdResponse;

  sendMessageInChannelByAppId(
    request: SendMessageInChannelByAppIdRequest,
  ):
    | Promise<SendMessageInChannelByAppIdResponse>
    | Observable<SendMessageInChannelByAppIdResponse>
    | SendMessageInChannelByAppIdResponse;

  getMessageHistoryOfChannelByAppId(
    request: GetMessageHistoryOfChannelByAppIdRequest,
  ):
    | Promise<GetMessageHistoryOfChannelByAppIdResponse>
    | Observable<GetMessageHistoryOfChannelByAppIdResponse>
    | GetMessageHistoryOfChannelByAppIdResponse;

  deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequest,
  ):
    | Promise<DeleteMessagesFromChannelByAppIdResponse>
    | Observable<DeleteMessagesFromChannelByAppIdResponse>
    | DeleteMessagesFromChannelByAppIdResponse;

  editMessageInChannelByAppId(
    request: EditMessageInChannelByAppIdRequest,
  ):
    | Promise<EditMessageInChannelByAppIdResponse>
    | Observable<EditMessageInChannelByAppIdResponse>
    | EditMessageInChannelByAppIdResponse;

  inviteToChannelByUsernames(
    request: InviteToChannelByUsernamesRequest,
  ):
    | Promise<InviteToChannelByUsernamesResponse>
    | Observable<InviteToChannelByUsernamesResponse>
    | InviteToChannelByUsernamesResponse;

  getChannelInfo(
    request: GetChannelInfoRequest,
  ): Promise<GetChannelInfoResponse> | Observable<GetChannelInfoResponse> | GetChannelInfoResponse;

  getChannelParticipant(
    request: GetChannelParticipantRequest,
  ): Promise<GetChannelParticipantResponse> | Observable<GetChannelParticipantResponse> | GetChannelParticipantResponse;

  checkFileLoadingProgress(
    request: CheckFileLoadingProgressRequest,
  ):
    | Promise<CheckFileLoadingProgressResponse>
    | Observable<CheckFileLoadingProgressResponse>
    | CheckFileLoadingProgressResponse;

  restoreMessagesByPostId(
    request: RestoreMessagesByPostIdRequest,
  ):
    | Promise<RestoreMessagesByPostIdResponse>
    | Observable<RestoreMessagesByPostIdResponse>
    | RestoreMessagesByPostIdResponse;
}

export function TelegramAppServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = [
      "createTelegramApp",
      "getTelegramAppById",
      "updateTelegramAppById",
      "getTelegramAppsByAccount",
      "sendCodeByAppId",
      "verifyCodeByAppId",
      "getAdminedPublicChannelsByAppId",
      "sendMessageInChannelByAppId",
      "getMessageHistoryOfChannelByAppId",
      "deleteMessagesFromChannelByAppId",
      "editMessageInChannelByAppId",
      "inviteToChannelByUsernames",
      "getChannelInfo",
      "getChannelParticipant",
      "checkFileLoadingProgress",
      "restoreMessagesByPostId",
    ];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("TelegramAppService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("TelegramAppService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const TELEGRAM_APP_SERVICE_NAME = "TelegramAppService";
