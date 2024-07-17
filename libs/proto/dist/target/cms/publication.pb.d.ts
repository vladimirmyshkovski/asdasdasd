import { Observable } from "rxjs";
export declare const protobufPackage = "cms";
export interface Plan {
    id: string;
}
export interface Post {
    id: string;
}
export interface Content {
    id: string;
}
export interface UpdatePublicationByIdRequest {
    id: string;
    planId: string;
    channelId?: string | undefined;
    postId: string;
    contentId: string;
    startAt: string;
    endAt: string;
}
export interface UpdatePublicationByIdErrorResponse {
    code: UpdatePublicationByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum UpdatePublicationByIdErrorResponse_ErrorCode {
    POST_DOES_NOT_EXIST = 0,
    PLAN_DOES_NOT_EXIST = 1,
    CONTENT_DOES_NOT_EXIST = 2,
    INVALID_DATE = 3,
    UNRECOGNIZED = -1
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
    channelId?: string | undefined;
    postId: string;
    contentId: string;
    startDate: string;
    endDate: string;
}
export interface CreatePublicationErrorResponse {
    code: CreatePublicationErrorResponse_ErrorCode;
    message: string;
}
export declare enum CreatePublicationErrorResponse_ErrorCode {
    POST_DOES_NOT_EXIST = 0,
    PLAN_DOES_NOT_EXIST = 1,
    INVALID_DATE = 2,
    UNRECOGNIZED = -1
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
    content: Content | undefined;
    post: Post | undefined;
    plan: Plan | undefined;
    startDate: string;
    endDate: string;
    status: string;
}
export interface GetPublicationByIdErrorResponse {
    code: GetPublicationByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetPublicationByIdErrorResponse_ErrorCode {
    PUBLICATION_NOT_EXIST = 0,
    UNRECOGNIZED = -1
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
    code: GetPublicationsByPlanIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetPublicationsByPlanIdErrorResponse_ErrorCode {
    PLAN_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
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
    code: DeletePublicationByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum DeletePublicationByIdErrorResponse_ErrorCode {
    INVALID_ID = 0,
    DOES_NOT_EXIST = 1,
    UNRECOGNIZED = -1
}
export interface DeletePublicationByIdResponse {
    success?: DeletePublicationByIdSuccessResponse | undefined;
    error?: DeletePublicationByIdErrorResponse | undefined;
}
export interface RestorePublicationByIdRequest {
    id: string;
}
export interface RestorePublicationByIdSuccessResponse {
    id: string;
}
export interface RestorePublicationByIdErrorResponse {
    code: RestorePublicationByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum RestorePublicationByIdErrorResponse_ErrorCode {
    INVALID_ID = 0,
    DOES_NOT_EXIST = 1,
    IS_NOT_DELETED = 2,
    UNRECOGNIZED = -1
}
export interface RestorePublicationByIdResponse {
    success?: RestorePublicationByIdSuccessResponse | undefined;
    error?: RestorePublicationByIdErrorResponse | undefined;
}
export interface PublicPublicationByIdRequest {
    id: string;
}
export interface PublicPublicationByIdSuccessResponse {
    id: string;
}
export interface PublicPublicationByIdErrorResponse {
    code: PublicPublicationByIdErrorResponse_ErrorCode;
    message: string;
}
export declare enum PublicPublicationByIdErrorResponse_ErrorCode {
    PUBLICATION_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface PublicPublicationByIdResponse {
    success?: PublicPublicationByIdSuccessResponse | undefined;
    error?: PublicPublicationByIdErrorResponse | undefined;
}
export declare const CMS_PACKAGE_NAME = "cms";
export interface PublicationServiceClient {
    createPublication(request: CreatePublicationRequest): Observable<CreatePublicationResponse>;
    getPublicationById(request: GetPublicationByIdRequest): Observable<GetPublicationByIdResponse>;
    getPublicationsByPlanId(request: GetPublicationsByPlanIdRequest): Observable<GetPublicationsByPlanIdResponse>;
    updatePublicationById(request: UpdatePublicationByIdRequest): Observable<UpdatePublicationByIdResponse>;
    deletePublicationById(request: DeletePublicationByIdRequest): Observable<DeletePublicationByIdResponse>;
    restorePublicationById(request: RestorePublicationByIdRequest): Observable<RestorePublicationByIdResponse>;
    publicPublicationById(request: PublicPublicationByIdRequest): Observable<PublicPublicationByIdResponse>;
}
export interface PublicationServiceController {
    createPublication(request: CreatePublicationRequest): Promise<CreatePublicationResponse> | Observable<CreatePublicationResponse> | CreatePublicationResponse;
    getPublicationById(request: GetPublicationByIdRequest): Promise<GetPublicationByIdResponse> | Observable<GetPublicationByIdResponse> | GetPublicationByIdResponse;
    getPublicationsByPlanId(request: GetPublicationsByPlanIdRequest): Promise<GetPublicationsByPlanIdResponse> | Observable<GetPublicationsByPlanIdResponse> | GetPublicationsByPlanIdResponse;
    updatePublicationById(request: UpdatePublicationByIdRequest): Promise<UpdatePublicationByIdResponse> | Observable<UpdatePublicationByIdResponse> | UpdatePublicationByIdResponse;
    deletePublicationById(request: DeletePublicationByIdRequest): Promise<DeletePublicationByIdResponse> | Observable<DeletePublicationByIdResponse> | DeletePublicationByIdResponse;
    restorePublicationById(request: RestorePublicationByIdRequest): Promise<RestorePublicationByIdResponse> | Observable<RestorePublicationByIdResponse> | RestorePublicationByIdResponse;
    publicPublicationById(request: PublicPublicationByIdRequest): Promise<PublicPublicationByIdResponse> | Observable<PublicPublicationByIdResponse> | PublicPublicationByIdResponse;
}
export declare function PublicationServiceControllerMethods(): (constructor: Function) => void;
export declare const PUBLICATION_SERVICE_NAME = "PublicationService";
