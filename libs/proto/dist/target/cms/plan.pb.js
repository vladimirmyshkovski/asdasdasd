"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLAN_SERVICE_NAME = exports.PlanServiceControllerMethods = exports.CMS_PACKAGE_NAME = exports.RestorePlanByIdErrorResponse_ErrorCode = exports.DeletePlanByIdErrorResponse_ErrorCode = exports.UpdatePlanByIdErrorResponse_ErrorCode = exports.GetPlanByIdErrorResponse_ErrorCode = exports.GetPlansByChannelIdsErrorResponse_ErrorCode = exports.GetPlansByChannelIdErrorResponse_ErrorCode = exports.CreatePlanErrorResponse_ErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var CreatePlanErrorResponse_ErrorCode;
(function (CreatePlanErrorResponse_ErrorCode) {
    CreatePlanErrorResponse_ErrorCode[CreatePlanErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 0] = "CHANNEL_DOES_NOT_EXIST";
    CreatePlanErrorResponse_ErrorCode[CreatePlanErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CreatePlanErrorResponse_ErrorCode || (exports.CreatePlanErrorResponse_ErrorCode = CreatePlanErrorResponse_ErrorCode = {}));
var GetPlansByChannelIdErrorResponse_ErrorCode;
(function (GetPlansByChannelIdErrorResponse_ErrorCode) {
    GetPlansByChannelIdErrorResponse_ErrorCode[GetPlansByChannelIdErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 0] = "CHANNEL_DOES_NOT_EXIST";
    GetPlansByChannelIdErrorResponse_ErrorCode[GetPlansByChannelIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetPlansByChannelIdErrorResponse_ErrorCode || (exports.GetPlansByChannelIdErrorResponse_ErrorCode = GetPlansByChannelIdErrorResponse_ErrorCode = {}));
var GetPlansByChannelIdsErrorResponse_ErrorCode;
(function (GetPlansByChannelIdsErrorResponse_ErrorCode) {
    GetPlansByChannelIdsErrorResponse_ErrorCode[GetPlansByChannelIdsErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 0] = "CHANNEL_DOES_NOT_EXIST";
    GetPlansByChannelIdsErrorResponse_ErrorCode[GetPlansByChannelIdsErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetPlansByChannelIdsErrorResponse_ErrorCode || (exports.GetPlansByChannelIdsErrorResponse_ErrorCode = GetPlansByChannelIdsErrorResponse_ErrorCode = {}));
var GetPlanByIdErrorResponse_ErrorCode;
(function (GetPlanByIdErrorResponse_ErrorCode) {
    GetPlanByIdErrorResponse_ErrorCode[GetPlanByIdErrorResponse_ErrorCode["PLAN_DOES_NOT_EXIST"] = 0] = "PLAN_DOES_NOT_EXIST";
    GetPlanByIdErrorResponse_ErrorCode[GetPlanByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetPlanByIdErrorResponse_ErrorCode || (exports.GetPlanByIdErrorResponse_ErrorCode = GetPlanByIdErrorResponse_ErrorCode = {}));
var UpdatePlanByIdErrorResponse_ErrorCode;
(function (UpdatePlanByIdErrorResponse_ErrorCode) {
    UpdatePlanByIdErrorResponse_ErrorCode[UpdatePlanByIdErrorResponse_ErrorCode["PLAN_DOES_NOT_EXIST"] = 0] = "PLAN_DOES_NOT_EXIST";
    UpdatePlanByIdErrorResponse_ErrorCode[UpdatePlanByIdErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 1] = "CHANNEL_DOES_NOT_EXIST";
    UpdatePlanByIdErrorResponse_ErrorCode[UpdatePlanByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(UpdatePlanByIdErrorResponse_ErrorCode || (exports.UpdatePlanByIdErrorResponse_ErrorCode = UpdatePlanByIdErrorResponse_ErrorCode = {}));
var DeletePlanByIdErrorResponse_ErrorCode;
(function (DeletePlanByIdErrorResponse_ErrorCode) {
    DeletePlanByIdErrorResponse_ErrorCode[DeletePlanByIdErrorResponse_ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    DeletePlanByIdErrorResponse_ErrorCode[DeletePlanByIdErrorResponse_ErrorCode["DOES_NOT_EXIST"] = 1] = "DOES_NOT_EXIST";
    DeletePlanByIdErrorResponse_ErrorCode[DeletePlanByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(DeletePlanByIdErrorResponse_ErrorCode || (exports.DeletePlanByIdErrorResponse_ErrorCode = DeletePlanByIdErrorResponse_ErrorCode = {}));
var RestorePlanByIdErrorResponse_ErrorCode;
(function (RestorePlanByIdErrorResponse_ErrorCode) {
    RestorePlanByIdErrorResponse_ErrorCode[RestorePlanByIdErrorResponse_ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    RestorePlanByIdErrorResponse_ErrorCode[RestorePlanByIdErrorResponse_ErrorCode["DOES_NOT_EXIST"] = 1] = "DOES_NOT_EXIST";
    RestorePlanByIdErrorResponse_ErrorCode[RestorePlanByIdErrorResponse_ErrorCode["IS_NOT_DELETED"] = 2] = "IS_NOT_DELETED";
    RestorePlanByIdErrorResponse_ErrorCode[RestorePlanByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(RestorePlanByIdErrorResponse_ErrorCode || (exports.RestorePlanByIdErrorResponse_ErrorCode = RestorePlanByIdErrorResponse_ErrorCode = {}));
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
exports.PlanServiceControllerMethods = PlanServiceControllerMethods;
exports.PLAN_SERVICE_NAME = "PlanService";
//# sourceMappingURL=plan.pb.js.map