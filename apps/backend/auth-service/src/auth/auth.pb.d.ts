import { Observable } from "rxjs";
export declare const protobufPackage = "auth";
export declare enum AuthServiceErrorCode {
    INVALID_AUTH_TOKEN = 0,
    UNRECOGNIZED = -1
}
export declare enum OrganizationServiceErrorCode {
    INVALID_ARGUMENT = 0,
    ORG_NOT_FOUND = 1,
    PERMISSION_DENIED = 2,
    INTERNAL = 3,
    UNRECOGNIZED = -1
}
export interface GetCurrentAccountRequest {
    authToken: string;
}
export interface GetCurrentAccountSuccessResponse {
    account: string;
    email?: string | undefined;
}
export interface GetCurrentAccountErrorResponse {
    code: AuthServiceErrorCode;
    message: string;
}
export interface GetCurrentAccountResponse {
    success?: GetCurrentAccountSuccessResponse | undefined;
    error?: GetCurrentAccountErrorResponse | undefined;
}
export interface Organization {
    id: string;
    name: string;
    description: string;
    createdAt: number;
}
export interface CreateOrganizationRequest {
    name: string;
    description: string;
}
export interface CreateOrganizationSuccessResponse {
    id: string;
    name: string;
    description: string;
    createdAt?: number | undefined;
}
export interface CreateOrganizationErrorResponse {
    code: OrganizationServiceErrorCode;
    message: string;
}
export interface CreateOrganizationResponse {
    success?: CreateOrganizationSuccessResponse | undefined;
    error?: CreateOrganizationErrorResponse | undefined;
}
export interface GetOrganizationRequest {
    id: string;
}
export interface GetOrganizationSuccessResponse {
    id: string;
    name: string;
    description: string;
    createdAt?: number | undefined;
}
export interface GetOrganizationErrorResponse {
    code: OrganizationServiceErrorCode;
    message: string;
}
export interface GetOrganizationResponse {
    success?: GetOrganizationSuccessResponse | undefined;
    error?: GetOrganizationErrorResponse | undefined;
}
export interface ListOrganizationsRequest {
    accountId: string;
}
export interface ListOrganizationsSuccessResponse {
    organizations: Organization[];
    total: number;
}
export interface ListOrganizationsErrorResponse {
    code: OrganizationServiceErrorCode;
    message: string;
}
export interface ListOrganizationsResponse {
    success?: ListOrganizationsSuccessResponse | undefined;
    error?: ListOrganizationsErrorResponse | undefined;
}
export interface UpdateOrganizationRequest {
    id: string;
    name: string;
    description: string;
}
export interface UpdateOrganizationSuccessResponse {
    id: string;
    name: string;
    description: string;
    createdAt?: number | undefined;
}
export interface UpdateOrganizationErrorResponse {
    code: OrganizationServiceErrorCode;
    message: string;
}
export interface UpdateOrganizationResponse {
    success?: UpdateOrganizationSuccessResponse | undefined;
    error?: UpdateOrganizationErrorResponse | undefined;
}
export interface CheckPermissionRequest {
    accountId: string;
    organizationId: string;
    permission: string;
}
export interface CheckPermissionSuccessResponse {
    hasPermission: boolean;
}
export interface CheckPermissionErrorResponse {
    code: OrganizationServiceErrorCode;
    message: string;
}
export interface CheckPermissionResponse {
    success?: CheckPermissionSuccessResponse | undefined;
    error?: CheckPermissionErrorResponse | undefined;
}
export declare const AUTH_PACKAGE_NAME = "auth";
export interface AccountServiceClient {
    getCurrentAccount(request: GetCurrentAccountRequest): Observable<GetCurrentAccountResponse>;
}
export interface AccountServiceController {
    getCurrentAccount(request: GetCurrentAccountRequest): Promise<GetCurrentAccountResponse> | Observable<GetCurrentAccountResponse> | GetCurrentAccountResponse;
}
export declare function AccountServiceControllerMethods(): (constructor: Function) => void;
export declare const ACCOUNT_SERVICE_NAME = "AccountService";
export interface OrganizationServiceClient {
    createOrganization(request: CreateOrganizationRequest): Observable<CreateOrganizationResponse>;
    getOrganization(request: GetOrganizationRequest): Observable<GetOrganizationResponse>;
    listOrganizations(request: ListOrganizationsRequest): Observable<ListOrganizationsResponse>;
    updateOrganization(request: UpdateOrganizationRequest): Observable<UpdateOrganizationResponse>;
    checkPermission(request: CheckPermissionRequest): Observable<CheckPermissionResponse>;
}
export interface OrganizationServiceController {
    createOrganization(request: CreateOrganizationRequest): Promise<CreateOrganizationResponse> | Observable<CreateOrganizationResponse> | CreateOrganizationResponse;
    getOrganization(request: GetOrganizationRequest): Promise<GetOrganizationResponse> | Observable<GetOrganizationResponse> | GetOrganizationResponse;
    listOrganizations(request: ListOrganizationsRequest): Promise<ListOrganizationsResponse> | Observable<ListOrganizationsResponse> | ListOrganizationsResponse;
    updateOrganization(request: UpdateOrganizationRequest): Promise<UpdateOrganizationResponse> | Observable<UpdateOrganizationResponse> | UpdateOrganizationResponse;
    checkPermission(request: CheckPermissionRequest): Promise<CheckPermissionResponse> | Observable<CheckPermissionResponse> | CheckPermissionResponse;
}
export declare function OrganizationServiceControllerMethods(): (constructor: Function) => void;
export declare const ORGANIZATION_SERVICE_NAME = "OrganizationService";
