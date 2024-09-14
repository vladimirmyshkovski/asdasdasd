import { Observable } from "rxjs";
export declare const protobufPackage = "payment";
export declare enum PaymentCurrencyServiceErrorCode {
    CURRENCY_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface CreatePaymentCurrencyRequest {
    symbol: string;
    name: string;
    value: number;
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
export declare const PAYMENT_PACKAGE_NAME = "payment";
export interface PaymentCurrencyServiceClient {
    createPaymentCurrency(request: CreatePaymentCurrencyRequest): Observable<CreatePaymentCurrencyResponse>;
    getPaymentCurrencies(request: GetPaymentCurrenciesRequest): Observable<GetPaymentCurrenciesResponse>;
}
export interface PaymentCurrencyServiceController {
    createPaymentCurrency(request: CreatePaymentCurrencyRequest): Promise<CreatePaymentCurrencyResponse> | Observable<CreatePaymentCurrencyResponse> | CreatePaymentCurrencyResponse;
    getPaymentCurrencies(request: GetPaymentCurrenciesRequest): Promise<GetPaymentCurrenciesResponse> | Observable<GetPaymentCurrenciesResponse> | GetPaymentCurrenciesResponse;
}
export declare function PaymentCurrencyServiceControllerMethods(): (constructor: Function) => void;
export declare const PAYMENT_CURRENCY_SERVICE_NAME = "PaymentCurrencyService";
