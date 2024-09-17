import { Observable } from "rxjs";
export declare const protobufPackage = "payment";
export declare enum PaymentEvmInvoiceServiceErrorCode {
    PAYMENT_INVOICE_ALREADY_EXISTS = 0,
    PAYMENT_INVOICE_DOES_NOT_EXISTS = 1,
    UNRECOGNIZED = -1
}
export interface CreatePaymentEvmInvoiceRequest {
    account: string;
    amountId: string;
    chainId: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
}
export interface CreatePaymentEvmInvoiceSuccessResponse {
    id: string;
}
export interface CreatePaymentEvmInvoiceErrorResponse {
    code: PaymentEvmInvoiceServiceErrorCode;
    message: string;
}
export interface CreatePaymentEvmInvoiceResponse {
    success?: CreatePaymentEvmInvoiceSuccessResponse | undefined;
    error?: CreatePaymentEvmInvoiceErrorResponse | undefined;
}
export interface GetPaymentEvmInvoiceByIdRequest {
    id: string;
}
export interface GetPaymentEvmInvoiceByIdSuccessResponse {
    id: string;
    account: string;
    amountId: string;
    chainId: string;
    address: string;
    transactionHash: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
}
export interface GetPaymentEvmInvoiceByIdErrorResponse {
    code: PaymentEvmInvoiceServiceErrorCode;
    message: string;
}
export interface GetPaymentEvmInvoiceByIdResponse {
    success?: GetPaymentEvmInvoiceByIdSuccessResponse | undefined;
    error?: GetPaymentEvmInvoiceByIdErrorResponse | undefined;
}
export interface GetPaymentEvmInvoiceByAccountRequest {
    account: string;
}
export interface GetPaymentEvmInvoiceByAccountSuccessResponse {
    id: string;
    amountId: string;
    chainId: string;
    address: string;
    transactionHash: string;
    startDate?: string | undefined;
    endDate?: string | undefined;
}
export interface GetPaymentEvmInvoiceByAccountErrorResponse {
    code: PaymentEvmInvoiceServiceErrorCode;
    message: string;
}
export interface GetPaymentEvmInvoiceByAccountResponse {
    success?: GetPaymentEvmInvoiceByAccountSuccessResponse | undefined;
    error?: GetPaymentEvmInvoiceByAccountErrorResponse | undefined;
}
export interface UpdatePaymentEvmInvoicePayedAtByIdRequest {
    id: string;
}
export interface UpdatePaymentEvmInvoicePayedAtByIdSuccessResponse {
    id: string;
}
export interface UpdatePaymentEvmInvoicePayedAtByIdErrorResponse {
    code: PaymentEvmInvoiceServiceErrorCode;
    message: string;
}
export interface UpdatePaymentEvmInvoicePayedAtByIdResponse {
    success?: UpdatePaymentEvmInvoicePayedAtByIdSuccessResponse | undefined;
    error?: UpdatePaymentEvmInvoicePayedAtByIdErrorResponse | undefined;
}
export declare const PAYMENT_PACKAGE_NAME = "payment";
export interface PaymentEvmInvoiceServiceClient {
    createPaymentEvmInvoice(request: CreatePaymentEvmInvoiceRequest): Observable<CreatePaymentEvmInvoiceResponse>;
    getPaymentEvmInvoiceById(request: GetPaymentEvmInvoiceByIdRequest): Observable<GetPaymentEvmInvoiceByIdResponse>;
    getPaymentEvmInvoiceByAccount(request: GetPaymentEvmInvoiceByAccountRequest): Observable<GetPaymentEvmInvoiceByAccountResponse>;
    updatePaymentEvmInvoicePayedAtById(request: UpdatePaymentEvmInvoicePayedAtByIdRequest): Observable<UpdatePaymentEvmInvoicePayedAtByIdResponse>;
}
export interface PaymentEvmInvoiceServiceController {
    createPaymentEvmInvoice(request: CreatePaymentEvmInvoiceRequest): Promise<CreatePaymentEvmInvoiceResponse> | Observable<CreatePaymentEvmInvoiceResponse> | CreatePaymentEvmInvoiceResponse;
    getPaymentEvmInvoiceById(request: GetPaymentEvmInvoiceByIdRequest): Promise<GetPaymentEvmInvoiceByIdResponse> | Observable<GetPaymentEvmInvoiceByIdResponse> | GetPaymentEvmInvoiceByIdResponse;
    getPaymentEvmInvoiceByAccount(request: GetPaymentEvmInvoiceByAccountRequest): Promise<GetPaymentEvmInvoiceByAccountResponse> | Observable<GetPaymentEvmInvoiceByAccountResponse> | GetPaymentEvmInvoiceByAccountResponse;
    updatePaymentEvmInvoicePayedAtById(request: UpdatePaymentEvmInvoicePayedAtByIdRequest): Promise<UpdatePaymentEvmInvoicePayedAtByIdResponse> | Observable<UpdatePaymentEvmInvoicePayedAtByIdResponse> | UpdatePaymentEvmInvoicePayedAtByIdResponse;
}
export declare function PaymentEvmInvoiceServiceControllerMethods(): (constructor: Function) => void;
export declare const PAYMENT_EVM_INVOICE_SERVICE_NAME = "PaymentEvmInvoiceService";
