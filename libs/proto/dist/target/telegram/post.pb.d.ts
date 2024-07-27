import { Observable } from "rxjs";
export declare const protobufPackage = "telegram";
export interface CreateTelegramPostRequest {
    channel: string;
    raw: string;
    url: string;
}
export interface CreateTelegramPostSuccessResponse {
    id: string;
}
export interface CreateTelegramPostErrorResponse {
    code: CreateTelegramPostErrorResponse_ErrorCode;
    message: string;
}
export declare enum CreateTelegramPostErrorResponse_ErrorCode {
    CHANNEL_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface CreateTelegramPostResponse {
    success?: CreateTelegramPostSuccessResponse | undefined;
    error?: CreateTelegramPostErrorResponse | undefined;
}
export interface GetTelegramPostByIdRequest {
    id: string;
}
export interface GetTelegramPostByIdSuccessResponse {
    channel: string;
    url: string;
    raw: string;
}
export interface GetTelegramPostByIdErrorResponse {
    code: GetTelegramPostByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetTelegramPostByIdErrorResponse_ErrorCode {
    POST_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface GetTelegramPostByIdResponse {
    success?: GetTelegramPostByIdSuccessResponse | undefined;
    error?: GetTelegramPostByIdErrorResponse | undefined;
}
export interface GetTelegramPostsCountByChannelIdRequest {
    id: string;
}
export interface GetTelegramPostsCountByChannelIdSuccessResponse {
    count: number;
}
export interface GetTelegramPostsCountByChannelIdErrorResponse {
    code: GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode {
    POST_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface GetTelegramPostsCountByChannelIdResponse {
    success?: GetTelegramPostsCountByChannelIdSuccessResponse | undefined;
    error?: GetTelegramPostsCountByChannelIdErrorResponse | undefined;
}
export interface UpdateTelegramPostByIdRequest {
    id: string;
    channel: string;
    raw: string;
    url: string;
}
export interface UpdateTelegramPostByIdSuccessResponse {
    id: string;
}
export interface UpdateTelegramPostByIdErrorResponse {
    code: UpdateTelegramPostByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum UpdateTelegramPostByIdErrorResponse_ErrorCode {
    POST_DOES_NOT_EXIST = 0,
    CHANNEL_DOES_NOT_EXIST = 1,
    UNRECOGNIZED = -1
}
export interface UpdateTelegramPostByIdResponse {
    success?: UpdateTelegramPostByIdSuccessResponse | undefined;
    error?: UpdateTelegramPostByIdErrorResponse | undefined;
}
export declare const TELEGRAM_PACKAGE_NAME = "telegram";
export interface TelegramPostServiceClient {
    createTelegramPost(request: CreateTelegramPostRequest): Observable<CreateTelegramPostResponse>;
    getTelegramPostById(request: GetTelegramPostByIdRequest): Observable<GetTelegramPostByIdResponse>;
    getTelegramPostsCountByChannelId(request: GetTelegramPostsCountByChannelIdRequest): Observable<GetTelegramPostsCountByChannelIdResponse>;
    updateTelegramPostById(request: UpdateTelegramPostByIdRequest): Observable<UpdateTelegramPostByIdResponse>;
}
export interface TelegramPostServiceController {
    createTelegramPost(request: CreateTelegramPostRequest): Promise<CreateTelegramPostResponse> | Observable<CreateTelegramPostResponse> | CreateTelegramPostResponse;
    getTelegramPostById(request: GetTelegramPostByIdRequest): Promise<GetTelegramPostByIdResponse> | Observable<GetTelegramPostByIdResponse> | GetTelegramPostByIdResponse;
    getTelegramPostsCountByChannelId(request: GetTelegramPostsCountByChannelIdRequest): Promise<GetTelegramPostsCountByChannelIdResponse> | Observable<GetTelegramPostsCountByChannelIdResponse> | GetTelegramPostsCountByChannelIdResponse;
    updateTelegramPostById(request: UpdateTelegramPostByIdRequest): Promise<UpdateTelegramPostByIdResponse> | Observable<UpdateTelegramPostByIdResponse> | UpdateTelegramPostByIdResponse;
}
export declare function TelegramPostServiceControllerMethods(): (constructor: Function) => void;
export declare const TELEGRAM_POST_SERVICE_NAME = "TelegramPostService";
