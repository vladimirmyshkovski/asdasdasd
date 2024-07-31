"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PUBLICATION_SERVICE_NAME = exports.PublicationServiceControllerMethods = exports.CMS_PACKAGE_NAME = exports.GetPublicationsByPlanChannelIdErrorResponse_ErrorCode = exports.PublishPublicationByIdErrorResponse_ErrorCode = exports.RestorePublicationByIdErrorResponse_ErrorCode = exports.DeletePublicationByIdErrorResponse_ErrorCode = exports.GetPublicationsByPlanIdErrorResponse_ErrorCode = exports.GetPublicationByIdErrorResponse_ErrorCode = exports.CreatePublicationErrorResponse_ErrorCode = exports.UpdatePublicationByIdErrorResponse_ErrorCode = exports.UpdatePublicationByIdRequest_PublicationStatus = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var UpdatePublicationByIdRequest_PublicationStatus;
(function (UpdatePublicationByIdRequest_PublicationStatus) {
    UpdatePublicationByIdRequest_PublicationStatus[UpdatePublicationByIdRequest_PublicationStatus["ARCHIVED"] = 0] = "ARCHIVED";
    UpdatePublicationByIdRequest_PublicationStatus[UpdatePublicationByIdRequest_PublicationStatus["CREATED"] = 1] = "CREATED";
    UpdatePublicationByIdRequest_PublicationStatus[UpdatePublicationByIdRequest_PublicationStatus["PLANED"] = 2] = "PLANED";
    UpdatePublicationByIdRequest_PublicationStatus[UpdatePublicationByIdRequest_PublicationStatus["PUBLISHED"] = 3] = "PUBLISHED";
    UpdatePublicationByIdRequest_PublicationStatus[UpdatePublicationByIdRequest_PublicationStatus["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(UpdatePublicationByIdRequest_PublicationStatus || (exports.UpdatePublicationByIdRequest_PublicationStatus = UpdatePublicationByIdRequest_PublicationStatus = {}));
var UpdatePublicationByIdErrorResponse_ErrorCode;
(function (UpdatePublicationByIdErrorResponse_ErrorCode) {
    UpdatePublicationByIdErrorResponse_ErrorCode[UpdatePublicationByIdErrorResponse_ErrorCode["POST_DOES_NOT_EXIST"] = 0] = "POST_DOES_NOT_EXIST";
    UpdatePublicationByIdErrorResponse_ErrorCode[UpdatePublicationByIdErrorResponse_ErrorCode["PLAN_DOES_NOT_EXIST"] = 1] = "PLAN_DOES_NOT_EXIST";
    UpdatePublicationByIdErrorResponse_ErrorCode[UpdatePublicationByIdErrorResponse_ErrorCode["CONTENT_DOES_NOT_EXIST"] = 2] = "CONTENT_DOES_NOT_EXIST";
    UpdatePublicationByIdErrorResponse_ErrorCode[UpdatePublicationByIdErrorResponse_ErrorCode["INVALID_DATE"] = 3] = "INVALID_DATE";
    UpdatePublicationByIdErrorResponse_ErrorCode[UpdatePublicationByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(UpdatePublicationByIdErrorResponse_ErrorCode || (exports.UpdatePublicationByIdErrorResponse_ErrorCode = UpdatePublicationByIdErrorResponse_ErrorCode = {}));
var CreatePublicationErrorResponse_ErrorCode;
(function (CreatePublicationErrorResponse_ErrorCode) {
    CreatePublicationErrorResponse_ErrorCode[CreatePublicationErrorResponse_ErrorCode["PLAN_DOES_NOT_EXIST"] = 0] = "PLAN_DOES_NOT_EXIST";
    CreatePublicationErrorResponse_ErrorCode[CreatePublicationErrorResponse_ErrorCode["CONTENT_DOES_NOT_EXIST"] = 1] = "CONTENT_DOES_NOT_EXIST";
    CreatePublicationErrorResponse_ErrorCode[CreatePublicationErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 2] = "CHANNEL_DOES_NOT_EXIST";
    CreatePublicationErrorResponse_ErrorCode[CreatePublicationErrorResponse_ErrorCode["POST_DOES_NOT_EXIST"] = 3] = "POST_DOES_NOT_EXIST";
    CreatePublicationErrorResponse_ErrorCode[CreatePublicationErrorResponse_ErrorCode["INVALID_START_DATE"] = 4] = "INVALID_START_DATE";
    CreatePublicationErrorResponse_ErrorCode[CreatePublicationErrorResponse_ErrorCode["INVALID_END_DATE"] = 5] = "INVALID_END_DATE";
    CreatePublicationErrorResponse_ErrorCode[CreatePublicationErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CreatePublicationErrorResponse_ErrorCode || (exports.CreatePublicationErrorResponse_ErrorCode = CreatePublicationErrorResponse_ErrorCode = {}));
var GetPublicationByIdErrorResponse_ErrorCode;
(function (GetPublicationByIdErrorResponse_ErrorCode) {
    GetPublicationByIdErrorResponse_ErrorCode[GetPublicationByIdErrorResponse_ErrorCode["PUBLICATION_NOT_EXIST"] = 0] = "PUBLICATION_NOT_EXIST";
    GetPublicationByIdErrorResponse_ErrorCode[GetPublicationByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetPublicationByIdErrorResponse_ErrorCode || (exports.GetPublicationByIdErrorResponse_ErrorCode = GetPublicationByIdErrorResponse_ErrorCode = {}));
var GetPublicationsByPlanIdErrorResponse_ErrorCode;
(function (GetPublicationsByPlanIdErrorResponse_ErrorCode) {
    GetPublicationsByPlanIdErrorResponse_ErrorCode[GetPublicationsByPlanIdErrorResponse_ErrorCode["PLAN_DOES_NOT_EXIST"] = 0] = "PLAN_DOES_NOT_EXIST";
    GetPublicationsByPlanIdErrorResponse_ErrorCode[GetPublicationsByPlanIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetPublicationsByPlanIdErrorResponse_ErrorCode || (exports.GetPublicationsByPlanIdErrorResponse_ErrorCode = GetPublicationsByPlanIdErrorResponse_ErrorCode = {}));
var DeletePublicationByIdErrorResponse_ErrorCode;
(function (DeletePublicationByIdErrorResponse_ErrorCode) {
    DeletePublicationByIdErrorResponse_ErrorCode[DeletePublicationByIdErrorResponse_ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    DeletePublicationByIdErrorResponse_ErrorCode[DeletePublicationByIdErrorResponse_ErrorCode["DOES_NOT_EXIST"] = 1] = "DOES_NOT_EXIST";
    DeletePublicationByIdErrorResponse_ErrorCode[DeletePublicationByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(DeletePublicationByIdErrorResponse_ErrorCode || (exports.DeletePublicationByIdErrorResponse_ErrorCode = DeletePublicationByIdErrorResponse_ErrorCode = {}));
var RestorePublicationByIdErrorResponse_ErrorCode;
(function (RestorePublicationByIdErrorResponse_ErrorCode) {
    RestorePublicationByIdErrorResponse_ErrorCode[RestorePublicationByIdErrorResponse_ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    RestorePublicationByIdErrorResponse_ErrorCode[RestorePublicationByIdErrorResponse_ErrorCode["DOES_NOT_EXIST"] = 1] = "DOES_NOT_EXIST";
    RestorePublicationByIdErrorResponse_ErrorCode[RestorePublicationByIdErrorResponse_ErrorCode["IS_NOT_DELETED"] = 2] = "IS_NOT_DELETED";
    RestorePublicationByIdErrorResponse_ErrorCode[RestorePublicationByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(RestorePublicationByIdErrorResponse_ErrorCode || (exports.RestorePublicationByIdErrorResponse_ErrorCode = RestorePublicationByIdErrorResponse_ErrorCode = {}));
var PublishPublicationByIdErrorResponse_ErrorCode;
(function (PublishPublicationByIdErrorResponse_ErrorCode) {
    PublishPublicationByIdErrorResponse_ErrorCode[PublishPublicationByIdErrorResponse_ErrorCode["PUBLICATION_NOT_EXIST"] = 0] = "PUBLICATION_NOT_EXIST";
    PublishPublicationByIdErrorResponse_ErrorCode[PublishPublicationByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PublishPublicationByIdErrorResponse_ErrorCode || (exports.PublishPublicationByIdErrorResponse_ErrorCode = PublishPublicationByIdErrorResponse_ErrorCode = {}));
var GetPublicationsByPlanChannelIdErrorResponse_ErrorCode;
(function (GetPublicationsByPlanChannelIdErrorResponse_ErrorCode) {
    GetPublicationsByPlanChannelIdErrorResponse_ErrorCode[GetPublicationsByPlanChannelIdErrorResponse_ErrorCode["CHANNEL_NOT_EXIST"] = 0] = "CHANNEL_NOT_EXIST";
    GetPublicationsByPlanChannelIdErrorResponse_ErrorCode[GetPublicationsByPlanChannelIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetPublicationsByPlanChannelIdErrorResponse_ErrorCode || (exports.GetPublicationsByPlanChannelIdErrorResponse_ErrorCode = GetPublicationsByPlanChannelIdErrorResponse_ErrorCode = {}));
exports.CMS_PACKAGE_NAME = "cms";
function PublicationServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createPublication",
            "getPublicationById",
            "getPublicationsByPlanId",
            "updatePublicationById",
            "deletePublicationById",
            "restorePublicationById",
            "publishPublicationById",
            "getPublicationsByPlanChannelId",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PublicationService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PublicationService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PublicationServiceControllerMethods = PublicationServiceControllerMethods;
exports.PUBLICATION_SERVICE_NAME = "PublicationService";
//# sourceMappingURL=publication.pb.js.map