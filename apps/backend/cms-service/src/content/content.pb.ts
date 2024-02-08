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

export interface UpdateContentByIdRequest {
  id: string;
  raw: string;
}

export interface UpdateContentByIdSuccessResponse {
  id: string;
}

export interface UpdateContentByIdErrorResponse {
  code: UpdateContentByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdateContentByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  DOES_NOT_EXIST = 1,
  INVALID_RAW = 2,
  UNRECOGNIZED = -1,
}

export interface UpdateContentByIdResponse {
  success?: UpdateContentByIdSuccessResponse | undefined;
  error?: UpdateContentByIdErrorResponse | undefined;
}

export interface GetContentByIdRequest {
  id: string;
}

export interface GetContentByIdSuccessResponse {
  raw: string;
}

export interface GetContentByIdErrorResponse {
  code: GetContentByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetContentByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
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
  code: DeleteContentByIdErrorResponse_ErrorCode;
  message: string;
}

export enum DeleteContentByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface DeleteContentByIdResponse {
  success?: DeleteContentByIdSuccessResponse | undefined;
  error?: DeleteContentByIdErrorResponse | undefined;
}

export const CMS_PACKAGE_NAME = "cms";

export interface ContentServiceClient {
  createContent(request: CreateContentRequest): Observable<CreateContentResponse>;

  getContentById(request: GetContentByIdRequest): Observable<GetContentByIdResponse>;

  updateContentById(request: UpdateContentByIdRequest): Observable<UpdateContentByIdResponse>;

  deleteContentById(request: DeleteContentByIdRequest): Observable<DeleteContentByIdResponse>;
}

export interface ContentServiceController {
  createContent(
    request: CreateContentRequest,
  ): Promise<CreateContentResponse> | Observable<CreateContentResponse> | CreateContentResponse;

  getContentById(
    request: GetContentByIdRequest,
  ): Promise<GetContentByIdResponse> | Observable<GetContentByIdResponse> | GetContentByIdResponse;

  updateContentById(
    request: UpdateContentByIdRequest,
  ): Promise<UpdateContentByIdResponse> | Observable<UpdateContentByIdResponse> | UpdateContentByIdResponse;

  deleteContentById(
    request: DeleteContentByIdRequest,
  ): Promise<DeleteContentByIdResponse> | Observable<DeleteContentByIdResponse> | DeleteContentByIdResponse;
}

export function ContentServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["createContent", "getContentById", "updateContentById", "deleteContentById"];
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
