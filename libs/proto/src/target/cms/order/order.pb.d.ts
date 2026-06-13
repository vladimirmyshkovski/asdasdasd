import { Observable } from "rxjs";
export declare const protobufPackage = "cms";
export declare enum PublicationActionOrderServiceErrorCode {
    PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface CreatePublicationJoinsOrderRequest {
    publicationId: string;
    count: number;
    amountId: string;
    startDate: string;
    endDate: string;
    expireDate?: string | undefined;
}
export interface CreatePublicationJoinsOrderSuccessResponse {
    id: string;
}
export interface CreatePublicationJoinsOrderErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface CreatePublicationJoinsOrderResponse {
    success?: CreatePublicationJoinsOrderSuccessResponse | undefined;
    error?: CreatePublicationJoinsOrderErrorResponse | undefined;
}
export interface CreatePublicationJoinsOrderExecutionRequest {
    orderId: string;
    telegramAppId: string;
    startDate: string;
    endDate: string;
}
export interface CreatePublicationJoinsOrderExecutionSuccessResponse {
    id: string;
}
export interface CreatePublicationJoinsOrderExecutionErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface CreatePublicationJoinsOrderExecutionResponse {
    success?: CreatePublicationJoinsOrderExecutionSuccessResponse | undefined;
    error?: CreatePublicationJoinsOrderExecutionErrorResponse | undefined;
}
export interface GetPublicationJoinsOrderByIdRequest {
    id: string;
}
export interface GetPublicationJoinsOrderByIdSuccessResponse {
    id: string;
    count: number;
    amountId: string;
    publicationId: string;
    startDate: string;
    endDate: string;
    expireDate?: string | undefined;
}
export interface GetPublicationJoinsOrderByIdErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface GetPublicationJoinsOrderByIdResponse {
    success?: GetPublicationJoinsOrderByIdSuccessResponse | undefined;
    error?: GetPublicationJoinsOrderByIdErrorResponse | undefined;
}
export interface GetPublicationJoinsOrderExecutionByIdRequest {
    id: string;
}
export interface GetPublicationJoinsOrderExecutionByIdSuccessResponse {
    id: string;
    orderId: string;
    telegramAppId: string;
    startDate: string;
    endDate: string;
}
export interface GetPublicationJoinsOrderExecutionByIdErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface GetPublicationJoinsOrderExecutionByIdResponse {
    success?: GetPublicationJoinsOrderExecutionByIdSuccessResponse | undefined;
    error?: GetPublicationJoinsOrderExecutionByIdErrorResponse | undefined;
}
export interface CreatePublicationViewsOrderRequest {
    publicationId: string;
    count: number;
    amountId: string;
    startDate: string;
    endDate: string;
    expireDate?: string | undefined;
}
export interface CreatePublicationViewsOrderSuccessResponse {
    id: string;
}
export interface CreatePublicationViewsOrderErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface CreatePublicationViewsOrderResponse {
    success?: CreatePublicationViewsOrderSuccessResponse | undefined;
    error?: CreatePublicationViewsOrderErrorResponse | undefined;
}
export interface CreatePublicationViewsOrderExecutionRequest {
    orderId: string;
    telegramAppId: string;
    startDate: string;
    endDate: string;
}
export interface CreatePublicationViewsOrderExecutionSuccessResponse {
    id: string;
}
export interface CreatePublicationViewsOrderExecutionErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface CreatePublicationViewsOrderExecutionResponse {
    success?: CreatePublicationViewsOrderExecutionSuccessResponse | undefined;
    error?: CreatePublicationViewsOrderExecutionErrorResponse | undefined;
}
export interface GetPublicationViewsOrderByIdRequest {
    id: string;
}
export interface GetPublicationViewsOrderByIdSuccessResponse {
    id: string;
    count: number;
    amountId: string;
    publicationId: string;
    startDate: string;
    endDate: string;
    expireDate?: string | undefined;
}
export interface GetPublicationViewsOrderByIdErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface GetPublicationViewsOrderByIdResponse {
    success?: GetPublicationViewsOrderByIdSuccessResponse | undefined;
    error?: GetPublicationViewsOrderByIdErrorResponse | undefined;
}
export interface GetPublicationViewsOrderExecutionByIdRequest {
    id: string;
}
export interface GetPublicationViewsOrderExecutionByIdSuccessResponse {
    id: string;
    orderId: string;
    telegramAppId: string;
    startDate: string;
    endDate: string;
}
export interface GetPublicationViewsOrderExecutionByIdErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface GetPublicationViewsOrderExecutionByIdResponse {
    success?: GetPublicationViewsOrderExecutionByIdSuccessResponse | undefined;
    error?: GetPublicationViewsOrderExecutionByIdErrorResponse | undefined;
}
export interface PublicationEmoji {
    emoji: string;
}
export interface CreatePublicationEmojisOrderRequest {
    publicationId: string;
    count: number;
    amountId: string;
    emoji: PublicationEmoji | undefined;
    startDate: string;
    endDate: string;
    expireDate?: string | undefined;
}
export interface CreatePublicationEmojisOrderSuccessResponse {
    id: string;
}
export interface CreatePublicationEmojisOrderErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface CreatePublicationEmojisOrderResponse {
    success?: CreatePublicationEmojisOrderSuccessResponse | undefined;
    error?: CreatePublicationEmojisOrderErrorResponse | undefined;
}
export interface CreatePublicationEmojisOrderExecutionRequest {
    orderId: string;
    telegramAppId: string;
    startDate: string;
    endDate: string;
}
export interface CreatePublicationEmojisOrderExecutionSuccessResponse {
    id: string;
}
export interface CreatePublicationEmojisOrderExecutionErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface CreatePublicationEmojisOrderExecutionResponse {
    success?: CreatePublicationEmojisOrderExecutionSuccessResponse | undefined;
    error?: CreatePublicationEmojisOrderExecutionErrorResponse | undefined;
}
export interface GetPublicationEmojisOrderByIdRequest {
    id: string;
}
export interface GetPublicationEmojisOrderByIdSuccessResponse {
    id: string;
    count: number;
    amountId: string;
    publicationId: string;
    startDate: string;
    endDate: string;
    expireDate?: string | undefined;
}
export interface GetPublicationEmojisOrderByIdErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface GetPublicationEmojisOrderByIdResponse {
    success?: GetPublicationEmojisOrderByIdSuccessResponse | undefined;
    error?: GetPublicationEmojisOrderByIdErrorResponse | undefined;
}
export interface GetPublicationEmojisOrderExecutionByIdRequest {
    id: string;
}
export interface GetPublicationEmojisOrderExecutionByIdSuccessResponse {
    id: string;
    orderId: string;
    telegramAppId: string;
    startDate: string;
    endDate: string;
}
export interface GetPublicationEmojisOrderExecutionByIdErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface GetPublicationEmojisOrderExecutionByIdResponse {
    success?: GetPublicationEmojisOrderExecutionByIdSuccessResponse | undefined;
    error?: GetPublicationEmojisOrderExecutionByIdErrorResponse | undefined;
}
export interface GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest {
    telegramAppId: string;
}
export interface GetPublicationEmojisOrderExecutionsByTelegramAppIdSuccessResponse {
    executions: GetPublicationEmojisOrderExecutionByIdSuccessResponse[];
}
export interface GetPublicationEmojisOrderExecutionsByTelegramAppIdErrorResponse {
    code: PublicationActionOrderServiceErrorCode;
    message: string;
}
export interface GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse {
    success?: GetPublicationEmojisOrderExecutionsByTelegramAppIdSuccessResponse | undefined;
    error?: GetPublicationEmojisOrderExecutionsByTelegramAppIdErrorResponse | undefined;
}
export declare const CMS_PACKAGE_NAME = "cms";
export interface PublicationActionOrderServiceClient {
    createPublicationJoinsOrder(request: CreatePublicationJoinsOrderRequest): Observable<CreatePublicationJoinsOrderResponse>;
    createPublicationJoinsOrderExecution(request: CreatePublicationJoinsOrderExecutionRequest): Observable<CreatePublicationJoinsOrderExecutionResponse>;
    getPublicationJoinsOrderById(request: GetPublicationJoinsOrderByIdRequest): Observable<GetPublicationJoinsOrderByIdResponse>;
    getPublicationJoinsOrderExecutionById(request: GetPublicationJoinsOrderExecutionByIdRequest): Observable<GetPublicationJoinsOrderExecutionByIdResponse>;
    createPublicationViewsOrder(request: CreatePublicationViewsOrderRequest): Observable<CreatePublicationViewsOrderResponse>;
    createPublicationViewsOrderExecution(request: CreatePublicationViewsOrderExecutionRequest): Observable<CreatePublicationViewsOrderExecutionResponse>;
    getPublicationViewsOrderById(request: GetPublicationViewsOrderByIdRequest): Observable<GetPublicationViewsOrderByIdResponse>;
    getPublicationViewsOrderExecutionById(request: GetPublicationViewsOrderExecutionByIdRequest): Observable<GetPublicationViewsOrderExecutionByIdResponse>;
    createPublicationEmojisOrder(request: CreatePublicationEmojisOrderRequest): Observable<CreatePublicationEmojisOrderResponse>;
    createPublicationEmojisOrderExecution(request: CreatePublicationEmojisOrderExecutionRequest): Observable<CreatePublicationEmojisOrderExecutionResponse>;
    getPublicationEmojisOrderById(request: GetPublicationEmojisOrderByIdRequest): Observable<GetPublicationEmojisOrderByIdResponse>;
    getPublicationEmojisOrderExecutionById(request: GetPublicationEmojisOrderExecutionByIdRequest): Observable<GetPublicationEmojisOrderExecutionByIdResponse>;
    getPublicationEmojisOrderExecutionsByTelegramAppId(request: GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest): Observable<GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse>;
}
export interface PublicationActionOrderServiceController {
    createPublicationJoinsOrder(request: CreatePublicationJoinsOrderRequest): Promise<CreatePublicationJoinsOrderResponse> | Observable<CreatePublicationJoinsOrderResponse> | CreatePublicationJoinsOrderResponse;
    createPublicationJoinsOrderExecution(request: CreatePublicationJoinsOrderExecutionRequest): Promise<CreatePublicationJoinsOrderExecutionResponse> | Observable<CreatePublicationJoinsOrderExecutionResponse> | CreatePublicationJoinsOrderExecutionResponse;
    getPublicationJoinsOrderById(request: GetPublicationJoinsOrderByIdRequest): Promise<GetPublicationJoinsOrderByIdResponse> | Observable<GetPublicationJoinsOrderByIdResponse> | GetPublicationJoinsOrderByIdResponse;
    getPublicationJoinsOrderExecutionById(request: GetPublicationJoinsOrderExecutionByIdRequest): Promise<GetPublicationJoinsOrderExecutionByIdResponse> | Observable<GetPublicationJoinsOrderExecutionByIdResponse> | GetPublicationJoinsOrderExecutionByIdResponse;
    createPublicationViewsOrder(request: CreatePublicationViewsOrderRequest): Promise<CreatePublicationViewsOrderResponse> | Observable<CreatePublicationViewsOrderResponse> | CreatePublicationViewsOrderResponse;
    createPublicationViewsOrderExecution(request: CreatePublicationViewsOrderExecutionRequest): Promise<CreatePublicationViewsOrderExecutionResponse> | Observable<CreatePublicationViewsOrderExecutionResponse> | CreatePublicationViewsOrderExecutionResponse;
    getPublicationViewsOrderById(request: GetPublicationViewsOrderByIdRequest): Promise<GetPublicationViewsOrderByIdResponse> | Observable<GetPublicationViewsOrderByIdResponse> | GetPublicationViewsOrderByIdResponse;
    getPublicationViewsOrderExecutionById(request: GetPublicationViewsOrderExecutionByIdRequest): Promise<GetPublicationViewsOrderExecutionByIdResponse> | Observable<GetPublicationViewsOrderExecutionByIdResponse> | GetPublicationViewsOrderExecutionByIdResponse;
    createPublicationEmojisOrder(request: CreatePublicationEmojisOrderRequest): Promise<CreatePublicationEmojisOrderResponse> | Observable<CreatePublicationEmojisOrderResponse> | CreatePublicationEmojisOrderResponse;
    createPublicationEmojisOrderExecution(request: CreatePublicationEmojisOrderExecutionRequest): Promise<CreatePublicationEmojisOrderExecutionResponse> | Observable<CreatePublicationEmojisOrderExecutionResponse> | CreatePublicationEmojisOrderExecutionResponse;
    getPublicationEmojisOrderById(request: GetPublicationEmojisOrderByIdRequest): Promise<GetPublicationEmojisOrderByIdResponse> | Observable<GetPublicationEmojisOrderByIdResponse> | GetPublicationEmojisOrderByIdResponse;
    getPublicationEmojisOrderExecutionById(request: GetPublicationEmojisOrderExecutionByIdRequest): Promise<GetPublicationEmojisOrderExecutionByIdResponse> | Observable<GetPublicationEmojisOrderExecutionByIdResponse> | GetPublicationEmojisOrderExecutionByIdResponse;
    getPublicationEmojisOrderExecutionsByTelegramAppId(request: GetPublicationEmojisOrderExecutionsByTelegramAppIdRequest): Promise<GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse> | Observable<GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse> | GetPublicationEmojisOrderExecutionsByTelegramAppIdResponse;
}
export declare function PublicationActionOrderServiceControllerMethods(): (constructor: Function) => void;
export declare const PUBLICATION_ACTION_ORDER_SERVICE_NAME = "PublicationActionOrderService";
