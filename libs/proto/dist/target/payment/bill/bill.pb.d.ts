import { Observable } from "rxjs";
export declare const protobufPackage = "payment";
export declare enum PaymentEvmBillServiceErrorCode {
    PAYMENT_BILL_ALREADY_EXISTS = 0,
    PAYMENT_BILL_DOES_NOT_EXISTS = 1,
    UNRECOGNIZED = -1
}
export interface Currency {
    name: string;
    symbol: string;
}
export interface Amount {
    value: number;
    currency: Currency | undefined;
}
export interface CreatePaymentEvmBillRequest {
    account: string;
    amount: Amount | undefined;
    chainId: string;
    planId: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
}
export interface CreatePaymentEvmBillSuccessResponse {
    id: string;
}
export interface CreatePaymentEvmBillErrorResponse {
    code: PaymentEvmBillServiceErrorCode;
    message: string;
}
export interface CreatePaymentEvmBillResponse {
    success?: CreatePaymentEvmBillSuccessResponse | undefined;
    error?: CreatePaymentEvmBillErrorResponse | undefined;
}
export interface GetPaymentEvmBillByIdRequest {
    id: string;
}
export interface GetPaymentEvmBillByIdSuccessResponse {
    id: string;
    account: string;
    amount: Amount | undefined;
    chainId: string;
    planId: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
}
export interface GetPaymentEvmBillByIdErrorResponse {
    code: PaymentEvmBillServiceErrorCode;
    message: string;
}
export interface GetPaymentEvmBillByIdResponse {
    success?: GetPaymentEvmBillByIdSuccessResponse | undefined;
    error?: GetPaymentEvmBillByIdErrorResponse | undefined;
}
export interface GetPaymentEvmBillByAccountRequest {
    account: string;
}
export interface GetPaymentEvmBillByAccountSuccessResponse {
    id: string;
    amount: Amount | undefined;
    chainId: string;
    planId: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
}
export interface GetPaymentEvmBillByAccountErrorResponse {
    code: PaymentEvmBillServiceErrorCode;
    message: string;
}
export interface GetPaymentEvmBillByAccountResponse {
    success?: GetPaymentEvmBillByAccountSuccessResponse | undefined;
    error?: GetPaymentEvmBillByAccountErrorResponse | undefined;
}
export declare const PAYMENT_PACKAGE_NAME = "payment";
export interface PaymentEvmBillServiceClient {
    createPaymentEvmBill(request: CreatePaymentEvmBillRequest): Observable<CreatePaymentEvmBillResponse>;
    getPaymentEvmBillById(request: GetPaymentEvmBillByIdRequest): Observable<GetPaymentEvmBillByIdResponse>;
    getPaymentEvmBillByAccount(request: GetPaymentEvmBillByAccountRequest): Observable<GetPaymentEvmBillByAccountResponse>;
}
export interface PaymentEvmBillServiceController {
    createPaymentEvmBill(request: CreatePaymentEvmBillRequest): Promise<CreatePaymentEvmBillResponse> | Observable<CreatePaymentEvmBillResponse> | CreatePaymentEvmBillResponse;
    getPaymentEvmBillById(request: GetPaymentEvmBillByIdRequest): Promise<GetPaymentEvmBillByIdResponse> | Observable<GetPaymentEvmBillByIdResponse> | GetPaymentEvmBillByIdResponse;
    getPaymentEvmBillByAccount(request: GetPaymentEvmBillByAccountRequest): Promise<GetPaymentEvmBillByAccountResponse> | Observable<GetPaymentEvmBillByAccountResponse> | GetPaymentEvmBillByAccountResponse;
}
export declare function PaymentEvmBillServiceControllerMethods(): (constructor: Function) => void;
export declare const PAYMENT_EVM_BILL_SERVICE_NAME = "PaymentEvmBillService";
