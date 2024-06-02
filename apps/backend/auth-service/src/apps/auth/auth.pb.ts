/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "cms";

export interface GetCurrentAccountRequest {
  authToken: string;
}

export interface GetCurrentAccountSuccessResponse {
  account: string;
}

export interface GetCurrentAccountErrorResponse {
  code: GetCurrentAccountErrorResponse_ErrorCode;
  message: string;
}

export enum GetCurrentAccountErrorResponse_ErrorCode {
  INVALID_AUTH_TOKEN = 0,
  UNRECOGNIZED = -1,
}

export interface GetCurrentAccountResponse {
  success?: GetCurrentAccountSuccessResponse | undefined;
  error?: GetCurrentAccountErrorResponse | undefined;
}

export const CMS_PACKAGE_NAME = "cms";

export interface AuthServiceClient {
  getCurrentAccount(request: GetCurrentAccountRequest): Observable<GetCurrentAccountResponse>;
}

export interface AuthServiceController {
  getCurrentAccount(
    request: GetCurrentAccountRequest,
  ): Promise<GetCurrentAccountResponse> | Observable<GetCurrentAccountResponse> | GetCurrentAccountResponse;
}

export function AuthServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["getCurrentAccount"];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("AuthService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("AuthService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const AUTH_SERVICE_NAME = "AuthService";
