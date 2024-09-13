"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAYMENT_AMOUNT_SERVICE_NAME = exports.PaymentAmountServiceControllerMethods = exports.PAYMENT_PACKAGE_NAME = exports.PaymentAmountServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "payment";
var PaymentAmountServiceErrorCode;
(function (PaymentAmountServiceErrorCode) {
    PaymentAmountServiceErrorCode[PaymentAmountServiceErrorCode["CURRENCY_DOES_NOT_EXIST"] = 0] = "CURRENCY_DOES_NOT_EXIST";
    PaymentAmountServiceErrorCode[PaymentAmountServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PaymentAmountServiceErrorCode || (exports.PaymentAmountServiceErrorCode = PaymentAmountServiceErrorCode = {}));
exports.PAYMENT_PACKAGE_NAME = "payment";
function PaymentAmountServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["createPaymentAmount", "getPaymentAmountById"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PaymentAmountService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PaymentAmountService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PaymentAmountServiceControllerMethods = PaymentAmountServiceControllerMethods;
exports.PAYMENT_AMOUNT_SERVICE_NAME = "PaymentAmountService";
//# sourceMappingURL=amount.pb.js.map