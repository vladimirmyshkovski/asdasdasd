import { Observable } from "rxjs";
export declare const protobufPackage = "telegram";
export declare enum TelegramPostServiceErrorCode {
    CHANNEL_DOES_NOT_EXIST = 0,
    POST_DOES_NOT_EXIST = 1,
    UNRECOGNIZED = -1
}
export interface CreateTelegramPostRequest {
    channel: string;
    raw: string;
    url: string;
    groupedId?: string | undefined;
}
export interface CreateTelegramPostSuccessResponse {
    id: string;
}
export interface CreateTelegramPostErrorResponse {
    code: TelegramPostServiceErrorCode;
    message: string;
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
    groupedId?: string | undefined;
}
export interface GetTelegramPostByIdErrorResponse {
    code: TelegramPostServiceErrorCode;
    message: string;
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
    code: TelegramPostServiceErrorCode;
    message: string;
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
    groupedId?: string | undefined;
}
export interface UpdateTelegramPostByIdSuccessResponse {
    id: string;
}
export interface UpdateTelegramPostByIdErrorResponse {
    code: TelegramPostServiceErrorCode;
    message: string;
}
export interface UpdateTelegramPostByIdResponse {
    success?: UpdateTelegramPostByIdSuccessResponse | undefined;
    error?: UpdateTelegramPostByIdErrorResponse | undefined;
}
export interface DeleteTelegramPostByIdRequest {
    id: string;
}
export interface DeleteTelegramPostByIdSuccessResponse {
    id: string;
}
export interface DeleteTelegramPostByIdErrorResponse {
    code: TelegramPostServiceErrorCode;
    message: string;
}
export interface DeleteTelegramPostByIdResponse {
    success?: DeleteTelegramPostByIdSuccessResponse | undefined;
    error?: DeleteTelegramPostByIdErrorResponse | undefined;
}
export declare const TELEGRAM_PACKAGE_NAME = "telegram";
export interface TelegramPostServiceClient {
    createTelegramPost(request: CreateTelegramPostRequest): Observable<CreateTelegramPostResponse>;
    getTelegramPostById(request: GetTelegramPostByIdRequest): Observable<GetTelegramPostByIdResponse>;
    getTelegramPostsCountByChannelId(request: GetTelegramPostsCountByChannelIdRequest): Observable<GetTelegramPostsCountByChannelIdResponse>;
    updateTelegramPostById(request: UpdateTelegramPostByIdRequest): Observable<UpdateTelegramPostByIdResponse>;
    deleteTelegramPostById(request: DeleteTelegramPostByIdRequest): Observable<DeleteTelegramPostByIdResponse>;
}
export interface TelegramPostServiceController {
    createTelegramPost(request: CreateTelegramPostRequest): Promise<CreateTelegramPostResponse> | Observable<CreateTelegramPostResponse> | CreateTelegramPostResponse;
    getTelegramPostById(request: GetTelegramPostByIdRequest): Promise<GetTelegramPostByIdResponse> | Observable<GetTelegramPostByIdResponse> | GetTelegramPostByIdResponse;
    getTelegramPostsCountByChannelId(request: GetTelegramPostsCountByChannelIdRequest): Promise<GetTelegramPostsCountByChannelIdResponse> | Observable<GetTelegramPostsCountByChannelIdResponse> | GetTelegramPostsCountByChannelIdResponse;
    updateTelegramPostById(request: UpdateTelegramPostByIdRequest): Promise<UpdateTelegramPostByIdResponse> | Observable<UpdateTelegramPostByIdResponse> | UpdateTelegramPostByIdResponse;
    deleteTelegramPostById(request: DeleteTelegramPostByIdRequest): Promise<DeleteTelegramPostByIdResponse> | Observable<DeleteTelegramPostByIdResponse> | DeleteTelegramPostByIdResponse;
}
export declare function TelegramPostServiceControllerMethods(): (constructor: Function) => void;
export declare const TELEGRAM_POST_SERVICE_NAME = "TelegramPostService";
