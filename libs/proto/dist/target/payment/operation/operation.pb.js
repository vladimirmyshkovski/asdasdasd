"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAYMENT_OPERATION_SERVICE_NAME = exports.PaymentOperationServiceControllerMethods = exports.PAYMENT_PACKAGE_NAME = exports.PaymentOperationServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "payment";
var PaymentOperationServiceErrorCode;
(function (PaymentOperationServiceErrorCode) {
    PaymentOperationServiceErrorCode[PaymentOperationServiceErrorCode["PAYMENT_OPERATION_ALREADY_EXISTS"] = 0] = "PAYMENT_OPERATION_ALREADY_EXISTS";
    PaymentOperationServiceErrorCode[PaymentOperationServiceErrorCode["PAYMENT_OPERATION_DOES_NOT_EXISTS"] = 1] = "PAYMENT_OPERATION_DOES_NOT_EXISTS";
    PaymentOperationServiceErrorCode[PaymentOperationServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PaymentOperationServiceErrorCode || (exports.PaymentOperationServiceErrorCode = PaymentOperationServiceErrorCode = {}));
exports.PAYMENT_PACKAGE_NAME = "payment";
function PaymentOperationServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createPaymentOperation",
            "getPaymentOperationById",
            "getPaymentOperationsByAccount",
            "getBalanceByAccount",
            "getBalanceByAccountAndCurrencyId",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PaymentOperationService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PaymentOperationService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PaymentOperationServiceControllerMethods = PaymentOperationServiceControllerMethods;
exports.PAYMENT_OPERATION_SERVICE_NAME = "PaymentOperationService";
//# sourceMappingURL=operation.pb.js.map