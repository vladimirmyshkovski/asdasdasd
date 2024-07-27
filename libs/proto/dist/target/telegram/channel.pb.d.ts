import { Observable } from "rxjs";
export declare const protobufPackage = "telegram";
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
export interface CreateTelegramChannelsSuccessResponse {
    channelsRespons: ChannelResponse[];
}
export interface ChannelResponse {
    username: string;
    id: string;
}
export interface CreateTelegramChannelsErrorResponse {
    code: CreateTelegramChannelsErrorResponse_ErrorCode;
    message: string;
}
export declare enum CreateTelegramChannelsErrorResponse_ErrorCode {
    ALREADY_EXISTS = 0,
    UNRECOGNIZED = -1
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
    code: GetTelegramChannelsCountByAccountErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetTelegramChannelsCountByAccountErrorResponse_ErrorCode {
    ACCOUNT_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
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
    code: GetTelegramChannelsByAccountErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetTelegramChannelsByAccountErrorResponse_ErrorCode {
    ACCOUNT_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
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
    code: GetTelegramChannelsByAppIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetTelegramChannelsByAppIdErrorResponse_ErrorCode {
    APP_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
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
    code: GetTelegramChannelByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetTelegramChannelByIdErrorResponse_ErrorCode {
    CHANNEL_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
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
    code: UpdateTelegramChannelByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum UpdateTelegramChannelByIdErrorResponse_ErrorCode {
    CHANNEL_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface UpdateTelegramChannelByIdResponse {
    success?: UpdateTelegramChannelByIdSuccessResponse | undefined;
    error?: UpdateTelegramChannelByIdErrorResponse | undefined;
}
export declare const TELEGRAM_PACKAGE_NAME = "telegram";
export interface TelegramChannelServiceClient {
    createTelegramChannels(request: CreateTelegramChannelsRequest): Observable<CreateTelegramChannelsResponse>;
    getTelegramChannelsByAccount(request: GetTelegramChannelsByAccountRequest): Observable<GetTelegramChannelsByAccountResponse>;
    getTelegramChannelsCountByAccount(request: GetTelegramChannelsCountByAccountRequest): Observable<GetTelegramChannelsCountByAccountResponse>;
    getTelegramChannelsByAppId(request: GetTelegramChannelsByAppIdRequest): Observable<GetTelegramChannelsByAppIdResponse>;
    getTelegramChannelById(request: GetTelegramChannelByIdRequest): Observable<GetTelegramChannelByIdResponse>;
    updateTelegramChannelById(request: UpdateTelegramChannelByIdRequest): Observable<UpdateTelegramChannelByIdResponse>;
}
export interface TelegramChannelServiceController {
    createTelegramChannels(request: CreateTelegramChannelsRequest): Promise<CreateTelegramChannelsResponse> | Observable<CreateTelegramChannelsResponse> | CreateTelegramChannelsResponse;
    getTelegramChannelsByAccount(request: GetTelegramChannelsByAccountRequest): Promise<GetTelegramChannelsByAccountResponse> | Observable<GetTelegramChannelsByAccountResponse> | GetTelegramChannelsByAccountResponse;
    getTelegramChannelsCountByAccount(request: GetTelegramChannelsCountByAccountRequest): Promise<GetTelegramChannelsCountByAccountResponse> | Observable<GetTelegramChannelsCountByAccountResponse> | GetTelegramChannelsCountByAccountResponse;
    getTelegramChannelsByAppId(request: GetTelegramChannelsByAppIdRequest): Promise<GetTelegramChannelsByAppIdResponse> | Observable<GetTelegramChannelsByAppIdResponse> | GetTelegramChannelsByAppIdResponse;
    getTelegramChannelById(request: GetTelegramChannelByIdRequest): Promise<GetTelegramChannelByIdResponse> | Observable<GetTelegramChannelByIdResponse> | GetTelegramChannelByIdResponse;
    updateTelegramChannelById(request: UpdateTelegramChannelByIdRequest): Promise<UpdateTelegramChannelByIdResponse> | Observable<UpdateTelegramChannelByIdResponse> | UpdateTelegramChannelByIdResponse;
}
export declare function TelegramChannelServiceControllerMethods(): (constructor: Function) => void;
export declare const TELEGRAM_CHANNEL_SERVICE_NAME = "TelegramChannelService";
