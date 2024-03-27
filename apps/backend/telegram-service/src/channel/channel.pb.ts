/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "telegram";

export interface CreateTelegramChannelRequest {
  account: string;
  username: string;
  raw: string;
  selected: boolean;
  channelId: number;
  accessHash: string;
}

export interface CreateTelegramChannelSuccessResponse {
  id: string;
}

export interface CreateTelegramChannelErrorResponse {
  code: CreateTelegramChannelErrorResponse_ErrorCode;
  message: string;
}

export enum CreateTelegramChannelErrorResponse_ErrorCode {
  ALREADY_EXISTS = 0,
  UNRECOGNIZED = -1,
}

export interface CreateTelegramChannelResponse {
  success?: CreateTelegramChannelSuccessResponse | undefined;
  error?: CreateTelegramChannelErrorResponse | undefined;
}

export interface GetTelegramChannelsByAccountRequest {
  account: string;
}

export interface GetTelegramChannelsByAccountChannel {
  id: string;
  account: string;
  username: string;
  selected: boolean;
  channelId: number;
  accessHash: string;
}

export interface GetTelegramChannelsByAccountSuccessResponse {
  channels: GetTelegramChannelsByAccountChannel[];
}

export interface GetTelegramChannelsByAccountErrorResponse {
  code: GetTelegramChannelsByAccountErrorResponse_ErrorCode;
  message: string;
}

export enum GetTelegramChannelsByAccountErrorResponse_ErrorCode {
  ACCOUNT_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetTelegramChannelsByAccountResponse {
  success?: GetTelegramChannelsByAccountSuccessResponse | undefined;
  error?: GetTelegramChannelsByAccountErrorResponse | undefined;
}

export interface GetTelegramChannelByIdRequest {
  id: string;
}

export interface GetTelegramChannelByIdSuccessResponse {
  id: string;
  username: string;
  account: string;
  raw: string;
  selected: boolean;
  channelId: number;
  accessHash: string;
}

export interface GetTelegramChannelByIdErrorResponse {
  code: GetTelegramChannelByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetTelegramChannelByIdErrorResponse_ErrorCode {
  ACCOUNT_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetTelegramChannelByIdResponse {
  success?: GetTelegramChannelByIdSuccessResponse | undefined;
  error?: GetTelegramChannelByIdErrorResponse | undefined;
}

export interface UpdateTelegramChannelByIdRequest {
  id: string;
  account: string;
  username: string;
  raw: string;
  selected: boolean;
  channelId: number;
  accessHash: string;
}

export interface UpdateTelegramChannelByIdSuccessResponse {
  id: string;
}

export interface UpdateTelegramChannelByIdErrorResponse {
  code: UpdateTelegramChannelByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdateTelegramChannelByIdErrorResponse_ErrorCode {
  INVALID_USERNAME = 0,
  DOES_NOT_EXIST = 1,
  ALREADY_EXISTS = 2,
  UNRECOGNIZED = -1,
}

export interface UpdateTelegramChannelByIdResponse {
  success?: UpdateTelegramChannelByIdSuccessResponse | undefined;
  error?: UpdateTelegramChannelByIdErrorResponse | undefined;
}

export const TELEGRAM_PACKAGE_NAME = "telegram";

export interface TelegramChannelServiceClient {
  createTelegramChannel(request: CreateTelegramChannelRequest): Observable<CreateTelegramChannelResponse>;

  updateTelegramChannelById(request: UpdateTelegramChannelByIdRequest): Observable<UpdateTelegramChannelByIdResponse>;

  getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequest,
  ): Observable<GetTelegramChannelsByAccountResponse>;

  getTelegramChannelById(request: GetTelegramChannelByIdRequest): Observable<GetTelegramChannelByIdResponse>;
}

export interface TelegramChannelServiceController {
  createTelegramChannel(
    request: CreateTelegramChannelRequest,
  ): Promise<CreateTelegramChannelResponse> | Observable<CreateTelegramChannelResponse> | CreateTelegramChannelResponse;

  updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ):
    | Promise<UpdateTelegramChannelByIdResponse>
    | Observable<UpdateTelegramChannelByIdResponse>
    | UpdateTelegramChannelByIdResponse;

  getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequest,
  ):
    | Promise<GetTelegramChannelsByAccountResponse>
    | Observable<GetTelegramChannelsByAccountResponse>
    | GetTelegramChannelsByAccountResponse;

  getTelegramChannelById(
    request: GetTelegramChannelByIdRequest,
  ):
    | Promise<GetTelegramChannelByIdResponse>
    | Observable<GetTelegramChannelByIdResponse>
    | GetTelegramChannelByIdResponse;
}

export function TelegramChannelServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = [
      "createTelegramChannel",
      "updateTelegramChannelById",
      "getTelegramChannelsByAccount",
      "getTelegramChannelById",
    ];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("TelegramChannelService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("TelegramChannelService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const TELEGRAM_CHANNEL_SERVICE_NAME = "TelegramChannelService";
