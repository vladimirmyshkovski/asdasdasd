import { Observable } from "rxjs";
export declare const protobufPackage = "telegram";
export interface SendCodeByAppIdRequest {
    id: string;
}
export interface SendCodeByAppIdSuccessResponse {
    sent: boolean;
}
export interface SendCodeByAppIdErrorResponse {
    code: SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode;
    message: string;
}
export declare enum SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode {
    APP_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface SendCodeByAppIdResponse {
    success?: SendCodeByAppIdSuccessResponse | undefined;
    error?: SendCodeByAppIdErrorResponse | undefined;
}
export interface VerifyCodeByAppIdRequest {
    id: string;
    code: string;
}
export interface VerifyCodeByAppIdSuccessResponse {
    verified: boolean;
}
export interface VerifyCodeByAppIdErrorResponse {
    code: VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode;
    message: string;
}
export declare enum VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode {
    APP_DOES_NOT_EXIST = 0,
    INVALID_CODE = 1,
    UNRECOGNIZED = -1
}
export interface VerifyCodeByAppIdResponse {
    success?: VerifyCodeByAppIdSuccessResponse | undefined;
    error?: VerifyCodeByAppIdErrorResponse | undefined;
}
export declare const TELEGRAM_PACKAGE_NAME = "telegram";
export interface TelegramLegacyAuthServiceClient {
    sendCodeByAppId(request: SendCodeByAppIdRequest): Observable<SendCodeByAppIdResponse>;
    verifyCodeByAppId(request: VerifyCodeByAppIdRequest): Observable<VerifyCodeByAppIdResponse>;
}
export interface TelegramLegacyAuthServiceController {
    sendCodeByAppId(request: SendCodeByAppIdRequest): Promise<SendCodeByAppIdResponse> | Observable<SendCodeByAppIdResponse> | SendCodeByAppIdResponse;
    verifyCodeByAppId(request: VerifyCodeByAppIdRequest): Promise<VerifyCodeByAppIdResponse> | Observable<VerifyCodeByAppIdResponse> | VerifyCodeByAppIdResponse;
}
export declare function TelegramLegacyAuthServiceControllerMethods(): (constructor: Function) => void;
export declare const TELEGRAM_LEGACY_AUTH_SERVICE_NAME = "TelegramLegacyAuthService";
