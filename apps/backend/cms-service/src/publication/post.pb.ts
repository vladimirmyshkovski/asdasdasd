/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "telegram";

export interface CreateTelegramPostRequest {
  channel: string;
  raw: string;
  url: string;
}

export interface CreateTelegramPostSuccessResponse {
  id: string;
}

export interface CreateTelegramPostErrorResponse {
  code: CreateTelegramPostErrorResponse_ErrorCode;
  message: string;
}

export enum CreateTelegramPostErrorResponse_ErrorCode {
  CHANNEL_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface CreateTelegramPostResponse {
  success?: CreateTelegramPostSuccessResponse | undefined;
  error?: CreateTelegramPostErrorResponse | undefined;
}

export interface GetTelegramPostByIdRequest {
  id: string;
}

export interface GetTelegramPostByIdSuccessResponse {
  channel: string;
  url: string;
  raw: string;
}

export interface GetTelegramPostByIdErrorResponse {
  code: GetTelegramPostByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetTelegramPostByIdErrorResponse_ErrorCode {
  POST_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetTelegramPostByIdResponse {
  success?: GetTelegramPostByIdSuccessResponse | undefined;
  error?: GetTelegramPostByIdErrorResponse | undefined;
}

export interface UpdateTelegramPostByIdRequest {
  id: string;
  channel: string;
  raw: string;
  url: string;
}

export interface UpdateTelegramPostByIdSuccessResponse {
  id: string;
}

export interface UpdateTelegramPostByIdErrorResponse {
  code: UpdateTelegramPostByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdateTelegramPostByIdErrorResponse_ErrorCode {
  POST_DOES_NOT_EXIST = 0,
  CHANNEL_DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface UpdateTelegramPostByIdResponse {
  success?: UpdateTelegramPostByIdSuccessResponse | undefined;
  error?: UpdateTelegramPostByIdErrorResponse | undefined;
}

export interface DeleteTelegramPostByIdRequest {
  id: string;
}

export interface DeleteTelegramPostByIdSuccessResponse {
  id: string;
}

export interface DeleteTelegramPostByIdErrorResponse {
  code: DeleteTelegramPostByIdErrorResponse_ErrorCode;
  message: string;
}

export enum DeleteTelegramPostByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  POST_DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface DeleteTelegramPostByIdResponse {
  success?: DeleteTelegramPostByIdSuccessResponse | undefined;
  error?: DeleteTelegramPostByIdErrorResponse | undefined;
}

export interface RestoreTelegramPostByIdRequest {
  id: string;
}

export interface RestoreTelegramPostByIdSuccessResponse {
  id: string;
}

export interface RestoreTelegramPostByIdErrorResponse {
  code: RestoreTelegramPostByIdErrorResponse_ErrorCode;
  message: string;
}

export enum RestoreTelegramPostByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  POST_DOES_NOT_EXIST = 1,
  POST_IS_NOT_DELETED = 2,
  UNRECOGNIZED = -1,
}

export interface RestoreTelegramPostByIdResponse {
  success?: DeleteTelegramPostByIdSuccessResponse | undefined;
  error?: RestoreTelegramPostByIdErrorResponse | undefined;
}

export const TELEGRAM_PACKAGE_NAME = "telegram";

export interface TelegramPostServiceClient {
  createTelegramPost(request: CreateTelegramPostRequest): Observable<CreateTelegramPostResponse>;

  getTelegramPostById(request: GetTelegramPostByIdRequest): Observable<GetTelegramPostByIdResponse>;

  updateTelegramPostById(request: UpdateTelegramPostByIdRequest): Observable<UpdateTelegramPostByIdResponse>;

  deleteTelegramPostById(request: DeleteTelegramPostByIdRequest): Observable<DeleteTelegramPostByIdResponse>;

  restoreTelegramPostById(request: RestoreTelegramPostByIdRequest): Observable<RestoreTelegramPostByIdResponse>;
}

export interface TelegramPostServiceController {
  createTelegramPost(
    request: CreateTelegramPostRequest,
  ): Promise<CreateTelegramPostResponse> | Observable<CreateTelegramPostResponse> | CreateTelegramPostResponse;

  getTelegramPostById(
    request: GetTelegramPostByIdRequest,
  ): Promise<GetTelegramPostByIdResponse> | Observable<GetTelegramPostByIdResponse> | GetTelegramPostByIdResponse;

  updateTelegramPostById(
    request: UpdateTelegramPostByIdRequest,
  ):
    | Promise<UpdateTelegramPostByIdResponse>
    | Observable<UpdateTelegramPostByIdResponse>
    | UpdateTelegramPostByIdResponse;

  deleteTelegramPostById(
    request: DeleteTelegramPostByIdRequest,
  ):
    | Promise<DeleteTelegramPostByIdResponse>
    | Observable<DeleteTelegramPostByIdResponse>
    | DeleteTelegramPostByIdResponse;

  restoreTelegramPostById(
    request: RestoreTelegramPostByIdRequest,
  ):
    | Promise<RestoreTelegramPostByIdResponse>
    | Observable<RestoreTelegramPostByIdResponse>
    | RestoreTelegramPostByIdResponse;
}

export function TelegramPostServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = [
      "createTelegramPost",
      "getTelegramPostById",
      "updateTelegramPostById",
      "deleteTelegramPostById",
      "restoreTelegramPostById",
    ];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("TelegramPostService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("TelegramPostService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const TELEGRAM_POST_SERVICE_NAME = "TelegramPostService";
