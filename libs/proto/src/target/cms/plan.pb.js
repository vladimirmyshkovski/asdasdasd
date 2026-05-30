"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLAN_SERVICE_NAME = exports.CMS_PACKAGE_NAME = exports.PlanServiceErrorCode = exports.protobufPackage = void 0;
exports.PlanServiceControllerMethods = PlanServiceControllerMethods;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var PlanServiceErrorCode;
(function (PlanServiceErrorCode) {
    PlanServiceErrorCode[PlanServiceErrorCode["PLAN_DOES_NOT_EXIST"] = 0] = "PLAN_DOES_NOT_EXIST";
    PlanServiceErrorCode[PlanServiceErrorCode["CHANNEL_DOES_NOT_EXIST"] = 1] = "CHANNEL_DOES_NOT_EXIST";
    PlanServiceErrorCode[PlanServiceErrorCode["INVALID_ID"] = 2] = "INVALID_ID";
    PlanServiceErrorCode[PlanServiceErrorCode["PLAN_IS_NOT_DELETED"] = 3] = "PLAN_IS_NOT_DELETED";
    PlanServiceErrorCode[PlanServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PlanServiceErrorCode || (exports.PlanServiceErrorCode = PlanServiceErrorCode = {}));
exports.CMS_PACKAGE_NAME = "cms";
function PlanServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createPlan",
            "getPlansByChannelId",
            "getPlansByChannelIds",
            "getPlanById",
            "updatePlanById",
            "deletePlanById",
            "restorePlanById",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PlanService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PlanService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PLAN_SERVICE_NAME = "PlanService";
