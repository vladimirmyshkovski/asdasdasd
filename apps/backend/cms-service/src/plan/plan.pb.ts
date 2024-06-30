/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "cms";

export interface CreatePlanRequest {
  channel: string;
  name: string;
}

export interface CreatePlanSuccessResponse {
  id: string;
}

export interface CreatePlanErrorResponse {
  code: CreatePlanErrorResponse_ErrorCode;
  message: string;
}

export enum CreatePlanErrorResponse_ErrorCode {
  CHANNEL_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface CreatePlanResponse {
  success?: CreatePlanSuccessResponse | undefined;
  error?: CreatePlanErrorResponse | undefined;
}

export interface GetPlansByChannelRequest {
  channel: string;
  offset?: number | undefined;
  limit?: number | undefined;
}

export interface GetPlansByChannelSuccessResponseItem {
  id: string;
  name: string;
  channel: string;
}

export interface GetPlansByChannelSuccessResponse {
  plans: GetPlansByChannelSuccessResponseItem[];
}

export interface GetPlansByChannelErrorResponse {
  code: GetPlansByChannelErrorResponse_ErrorCode;
  message: string;
}

export enum GetPlansByChannelErrorResponse_ErrorCode {
  CHANNEL_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetPlansByChannelResponse {
  success?: GetPlansByChannelSuccessResponse | undefined;
  error?: GetPlansByChannelErrorResponse | undefined;
}

export interface GetPlansByChannelsRequest {
  channels: string[];
  offset?: number | undefined;
  limit?: number | undefined;
}

export interface GetPlansByChannelsSuccessResponseItem {
  id: string;
  name: string;
  channel: string;
}

export interface GetPlansByChannelsSuccessResponse {
  plans: GetPlansByChannelsSuccessResponseItem[];
}

export interface GetPlansByChannelsErrorResponse {
  code: GetPlansByChannelsErrorResponse_ErrorCode;
  message: string;
}

export enum GetPlansByChannelsErrorResponse_ErrorCode {
  CHANNEL_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetPlansByChannelsResponse {
  success?: GetPlansByChannelsSuccessResponse | undefined;
  error?: GetPlansByChannelsErrorResponse | undefined;
}

export interface GetPlanByIdRequest {
  id: string;
}

export interface GetPlanByIdSuccessResponse {
  channel: string;
  name: string;
}

export interface GetPlanByIdErrorResponse {
  code: GetPlanByIdErrorResponse_ErrorCode;
  message: string;
}

export enum GetPlanByIdErrorResponse_ErrorCode {
  PLAN_DOES_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface GetPlanByIdResponse {
  success?: GetPlanByIdSuccessResponse | undefined;
  error?: GetPlanByIdErrorResponse | undefined;
}

export interface UpdatePlanByIdRequest {
  id: string;
  channel: string;
  name: string;
}

export interface UpdatePlanByIdSuccessResponse {
  id: string;
}

export interface UpdatePlanByIdErrorResponse {
  code: UpdatePlanByIdErrorResponse_ErrorCode;
  message: string;
}

export enum UpdatePlanByIdErrorResponse_ErrorCode {
  PLAN_DOES_NOT_EXIST = 0,
  CHANNEL_DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface UpdatePlanByIdResponse {
  success?: UpdatePlanByIdSuccessResponse | undefined;
  error?: UpdatePlanByIdErrorResponse | undefined;
}

export interface DeletePlanByIdRequest {
  id: string;
}

export interface DeletePlanByIdSuccessResponse {
  id: string;
}

export interface DeletePlanByIdErrorResponse {
  code: DeletePlanByIdErrorResponse_ErrorCode;
  message: string;
}

export enum DeletePlanByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  DOES_NOT_EXIST = 1,
  UNRECOGNIZED = -1,
}

export interface DeletePlanByIdResponse {
  success?: DeletePlanByIdSuccessResponse | undefined;
  error?: DeletePlanByIdErrorResponse | undefined;
}

export interface RestorePlanByIdRequest {
  id: string;
}

export interface RestorePlanByIdSuccessResponse {
  id: string;
}

export interface RestorePlanByIdErrorResponse {
  code: RestorePlanByIdErrorResponse_ErrorCode;
  message: string;
}

export enum RestorePlanByIdErrorResponse_ErrorCode {
  INVALID_ID = 0,
  DOES_NOT_EXIST = 1,
  IS_NOT_DELETED = 2,
  UNRECOGNIZED = -1,
}

export interface RestorePlanByIdResponse {
  success?: RestorePlanByIdSuccessResponse | undefined;
  error?: RestorePlanByIdErrorResponse | undefined;
}

export const CMS_PACKAGE_NAME = "cms";

export interface PlanServiceClient {
  createPlan(request: CreatePlanRequest): Observable<CreatePlanResponse>;

  getPlansByChannel(request: GetPlansByChannelRequest): Observable<GetPlansByChannelResponse>;

  getPlansByChannels(request: GetPlansByChannelsRequest): Observable<GetPlansByChannelsResponse>;

  /** rpc GetPlansByAccount(GetPlansByAccountRequest) returns (GetPlansByAccountResponse) {} */

  getPlanById(request: GetPlanByIdRequest): Observable<GetPlanByIdResponse>;

  updatePlanById(request: UpdatePlanByIdRequest): Observable<UpdatePlanByIdResponse>;

  deletePlanById(request: DeletePlanByIdRequest): Observable<DeletePlanByIdResponse>;

  restorePlanById(request: RestorePlanByIdRequest): Observable<RestorePlanByIdResponse>;
}

export interface PlanServiceController {
  createPlan(
    request: CreatePlanRequest,
  ): Promise<CreatePlanResponse> | Observable<CreatePlanResponse> | CreatePlanResponse;

  getPlansByChannel(
    request: GetPlansByChannelRequest,
  ): Promise<GetPlansByChannelResponse> | Observable<GetPlansByChannelResponse> | GetPlansByChannelResponse;

  getPlansByChannels(
    request: GetPlansByChannelsRequest,
  ): Promise<GetPlansByChannelsResponse> | Observable<GetPlansByChannelsResponse> | GetPlansByChannelsResponse;

  /** rpc GetPlansByAccount(GetPlansByAccountRequest) returns (GetPlansByAccountResponse) {} */

  getPlanById(
    request: GetPlanByIdRequest,
  ): Promise<GetPlanByIdResponse> | Observable<GetPlanByIdResponse> | GetPlanByIdResponse;

  updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> | Observable<UpdatePlanByIdResponse> | UpdatePlanByIdResponse;

  deletePlanById(
    request: DeletePlanByIdRequest,
  ): Promise<DeletePlanByIdResponse> | Observable<DeletePlanByIdResponse> | DeletePlanByIdResponse;

  restorePlanById(
    request: RestorePlanByIdRequest,
  ): Promise<RestorePlanByIdResponse> | Observable<RestorePlanByIdResponse> | RestorePlanByIdResponse;
}

export function PlanServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = [
      "createPlan",
      "getPlansByChannel",
      "getPlansByChannels",
      "getPlanById",
      "updatePlanById",
      "deletePlanById",
      "restorePlanById",
    ];
    for (const method of grpcMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcMethod("PlanService", method)(constructor.prototype[method], method, descriptor);
    }
    const grpcStreamMethods: string[] = [];
    for (const method of grpcStreamMethods) {
      const descriptor: any = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
      GrpcStreamMethod("PlanService", method)(constructor.prototype[method], method, descriptor);
    }
  };
}

export const PLAN_SERVICE_NAME = "PlanService";
