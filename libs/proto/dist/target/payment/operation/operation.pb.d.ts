import { Observable } from "rxjs";
export declare const protobufPackage = "payment";
export declare enum PaymentOperationServiceErrorCode {
    PAYMENT_OPERATION_ALREADY_EXISTS = 0,
    PAYMENT_OPERATION_DOES_NOT_EXISTS = 1,
    UNRECOGNIZED = -1
}
export interface CreatePaymentOperationRequest {
    account: string;
    amountId: string;
    income: boolean;
}
export interface CreatePaymentOperationSuccessResponse {
    id: string;
}
export interface CreatePaymentOperationErrorResponse {
    code: PaymentOperationServiceErrorCode;
    message: string;
}
export interface CreatePaymentOperationResponse {
    success?: CreatePaymentOperationSuccessResponse | undefined;
    error?: CreatePaymentOperationErrorResponse | undefined;
}
export interface GetPaymentOperationByIdRequest {
    id: string;
}
export interface GetPaymentOperationByIdSuccessResponse {
    id: string;
    account: string;
    amountId: string;
    income: boolean;
}
export interface GetPaymentOperationByIdErrorResponse {
    code: PaymentOperationServiceErrorCode;
    message: string;
}
export interface GetPaymentOperationByIdResponse {
    success?: GetPaymentOperationByIdSuccessResponse | undefined;
    error?: GetPaymentOperationByIdErrorResponse | undefined;
}
export interface GetPaymentOperationsByAccountAndCurrencyIdRequest {
    account: string;
    currencyId: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetPaymentOperationByAccountAndCurrencyIdResponse {
    id: string;
    account: string;
    amountId: string;
    income: boolean;
}
export interface GetPaymentOperationsByAccountAndCurrencyIdSuccessResponse {
    operations: GetPaymentOperationByAccountAndCurrencyIdResponse[];
}
export interface GetPaymentOperationsByAccountAndCurrencyIdErrorResponse {
    code: PaymentOperationServiceErrorCode;
    message: string;
}
export interface GetPaymentOperationsByAccountAndCurrencyIdResponse {
    success?: GetPaymentOperationsByAccountAndCurrencyIdSuccessResponse | undefined;
    error?: GetPaymentOperationsByAccountAndCurrencyIdErrorResponse | undefined;
}
export interface GetPaymentOperationsByAccountRequest {
    account: string;
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface GetPaymentOperationByAccountResponse {
    id: string;
    account: string;
    amountId: string;
    income: boolean;
}
export interface GetPaymentOperationsByAccountSuccessResponse {
    operations: GetPaymentOperationByAccountResponse[];
}
export interface GetPaymentOperationsByAccountErrorResponse {
    code: PaymentOperationServiceErrorCode;
    message: string;
}
export interface GetPaymentOperationsByAccountResponse {
    success?: GetPaymentOperationsByAccountSuccessResponse | undefined;
    error?: GetPaymentOperationsByAccountErrorResponse | undefined;
}
export interface GetBalanceByAccountSuccessResponse {
    balance: number;
}
export interface GetBalanceByAccountErrorResponse {
    code: PaymentOperationServiceErrorCode;
    message: string;
}
export interface GetBalanceByAccountResponse {
    success?: GetBalanceByAccountSuccessResponse | undefined;
    error?: GetBalanceByAccountErrorResponse | undefined;
}
export interface GetBalanceByAccountAndCurrencyIdSuccessResponse {
    balance: number;
}
export interface GetBalanceByAccountAndCurrencyIdErrorResponse {
    code: PaymentOperationServiceErrorCode;
    message: string;
}
export interface GetBalanceByAccountAndCurrencyIdResponse {
    success?: GetBalanceByAccountSuccessResponse | undefined;
    error?: GetBalanceByAccountErrorResponse | undefined;
}
export declare const PAYMENT_PACKAGE_NAME = "payment";
export interface PaymentOperationServiceClient {
    createPaymentOperation(request: CreatePaymentOperationRequest): Observable<CreatePaymentOperationResponse>;
    getPaymentOperationById(request: GetPaymentOperationByIdRequest): Observable<GetPaymentOperationByIdResponse>;
    getPaymentOperationsByAccount(request: GetPaymentOperationsByAccountRequest): Observable<GetPaymentOperationsByAccountResponse>;
    getBalanceByAccount(request: GetPaymentOperationsByAccountRequest): Observable<GetBalanceByAccountResponse>;
    getBalanceByAccountAndCurrencyId(request: GetPaymentOperationsByAccountAndCurrencyIdRequest): Observable<GetBalanceByAccountAndCurrencyIdResponse>;
}
export interface PaymentOperationServiceController {
    createPaymentOperation(request: CreatePaymentOperationRequest): Promise<CreatePaymentOperationResponse> | Observable<CreatePaymentOperationResponse> | CreatePaymentOperationResponse;
    getPaymentOperationById(request: GetPaymentOperationByIdRequest): Promise<GetPaymentOperationByIdResponse> | Observable<GetPaymentOperationByIdResponse> | GetPaymentOperationByIdResponse;
    getPaymentOperationsByAccount(request: GetPaymentOperationsByAccountRequest): Promise<GetPaymentOperationsByAccountResponse> | Observable<GetPaymentOperationsByAccountResponse> | GetPaymentOperationsByAccountResponse;
    getBalanceByAccount(request: GetPaymentOperationsByAccountRequest): Promise<GetBalanceByAccountResponse> | Observable<GetBalanceByAccountResponse> | GetBalanceByAccountResponse;
    getBalanceByAccountAndCurrencyId(request: GetPaymentOperationsByAccountAndCurrencyIdRequest): Promise<GetBalanceByAccountAndCurrencyIdResponse> | Observable<GetBalanceByAccountAndCurrencyIdResponse> | GetBalanceByAccountAndCurrencyIdResponse;
}
export declare function PaymentOperationServiceControllerMethods(): (constructor: Function) => void;
export declare const PAYMENT_OPERATION_SERVICE_NAME = "PaymentOperationService";
