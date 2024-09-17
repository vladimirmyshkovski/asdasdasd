import { Observable } from "rxjs";
export declare const protobufPackage = "telegram";
export declare enum TelegramChannelServiceErrorCode {
    TELEGRAM_CHANNEL_ALREADY_EXISTS = 0,
    TELEGRAM_CHANNEL_DOES_NOT_EXIST = 1,
    TELEGRAM_APP_DOES_NOT_EXIST = 2,
    TELEGRAM_USER_DOES_NOT_EXISTS = 3,
    TELEGRAM_CHANNEL_DOES_NOT_EXISTS = 4,
    CAN_NOT_GROUP_DIFFERENT_FILES = 5,
    CAN_NOT_SEND_EMPTY_FILE = 6,
    WRONG_FILE_URL = 7,
    FILE_IS_TOO_BIG = 8,
    POST_IS_NOT_EXISTS = 9,
    CAN_NOT_ADD_FILE_WHILE_EDITING = 10,
    CAN_NOT_DELETE_FILE_WHILE_EDITING = 11,
    MESSAGE_DOES_NOT_EXIST = 12,
    EMOJI_NOT_SUPPOTED = 13,
    UNRECOGNIZED = -1
}
export interface CreateTelegramChannelsRequest {
    account: string;
    channels: Channel[];
}
export interface Channel {
    appId: string;
    username: string;
    raw: string;
    selected: boolean;
    channelId: string;
    accessHash: string;
}
export interface TelegramChannelMessage {
    id: number;
    text: string;
}
export interface CreateTelegramChannelsSuccessResponse {
    channels: TelegramChannelResponse[];
}
export interface TelegramChannelResponse {
    username: string;
    id: string;
}
export interface CreateTelegramChannelsErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface CreateTelegramChannelsResponse {
    success?: CreateTelegramChannelsSuccessResponse | undefined;
    error?: CreateTelegramChannelsErrorResponse | undefined;
}
export interface GetTelegramChannelsCountByAccountRequest {
    account: string;
}
export interface GetTelegramChannelsCountByAccountSuccessResponse {
    count: number;
}
export interface GetTelegramChannelsCountByAccountErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetTelegramChannelsCountByAccountResponse {
    success?: GetTelegramChannelsCountByAccountSuccessResponse | undefined;
    error?: GetTelegramChannelsCountByAccountErrorResponse | undefined;
}
export interface GetTelegramChannelsByAccountRequest {
    account: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetTelegramChannelsByAccountChannelApp {
    id: string;
}
export interface GetTelegramChannelsByAccountChannel {
    id: string;
    account: string;
    username: string;
    selected: boolean;
    channelId: string;
    accessHash: string;
    app?: GetTelegramChannelsByAccountChannelApp | undefined;
}
export interface GetTelegramChannelsByAccountSuccessResponse {
    channels: GetTelegramChannelsByAccountChannel[];
}
export interface GetTelegramChannelsByAccountErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetTelegramChannelsByAccountResponse {
    success?: GetTelegramChannelsByAccountSuccessResponse | undefined;
    error?: GetTelegramChannelsByAccountErrorResponse | undefined;
}
export interface GetTelegramChannelsByAppIdRequest {
    appId: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetTelegramChannelsByAppIdChannel {
    id: string;
    account: string;
    username: string;
    selected: boolean;
    channelId: string;
    accessHash: string;
    app?: GetTelegramChannelsByAccountChannelApp | undefined;
}
export interface GetTelegramChannelsByAppIdSuccessResponse {
    channels: GetTelegramChannelsByAppIdChannel[];
}
export interface GetTelegramChannelsByAppIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetTelegramChannelsByAppIdResponse {
    success?: GetTelegramChannelsByAppIdSuccessResponse | undefined;
    error?: GetTelegramChannelsByAppIdErrorResponse | undefined;
}
export interface GetTelegramChannelByIdRequest {
    id: string;
}
export interface GetTelegramChannelByIdSuccessResponse {
    id: string;
    account: string;
    username: string;
    selected: boolean;
    channelId: string;
    accessHash: string;
    app?: GetTelegramChannelsByAccountChannelApp | undefined;
}
export interface GetTelegramChannelByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetTelegramChannelByIdResponse {
    success?: GetTelegramChannelByIdSuccessResponse | undefined;
    error?: GetTelegramChannelByIdErrorResponse | undefined;
}
export interface UpdateTelegramChannelByIdRequest {
    id: string;
    account: string;
    username: string;
    raw: string;
    selected: boolean;
    accessHash: string;
    channelId: string;
    appId: string;
}
export interface UpdateTelegramChannelByIdSuccessResponse {
    id: string;
}
export interface UpdateTelegramChannelByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface UpdateTelegramChannelByIdResponse {
    success?: UpdateTelegramChannelByIdSuccessResponse | undefined;
    error?: UpdateTelegramChannelByIdErrorResponse | undefined;
}
export interface GetTelegramChannelInfoByIdRequest {
    id: string;
}
export interface GetTelegramChannelInfoByIdResponse {
    success?: GetTelegramChannelInfoByIdSuccessResponse | undefined;
    error?: GetTelegramChannelInfoByIdErrorResponse | undefined;
}
export interface GetTelegramChannelInfoByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetTelegramChannelInfoByIdSuccessResponse {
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
export interface InviteToTelegramChannelByUsernamesRequest {
    id: string;
    usernames: string[];
}
export interface InviteToTelegramChannelByUsernamesResponse {
    success?: InviteToTelegramChannelByUsernamesSuccessResponse | undefined;
    error?: InviteToTelegramChannelByUsernamesErrorResponse | undefined;
}
export interface InviteToTelegramChannelByUsernamesErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface InviteToTelegramChannelByUsernamesSuccessResponse {
    id: string;
}
export interface GetTelegramChannelMessagesByIdRequest {
    id: string;
    limit: number;
    offset: number;
}
export interface GetTelegramChannelMessagesByIdResponse {
    success?: GetTelegramChannelMessagesByIdSuccessResponse | undefined;
    error?: GetTelegramChannelMessagesByIdErrorResponse | undefined;
}
export interface GetTelegramChannelMessagesByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetTelegramChannelMessagesByIdSuccessResponse {
    messages: TelegramChannelMessage[];
}
export interface DeleteTelegramChannelByIdRequest {
    id: string;
}
export interface DeleteTelegramChannelByIdSuccessResponse {
    id: string;
}
export interface DeleteTelegramChannelByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface DeleteTelegramChannelByIdResponse {
    success?: DeleteTelegramChannelByIdSuccessResponse | undefined;
    error?: DeleteTelegramChannelByIdErrorResponse | undefined;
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
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetAdminedPublicChannelsByIdResponse {
    success?: GetAdminedPublicChannelsByIdSuccessResponse | undefined;
    error?: GetAdminedPublicChannelsByIdErrorResponse | undefined;
}
export interface FileRequest {
    text?: string | undefined;
    url?: string | undefined;
    id: string;
    prev?: string | undefined;
}
export interface SendMessageInChannelByAppIdRequest {
    channelId: string;
    files: FileRequest[];
}
export interface SendMessageInChannelByAppIdResponse {
    success?: SendMessageInChannelByAppIdSuccessResponse | undefined;
    error?: SendMessageInChannelByAppIdErrorResponse | undefined;
}
export interface SendMessageInChannelByAppIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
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
    code: TelegramChannelServiceErrorCode;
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
    channelId: string;
    messageIds: number[];
}
export interface DeleteMessagesFromChannelByAppIdResponse {
    success?: DeleteMessagesFromChannelByAppIdSuccessResponse | undefined;
    error?: DeleteMessagesFromChannelByAppIdErrorResponse | undefined;
}
export interface DeleteMessagesFromChannelByAppIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface DeleteMessagesFromChannelByAppIdSuccessResponse {
    deletedAmount: number;
}
export interface Content {
    files: FileRequest[];
}
export interface DeletePostByIdRequest {
    postId: string;
}
export interface DeletePostByIdResponse {
    success?: DeletePostByIdSuccessResponse | undefined;
    error?: DeletePostByIdErrorResponse | undefined;
}
export interface DeletePostByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface DeletePostByIdSuccessResponse {
    deletedMessagesAmount: number;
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
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface UpdatePostByIdSuccessResponse {
    postId: string;
}
export interface GetChannelInfoRequest {
    channelId: string;
}
export interface GetChannelInfoResponse {
    success?: GetChannelInfoSuccessResponse | undefined;
    error?: GetChannelInfoErrorResponse | undefined;
}
export interface GetChannelInfoErrorResponse {
    code: TelegramChannelServiceErrorCode;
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
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetChannelParticipantSuccessResponse {
    dateJoined: string;
}
export interface SendReactionRequest {
    channelId: string;
    messageId: string;
    emoji: string;
}
export interface SendReactionResponse {
    success?: SendReactionSuccessResponse | undefined;
    error?: SendReactionErrorResponse | undefined;
}
export interface SendReactionErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface SendReactionSuccessResponse {
    emoji: string;
}
export interface CheckReactionRequest {
    channelId: string;
    messageId: string;
    emoji: string;
}
export interface CheckReactionResponse {
    success?: CheckReactionSuccessResponse | undefined;
    error?: CheckReactionErrorResponse | undefined;
}
export interface CheckReactionErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface CheckReactionSuccessResponse {
    isReacted: boolean;
}
export declare const TELEGRAM_PACKAGE_NAME = "telegram";
export interface TelegramChannelServiceClient {
    createTelegramChannels(request: CreateTelegramChannelsRequest): Observable<CreateTelegramChannelsResponse>;
    getTelegramChannelsByAccount(request: GetTelegramChannelsByAccountRequest): Observable<GetTelegramChannelsByAccountResponse>;
    getTelegramChannelsCountByAccount(request: GetTelegramChannelsCountByAccountRequest): Observable<GetTelegramChannelsCountByAccountResponse>;
    getTelegramChannelsByAppId(request: GetTelegramChannelsByAppIdRequest): Observable<GetTelegramChannelsByAppIdResponse>;
    getTelegramChannelById(request: GetTelegramChannelByIdRequest): Observable<GetTelegramChannelByIdResponse>;
    updateTelegramChannelById(request: UpdateTelegramChannelByIdRequest): Observable<UpdateTelegramChannelByIdResponse>;
    deleteTelegramChannelById(request: DeleteTelegramChannelByIdRequest): Observable<DeleteTelegramChannelByIdResponse>;
    getAdminedPublicChannelsById(request: GetAdminedPublicChannelsByIdRequest): Observable<GetAdminedPublicChannelsByIdResponse>;
    sendMessageInChannelByAppId(request: SendMessageInChannelByAppIdRequest): Observable<SendMessageInChannelByAppIdResponse>;
    getMessageHistoryOfChannelByAppId(request: GetMessageHistoryOfChannelByAppIdRequest): Observable<GetMessageHistoryOfChannelByAppIdResponse>;
    deleteMessagesFromChannelByAppId(request: DeleteMessagesFromChannelByAppIdRequest): Observable<DeleteMessagesFromChannelByAppIdResponse>;
    updatePostById(request: UpdatePostByIdRequest): Observable<UpdatePostByIdResponse>;
    deletePostById(request: DeletePostByIdRequest): Observable<DeletePostByIdResponse>;
    inviteToTelegramChannelByUsernames(request: InviteToTelegramChannelByUsernamesRequest): Observable<InviteToTelegramChannelByUsernamesResponse>;
    getChannelInfo(request: GetChannelInfoRequest): Observable<GetChannelInfoResponse>;
    getChannelParticipant(request: GetChannelParticipantRequest): Observable<GetChannelParticipantResponse>;
    sendReaction(request: SendReactionRequest): Observable<SendReactionResponse>;
    checkReaction(request: CheckReactionRequest): Observable<CheckReactionResponse>;
}
export interface TelegramChannelServiceController {
    createTelegramChannels(request: CreateTelegramChannelsRequest): Promise<CreateTelegramChannelsResponse> | Observable<CreateTelegramChannelsResponse> | CreateTelegramChannelsResponse;
    getTelegramChannelsByAccount(request: GetTelegramChannelsByAccountRequest): Promise<GetTelegramChannelsByAccountResponse> | Observable<GetTelegramChannelsByAccountResponse> | GetTelegramChannelsByAccountResponse;
    getTelegramChannelsCountByAccount(request: GetTelegramChannelsCountByAccountRequest): Promise<GetTelegramChannelsCountByAccountResponse> | Observable<GetTelegramChannelsCountByAccountResponse> | GetTelegramChannelsCountByAccountResponse;
    getTelegramChannelsByAppId(request: GetTelegramChannelsByAppIdRequest): Promise<GetTelegramChannelsByAppIdResponse> | Observable<GetTelegramChannelsByAppIdResponse> | GetTelegramChannelsByAppIdResponse;
    getTelegramChannelById(request: GetTelegramChannelByIdRequest): Promise<GetTelegramChannelByIdResponse> | Observable<GetTelegramChannelByIdResponse> | GetTelegramChannelByIdResponse;
    updateTelegramChannelById(request: UpdateTelegramChannelByIdRequest): Promise<UpdateTelegramChannelByIdResponse> | Observable<UpdateTelegramChannelByIdResponse> | UpdateTelegramChannelByIdResponse;
    deleteTelegramChannelById(request: DeleteTelegramChannelByIdRequest): Promise<DeleteTelegramChannelByIdResponse> | Observable<DeleteTelegramChannelByIdResponse> | DeleteTelegramChannelByIdResponse;
    getAdminedPublicChannelsById(request: GetAdminedPublicChannelsByIdRequest): Promise<GetAdminedPublicChannelsByIdResponse> | Observable<GetAdminedPublicChannelsByIdResponse> | GetAdminedPublicChannelsByIdResponse;
    sendMessageInChannelByAppId(request: SendMessageInChannelByAppIdRequest): Promise<SendMessageInChannelByAppIdResponse> | Observable<SendMessageInChannelByAppIdResponse> | SendMessageInChannelByAppIdResponse;
    getMessageHistoryOfChannelByAppId(request: GetMessageHistoryOfChannelByAppIdRequest): Promise<GetMessageHistoryOfChannelByAppIdResponse> | Observable<GetMessageHistoryOfChannelByAppIdResponse> | GetMessageHistoryOfChannelByAppIdResponse;
    deleteMessagesFromChannelByAppId(request: DeleteMessagesFromChannelByAppIdRequest): Promise<DeleteMessagesFromChannelByAppIdResponse> | Observable<DeleteMessagesFromChannelByAppIdResponse> | DeleteMessagesFromChannelByAppIdResponse;
    updatePostById(request: UpdatePostByIdRequest): Promise<UpdatePostByIdResponse> | Observable<UpdatePostByIdResponse> | UpdatePostByIdResponse;
    deletePostById(request: DeletePostByIdRequest): Promise<DeletePostByIdResponse> | Observable<DeletePostByIdResponse> | DeletePostByIdResponse;
    inviteToTelegramChannelByUsernames(request: InviteToTelegramChannelByUsernamesRequest): Promise<InviteToTelegramChannelByUsernamesResponse> | Observable<InviteToTelegramChannelByUsernamesResponse> | InviteToTelegramChannelByUsernamesResponse;
    getChannelInfo(request: GetChannelInfoRequest): Promise<GetChannelInfoResponse> | Observable<GetChannelInfoResponse> | GetChannelInfoResponse;
    getChannelParticipant(request: GetChannelParticipantRequest): Promise<GetChannelParticipantResponse> | Observable<GetChannelParticipantResponse> | GetChannelParticipantResponse;
    sendReaction(request: SendReactionRequest): Promise<SendReactionResponse> | Observable<SendReactionResponse> | SendReactionResponse;
    checkReaction(request: CheckReactionRequest): Promise<CheckReactionResponse> | Observable<CheckReactionResponse> | CheckReactionResponse;
}
export declare function TelegramChannelServiceControllerMethods(): (constructor: Function) => void;
export declare const TELEGRAM_CHANNEL_SERVICE_NAME = "TelegramChannelService";
