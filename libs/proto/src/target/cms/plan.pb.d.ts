import { Observable } from "rxjs";
export declare const protobufPackage = "cms";
export declare enum PlanServiceErrorCode {
    PLAN_DOES_NOT_EXIST = 0,
    CHANNEL_DOES_NOT_EXIST = 1,
    INVALID_ID = 2,
    PLAN_IS_NOT_DELETED = 3,
    UNRECOGNIZED = -1
}
export interface CreatePlanRequest {
    channelId: string;
    name: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
}
export interface CreatePlanSuccessResponse {
    id: string;
}
export interface CreatePlanErrorResponse {
    code: PlanServiceErrorCode;
    message: string;
}
export interface CreatePlanResponse {
    success?: CreatePlanSuccessResponse | undefined;
    error?: CreatePlanErrorResponse | undefined;
}
export interface GetPlansByChannelIdRequest {
    channelId: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetPlansByChannelIdSuccessResponse {
    plans: GetPlanByIdSuccessResponse[];
}
export interface GetPlansByChannelIdErrorResponse {
    code: PlanServiceErrorCode;
    message: string;
}
export interface GetPlansByChannelIdResponse {
    success?: GetPlansByChannelIdSuccessResponse | undefined;
    error?: GetPlansByChannelIdErrorResponse | undefined;
}
export interface GetPlansByChannelIdsRequest {
    channelIds: string[];
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetPlansByChannelIdsSuccessResponse {
    plans: GetPlanByIdSuccessResponse[];
}
export interface GetPlansByChannelIdsErrorResponse {
    code: PlanServiceErrorCode;
    message: string;
}
export interface GetPlansByChannelIdsResponse {
    success?: GetPlansByChannelIdsSuccessResponse | undefined;
    error?: GetPlansByChannelIdsErrorResponse | undefined;
}
export interface GetPlanByIdRequest {
    id: string;
}
export interface GetPlanByIdSuccessResponse {
    id: string;
    channelId: string;
    name: string;
    startDate: string;
    endDate: string;
    createdDate: string;
    updatedDate: string;
    totalPublicationsCount: number;
    archivedPublicationsCount: number;
    createdPublicationsCount: number;
    plannedPublicationsCount: number;
    publishedPublicationsCount: number;
}
export interface GetPlanByIdErrorResponse {
    code: PlanServiceErrorCode;
    message: string;
}
export interface GetPlanByIdResponse {
    success?: GetPlanByIdSuccessResponse | undefined;
    error?: GetPlanByIdErrorResponse | undefined;
}
export interface UpdatePlanByIdRequest {
    id: string;
    channelId: string;
    name: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
}
export interface UpdatePlanByIdSuccessResponse {
    id: string;
}
export interface UpdatePlanByIdErrorResponse {
    code: PlanServiceErrorCode;
    message: string;
}
export interface UpdatePlanByIdResponse {
    success?: UpdatePlanByIdSuccessResponse | undefined;
    error?: UpdatePlanByIdErrorResponse | undefined;
}
export interface DeletePlanByIdRequest {
    id: string;
}
export interface DeletePlanByIdSuccessResponse {
    id: string;
}
export interface DeletePlanByIdErrorResponse {
    code: PlanServiceErrorCode;
    message: string;
}
export interface DeletePlanByIdResponse {
    success?: DeletePlanByIdSuccessResponse | undefined;
    error?: DeletePlanByIdErrorResponse | undefined;
}
export interface RestorePlanByIdRequest {
    id: string;
}
export interface RestorePlanByIdSuccessResponse {
    id: string;
}
export interface RestorePlanByIdErrorResponse {
    code: PlanServiceErrorCode;
    message: string;
}
export interface RestorePlanByIdResponse {
    success?: RestorePlanByIdSuccessResponse | undefined;
    error?: RestorePlanByIdErrorResponse | undefined;
}
export declare const CMS_PACKAGE_NAME = "cms";
export interface PlanServiceClient {
    createPlan(request: CreatePlanRequest): Observable<CreatePlanResponse>;
    getPlansByChannelId(request: GetPlansByChannelIdRequest): Observable<GetPlansByChannelIdResponse>;
    getPlansByChannelIds(request: GetPlansByChannelIdsRequest): Observable<GetPlansByChannelIdsResponse>;
    getPlanById(request: GetPlanByIdRequest): Observable<GetPlanByIdResponse>;
    updatePlanById(request: UpdatePlanByIdRequest): Observable<UpdatePlanByIdResponse>;
    deletePlanById(request: DeletePlanByIdRequest): Observable<DeletePlanByIdResponse>;
    restorePlanById(request: RestorePlanByIdRequest): Observable<RestorePlanByIdResponse>;
}
export interface PlanServiceController {
    createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> | Observable<CreatePlanResponse> | CreatePlanResponse;
    getPlansByChannelId(request: GetPlansByChannelIdRequest): Promise<GetPlansByChannelIdResponse> | Observable<GetPlansByChannelIdResponse> | GetPlansByChannelIdResponse;
    getPlansByChannelIds(request: GetPlansByChannelIdsRequest): Promise<GetPlansByChannelIdsResponse> | Observable<GetPlansByChannelIdsResponse> | GetPlansByChannelIdsResponse;
    getPlanById(request: GetPlanByIdRequest): Promise<GetPlanByIdResponse> | Observable<GetPlanByIdResponse> | GetPlanByIdResponse;
    updatePlanById(request: UpdatePlanByIdRequest): Promise<UpdatePlanByIdResponse> | Observable<UpdatePlanByIdResponse> | UpdatePlanByIdResponse;
    deletePlanById(request: DeletePlanByIdRequest): Promise<DeletePlanByIdResponse> | Observable<DeletePlanByIdResponse> | DeletePlanByIdResponse;
    restorePlanById(request: RestorePlanByIdRequest): Promise<RestorePlanByIdResponse> | Observable<RestorePlanByIdResponse> | RestorePlanByIdResponse;
}
export declare function PlanServiceControllerMethods(): (constructor: Function) => void;
export declare const PLAN_SERVICE_NAME = "PlanService";
