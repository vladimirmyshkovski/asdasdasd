/* eslint-disable */
import { GrpcMethod, GrpcStreamMethod } from "@nestjs/microservices";
import { Observable } from "rxjs";

export const protobufPackage = "plan";

export enum CreatePlanErrorCode {
  PLAN_CHANNEL_NOT_EXIST = 0,
  UNRECOGNIZED = -1,
}

export interface CreatePlanRequest {
  channel: string;
  name: string;
}

export interface CreatePlanSuccessResponse {
  id: string;
}

export interface CreatePlanErrorResponse {
  code: CreatePlanErrorCode;
  message: string;
}

export interface CreatePlanResponse {
  success?: CreatePlanSuccessResponse | undefined;
  error?: CreatePlanErrorResponse | undefined;
}

export const PLAN_PACKAGE_NAME = "plan";

export interface PlanServiceClient {
  createPlan(request: CreatePlanRequest): Observable<CreatePlanResponse>;
}

export interface PlanServiceController {
  createPlan(
    request: CreatePlanRequest,
  ): Promise<CreatePlanResponse> | Observable<CreatePlanResponse> | CreatePlanResponse;
}

export function PlanServiceControllerMethods() {
  return function (constructor: Function) {
    const grpcMethods: string[] = ["createPlan"];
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
