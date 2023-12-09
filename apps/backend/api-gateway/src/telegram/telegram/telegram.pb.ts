/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "telegram";

export interface SendMessageByChannelIdRequest {
  id: string;
  content: string;
  sender?: SendMessageByChannelIdRequest_Sender | undefined;
}

export enum SendMessageByChannelIdRequest_Sender {
  APP = 0,
  BOT = 1,
  UNRECOGNIZED = -1,
}

export interface SendMessageByChannelIdSuccessResponse {
  id: string;
}

export interface SendMessageByChannelIdErrorResponse {
  code: SendMessageByChannelIdErrorResponse_ErrorCode;
  message: string;
}

export enum SendMessageByChannelIdErrorResponse_ErrorCode {
  CANNEL_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface SendMessageByChannelIdResponse {
  success?: SendMessageByChannelIdSuccessResponse | undefined;
  error?: SendMessageByChannelIdErrorResponse | undefined;
}

export interface UpdateMessageByChannelIdRequest {
  id: string;
  content: string;
  updater?: UpdateMessageByChannelIdRequest_Updater | undefined;
}

export enum UpdateMessageByChannelIdRequest_Updater {
  APP = 0,
  BOT = 1,
  UNRECOGNIZED = -1,
}

export interface UpdateMessageByChannelIdSuccessResponse {
  id: string;
}

export interface UpdateMessageByChannelIdErrorResponse {
  code: UpdateMessageByChannelIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdateMessageByChannelIdErrorResponse_ErrorCode {
  CHANNEL_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface UpdateMessageByChannelIdResponse {
  success?: UpdateMessageByChannelIdSuccessResponse | undefined;
  error?: UpdateMessageByChannelIdErrorResponse | undefined;
}

export interface DeleteMessageByChannelIdRequest {
  id: string;
  deleter?: DeleteMessageByChannelIdRequest_Deleter | undefined;
}

export enum DeleteMessageByChannelIdRequest_Deleter {
  APP = 0,
  BOT = 1,
  UNRECOGNIZED = -1,
}

export interface DeleteMessageByChannelIdSuccessResponse {
  id: string;
}

export interface DeleteMessageByChannelIdErrorResponse {
  code: DeleteMessageByChannelIdErrorResponse_ErrorCode;
  message: string;
}

export enum DeleteMessageByChannelIdErrorResponse_ErrorCode {
  CHANNEL_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface DeleteMessageByChannelIdResponse {
  success?: DeleteMessageByChannelIdSuccessResponse | undefined;
  error?: DeleteMessageByChannelIdErrorResponse | undefined;
}

export const TELEGRAM_PACKAGE_NAME = "telegram";

export interface TelegramServiceClient {
  sendMessageByChannelId(request: SendMessageByChannelIdRequest): Observable<SendMessageByChannelIdResponse>;

  updateMessageByChannelId(request: UpdateMessageByChannelIdRequest): Observable<UpdateMessageByChannelIdResponse>;

  deleteMessageByChannelId(request: DeleteMessageByChannelIdRequest): Observable<DeleteMessageByChannelIdResponse>;
}

export interface TelegramServiceController {
  sendMessageByChannelId(
    request: SendMessageByChannelIdRequest,
  ):
    | Promise<SendMessageByChannelIdResponse>
    | Observable<SendMessageByChannelIdResponse>
    | SendMessageByChannelIdResponse;

  updateMessageByChannelId(
    request: UpdateMessageByChannelIdRequest,
  ):
    | Promise<UpdateMessageByChannelIdResponse>
    | Observable<UpdateMessageByChannelIdResponse>
    | UpdateMessageByChannelIdResponse;

  deleteMessageByChannelId(
    request: DeleteMessageByChannelIdRequest,
  ):
    | Promise<DeleteMessageByChannelIdResponse>
    | Observable<DeleteMessageByChannelIdResponse>
    | DeleteMessageByChannelIdResponse;
}

export function TelegramServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["sendMessageByChannelId", "updateMessageByChannelId", "deleteMessageByChannelId"];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("TelegramService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("TelegramService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const TELEGRAM_SERVICE_NAME = "TelegramService";
