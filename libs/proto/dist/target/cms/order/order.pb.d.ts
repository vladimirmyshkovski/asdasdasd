import { Observable } from "rxjs";
export declare const protobufPackage = "cms";
export declare enum PublicationActionOrderServiceErrorCode {
    PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface CreatePublicationJoinsOrderRequest {
    publicationId: string;
    count: number;
    startDate: string;
    endDate: string;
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
export interface CreatePublicationViewsOrderRequest {
    publicationId: string;
    count: number;
    startDate: string;
    endDate: string;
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
export interface PublicationEmoji {
    emoji: string;
}
export interface CreatePublicationEmojisOrderRequest {
    publicationId: string;
    count: number;
    emoji: PublicationEmoji | undefined;
    startDate: string;
    endDate: string;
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
    publicationId: string;
    count: number;
    startDate: string;
    endDate: string;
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
export declare const CMS_PACKAGE_NAME = "cms";
export interface PublicationActionOrderServiceClient {
    createPublicationJoinsOrder(request: CreatePublicationJoinsOrderRequest): Observable<CreatePublicationJoinsOrderResponse>;
    createPublicationJoinsOrderExecution(request: CreatePublicationJoinsOrderExecutionRequest): Observable<CreatePublicationJoinsOrderExecutionResponse>;
    createPublicationViewsOrder(request: CreatePublicationViewsOrderRequest): Observable<CreatePublicationViewsOrderResponse>;
    createPublicationViewsOrderExecution(request: CreatePublicationViewsOrderExecutionRequest): Observable<CreatePublicationViewsOrderExecutionResponse>;
    createPublicationEmojisOrder(request: CreatePublicationEmojisOrderRequest): Observable<CreatePublicationEmojisOrderResponse>;
    createPublicationEmojisOrderExecution(request: CreatePublicationEmojisOrderExecutionRequest): Observable<CreatePublicationEmojisOrderExecutionResponse>;
    getPublicationEmojisOrderById(request: GetPublicationEmojisOrderByIdRequest): Observable<GetPublicationEmojisOrderByIdResponse>;
    getPublicationEmojisOrderExecutionById(request: GetPublicationEmojisOrderExecutionByIdRequest): Observable<GetPublicationEmojisOrderExecutionByIdResponse>;
}
export interface PublicationActionOrderServiceController {
    createPublicationJoinsOrder(request: CreatePublicationJoinsOrderRequest): Promise<CreatePublicationJoinsOrderResponse> | Observable<CreatePublicationJoinsOrderResponse> | CreatePublicationJoinsOrderResponse;
    createPublicationJoinsOrderExecution(request: CreatePublicationJoinsOrderExecutionRequest): Promise<CreatePublicationJoinsOrderExecutionResponse> | Observable<CreatePublicationJoinsOrderExecutionResponse> | CreatePublicationJoinsOrderExecutionResponse;
    createPublicationViewsOrder(request: CreatePublicationViewsOrderRequest): Promise<CreatePublicationViewsOrderResponse> | Observable<CreatePublicationViewsOrderResponse> | CreatePublicationViewsOrderResponse;
    createPublicationViewsOrderExecution(request: CreatePublicationViewsOrderExecutionRequest): Promise<CreatePublicationViewsOrderExecutionResponse> | Observable<CreatePublicationViewsOrderExecutionResponse> | CreatePublicationViewsOrderExecutionResponse;
    createPublicationEmojisOrder(request: CreatePublicationEmojisOrderRequest): Promise<CreatePublicationEmojisOrderResponse> | Observable<CreatePublicationEmojisOrderResponse> | CreatePublicationEmojisOrderResponse;
    createPublicationEmojisOrderExecution(request: CreatePublicationEmojisOrderExecutionRequest): Promise<CreatePublicationEmojisOrderExecutionResponse> | Observable<CreatePublicationEmojisOrderExecutionResponse> | CreatePublicationEmojisOrderExecutionResponse;
    getPublicationEmojisOrderById(request: GetPublicationEmojisOrderByIdRequest): Promise<GetPublicationEmojisOrderByIdResponse> | Observable<GetPublicationEmojisOrderByIdResponse> | GetPublicationEmojisOrderByIdResponse;
    getPublicationEmojisOrderExecutionById(request: GetPublicationEmojisOrderExecutionByIdRequest): Promise<GetPublicationEmojisOrderExecutionByIdResponse> | Observable<GetPublicationEmojisOrderExecutionByIdResponse> | GetPublicationEmojisOrderExecutionByIdResponse;
}
export declare function PublicationActionOrderServiceControllerMethods(): (constructor: Function) => void;
export declare const PUBLICATION_ACTION_ORDER_SERVICE_NAME = "PublicationActionOrderService";
