import { Observable } from "rxjs";
export declare const protobufPackage = "payment";
export declare enum PaymentCurrencyServiceErrorCode {
    CURRENCY_DOES_NOT_EXIST = 0,
    CURRENCY_ALREADY_EXIST = 1,
    UNRECOGNIZED = -1
}
export interface CreatePaymentCurrencyRequest {
    symbol: string;
    name: string;
}
export interface CreatePaymentCurrencySuccessResponse {
    id: string;
}
export interface CreatePaymentCurrencyErrorResponse {
    code: PaymentCurrencyServiceErrorCode;
    message: string;
}
export interface CreatePaymentCurrencyResponse {
    success?: CreatePaymentCurrencySuccessResponse | undefined;
    error?: CreatePaymentCurrencyErrorResponse | undefined;
}
export interface GetPaymentCurrenciesRequest {
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface PaymentCurrency {
    id: string;
    symbol: string;
    name: string;
}
export interface GetPaymentCurrenciesSuccessResponse {
    currencies: PaymentCurrency[];
}
export interface GetPaymentCurrenciesErrorResponse {
    code: PaymentCurrencyServiceErrorCode;
    message: string;
}
export interface GetPaymentCurrenciesResponse {
    success?: GetPaymentCurrenciesSuccessResponse | undefined;
    error?: GetPaymentCurrenciesErrorResponse | undefined;
}
export interface GetPaymentCurrencyByIdRequest {
    id: string;
}
export interface GetPaymentCurrencyByIdSuccessResponse {
    id: string;
    symbol: string;
    name: string;
}
export interface GetPaymentCurrencyByIdErrorResponse {
    code: PaymentCurrencyServiceErrorCode;
    message: string;
}
export interface GetPaymentCurrencyByIdResponse {
    success?: GetPaymentCurrencyByIdSuccessResponse | undefined;
    error?: GetPaymentCurrencyByIdErrorResponse | undefined;
}
export declare const PAYMENT_PACKAGE_NAME = "payment";
export interface PaymentCurrencyServiceClient {
    createPaymentCurrency(request: CreatePaymentCurrencyRequest): Observable<CreatePaymentCurrencyResponse>;
    getPaymentCurrencies(request: GetPaymentCurrenciesRequest): Observable<GetPaymentCurrenciesResponse>;
    getPaymentCurrencyById(request: GetPaymentCurrencyByIdRequest): Observable<GetPaymentCurrencyByIdResponse>;
}
export interface PaymentCurrencyServiceController {
    createPaymentCurrency(request: CreatePaymentCurrencyRequest): Promise<CreatePaymentCurrencyResponse> | Observable<CreatePaymentCurrencyResponse> | CreatePaymentCurrencyResponse;
    getPaymentCurrencies(request: GetPaymentCurrenciesRequest): Promise<GetPaymentCurrenciesResponse> | Observable<GetPaymentCurrenciesResponse> | GetPaymentCurrenciesResponse;
    getPaymentCurrencyById(request: GetPaymentCurrencyByIdRequest): Promise<GetPaymentCurrencyByIdResponse> | Observable<GetPaymentCurrencyByIdResponse> | GetPaymentCurrencyByIdResponse;
}
export declare function PaymentCurrencyServiceControllerMethods(): (constructor: Function) => void;
export declare const PAYMENT_CURRENCY_SERVICE_NAME = "PaymentCurrencyService";
