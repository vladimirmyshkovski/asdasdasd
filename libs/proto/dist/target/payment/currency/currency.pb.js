"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAYMENT_CURRENCY_SERVICE_NAME = exports.PaymentCurrencyServiceControllerMethods = exports.PAYMENT_PACKAGE_NAME = exports.PaymentCurrencyServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "payment";
var PaymentCurrencyServiceErrorCode;
(function (PaymentCurrencyServiceErrorCode) {
    PaymentCurrencyServiceErrorCode[PaymentCurrencyServiceErrorCode["CURRENCY_DOES_NOT_EXIST"] = 0] = "CURRENCY_DOES_NOT_EXIST";
    PaymentCurrencyServiceErrorCode[PaymentCurrencyServiceErrorCode["CURRENCY_ALREADY_EXIST"] = 1] = "CURRENCY_ALREADY_EXIST";
    PaymentCurrencyServiceErrorCode[PaymentCurrencyServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PaymentCurrencyServiceErrorCode || (exports.PaymentCurrencyServiceErrorCode = PaymentCurrencyServiceErrorCode = {}));
exports.PAYMENT_PACKAGE_NAME = "payment";
function PaymentCurrencyServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["createPaymentCurrency", "getPaymentCurrencies", "getPaymentCurrencyById"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PaymentCurrencyService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PaymentCurrencyService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PaymentCurrencyServiceControllerMethods = PaymentCurrencyServiceControllerMethods;
exports.PAYMENT_CURRENCY_SERVICE_NAME = "PaymentCurrencyService";
//# sourceMappingURL=currency.pb.js.map