"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAYMENT_PLAN_SERVICE_NAME = exports.PaymentPlanServiceControllerMethods = exports.PAYMENT_PACKAGE_NAME = exports.PaymentPlanServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "payment";
var PaymentPlanServiceErrorCode;
(function (PaymentPlanServiceErrorCode) {
    PaymentPlanServiceErrorCode[PaymentPlanServiceErrorCode["PAYMENT_PLAN_ALREADY_EXISTS"] = 0] = "PAYMENT_PLAN_ALREADY_EXISTS";
    PaymentPlanServiceErrorCode[PaymentPlanServiceErrorCode["PAYMENT_PLAM_DOES_NOT_EXISTS"] = 1] = "PAYMENT_PLAM_DOES_NOT_EXISTS";
    PaymentPlanServiceErrorCode[PaymentPlanServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PaymentPlanServiceErrorCode || (exports.PaymentPlanServiceErrorCode = PaymentPlanServiceErrorCode = {}));
exports.PAYMENT_PACKAGE_NAME = "payment";
function PaymentPlanServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["createPaymentPlan", "getPaymentPlanById", "getPaymentPlans"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PaymentPlanService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PaymentPlanService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PaymentPlanServiceControllerMethods = PaymentPlanServiceControllerMethods;
exports.PAYMENT_PLAN_SERVICE_NAME = "PaymentPlanService";
//# sourceMappingURL=plan.pb.js.map