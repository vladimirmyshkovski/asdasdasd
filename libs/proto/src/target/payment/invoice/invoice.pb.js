"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAYMENT_EVM_INVOICE_SERVICE_NAME = exports.PAYMENT_PACKAGE_NAME = exports.PaymentEvmInvoiceServiceErrorCode = exports.protobufPackage = void 0;
exports.PaymentEvmInvoiceServiceControllerMethods = PaymentEvmInvoiceServiceControllerMethods;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "payment";
var PaymentEvmInvoiceServiceErrorCode;
(function (PaymentEvmInvoiceServiceErrorCode) {
    PaymentEvmInvoiceServiceErrorCode[PaymentEvmInvoiceServiceErrorCode["PAYMENT_INVOICE_ALREADY_EXISTS"] = 0] = "PAYMENT_INVOICE_ALREADY_EXISTS";
    PaymentEvmInvoiceServiceErrorCode[PaymentEvmInvoiceServiceErrorCode["PAYMENT_INVOICE_DOES_NOT_EXISTS"] = 1] = "PAYMENT_INVOICE_DOES_NOT_EXISTS";
    PaymentEvmInvoiceServiceErrorCode[PaymentEvmInvoiceServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PaymentEvmInvoiceServiceErrorCode || (exports.PaymentEvmInvoiceServiceErrorCode = PaymentEvmInvoiceServiceErrorCode = {}));
exports.PAYMENT_PACKAGE_NAME = "payment";
function PaymentEvmInvoiceServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createPaymentEvmInvoice",
            "getPaymentEvmInvoiceById",
            "getPaymentEvmInvoicesByAccount",
            "updatePaymentEvmInvoicePayedAtById",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PaymentEvmInvoiceService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PaymentEvmInvoiceService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PAYMENT_EVM_INVOICE_SERVICE_NAME = "PaymentEvmInvoiceService";
