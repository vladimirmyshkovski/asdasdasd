import { Observable } from "rxjs";
export declare const protobufPackage = "telegram";
export declare enum CreateTelegramBotErrorCode {
    TELEGRAM_BOT_ALREADY_EXISTS = 0,
    UNRECOGNIZED = -1
}
export declare enum GetTelegramBotsByAccountErrorCode {
    BOTS_ACCOUNT_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export declare enum GetTelegramBotByIdErrorCode {
    BOT_ACCOUNT_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface CreateTelegramBotRequest {
    account: string;
    name: string;
    token: string;
}
export interface CreateTelegramBotSuccessResponse {
    id: string;
}
export interface CreateTelegramBotErrorResponse {
    code: CreateTelegramBotErrorCode;
    message: string;
}
export interface CreateTelegramBotResponse {
    success?: CreateTelegramBotSuccessResponse | undefined;
    error?: CreateTelegramBotErrorResponse | undefined;
}
export interface GetTelegramBotsCountByAccountRequest {
    account: string;
}
export interface GetTelegramBotsCountByAccountSuccessResponse {
    count: number;
}
export interface GetTelegramBotsCountByAccountErrorResponse {
    code: GetTelegramBotsCountByAccountErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetTelegramBotsCountByAccountErrorResponse_ErrorCode {
    ACCOUNT_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface GetTelegramBotsCountByAccountResponse {
    success?: GetTelegramBotsCountByAccountSuccessResponse | undefined;
    error?: GetTelegramBotsCountByAccountErrorResponse | undefined;
}
export interface GetTelegramBotsByAccountRequest {
    account: string;
}
export interface GetTelegramBotsByAccountBot {
    id: string;
    name: string;
    account: string;
}
export interface GetTelegramBotsByAccountSuccessResponse {
    bots: GetTelegramBotsByAccountBot[];
}
export interface GetTelegramBotsByAccountErrorResponse {
    code: GetTelegramBotsByAccountErrorCode;
    message: string;
}
export interface GetTelegramBotsByAccountResponse {
    success?: GetTelegramBotsByAccountSuccessResponse | undefined;
    error?: GetTelegramBotsByAccountErrorResponse | undefined;
}
export interface GetTelegramBotByIdRequest {
    id: string;
}
export interface GetTelegramBotByIdSuccessResponse {
    id: string;
    name: string;
    account: string;
    token: string;
}
export interface GetTelegramBotByIdErrorResponse {
    code: GetTelegramBotByIdErrorCode;
    message: string;
}
export interface GetTelegramBotByIdResponse {
    success?: GetTelegramBotByIdSuccessResponse | undefined;
    error?: GetTelegramBotByIdErrorResponse | undefined;
}
export interface HandleWebhookByBotIdRequest {
    bot: string;
    data: string;
}
export interface HandleWebhookByBotIdSuccessResponse {
    handled: boolean;
    data: string;
}
export interface HandleWebhookByBotIdErrorResponse {
    code: HandleWebhookByBotIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum HandleWebhookByBotIdErrorResponse_ErrorCode {
    BOT_DOES_NOTXIST = 0,
    UNRECOGNIZED = -1
}
export interface HandleWebhookByBotIdResponse {
    success?: HandleWebhookByBotIdSuccessResponse | undefined;
    error?: HandleWebhookByBotIdErrorResponse | undefined;
}
export declare const TELEGRAM_PACKAGE_NAME = "telegram";
export interface TelegramBotServiceClient {
    createTelegramBot(request: CreateTelegramBotRequest): Observable<CreateTelegramBotResponse>;
    getTelegramBotsByAccount(request: GetTelegramBotsByAccountRequest): Observable<GetTelegramBotsByAccountResponse>;
    getTelegramBotsCountByAccount(request: GetTelegramBotsCountByAccountRequest): Observable<GetTelegramBotsCountByAccountResponse>;
    getTelegramBotById(request: GetTelegramBotByIdRequest): Observable<GetTelegramBotByIdResponse>;
    handleWebhookByBotId(request: HandleWebhookByBotIdRequest): Observable<HandleWebhookByBotIdResponse>;
}
export interface TelegramBotServiceController {
    createTelegramBot(request: CreateTelegramBotRequest): Promise<CreateTelegramBotResponse> | Observable<CreateTelegramBotResponse> | CreateTelegramBotResponse;
    getTelegramBotsByAccount(request: GetTelegramBotsByAccountRequest): Promise<GetTelegramBotsByAccountResponse> | Observable<GetTelegramBotsByAccountResponse> | GetTelegramBotsByAccountResponse;
    getTelegramBotsCountByAccount(request: GetTelegramBotsCountByAccountRequest): Promise<GetTelegramBotsCountByAccountResponse> | Observable<GetTelegramBotsCountByAccountResponse> | GetTelegramBotsCountByAccountResponse;
    getTelegramBotById(request: GetTelegramBotByIdRequest): Promise<GetTelegramBotByIdResponse> | Observable<GetTelegramBotByIdResponse> | GetTelegramBotByIdResponse;
    handleWebhookByBotId(request: HandleWebhookByBotIdRequest): Promise<HandleWebhookByBotIdResponse> | Observable<HandleWebhookByBotIdResponse> | HandleWebhookByBotIdResponse;
}
export declare function TelegramBotServiceControllerMethods(): (constructor: Function) => void;
export declare const TELEGRAM_BOT_SERVICE_NAME = "TelegramBotService";
