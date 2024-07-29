"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONTENT_SERVICE_NAME = exports.ContentServiceControllerMethods = exports.CMS_PACKAGE_NAME = exports.RestoreContentByIdErrorResponse_ErrorCode = exports.DeleteContentByIdErrorResponse_ErrorCode = exports.GetContentByIdErrorResponse_ErrorCode = exports.UpdateContentByIdErrorResponse_ErrorCode = exports.CreateContentErrorResponse_ErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var CreateContentErrorResponse_ErrorCode;
(function (CreateContentErrorResponse_ErrorCode) {
    CreateContentErrorResponse_ErrorCode[CreateContentErrorResponse_ErrorCode["INVALID_RAW"] = 0] = "INVALID_RAW";
    CreateContentErrorResponse_ErrorCode[CreateContentErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CreateContentErrorResponse_ErrorCode || (exports.CreateContentErrorResponse_ErrorCode = CreateContentErrorResponse_ErrorCode = {}));
var UpdateContentByIdErrorResponse_ErrorCode;
(function (UpdateContentByIdErrorResponse_ErrorCode) {
    UpdateContentByIdErrorResponse_ErrorCode[UpdateContentByIdErrorResponse_ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    UpdateContentByIdErrorResponse_ErrorCode[UpdateContentByIdErrorResponse_ErrorCode["DOES_NOT_EXIST"] = 1] = "DOES_NOT_EXIST";
    UpdateContentByIdErrorResponse_ErrorCode[UpdateContentByIdErrorResponse_ErrorCode["INVALID_RAW"] = 2] = "INVALID_RAW";
    UpdateContentByIdErrorResponse_ErrorCode[UpdateContentByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(UpdateContentByIdErrorResponse_ErrorCode || (exports.UpdateContentByIdErrorResponse_ErrorCode = UpdateContentByIdErrorResponse_ErrorCode = {}));
var GetContentByIdErrorResponse_ErrorCode;
(function (GetContentByIdErrorResponse_ErrorCode) {
    GetContentByIdErrorResponse_ErrorCode[GetContentByIdErrorResponse_ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    GetContentByIdErrorResponse_ErrorCode[GetContentByIdErrorResponse_ErrorCode["DOES_NOT_EXIST"] = 1] = "DOES_NOT_EXIST";
    GetContentByIdErrorResponse_ErrorCode[GetContentByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetContentByIdErrorResponse_ErrorCode || (exports.GetContentByIdErrorResponse_ErrorCode = GetContentByIdErrorResponse_ErrorCode = {}));
var DeleteContentByIdErrorResponse_ErrorCode;
(function (DeleteContentByIdErrorResponse_ErrorCode) {
    DeleteContentByIdErrorResponse_ErrorCode[DeleteContentByIdErrorResponse_ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    DeleteContentByIdErrorResponse_ErrorCode[DeleteContentByIdErrorResponse_ErrorCode["DOES_NOT_EXIST"] = 1] = "DOES_NOT_EXIST";
    DeleteContentByIdErrorResponse_ErrorCode[DeleteContentByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(DeleteContentByIdErrorResponse_ErrorCode || (exports.DeleteContentByIdErrorResponse_ErrorCode = DeleteContentByIdErrorResponse_ErrorCode = {}));
var RestoreContentByIdErrorResponse_ErrorCode;
(function (RestoreContentByIdErrorResponse_ErrorCode) {
    RestoreContentByIdErrorResponse_ErrorCode[RestoreContentByIdErrorResponse_ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    RestoreContentByIdErrorResponse_ErrorCode[RestoreContentByIdErrorResponse_ErrorCode["DOES_NOT_EXIST"] = 1] = "DOES_NOT_EXIST";
    RestoreContentByIdErrorResponse_ErrorCode[RestoreContentByIdErrorResponse_ErrorCode["IS_NOT_DELETED"] = 2] = "IS_NOT_DELETED";
    RestoreContentByIdErrorResponse_ErrorCode[RestoreContentByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(RestoreContentByIdErrorResponse_ErrorCode || (exports.RestoreContentByIdErrorResponse_ErrorCode = RestoreContentByIdErrorResponse_ErrorCode = {}));
exports.CMS_PACKAGE_NAME = "cms";
function ContentServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createContent",
            "getContentById",
            "updateContentById",
            "deleteContentById",
            "restoreContentById",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("ContentService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("ContentService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.ContentServiceControllerMethods = ContentServiceControllerMethods;
exports.CONTENT_SERVICE_NAME = "ContentService";
//# sourceMappingURL=content.pb.js.map