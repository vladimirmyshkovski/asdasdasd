"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONTENT_SERVICE_NAME = exports.ContentServiceControllerMethods = exports.CMS_PACKAGE_NAME = exports.ErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var ErrorCode;
(function (ErrorCode) {
    ErrorCode[ErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    ErrorCode[ErrorCode["INVALID_RAW"] = 1] = "INVALID_RAW";
    ErrorCode[ErrorCode["DOES_NOT_EXIST"] = 2] = "DOES_NOT_EXIST";
    ErrorCode[ErrorCode["IS_NOT_DELETED"] = 3] = "IS_NOT_DELETED";
    ErrorCode[ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(ErrorCode || (exports.ErrorCode = ErrorCode = {}));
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