import { Observable } from "rxjs";
export declare const protobufPackage = "auth";
export interface GetCurrentAccountRequest {
    authToken: string;
}
export interface GetCurrentAccountSuccessResponse {
    account: string;
    email?: string | undefined;
}
export interface GetCurrentAccountErrorResponse {
    code: GetCurrentAccountErrorResponse_ErrorCode;
    message: string;
}
export declare enum GetCurrentAccountErrorResponse_ErrorCode {
    INVALID_AUTH_TOKEN = 0,
    UNRECOGNIZED = -1
}
export interface GetCurrentAccountResponse {
    success?: GetCurrentAccountSuccessResponse | undefined;
    error?: GetCurrentAccountErrorResponse | undefined;
}
export declare const AUTH_PACKAGE_NAME = "auth";
export interface AuthServiceClient {
    getCurrentAccount(request: GetCurrentAccountRequest): Observable<GetCurrentAccountResponse>;
}
export interface AuthServiceController {
    getCurrentAccount(request: GetCurrentAccountRequest): Promise<GetCurrentAccountResponse> | Observable<GetCurrentAccountResponse> | GetCurrentAccountResponse;
}
export declare function AuthServiceControllerMethods(): (constructor: Function) => void;
export declare const AUTH_SERVICE_NAME = "AuthService";
