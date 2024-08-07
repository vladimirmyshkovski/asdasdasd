"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAYMENT_EVM_BILL_SERVICE_NAME = exports.PaymentEvmBillServiceControllerMethods = exports.PAYMENT_PACKAGE_NAME = exports.PaymentEvmBillServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "payment";
var PaymentEvmBillServiceErrorCode;
(function (PaymentEvmBillServiceErrorCode) {
    PaymentEvmBillServiceErrorCode[PaymentEvmBillServiceErrorCode["PAYMENT_BILL_ALREADY_EXISTS"] = 0] = "PAYMENT_BILL_ALREADY_EXISTS";
    PaymentEvmBillServiceErrorCode[PaymentEvmBillServiceErrorCode["PAYMENT_BILL_DOES_NOT_EXISTS"] = 1] = "PAYMENT_BILL_DOES_NOT_EXISTS";
    PaymentEvmBillServiceErrorCode[PaymentEvmBillServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PaymentEvmBillServiceErrorCode || (exports.PaymentEvmBillServiceErrorCode = PaymentEvmBillServiceErrorCode = {}));
exports.PAYMENT_PACKAGE_NAME = "payment";
function PaymentEvmBillServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["createPaymentEvmBill", "getPaymentEvmBillById", "getPaymentEvmBillByAccount"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PaymentEvmBillService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PaymentEvmBillService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PaymentEvmBillServiceControllerMethods = PaymentEvmBillServiceControllerMethods;
exports.PAYMENT_EVM_BILL_SERVICE_NAME = "PaymentEvmBillService";
//# sourceMappingURL=bill.pb.js.map