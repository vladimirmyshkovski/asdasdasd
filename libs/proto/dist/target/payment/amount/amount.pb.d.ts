import { Observable } from "rxjs";
export declare const protobufPackage = "payment";
export declare enum PaymentAmountServiceErrorCode {
    CURRENCY_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface CreatePaymentAmountRequest {
    currencyId: string;
    value: number;
}
export interface CreatePaymentAmountSuccessResponse {
    id: string;
}
export interface CreatePaymentAmountErrorResponse {
    code: PaymentAmountServiceErrorCode;
    message: string;
}
export interface CreatePaymentAmountResponse {
    success?: CreatePaymentAmountSuccessResponse | undefined;
    error?: CreatePaymentAmountErrorResponse | undefined;
}
export interface GetPaymentAmountByIdRequest {
    id: string;
}
export interface GetPaymentAmountByIdSuccessResponse {
    id: string;
    currencyId: string;
    value: number;
}
export interface GetPaymentAmountByIdErrorResponse {
    code: PaymentAmountServiceErrorCode;
    message: string;
}
export interface GetPaymentAmountByIdResponse {
    success?: GetPaymentAmountByIdSuccessResponse | undefined;
    error?: GetPaymentAmountByIdErrorResponse | undefined;
}
export declare const PAYMENT_PACKAGE_NAME = "payment";
export interface PaymentAmountServiceClient {
    createPaymentAmount(request: CreatePaymentAmountRequest): Observable<CreatePaymentAmountResponse>;
    getPaymentAmountById(request: GetPaymentAmountByIdRequest): Observable<GetPaymentAmountByIdResponse>;
}
export interface PaymentAmountServiceController {
    createPaymentAmount(request: CreatePaymentAmountRequest): Promise<CreatePaymentAmountResponse> | Observable<CreatePaymentAmountResponse> | CreatePaymentAmountResponse;
    getPaymentAmountById(request: GetPaymentAmountByIdRequest): Promise<GetPaymentAmountByIdResponse> | Observable<GetPaymentAmountByIdResponse> | GetPaymentAmountByIdResponse;
}
export declare function PaymentAmountServiceControllerMethods(): (constructor: Function) => void;
export declare const PAYMENT_AMOUNT_SERVICE_NAME = "PaymentAmountService";
