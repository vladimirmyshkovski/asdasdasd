/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "cms";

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

export const CMS_PACKAGE_NAME = "cms";

export interface PlanServiceClient {
  createPlan(request: CreatePlanRequest): Observable<CreatePlanResponse>;

  getPlanById(request: GetPlanByIdRequest): Observable<GetPlanByIdResponse>;
}

export interface PlanServiceController {
  createPlan(
    request: CreatePlanRequest,
  ): Promise<CreatePlanResponse> | Observable<CreatePlanResponse> | CreatePlanResponse;

  getPlanById(
    request: GetPlanByIdRequest,
  ): Promise<GetPlanByIdResponse> | Observable<GetPlanByIdResponse> | GetPlanByIdResponse;
}

export function PlanServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["createPlan", "getPlanById"];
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
