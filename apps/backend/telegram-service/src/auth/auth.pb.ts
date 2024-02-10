/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "telegram";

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

export enum SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode {
  APP_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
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

export enum VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode {
  APP_DOES_NOT_EXIST = 0,
  INVALID_CODE = 1,
  UNRECOGNIZED = -1,
}

export interface VerifyCodeByAppIdResponse {
  success?: VerifyCodeByAppIdSuccessResponse | undefined;
  error?: VerifyCodeByAppIdErrorResponse | undefined;
}

export const TELEGRAM_PACKAGE_NAME = "telegram";

export interface TelegramAuthServiceClient {
  sendCodeByAppId(request: SendCodeByAppIdRequest): Observable<SendCodeByAppIdResponse>;

  verifyCodeByAppId(request: VerifyCodeByAppIdRequest): Observable<VerifyCodeByAppIdResponse>;
}

export interface TelegramAuthServiceController {
  sendCodeByAppId(
    request: SendCodeByAppIdRequest,
  ): Promise<SendCodeByAppIdResponse> | Observable<SendCodeByAppIdResponse> | SendCodeByAppIdResponse;

  verifyCodeByAppId(
    request: VerifyCodeByAppIdRequest,
  ): Promise<VerifyCodeByAppIdResponse> | Observable<VerifyCodeByAppIdResponse> | VerifyCodeByAppIdResponse;
}

export function TelegramAuthServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["sendCodeByAppId", "verifyCodeByAppId"];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("TelegramAuthService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("TelegramAuthService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const TELEGRAM_AUTH_SERVICE_NAME = "TelegramAuthService";
