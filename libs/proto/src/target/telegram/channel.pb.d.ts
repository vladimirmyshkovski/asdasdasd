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
    CHANNEL_PRIVATE = 14,
    CHANNEL_INVALID = 15,
    CHANNELS_TOO_MUCH = 16,
    USER_ALREADY_PARTICIPANT = 17,
    USER_CHANNELS_TOO_MUCH = 18,
    USER_CREATOR = 19,
    USER_NOT_PARTICIPANT = 20,
    MESSAGE_NOT_HAS_FILE = 21,
    CHANNEL_NOT_HAS_PHOTO = 22,
    IS_NOT_GROUP = 23,
    NEED_MESSAGE_ID = 24,
    IS_SERVICE_MESSAGE = 25,
    PHOTO_NOT_HAS_PROGRESSIVE_FORMAT = 26,
    USERNAME_OCCUPIED = 27,
    USERNAME_INVALID = 28,
    USERNAME_PURCHASE_AVAILABLE = 29,
    NO_PINNED_MESSAGE = 30,
    UNRECOGNIZED = -1
}
export declare enum EmoticonEnum {
    THUMB_UP = 0,
    HEART = 1,
    FIRE = 2,
    DOVE = 3,
    SALUTING_FACE = 4,
    OK_HAND = 5,
    HUNDER_POINTS = 6,
    SHIT = 7,
    CRYING_FACE = 8,
    ROFL = 9,
    CLOWN = 10,
    CHAMPAGNE = 11,
    UNRECOGNIZED = -1
}
export interface SetAdminedPublicChannelsRequest {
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
export interface SetAdminedPublicChannelsSuccessResponse {
    channels: TelegramChannelResponse[];
}
export interface TelegramChannelResponse {
    username: string;
    id: string;
}
export interface SetAdminedPublicChannelsErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface SetAdminedPublicChannelsResponse {
    success?: SetAdminedPublicChannelsSuccessResponse | undefined;
    error?: SetAdminedPublicChannelsErrorResponse | undefined;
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
export interface GetAdminedPublicChannelByIdSuccessResponse {
    title: string;
    participantsCount?: number | undefined;
    creator: boolean;
    date: string;
    username: string;
    channelId: string;
    accessHash: string;
    photo?: string | undefined;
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
export interface SendMessageInChannelByChannelIdRequest {
    channelId: string;
    files: FileRequest[];
}
export interface SendMessageInChannelByChannelIdResponse {
    success?: SendMessageInChannelByChannelIdSuccessResponse | undefined;
    error?: SendMessageInChannelByChannelIdErrorResponse | undefined;
}
export interface SendMessageInChannelByChannelIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface SendMessageInChannelByChannelIdSuccessResponse {
    postId: string;
}
export interface GetMessageHistoryOfChannelByChannelIdRequest {
    channelId: string;
    limit: number;
    offset: number;
}
export interface GetMessageHistoryOfChannelByChannelUsernameRequest {
    channelUsername: string;
    limit: number;
    offset: number;
}
export interface GetMessageHistoryOfChannelResponse {
    success?: GetMessagesHistoryOfChannelSuccessResponse | undefined;
    error?: GetMessageHistoryOfChannelErrorResponse | undefined;
}
export interface GetMessageHistoryOfChannelErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetMessagesHistoryOfChannelSuccessResponse {
    messages: MessageOfChannel[];
    newOffset: number;
}
export interface MessageOfChannel {
    id: number;
    type: MessageOfChannel_MessageType;
    text: string;
    hasMedia: boolean;
    reactions: ReactionFromMessage[];
    forwardedFrom?: ForwardedFrom | undefined;
    groupedId?: string | undefined;
}
export declare enum MessageOfChannel_MessageType {
    REGULAR = 0,
    SERVICE = 1,
    UNRECOGNIZED = -1
}
export interface ForwardedFrom {
    channelUsername: string;
    originalMessageId: string;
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
    participantsCount?: number | undefined;
    adminsCount: number;
    kickedCount: number;
    bannedCount: number;
    onlineCount?: number | undefined;
    unreadCount: number;
    pinnedMsgId?: number | undefined;
    linkedChatId?: number | undefined;
    photo?: string | undefined;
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
    postId: string;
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
export interface EmojiKeyValue {
    emoticon: string;
    emoticonValue: EmoticonEnum;
}
export interface GetEmojisListRequest {
}
export interface GetEmojisListResponse {
    emojis: string[];
}
export interface CancelReactionRequest {
    postId: string;
}
export interface CancelReactionResponse {
    error?: CancelReactionErrorResponse | undefined;
}
export interface CancelReactionErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface CancelReactionSuccessResponse {
    succeed: boolean;
}
export interface ReadMessagesRequest {
    channelId: string;
    messageIds: string[];
}
export interface ReadMessagesResponse {
    success?: ReadMessagesSuccessResponse | undefined;
    error?: ReadMessagesErrorResponse | undefined;
}
export interface ReadMessagesErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface ReadMessagesSuccessResponse {
    read: boolean;
}
export interface CheckReactionRequest {
    postId: string;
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
export interface JoinLeaveChannelRequest {
    channelId: string;
}
export interface JoinLeaveChannelResponse {
    success?: JoinLeaveChannelSuccessResponse | undefined;
    error?: JoinLeaveChannelErrorResponse | undefined;
}
export interface JoinLeaveChannelErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface JoinLeaveChannelSuccessResponse {
    succeed: boolean;
}
export interface ForwardMessagesRequest {
    appId: string;
    fromChannelUsername: string;
    toChannelUsername: string;
    messageIds: string[];
}
export interface ForwardMessagesResponse {
    success?: ForwardMessagesSuccessResponse | undefined;
    error?: ForwardMessagesErrorResponse | undefined;
}
export interface ForwardMessagesErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface ForwardMessagesSuccessResponse {
    newMessageId: string;
}
export interface DownloadFileFromMessageRequest {
    channelId: string;
    messageId: string;
}
export interface DownloadFileFromMessageResponse {
    success?: DownloadFileFromMessageSuccessResponse | undefined;
    error?: DownloadFileFromMessageErrorResponse | undefined;
}
export interface DownloadFileFromMessageErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface DownloadFileFromMessageSuccessResponse {
    downloadedFileUrl: string;
}
export interface DownloadChannelPhotoByIdRequest {
    channelId: string;
}
export interface DownloadChannelPhotoByIdResponse {
    success?: DownloadChannelPhotoByIdSuccessResponse | undefined;
    error?: DownloadChannelPhotoByIdErrorResponse | undefined;
}
export interface DownloadChannelPhotoByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface DownloadChannelPhotoByIdSuccessResponse {
    downloadedPhotoUrl: string;
}
export interface EditChannelPhotoByIdRequest {
    channelId: string;
    newPhotoUrl: string;
}
export interface EditChannelPhotoByIdResponse {
    success?: EditChannelPhotoByIdSuccessResponse | undefined;
    error?: EditChannelPhotoByIdErrorResponse | undefined;
}
export interface EditChannelPhotoByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface EditChannelPhotoByIdSuccessResponse {
    succeed: boolean;
}
export interface MessageContent {
    text: string;
    url?: string | undefined;
    tgId: string;
}
export interface GetContentFromTgMessagesByIdRequest {
    channelId: string;
    messageIds: string[];
}
export interface GetContentFromTgMessagesByIdResponse {
    success?: GetContentFromTgMessagesByIdSuccessResponse | undefined;
    error?: GetContentFromTgMessagesByIdErrorResponse | undefined;
}
export interface GetContentFromTgMessagesByIdErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetContentFromTgMessagesByIdSuccessResponse {
    messageContents: MessageContent[];
}
export interface CreateTelegramChannelRequest {
    appId: string;
    username: string;
    title: string;
    about: string;
}
export interface CreateTelegramChannelResponse {
    success?: CreateTelegramChannelSuccessResponse | undefined;
    error?: CreateTelegramChannelErrorResponse | undefined;
}
export interface CreateTelegramChannelErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface CreateTelegramChannelSuccessResponse {
    id: string;
}
export interface PinMessageRequest {
    channelId: string;
    messageId: string;
    silent: boolean;
}
export interface PinMessageResponse {
    success?: PinMessageSuccessResponse | undefined;
    error?: PinMessageErrorResponse | undefined;
}
export interface PinMessageErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface PinMessageSuccessResponse {
    succeed: boolean;
}
export interface UnpinMessageRequest {
    channelId: string;
    messageId: string;
    silent: boolean;
}
export interface UnpinMessageResponse {
    success?: UnpinMessageSuccessResponse | undefined;
    error?: UnpinMessageErrorResponse | undefined;
}
export interface UnpinMessageErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface UnpinMessageSuccessResponse {
    succeed: boolean;
}
export interface GetPinnedMessageRequest {
    channelId: string;
}
export interface GetPinnedMessageResponse {
    success?: GetPinnedMessageSuccessResponse | undefined;
    error?: GetPinnedMessageErrorResponse | undefined;
}
export interface GetPinnedMessageErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetPinnedMessageSuccessResponse {
    pinnedMessage: MessageOfChannel | undefined;
}
export interface GetAllPinnedMessagesRequest {
    channelId: string;
    offset: number;
    limit: number;
}
export interface GetAllPinnedMessagesResponse {
    success?: GetAllPinnedMessagesSuccessResponse | undefined;
    error?: GetAllPinnedMessagesErrorResponse | undefined;
}
export interface GetAllPinnedMessagesErrorResponse {
    code: TelegramChannelServiceErrorCode;
    message: string;
}
export interface GetAllPinnedMessagesSuccessResponse {
    pinnedMessages: MessageOfChannel[];
}
export declare const TELEGRAM_PACKAGE_NAME = "telegram";
export interface TelegramChannelServiceClient {
    setAdminedPublicChannels(request: SetAdminedPublicChannelsRequest): Observable<SetAdminedPublicChannelsResponse>;
    getTelegramChannelsByAccount(request: GetTelegramChannelsByAccountRequest): Observable<GetTelegramChannelsByAccountResponse>;
    getTelegramChannelsCountByAccount(request: GetTelegramChannelsCountByAccountRequest): Observable<GetTelegramChannelsCountByAccountResponse>;
    getTelegramChannelsByAppId(request: GetTelegramChannelsByAppIdRequest): Observable<GetTelegramChannelsByAppIdResponse>;
    getTelegramChannelById(request: GetTelegramChannelByIdRequest): Observable<GetTelegramChannelByIdResponse>;
    updateTelegramChannelById(request: UpdateTelegramChannelByIdRequest): Observable<UpdateTelegramChannelByIdResponse>;
    deleteTelegramChannelById(request: DeleteTelegramChannelByIdRequest): Observable<DeleteTelegramChannelByIdResponse>;
    getAdminedPublicChannelsById(request: GetAdminedPublicChannelsByIdRequest): Observable<GetAdminedPublicChannelsByIdResponse>;
    sendMessageInChannelByChannelId(request: SendMessageInChannelByChannelIdRequest): Observable<SendMessageInChannelByChannelIdResponse>;
    getMessageHistoryOfChannelByChannelId(request: GetMessageHistoryOfChannelByChannelIdRequest): Observable<GetMessageHistoryOfChannelResponse>;
    getMessageHistoryOfChannelByChannelUsername(request: GetMessageHistoryOfChannelByChannelUsernameRequest): Observable<GetMessageHistoryOfChannelResponse>;
    deleteMessagesFromChannelByAppId(request: DeleteMessagesFromChannelByAppIdRequest): Observable<DeleteMessagesFromChannelByAppIdResponse>;
    updatePostById(request: UpdatePostByIdRequest): Observable<UpdatePostByIdResponse>;
    deletePostById(request: DeletePostByIdRequest): Observable<DeletePostByIdResponse>;
    inviteToTelegramChannelByUsernames(request: InviteToTelegramChannelByUsernamesRequest): Observable<InviteToTelegramChannelByUsernamesResponse>;
    getChannelInfo(request: GetChannelInfoRequest): Observable<GetChannelInfoResponse>;
    getChannelParticipant(request: GetChannelParticipantRequest): Observable<GetChannelParticipantResponse>;
    readMessages(request: ReadMessagesRequest): Observable<ReadMessagesResponse>;
    sendReaction(request: SendReactionRequest): Observable<SendReactionResponse>;
    getEmojisList(request: GetEmojisListRequest): Observable<GetEmojisListResponse>;
    cancelReaction(request: CancelReactionRequest): Observable<CancelReactionResponse>;
    checkReaction(request: CheckReactionRequest): Observable<CheckReactionResponse>;
    joinChannel(request: JoinLeaveChannelRequest): Observable<JoinLeaveChannelResponse>;
    leaveChannel(request: JoinLeaveChannelRequest): Observable<JoinLeaveChannelResponse>;
    forwardMessages(request: ForwardMessagesRequest): Observable<ForwardMessagesResponse>;
    downloadFileFromMessage(request: DownloadFileFromMessageRequest): Observable<DownloadFileFromMessageResponse>;
    downloadChannelPhotoById(request: DownloadChannelPhotoByIdRequest): Observable<DownloadChannelPhotoByIdResponse>;
    editChannelPhotoById(request: EditChannelPhotoByIdRequest): Observable<EditChannelPhotoByIdResponse>;
    getContentFromTgMessagesById(request: GetContentFromTgMessagesByIdRequest): Observable<GetContentFromTgMessagesByIdResponse>;
    createTelegramChannel(request: CreateTelegramChannelRequest): Observable<CreateTelegramChannelResponse>;
    pinMessage(request: PinMessageRequest): Observable<PinMessageResponse>;
    unpinMessage(request: UnpinMessageRequest): Observable<UnpinMessageResponse>;
    getPinnedMessage(request: GetPinnedMessageRequest): Observable<GetPinnedMessageResponse>;
    getAllPinnedMessages(request: GetAllPinnedMessagesRequest): Observable<GetAllPinnedMessagesResponse>;
}
export interface TelegramChannelServiceController {
    setAdminedPublicChannels(request: SetAdminedPublicChannelsRequest): Promise<SetAdminedPublicChannelsResponse> | Observable<SetAdminedPublicChannelsResponse> | SetAdminedPublicChannelsResponse;
    getTelegramChannelsByAccount(request: GetTelegramChannelsByAccountRequest): Promise<GetTelegramChannelsByAccountResponse> | Observable<GetTelegramChannelsByAccountResponse> | GetTelegramChannelsByAccountResponse;
    getTelegramChannelsCountByAccount(request: GetTelegramChannelsCountByAccountRequest): Promise<GetTelegramChannelsCountByAccountResponse> | Observable<GetTelegramChannelsCountByAccountResponse> | GetTelegramChannelsCountByAccountResponse;
    getTelegramChannelsByAppId(request: GetTelegramChannelsByAppIdRequest): Promise<GetTelegramChannelsByAppIdResponse> | Observable<GetTelegramChannelsByAppIdResponse> | GetTelegramChannelsByAppIdResponse;
    getTelegramChannelById(request: GetTelegramChannelByIdRequest): Promise<GetTelegramChannelByIdResponse> | Observable<GetTelegramChannelByIdResponse> | GetTelegramChannelByIdResponse;
    updateTelegramChannelById(request: UpdateTelegramChannelByIdRequest): Promise<UpdateTelegramChannelByIdResponse> | Observable<UpdateTelegramChannelByIdResponse> | UpdateTelegramChannelByIdResponse;
    deleteTelegramChannelById(request: DeleteTelegramChannelByIdRequest): Promise<DeleteTelegramChannelByIdResponse> | Observable<DeleteTelegramChannelByIdResponse> | DeleteTelegramChannelByIdResponse;
    getAdminedPublicChannelsById(request: GetAdminedPublicChannelsByIdRequest): Promise<GetAdminedPublicChannelsByIdResponse> | Observable<GetAdminedPublicChannelsByIdResponse> | GetAdminedPublicChannelsByIdResponse;
    sendMessageInChannelByChannelId(request: SendMessageInChannelByChannelIdRequest): Promise<SendMessageInChannelByChannelIdResponse> | Observable<SendMessageInChannelByChannelIdResponse> | SendMessageInChannelByChannelIdResponse;
    getMessageHistoryOfChannelByChannelId(request: GetMessageHistoryOfChannelByChannelIdRequest): Promise<GetMessageHistoryOfChannelResponse> | Observable<GetMessageHistoryOfChannelResponse> | GetMessageHistoryOfChannelResponse;
    getMessageHistoryOfChannelByChannelUsername(request: GetMessageHistoryOfChannelByChannelUsernameRequest): Promise<GetMessageHistoryOfChannelResponse> | Observable<GetMessageHistoryOfChannelResponse> | GetMessageHistoryOfChannelResponse;
    deleteMessagesFromChannelByAppId(request: DeleteMessagesFromChannelByAppIdRequest): Promise<DeleteMessagesFromChannelByAppIdResponse> | Observable<DeleteMessagesFromChannelByAppIdResponse> | DeleteMessagesFromChannelByAppIdResponse;
    updatePostById(request: UpdatePostByIdRequest): Promise<UpdatePostByIdResponse> | Observable<UpdatePostByIdResponse> | UpdatePostByIdResponse;
    deletePostById(request: DeletePostByIdRequest): Promise<DeletePostByIdResponse> | Observable<DeletePostByIdResponse> | DeletePostByIdResponse;
    inviteToTelegramChannelByUsernames(request: InviteToTelegramChannelByUsernamesRequest): Promise<InviteToTelegramChannelByUsernamesResponse> | Observable<InviteToTelegramChannelByUsernamesResponse> | InviteToTelegramChannelByUsernamesResponse;
    getChannelInfo(request: GetChannelInfoRequest): Promise<GetChannelInfoResponse> | Observable<GetChannelInfoResponse> | GetChannelInfoResponse;
    getChannelParticipant(request: GetChannelParticipantRequest): Promise<GetChannelParticipantResponse> | Observable<GetChannelParticipantResponse> | GetChannelParticipantResponse;
    readMessages(request: ReadMessagesRequest): Promise<ReadMessagesResponse> | Observable<ReadMessagesResponse> | ReadMessagesResponse;
    sendReaction(request: SendReactionRequest): Promise<SendReactionResponse> | Observable<SendReactionResponse> | SendReactionResponse;
    getEmojisList(request: GetEmojisListRequest): Promise<GetEmojisListResponse> | Observable<GetEmojisListResponse> | GetEmojisListResponse;
    cancelReaction(request: CancelReactionRequest): Promise<CancelReactionResponse> | Observable<CancelReactionResponse> | CancelReactionResponse;
    checkReaction(request: CheckReactionRequest): Promise<CheckReactionResponse> | Observable<CheckReactionResponse> | CheckReactionResponse;
    joinChannel(request: JoinLeaveChannelRequest): Promise<JoinLeaveChannelResponse> | Observable<JoinLeaveChannelResponse> | JoinLeaveChannelResponse;
    leaveChannel(request: JoinLeaveChannelRequest): Promise<JoinLeaveChannelResponse> | Observable<JoinLeaveChannelResponse> | JoinLeaveChannelResponse;
    forwardMessages(request: ForwardMessagesRequest): Promise<ForwardMessagesResponse> | Observable<ForwardMessagesResponse> | ForwardMessagesResponse;
    downloadFileFromMessage(request: DownloadFileFromMessageRequest): Promise<DownloadFileFromMessageResponse> | Observable<DownloadFileFromMessageResponse> | DownloadFileFromMessageResponse;
    downloadChannelPhotoById(request: DownloadChannelPhotoByIdRequest): Promise<DownloadChannelPhotoByIdResponse> | Observable<DownloadChannelPhotoByIdResponse> | DownloadChannelPhotoByIdResponse;
    editChannelPhotoById(request: EditChannelPhotoByIdRequest): Promise<EditChannelPhotoByIdResponse> | Observable<EditChannelPhotoByIdResponse> | EditChannelPhotoByIdResponse;
    getContentFromTgMessagesById(request: GetContentFromTgMessagesByIdRequest): Promise<GetContentFromTgMessagesByIdResponse> | Observable<GetContentFromTgMessagesByIdResponse> | GetContentFromTgMessagesByIdResponse;
    createTelegramChannel(request: CreateTelegramChannelRequest): Promise<CreateTelegramChannelResponse> | Observable<CreateTelegramChannelResponse> | CreateTelegramChannelResponse;
    pinMessage(request: PinMessageRequest): Promise<PinMessageResponse> | Observable<PinMessageResponse> | PinMessageResponse;
    unpinMessage(request: UnpinMessageRequest): Promise<UnpinMessageResponse> | Observable<UnpinMessageResponse> | UnpinMessageResponse;
    getPinnedMessage(request: GetPinnedMessageRequest): Promise<GetPinnedMessageResponse> | Observable<GetPinnedMessageResponse> | GetPinnedMessageResponse;
    getAllPinnedMessages(request: GetAllPinnedMessagesRequest): Promise<GetAllPinnedMessagesResponse> | Observable<GetAllPinnedMessagesResponse> | GetAllPinnedMessagesResponse;
}
export declare function TelegramChannelServiceControllerMethods(): (constructor: Function) => void;
export declare const TELEGRAM_CHANNEL_SERVICE_NAME = "TelegramChannelService";
