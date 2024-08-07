import { Observable } from "rxjs";
export declare const protobufPackage = "payment";
export declare enum PaymentPlanServiceErrorCode {
    PAYMENT_PLAN_ALREADY_EXISTS = 0,
    PAYMENT_PLAM_DOES_NOT_EXISTS = 1,
    UNRECOGNIZED = -1
}
export interface CreatePaymentPlanRequest {
    name: string;
    period: string;
}
export interface CreatePaymentPlanSuccessResponse {
    id: string;
}
export interface CreatePaymentPlanErrorResponse {
    code: PaymentPlanServiceErrorCode;
    message: string;
}
export interface CreatePaymentPlanResponse {
    success?: CreatePaymentPlanSuccessResponse | undefined;
    error?: CreatePaymentPlanErrorResponse | undefined;
}
export interface GetPaymentPlanByIdRequest {
    id: string;
}
export interface GetPaymentPlanByIdSuccessResponse {
    id: string;
    name: string;
    period: string;
}
export interface GetPaymentPlanByIdErrorResponse {
    code: PaymentPlanServiceErrorCode;
    message: string;
}
export interface GetPaymentPlanByIdResponse {
    success?: GetPaymentPlanByIdSuccessResponse | undefined;
    error?: GetPaymentPlanByIdErrorResponse | undefined;
}
export interface GetPaymentPlansRequest {
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetPaymentPlansSuccessResponse {
    plans: GetPaymentPlanByIdSuccessResponse[];
}
export interface GetPaymentPlansErrorResponse {
    code: PaymentPlanServiceErrorCode;
    message: string;
}
export interface GetPaymentPlansResponse {
    success?: GetPaymentPlansSuccessResponse | undefined;
    error?: GetPaymentPlansErrorResponse | undefined;
}
export declare const PAYMENT_PACKAGE_NAME = "payment";
export interface PaymentPlanServiceClient {
    createPaymentPlan(request: CreatePaymentPlanRequest): Observable<CreatePaymentPlanResponse>;
    getPaymentPlanById(request: GetPaymentPlanByIdRequest): Observable<GetPaymentPlanByIdResponse>;
    getPaymentPlans(request: GetPaymentPlansRequest): Observable<GetPaymentPlansResponse>;
}
export interface PaymentPlanServiceController {
    createPaymentPlan(request: CreatePaymentPlanRequest): Promise<CreatePaymentPlanResponse> | Observable<CreatePaymentPlanResponse> | CreatePaymentPlanResponse;
    getPaymentPlanById(request: GetPaymentPlanByIdRequest): Promise<GetPaymentPlanByIdResponse> | Observable<GetPaymentPlanByIdResponse> | GetPaymentPlanByIdResponse;
    getPaymentPlans(request: GetPaymentPlansRequest): Promise<GetPaymentPlansResponse> | Observable<GetPaymentPlansResponse> | GetPaymentPlansResponse;
}
export declare function PaymentPlanServiceControllerMethods(): (constructor: Function) => void;
export declare const PAYMENT_PLAN_SERVICE_NAME = "PaymentPlanService";
