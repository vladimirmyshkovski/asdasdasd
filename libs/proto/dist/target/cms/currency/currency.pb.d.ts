import { Observable } from "rxjs";
export declare const protobufPackage = "cms";
export declare enum CurrencyServiceErrorCode {
    CURRENCY_DOES_NOT_EXIST = 0,
    UNRECOGNIZED = -1
}
export interface CreateCurrencyRequest {
    symbol: string;
    name: string;
    value: number;
}
export interface CreateCurrencySuccessResponse {
    id: string;
}
export interface CreateCurrencyErrorResponse {
    code: CurrencyServiceErrorCode;
    message: string;
}
export interface CreateCurrencyResponse {
    success?: CreateCurrencySuccessResponse | undefined;
    error?: CreateCurrencyErrorResponse | undefined;
}
export interface GetCurrenciesRequest {
    offset?: number | undefined;
    limit?: number | undefined;
}
export interface Currency {
    id: string;
    symbol: string;
    name: string;
}
export interface GetCurrenciesSuccessResponse {
    currencies: Currency[];
}
export interface GetCurrenciesErrorResponse {
    code: CurrencyServiceErrorCode;
    message: string;
}
export interface GetCurrenciesResponse {
    success?: GetCurrenciesSuccessResponse | undefined;
    error?: GetCurrenciesErrorResponse | undefined;
}
export declare const CMS_PACKAGE_NAME = "cms";
export interface CurrencyServiceClient {
    createCurrency(request: CreateCurrencyRequest): Observable<CreateCurrencyResponse>;
    getCurrencies(request: GetCurrenciesRequest): Observable<GetCurrenciesResponse>;
}
export interface CurrencyServiceController {
    createCurrency(request: CreateCurrencyRequest): Promise<CreateCurrencyResponse> | Observable<CreateCurrencyResponse> | CreateCurrencyResponse;
    getCurrencies(request: GetCurrenciesRequest): Promise<GetCurrenciesResponse> | Observable<GetCurrenciesResponse> | GetCurrenciesResponse;
}
export declare function CurrencyServiceControllerMethods(): (constructor: Function) => void;
export declare const CURRENCY_SERVICE_NAME = "CurrencyService";
