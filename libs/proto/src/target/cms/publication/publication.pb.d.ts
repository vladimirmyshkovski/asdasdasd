import { Observable } from "rxjs";
export declare const protobufPackage = "cms";
export declare enum PublicationStatus {
    ARCHIVED = 0,
    CREATED = 1,
    PLANED = 2,
    PUBLISHED = 3,
    UNRECOGNIZED = -1
}
export declare enum PublicationServiceErrorCode {
    PUBLICATION_DOES_NOT_EXIST = 0,
    PLAN_DOES_NOT_EXIST = 1,
    CONTENT_DOES_NOT_EXIST = 2,
    CHANNEL_DOES_NOT_EXIST = 3,
    POST_DOES_NOT_EXIST = 4,
    INVALID_START_DATE = 5,
    INVALID_END_DATE = 6,
    INVALID_ID = 7,
    IS_NOT_DELETED = 8,
    PUBLICATION_IS_ALREADY_PUBLISHED = 9,
    PUBLICATION_NOT_HAS_CONTENT = 10,
    PUBLICATION_NOT_POSTED = 11,
    PASSED_OLD_CONTENT = 12,
    UNRECOGNIZED = -1
}
export interface Plan {
    id: string;
}
export interface Content {
    id: string;
}
export interface PublicationActionOrderExecution {
    id: string;
    telegramAppId: string;
    status: string;
}
export interface PublicationActionOrder {
    id: string;
    status: string;
    count: number;
    completed: boolean;
    totalExecutionsCount: number;
    archivedExecutionsCount: number;
    createdExecutionsCount: number;
    processedExecutionsCount: number;
    completedExecutionsCount: number;
    canceledExecutionsCount: number;
    executions: PublicationActionOrderExecution[];
}
export interface UpdatePublicationByIdRequest {
    id: string;
    planId: string;
    channelId?: string | undefined;
    postId?: string | undefined;
    contentId: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
    status?: string | undefined;
}
export interface UpdatePublicationByIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface UpdatePublicationByIdSuccessResponse {
    id: string;
}
export interface UpdatePublicationByIdResponse {
    success?: UpdatePublicationByIdSuccessResponse | undefined;
    error?: UpdatePublicationByIdErrorResponse | undefined;
}
export interface CreatePublicationRequest {
    planId: string;
    contentId?: string | undefined;
    channelId?: string | undefined;
    postId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    status?: string | undefined;
}
export interface CreatePublicationErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface CreatePublicationSuccessResponse {
    id: string;
}
export interface CreatePublicationResponse {
    success?: CreatePublicationSuccessResponse | undefined;
    error?: CreatePublicationErrorResponse | undefined;
}
export interface GetPublicationByIdRequest {
    id: string;
}
export interface GetPublicationByIdSuccessResponse {
    id: string;
    content?: Content | undefined;
    postId?: string | undefined;
    channelId?: string | undefined;
    plan: Plan | undefined;
    startDate: string;
    endDate: string;
    status: string;
    totalOrdersCount?: number | undefined;
    archivedOrdersCount?: number | undefined;
    createdOrdersCount?: number | undefined;
    processedOrdersCount?: number | undefined;
    completedOrdersCount?: number | undefined;
    canceledOrdersCount?: number | undefined;
    orders: PublicationActionOrder[];
}
export interface GetPublicationByIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface GetPublicationByIdResponse {
    success?: GetPublicationByIdSuccessResponse | undefined;
    error?: GetPublicationByIdErrorResponse | undefined;
}
export interface GetPublicationsByPlanIdRequest {
    planId: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetPublicationsByPlanIdSuccessResponse {
    publications: GetPublicationByIdSuccessResponse[];
}
export interface GetPublicationsByPlanIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface GetPublicationsByPlanIdResponse {
    success?: GetPublicationsByPlanIdSuccessResponse | undefined;
    error?: GetPublicationsByPlanIdErrorResponse | undefined;
}
export interface DeletePublicationByIdRequest {
    id: string;
}
export interface DeletePublicationByIdSuccessResponse {
    id: string;
}
export interface DeletePublicationByIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface DeletePublicationByIdResponse {
    success?: DeletePublicationByIdSuccessResponse | undefined;
    error?: DeletePublicationByIdErrorResponse | undefined;
}
export interface GetPublicationsByChannelIdRequest {
    channelId: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetPublicationsByChannelIdSuccessResponse {
    publications: GetPublicationByIdSuccessResponse[];
}
export interface GetPublicationsByChannelIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface GetPublicationsByChannelIdResponse {
    success?: GetPublicationsByChannelIdSuccessResponse | undefined;
    error?: GetPublicationsByChannelIdErrorResponse | undefined;
}
export interface RestorePublicationByIdRequest {
    id: string;
}
export interface RestorePublicationByIdSuccessResponse {
    id: string;
}
export interface RestorePublicationByIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface RestorePublicationByIdResponse {
    success?: RestorePublicationByIdSuccessResponse | undefined;
    error?: RestorePublicationByIdErrorResponse | undefined;
}
export interface PublishPublicationByIdRequest {
    id: string;
}
export interface PublishPublicationByIdSuccessResponse {
    id: string;
}
export interface PublishPublicationByIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface PublishPublicationByIdResponse {
    success?: PublishPublicationByIdSuccessResponse | undefined;
    error?: PublishPublicationByIdErrorResponse | undefined;
}
export interface UnpublishPublicationByIdRequest {
    id: string;
}
export interface UnpublishPublicationByIdSuccessResponse {
    deletedMessagesAmount: number;
}
export interface UnpublishPublicationByIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface UnpublishPublicationByIdResponse {
    success?: UnpublishPublicationByIdSuccessResponse | undefined;
    error?: UnpublishPublicationByIdErrorResponse | undefined;
}
export interface GetPublicationsByPlanChannelIdRequest {
    channelId: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetPublicationsByPlanChannelIdSuccessResponse {
    publications: GetPublicationByIdSuccessResponse[];
}
export interface GetPublicationsByPlanChannelIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface GetPublicationsByPlanChannelIdResponse {
    success?: GetPublicationsByPlanChannelIdSuccessResponse | undefined;
    error?: GetPublicationsByPlanChannelIdErrorResponse | undefined;
}
export interface FromTgMessagesToPublicationRequest {
    channelId: string;
    groupedId?: string | undefined;
    messageIds: string[];
    planName: string;
}
export interface FromTgMessagesToPublicationSuccessResponse {
    publicationId: string;
}
export interface FromTgMessagesToPublicationErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface FromTgMessagesToPublicationResponse {
    success?: FromTgMessagesToPublicationSuccessResponse | undefined;
    error?: FromTgMessagesToPublicationErrorResponse | undefined;
}
export interface UpdatePublicatedPostByPublicationIdRequest {
    publicationId: string;
    newContentId: string;
}
export interface UpdatePublicatedPostByPublicationIdSuccessResponse {
    postId: string;
}
export interface UpdatePublicatedPostByPublicationIdErrorResponse {
    code: PublicationServiceErrorCode;
    message: string;
}
export interface UpdatePublicatedPostByPublicationIdResponse {
    success?: UpdatePublicatedPostByPublicationIdSuccessResponse | undefined;
    error?: UpdatePublicatedPostByPublicationIdErrorResponse | undefined;
}
export declare const CMS_PACKAGE_NAME = "cms";
export interface PublicationServiceClient {
    createPublication(request: CreatePublicationRequest): Observable<CreatePublicationResponse>;
    getPublicationById(request: GetPublicationByIdRequest): Observable<GetPublicationByIdResponse>;
    getPublicationsByPlanId(request: GetPublicationsByPlanIdRequest): Observable<GetPublicationsByPlanIdResponse>;
    getPublicationsByChannelId(request: GetPublicationsByChannelIdRequest): Observable<GetPublicationsByChannelIdResponse>;
    updatePublicationById(request: UpdatePublicationByIdRequest): Observable<UpdatePublicationByIdResponse>;
    deletePublicationById(request: DeletePublicationByIdRequest): Observable<DeletePublicationByIdResponse>;
    restorePublicationById(request: RestorePublicationByIdRequest): Observable<RestorePublicationByIdResponse>;
    publishPublicationById(request: PublishPublicationByIdRequest): Observable<PublishPublicationByIdResponse>;
    unpublishPublicationById(request: UnpublishPublicationByIdRequest): Observable<UnpublishPublicationByIdResponse>;
    getPublicationsByPlanChannelId(request: GetPublicationsByPlanChannelIdRequest): Observable<GetPublicationsByPlanChannelIdResponse>;
    fromTgMessagesToPublication(request: FromTgMessagesToPublicationRequest): Observable<FromTgMessagesToPublicationResponse>;
    updatePublicatedPostByPublicationId(request: UpdatePublicatedPostByPublicationIdRequest): Observable<UpdatePublicatedPostByPublicationIdResponse>;
}
export interface PublicationServiceController {
    createPublication(request: CreatePublicationRequest): Promise<CreatePublicationResponse> | Observable<CreatePublicationResponse> | CreatePublicationResponse;
    getPublicationById(request: GetPublicationByIdRequest): Promise<GetPublicationByIdResponse> | Observable<GetPublicationByIdResponse> | GetPublicationByIdResponse;
    getPublicationsByPlanId(request: GetPublicationsByPlanIdRequest): Promise<GetPublicationsByPlanIdResponse> | Observable<GetPublicationsByPlanIdResponse> | GetPublicationsByPlanIdResponse;
    getPublicationsByChannelId(request: GetPublicationsByChannelIdRequest): Promise<GetPublicationsByChannelIdResponse> | Observable<GetPublicationsByChannelIdResponse> | GetPublicationsByChannelIdResponse;
    updatePublicationById(request: UpdatePublicationByIdRequest): Promise<UpdatePublicationByIdResponse> | Observable<UpdatePublicationByIdResponse> | UpdatePublicationByIdResponse;
    deletePublicationById(request: DeletePublicationByIdRequest): Promise<DeletePublicationByIdResponse> | Observable<DeletePublicationByIdResponse> | DeletePublicationByIdResponse;
    restorePublicationById(request: RestorePublicationByIdRequest): Promise<RestorePublicationByIdResponse> | Observable<RestorePublicationByIdResponse> | RestorePublicationByIdResponse;
    publishPublicationById(request: PublishPublicationByIdRequest): Promise<PublishPublicationByIdResponse> | Observable<PublishPublicationByIdResponse> | PublishPublicationByIdResponse;
    unpublishPublicationById(request: UnpublishPublicationByIdRequest): Promise<UnpublishPublicationByIdResponse> | Observable<UnpublishPublicationByIdResponse> | UnpublishPublicationByIdResponse;
    getPublicationsByPlanChannelId(request: GetPublicationsByPlanChannelIdRequest): Promise<GetPublicationsByPlanChannelIdResponse> | Observable<GetPublicationsByPlanChannelIdResponse> | GetPublicationsByPlanChannelIdResponse;
    fromTgMessagesToPublication(request: FromTgMessagesToPublicationRequest): Promise<FromTgMessagesToPublicationResponse> | Observable<FromTgMessagesToPublicationResponse> | FromTgMessagesToPublicationResponse;
    updatePublicatedPostByPublicationId(request: UpdatePublicatedPostByPublicationIdRequest): Promise<UpdatePublicatedPostByPublicationIdResponse> | Observable<UpdatePublicatedPostByPublicationIdResponse> | UpdatePublicatedPostByPublicationIdResponse;
}
export declare function PublicationServiceControllerMethods(): (constructor: Function) => void;
export declare const PUBLICATION_SERVICE_NAME = "PublicationService";
