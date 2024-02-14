/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "telegram";

export interface CreateTelegramAppRequest {
  account: string;
  phone: string;
  apiId: number;
  apiHash: string;
  password: string;
}

export interface CreateTelegramAppSuccessResponse {
  id: string;
}

export interface CreateTelegramAppErrorResponse {
  code: CreateTelegramAppErrorResponse_ErrorCode;
  message: string;
}

export enum CreateTelegramAppErrorResponse_ErrorCode {
  TELEGRAM_APP_ALREADY_EXISTS = 0,
  UNRECOGNIZED = -1,
}

export interface CreateTelegramAppResponse {
  success?: CreateTelegramAppSuccessResponse | undefined;
  error?: CreateTelegramAppErrorResponse | undefined;
}

export interface GetTelegramAppByIdRequest {
  id: string;
}

export interface GetTelegramAppByIdSuccessResponse {
  id: string;
  account: string;
  phone: string;
  apiId: number;
  apiHash: string;
  active: boolean;
  password?: string | undefined;
}

export interface GetTelegramAppByIdErrorResponse {
  code: GetTelegramAppByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetTelegramAppByIdErrorResponse_ErrorCode {
  ACCOUNT_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetTelegramAppByIdResponse {
  success?: GetTelegramAppByIdSuccessResponse | undefined;
  error?: GetTelegramAppByIdErrorResponse | undefined;
}

export interface UpdateTelegramAppByIdRequest {
  id: string;
  sessionString: string;
  password: string;
}

export interface UpdateTelegramAppByIdSuccessResponse {
  id: string;
}

export interface UpdateTelegramAppByIdErrorResponse {
  code: UpdateTelegramAppByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdateTelegramAppByIdErrorResponse_ErrorCode {
  APP_NOT_EXIST = 0,
  INVALID_APP_SESSION = 1,
  INVALID_APP_PASSWORD = 2,
  UNRECOGNIZED = -1,
}

export interface UpdateTelegramAppByIdResponse {
  success?: UpdateTelegramAppByIdSuccessResponse | undefined;
  error?: UpdateTelegramAppByIdErrorResponse | undefined;
}

export interface GetTelegramAppsByAccountRequest {
  account: string;
}

export interface GetTelegramAppsByAccountApp {
  id: string;
  account: string;
  phone: string;
  apiId: number;
  apiHash: string;
  active: boolean;
  password: string;
}

export interface GetTelegramAppsByAccountSuccessResponse {
  apps: GetTelegramAppsByAccountApp[];
}

export interface GetTelegramAppsByAccountErrorResponse {
  code: GetTelegramAppsByAccountErrorResponse_ErrorCode;
  message: string;
}

export enum GetTelegramAppsByAccountErrorResponse_ErrorCode {
  ACCOUNT_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetTelegramAppsByAccountResponse {
  success?: GetTelegramAppsByAccountSuccessResponse | undefined;
  error?: GetTelegramAppsByAccountErrorResponse | undefined;
}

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

export interface TelegramAppServiceClient {
  createTelegramApp(request: CreateTelegramAppRequest): Observable<CreateTelegramAppResponse>;

  getTelegramAppById(request: GetTelegramAppByIdRequest): Observable<GetTelegramAppByIdResponse>;

  updateTelegramAppById(request: UpdateTelegramAppByIdRequest): Observable<UpdateTelegramAppByIdResponse>;

  getTelegramAppsByAccount(request: GetTelegramAppsByAccountRequest): Observable<GetTelegramAppsByAccountResponse>;

  sendCodeByAppId(request: SendCodeByAppIdRequest): Observable<SendCodeByAppIdResponse>;

  verifyCodeByAppId(request: VerifyCodeByAppIdRequest): Observable<VerifyCodeByAppIdResponse>;
}

export interface TelegramAppServiceController {
  createTelegramApp(
    request: CreateTelegramAppRequest,
  ): Promise<CreateTelegramAppResponse> | Observable<CreateTelegramAppResponse> | CreateTelegramAppResponse;

  getTelegramAppById(
    request: GetTelegramAppByIdRequest,
  ): Promise<GetTelegramAppByIdResponse> | Observable<GetTelegramAppByIdResponse> | GetTelegramAppByIdResponse;

  updateTelegramAppById(
    request: UpdateTelegramAppByIdRequest,
  ): Promise<UpdateTelegramAppByIdResponse> | Observable<UpdateTelegramAppByIdResponse> | UpdateTelegramAppByIdResponse;

  getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountRequest,
  ):
    | Promise<GetTelegramAppsByAccountResponse>
    | Observable<GetTelegramAppsByAccountResponse>
    | GetTelegramAppsByAccountResponse;

  sendCodeByAppId(
    request: SendCodeByAppIdRequest,
  ): Promise<SendCodeByAppIdResponse> | Observable<SendCodeByAppIdResponse> | SendCodeByAppIdResponse;

  verifyCodeByAppId(
    request: VerifyCodeByAppIdRequest,
  ): Promise<VerifyCodeByAppIdResponse> | Observable<VerifyCodeByAppIdResponse> | VerifyCodeByAppIdResponse;
}

export function TelegramAppServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = [
      "createTelegramApp",
      "getTelegramAppById",
      "updateTelegramAppById",
      "getTelegramAppsByAccount",
      "sendCodeByAppId",
      "verifyCodeByAppId",
    ];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("TelegramAppService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("TelegramAppService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const TELEGRAM_APP_SERVICE_NAME = "TelegramAppService";
