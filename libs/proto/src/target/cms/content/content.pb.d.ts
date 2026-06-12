import { Observable } from "rxjs";
export declare const protobufPackage = "cms";
export declare enum ContentServiceErrorCode {
    INVALID_ID = 0,
    INVALID_RAW = 1,
    DOES_NOT_EXIST = 2,
    IS_NOT_DELETED = 3,
    UNRECOGNIZED = -1
}
export interface CreateContentRequest {
    raw: string;
}
export interface CreateContentSuccessResponse {
    id: string;
}
export interface CreateContentErrorResponse {
    code: ContentServiceErrorCode;
    message: string;
}
export interface CreateContentResponse {
    success?: CreateContentSuccessResponse | undefined;
    error?: CreateContentErrorResponse | undefined;
}
export interface UpdateContentByIdRequest {
    id: string;
    raw: string;
}
export interface UpdateContentByIdSuccessResponse {
    id: string;
}
export interface UpdateContentByIdErrorResponse {
    code: ContentServiceErrorCode;
    message: string;
}
export interface UpdateContentByIdResponse {
    success?: UpdateContentByIdSuccessResponse | undefined;
    error?: UpdateContentByIdErrorResponse | undefined;
}
export interface MessageContent {
    id: string;
    text: string;
    url: string;
    prev: string;
}
export interface GetContentByIdRequest {
    id: string;
}
export interface GetContentByIdSuccessResponse {
    raw: string;
    versionId: string;
    prev?: string | undefined;
    next?: string | undefined;
}
export interface GetContentByIdErrorResponse {
    code: ContentServiceErrorCode;
    message: string;
}
export interface GetContentByIdResponse {
    success?: GetContentByIdSuccessResponse | undefined;
    error?: GetContentByIdErrorResponse | undefined;
}
export interface DeleteContentByIdRequest {
    id: string;
}
export interface DeleteContentByIdSuccessResponse {
    id: string;
}
export interface DeleteContentByIdErrorResponse {
    code: ContentServiceErrorCode;
    message: string;
}
export interface DeleteContentByIdResponse {
    success?: DeleteContentByIdSuccessResponse | undefined;
    error?: DeleteContentByIdErrorResponse | undefined;
}
export interface RestoreContentByIdRequest {
    id: string;
}
export interface RestoreContentByIdSuccessResponse {
    id: string;
}
export interface RestoreContentByIdErrorResponse {
    code: ContentServiceErrorCode;
    message: string;
}
export interface RestoreContentByIdResponse {
    success?: RestoreContentByIdSuccessResponse | undefined;
    error?: RestoreContentByIdErrorResponse | undefined;
}
export declare const CMS_PACKAGE_NAME = "cms";
export interface ContentServiceClient {
    createContent(request: CreateContentRequest): Observable<CreateContentResponse>;
    getContentById(request: GetContentByIdRequest): Observable<GetContentByIdResponse>;
    updateContentById(request: UpdateContentByIdRequest): Observable<UpdateContentByIdResponse>;
    deleteContentById(request: DeleteContentByIdRequest): Observable<DeleteContentByIdResponse>;
    restoreContentById(request: RestoreContentByIdRequest): Observable<RestoreContentByIdResponse>;
}
export interface ContentServiceController {
    createContent(request: CreateContentRequest): Promise<CreateContentResponse> | Observable<CreateContentResponse> | CreateContentResponse;
    getContentById(request: GetContentByIdRequest): Promise<GetContentByIdResponse> | Observable<GetContentByIdResponse> | GetContentByIdResponse;
    updateContentById(request: UpdateContentByIdRequest): Promise<UpdateContentByIdResponse> | Observable<UpdateContentByIdResponse> | UpdateContentByIdResponse;
    deleteContentById(request: DeleteContentByIdRequest): Promise<DeleteContentByIdResponse> | Observable<DeleteContentByIdResponse> | DeleteContentByIdResponse;
    restoreContentById(request: RestoreContentByIdRequest): Promise<RestoreContentByIdResponse> | Observable<RestoreContentByIdResponse> | RestoreContentByIdResponse;
}
export declare function ContentServiceControllerMethods(): (constructor: Function) => void;
export declare const CONTENT_SERVICE_NAME = "ContentService";
