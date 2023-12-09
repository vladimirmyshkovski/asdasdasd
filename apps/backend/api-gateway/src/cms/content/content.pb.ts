/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "content";

export enum CreateContentErrorCode {
  INVALID_RAW = 0,
  UNRECOGNIZED = -1,
}

export interface CreateContentRequest {
  raw: string;
}

export interface CreateContentSuccessResponse {
  id: string;
}

export interface CreateContentErrorResponse {
  code: CreateContentErrorCode;
  message: string;
}

export interface CreateContentResponse {
  success?: CreateContentSuccessResponse | undefined;
  error?: CreateContentErrorResponse | undefined;
}

export const CONTENT_PACKAGE_NAME = "content";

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
