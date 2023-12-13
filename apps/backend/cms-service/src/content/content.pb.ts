/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "cms";

export interface CreateContentRequest {
  raw: string;
}

export interface CreateContentSuccessResponse {
  id: string;
}

export interface CreateContentErrorResponse {
  code: CreateContentErrorResponse_ErrorCode;
  message: string;
}

export enum CreateContentErrorResponse_ErrorCode {
  INVALID_RAW = 0,
  UNRECOGNIZED = -1,
}

export interface CreateContentResponse {
  success?: CreateContentSuccessResponse | undefined;
  error?: CreateContentErrorResponse | undefined;
}

export interface GetContentRequest {
  id: string;
}

export interface GetContentResponse {
  success?: GetContentSuccessResponse | undefined;
  error?: GetContentErrorResponse | undefined;
}

export interface GetContentSuccessResponse {
  raw: unknown;
}

export interface GetContentErrorResponse {
  code: GetContentErrorResponse_ErrorCode;
  message: string;
}

export enum GetContentErrorResponse_ErrorCode {
  INVALID_ID = 0,
  UNRECOGNIZED = -1,
}

export interface UpdateContentRequest {
  id: string;
  raw: string;
}

export interface UpdateContentResponse {
  success?: UpdateContentSuccessResponse | undefined;
  error?: UpdateContentErrorResponse | undefined;
}

export interface UpdateContentSuccessResponse {
  id: string;
}

export interface UpdateContentErrorResponse {
  code: UpdateContentErrorResponse_ErrorCode;
  message: string;
}

export enum UpdateContentErrorResponse_ErrorCode {
  INVALID_ID = 0,
  INVALID_RAW = -1,
  UNRECOGNIZED = -2,
}

export const CMS_PACKAGE_NAME = "cms";

export interface ContentServiceClient {
  createContent(request: CreateContentRequest): Observable<CreateContentResponse>;
}

export interface ContentServiceController {
  createContent(
    request: CreateContentRequest,
  ): Promise<CreateContentResponse> | Observable<CreateContentResponse> | CreateContentResponse;
}

export function ContentServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["createContent"];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("ContentService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("ContentService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const CONTENT_SERVICE_NAME = "ContentService";