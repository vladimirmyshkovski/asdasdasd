import { Observable } from "rxjs";
export declare const protobufPackage = "payment";
export declare enum PaymentEvmInvoiceServiceErrorCode {
    PAYMENT_INVOICE_ALREADY_EXISTS = 0,
    PAYMENT_INVOICE_DOES_NOT_EXISTS = 1,
    UNRECOGNIZED = -1
}
export interface CreatePaymentEvmInvoiceRequest {
    account: string;
    currencyId: string;
    value: number;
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
    address: string;
    transactionHash: string;
    createdDate?: string | undefined;
    updatedDate?: string | undefined;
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
export interface GetPaymentEvmInvoicesByAccountRequest {
    account: string;
}
export interface GetPaymentEvmInvoicesByAccountSuccessResponse {
    invoices: GetPaymentEvmInvoiceByIdSuccessResponse[];
}
export interface GetPaymentEvmInvoicesByAccountErrorResponse {
    code: PaymentEvmInvoiceServiceErrorCode;
    message: string;
}
export interface GetPaymentEvmInvoicesByAccountResponse {
    success?: GetPaymentEvmInvoicesByAccountSuccessResponse | undefined;
    error?: GetPaymentEvmInvoicesByAccountErrorResponse | undefined;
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
    getPaymentEvmInvoicesByAccount(request: GetPaymentEvmInvoicesByAccountRequest): Observable<GetPaymentEvmInvoicesByAccountResponse>;
    updatePaymentEvmInvoicePayedAtById(request: UpdatePaymentEvmInvoicePayedAtByIdRequest): Observable<UpdatePaymentEvmInvoicePayedAtByIdResponse>;
}
export interface PaymentEvmInvoiceServiceController {
    createPaymentEvmInvoice(request: CreatePaymentEvmInvoiceRequest): Promise<CreatePaymentEvmInvoiceResponse> | Observable<CreatePaymentEvmInvoiceResponse> | CreatePaymentEvmInvoiceResponse;
    getPaymentEvmInvoiceById(request: GetPaymentEvmInvoiceByIdRequest): Promise<GetPaymentEvmInvoiceByIdResponse> | Observable<GetPaymentEvmInvoiceByIdResponse> | GetPaymentEvmInvoiceByIdResponse;
    getPaymentEvmInvoicesByAccount(request: GetPaymentEvmInvoicesByAccountRequest): Promise<GetPaymentEvmInvoicesByAccountResponse> | Observable<GetPaymentEvmInvoicesByAccountResponse> | GetPaymentEvmInvoicesByAccountResponse;
    updatePaymentEvmInvoicePayedAtById(request: UpdatePaymentEvmInvoicePayedAtByIdRequest): Promise<UpdatePaymentEvmInvoicePayedAtByIdResponse> | Observable<UpdatePaymentEvmInvoicePayedAtByIdResponse> | UpdatePaymentEvmInvoicePayedAtByIdResponse;
}
export declare function PaymentEvmInvoiceServiceControllerMethods(): (constructor: Function) => void;
export declare const PAYMENT_EVM_INVOICE_SERVICE_NAME = "PaymentEvmInvoiceService";
