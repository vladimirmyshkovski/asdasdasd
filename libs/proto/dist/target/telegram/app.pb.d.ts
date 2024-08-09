import { Observable } from "rxjs";
export declare const protobufPackage = "telegram";
export declare enum TelegramAppServiceErrorCode {
    TELEGRAM_APP_DOES_NOT_EXIST = 0,
    TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS = 1,
    TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS = 2,
    TELEGRAM_APP_INVALID_SESSION = 3,
    TELEGRAM_APP_INVALID_PASSWORD = 4,
    TELEGRAM_APP_INVALID_CODE = 5,
    TELEGRAM_APP_ALREADY_EXISTS = 6,
    TELEGRAM_APP_ALREADY_ACTIVATED = 7,
    TELEGRAM_APP_ALREADY_DEACTIVATED = 8,
    TELEGRAM_CHANNEL_DOES_NOT_EXISTS = 9,
    TELEGRAM_CHANNELS_DOES_NOT_EXISTS = 10,
    ACCOUNT_DOES_NOT_EXISTS = 11,
    FILES_ARE_NOT_LOADING_NOW = 12,
    USER_DOES_NOT_EXISTS = 13,
    USER_IS_NOT_PARTICIPANT = 14,
    CHAT_ADMIN_REQUIRED = 15,
    MESSAGE_IS_NOT_EXISTS = 16,
    MESSAGE_IS_NOT_MODIFIED = 17,
    CAN_NOT_CHANGE_ON_THIS_FILE = 18,
    WRONG_FILE_URL = 19,
    POST_IS_NOT_EXISTS = 20,
    MESSAGE_ID_INVALID = 21,
    MESSAGE_DELETE_FORBIDDEN = 22,
    FILE_IS_TOO_BIG = 23,
    CAN_NOT_GROUP_DIFFERENT_FILES = 24,
    CAN_NOT_SEND_EMPTY_FILE = 25,
    UNRECOGNIZED = -1
}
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
    code: TelegramAppServiceErrorCode;
    message: string;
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
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface GetTelegramAppByIdResponse {
    success?: GetTelegramAppByIdSuccessResponse | undefined;
    error?: GetTelegramAppByIdErrorResponse | undefined;
}
export interface UpdateTelegramAppByIdRequest {
    id: string;
    sessionString?: string | undefined;
    password?: string | undefined;
    active?: boolean | undefined;
}
export interface UpdateTelegramAppByIdSuccessResponse {
    id: string;
}
export interface UpdateTelegramAppByIdErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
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
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface GetTelegramAppsByAccountResponse {
    success?: GetTelegramAppsByAccountSuccessResponse | undefined;
    error?: GetTelegramAppsByAccountErrorResponse | undefined;
}
export interface GetTelegramAppsCountByAccountRequest {
    account: string;
}
export interface GetTelegramAppsCountByAccountSuccessResponse {
    count: number;
}
export interface GetTelegramAppsCountByAccountErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface GetTelegramAppsCountByAccountResponse {
    success?: GetTelegramAppsCountByAccountSuccessResponse | undefined;
    error?: GetTelegramAppsCountByAccountErrorResponse | undefined;
}
export interface DeleteTelegramAppByIdRequest {
    id: string;
}
export interface DeleteTelegramAppByIdSuccessResponse {
    id: string;
}
export interface DeleteTelegramAppByIdErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface DeleteTelegramAppByIdResponse {
    success?: DeleteTelegramAppByIdSuccessResponse | undefined;
    error?: DeleteTelegramAppByIdErrorResponse | undefined;
}
export interface SendCodeByIdRequest {
    id: string;
}
export interface SendCodeByIdSuccessResponse {
    sent: boolean;
}
export interface SendCodeByIdErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface SendCodeByIdResponse {
    success?: SendCodeByIdSuccessResponse | undefined;
    error?: SendCodeByIdErrorResponse | undefined;
}
export interface VerifyCodeByIdRequest {
    id: string;
    code: string;
}
export interface VerifyCodeByIdSuccessResponse {
    verified: boolean;
}
export interface VerifyCodeByIdErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface VerifyCodeByIdResponse {
    success?: VerifyCodeByIdSuccessResponse | undefined;
    error?: VerifyCodeByIdErrorResponse | undefined;
}
export interface GetAdminedPublicChannelsByIdRequest {
    id: string;
    byLocation?: boolean | undefined;
    checkLimit?: boolean | undefined;
}
export interface GetAdminedPublicChannelsByIdPhoto {
    id: string;
    buffer: string;
}
export interface GetAdminedPublicChannelByIdSuccessResponse {
    title: string;
    participantsCount: number;
    creator: boolean;
    date: string;
    username: string;
    channelId: string;
    accessHash: string;
    photo: GetAdminedPublicChannelsByIdPhoto | undefined;
}
export interface GetAdminedPublicChannelsByIdSuccessResponse {
    channels: GetAdminedPublicChannelByIdSuccessResponse[];
}
export interface GetAdminedPublicChannelsByIdErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface GetAdminedPublicChannelsByIdResponse {
    success?: GetAdminedPublicChannelsByIdSuccessResponse | undefined;
    error?: GetAdminedPublicChannelsByIdErrorResponse | undefined;
}
export interface Content {
    message: string;
    files: FileRequest[];
}
export interface SendMessageInChannelByAppIdRequest {
    channelId: string;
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
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface SendMessageInChannelByAppIdSuccessResponse {
    postId: string;
}
export interface GetMessageHistoryOfChannelByAppIdRequest {
    channelId: string;
    limit: number;
    offset: number;
}
export interface GetMessageHistoryOfChannelByAppIdResponse {
    success?: MessagesHistoryOfChannelByAppIdSuccessResponse | undefined;
    error?: GetMessageHistoryOfChannelByAppIdErrorResponse | undefined;
}
export interface GetMessageHistoryOfChannelByAppIdErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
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
export declare enum GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType {
    REGULAR = 0,
    SERVICE = 1,
    UNRECOGNIZED = -1
}
export interface ReactionFromMessage {
    count: number;
    reactionEmoji: ReactionEmoji | undefined;
}
export interface ReactionEmoji {
    type: ReactionEmoji_ReactionTypes;
    emoji?: string | undefined;
}
export declare enum ReactionEmoji_ReactionTypes {
    EMPTY = 0,
    STANDART = 1,
    CUSTOM = 2,
    UNRECOGNIZED = -1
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
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface DeleteMessagesFromChannelByAppIdSuccessResponse {
    deletedAmount: number;
}
export interface EditMessageInChannelByAppIdRequest {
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
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface EditMessageInChannelByAppIdSuccessResponse {
    channelId: string;
}
export interface UpdatePostByIdRequest {
    postId: string;
    oldContent: Content | undefined;
    newContent: Content | undefined;
}
export interface UpdatePostByIdResponse {
    success?: UpdatePostByIdSuccessResponse | undefined;
    error?: UpdatePostByIdErrorResponse | undefined;
}
export interface UpdatePostByIdErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface UpdatePostByIdSuccessResponse {
    postId: string;
}
export interface InviteToChannelByUsernamesRequest {
    channelId: string;
    usernames: string[];
}
export interface InviteToChannelByUsernamesResponse {
    success?: InviteToChannelByUsernamesSuccessResponse | undefined;
    error?: InviteToChannelByUsernamesErrorResponse | undefined;
}
export interface InviteToChannelByUsernamesErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface InviteToChannelByUsernamesSuccessResponse {
    channelId: string;
}
export interface GetChannelInfoRequest {
    channelId: string;
}
export interface GetChannelInfoResponse {
    success?: GetChannelInfoSuccessResponse | undefined;
    error?: GetChannelInfoErrorResponse | undefined;
}
export interface GetChannelInfoErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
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
export interface GetChannelParticipantRequest {
    channelId: string;
    username: string;
}
export interface GetChannelParticipantResponse {
    success?: GetChannelParticipantSuccessResponse | undefined;
    error?: GetChannelParticipantErrorResponse | undefined;
}
export interface GetChannelParticipantErrorResponse {
    code: TelegramAppServiceErrorCode;
    message: string;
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
    code: TelegramAppServiceErrorCode;
    message: string;
}
export interface CheckFileLoadingProgressSuccessResponse {
    progress: number;
}
export declare const TELEGRAM_PACKAGE_NAME = "telegram";
export interface TelegramAppServiceClient {
    createTelegramApp(request: CreateTelegramAppRequest): Observable<CreateTelegramAppResponse>;
    getTelegramAppById(request: GetTelegramAppByIdRequest): Observable<GetTelegramAppByIdResponse>;
    updateTelegramAppById(request: UpdateTelegramAppByIdRequest): Observable<UpdateTelegramAppByIdResponse>;
    deleteTelegramAppById(request: DeleteTelegramAppByIdRequest): Observable<DeleteTelegramAppByIdResponse>;
    getTelegramAppsByAccount(request: GetTelegramAppsByAccountRequest): Observable<GetTelegramAppsByAccountResponse>;
    getTelegramAppsCountByAccount(request: GetTelegramAppsCountByAccountRequest): Observable<GetTelegramAppsCountByAccountResponse>;
    sendCodeById(request: SendCodeByIdRequest): Observable<SendCodeByIdResponse>;
    verifyCodeById(request: VerifyCodeByIdRequest): Observable<VerifyCodeByIdResponse>;
    getAdminedPublicChannelsById(request: GetAdminedPublicChannelsByIdRequest): Observable<GetAdminedPublicChannelsByIdResponse>;
    sendMessageInChannelByAppId(request: SendMessageInChannelByAppIdRequest): Observable<SendMessageInChannelByAppIdResponse>;
    getMessageHistoryOfChannelByAppId(request: GetMessageHistoryOfChannelByAppIdRequest): Observable<GetMessageHistoryOfChannelByAppIdResponse>;
    deleteMessagesFromChannelByAppId(request: DeleteMessagesFromChannelByAppIdRequest): Observable<DeleteMessagesFromChannelByAppIdResponse>;
    editMessageInChannelByAppId(request: EditMessageInChannelByAppIdRequest): Observable<EditMessageInChannelByAppIdResponse>;
    updatePostById(request: UpdatePostByIdRequest): Observable<UpdatePostByIdResponse>;
    inviteToChannelByUsernames(request: InviteToChannelByUsernamesRequest): Observable<InviteToChannelByUsernamesResponse>;
    getChannelInfo(request: GetChannelInfoRequest): Observable<GetChannelInfoResponse>;
    getChannelParticipant(request: GetChannelParticipantRequest): Observable<GetChannelParticipantResponse>;
    checkFileLoadingProgress(request: CheckFileLoadingProgressRequest): Observable<CheckFileLoadingProgressResponse>;
}
export interface TelegramAppServiceController {
    createTelegramApp(request: CreateTelegramAppRequest): Promise<CreateTelegramAppResponse> | Observable<CreateTelegramAppResponse> | CreateTelegramAppResponse;
    getTelegramAppById(request: GetTelegramAppByIdRequest): Promise<GetTelegramAppByIdResponse> | Observable<GetTelegramAppByIdResponse> | GetTelegramAppByIdResponse;
    updateTelegramAppById(request: UpdateTelegramAppByIdRequest): Promise<UpdateTelegramAppByIdResponse> | Observable<UpdateTelegramAppByIdResponse> | UpdateTelegramAppByIdResponse;
    deleteTelegramAppById(request: DeleteTelegramAppByIdRequest): Promise<DeleteTelegramAppByIdResponse> | Observable<DeleteTelegramAppByIdResponse> | DeleteTelegramAppByIdResponse;
    getTelegramAppsByAccount(request: GetTelegramAppsByAccountRequest): Promise<GetTelegramAppsByAccountResponse> | Observable<GetTelegramAppsByAccountResponse> | GetTelegramAppsByAccountResponse;
    getTelegramAppsCountByAccount(request: GetTelegramAppsCountByAccountRequest): Promise<GetTelegramAppsCountByAccountResponse> | Observable<GetTelegramAppsCountByAccountResponse> | GetTelegramAppsCountByAccountResponse;
    sendCodeById(request: SendCodeByIdRequest): Promise<SendCodeByIdResponse> | Observable<SendCodeByIdResponse> | SendCodeByIdResponse;
    verifyCodeById(request: VerifyCodeByIdRequest): Promise<VerifyCodeByIdResponse> | Observable<VerifyCodeByIdResponse> | VerifyCodeByIdResponse;
    getAdminedPublicChannelsById(request: GetAdminedPublicChannelsByIdRequest): Promise<GetAdminedPublicChannelsByIdResponse> | Observable<GetAdminedPublicChannelsByIdResponse> | GetAdminedPublicChannelsByIdResponse;
    sendMessageInChannelByAppId(request: SendMessageInChannelByAppIdRequest): Promise<SendMessageInChannelByAppIdResponse> | Observable<SendMessageInChannelByAppIdResponse> | SendMessageInChannelByAppIdResponse;
    getMessageHistoryOfChannelByAppId(request: GetMessageHistoryOfChannelByAppIdRequest): Promise<GetMessageHistoryOfChannelByAppIdResponse> | Observable<GetMessageHistoryOfChannelByAppIdResponse> | GetMessageHistoryOfChannelByAppIdResponse;
    deleteMessagesFromChannelByAppId(request: DeleteMessagesFromChannelByAppIdRequest): Promise<DeleteMessagesFromChannelByAppIdResponse> | Observable<DeleteMessagesFromChannelByAppIdResponse> | DeleteMessagesFromChannelByAppIdResponse;
    editMessageInChannelByAppId(request: EditMessageInChannelByAppIdRequest): Promise<EditMessageInChannelByAppIdResponse> | Observable<EditMessageInChannelByAppIdResponse> | EditMessageInChannelByAppIdResponse;
    updatePostById(request: UpdatePostByIdRequest): Promise<UpdatePostByIdResponse> | Observable<UpdatePostByIdResponse> | UpdatePostByIdResponse;
    inviteToChannelByUsernames(request: InviteToChannelByUsernamesRequest): Promise<InviteToChannelByUsernamesResponse> | Observable<InviteToChannelByUsernamesResponse> | InviteToChannelByUsernamesResponse;
    getChannelInfo(request: GetChannelInfoRequest): Promise<GetChannelInfoResponse> | Observable<GetChannelInfoResponse> | GetChannelInfoResponse;
    getChannelParticipant(request: GetChannelParticipantRequest): Promise<GetChannelParticipantResponse> | Observable<GetChannelParticipantResponse> | GetChannelParticipantResponse;
    checkFileLoadingProgress(request: CheckFileLoadingProgressRequest): Promise<CheckFileLoadingProgressResponse> | Observable<CheckFileLoadingProgressResponse> | CheckFileLoadingProgressResponse;
}
export declare function TelegramAppServiceControllerMethods(): (constructor: Function) => void;
export declare const TELEGRAM_APP_SERVICE_NAME = "TelegramAppService";
