"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONTENT_SERVICE_NAME = exports.CMS_PACKAGE_NAME = exports.ContentServiceErrorCode = exports.protobufPackage = void 0;
exports.ContentServiceControllerMethods = ContentServiceControllerMethods;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var ContentServiceErrorCode;
(function (ContentServiceErrorCode) {
    ContentServiceErrorCode[ContentServiceErrorCode["INVALID_ID"] = 0] = "INVALID_ID";
    ContentServiceErrorCode[ContentServiceErrorCode["INVALID_RAW"] = 1] = "INVALID_RAW";
    ContentServiceErrorCode[ContentServiceErrorCode["DOES_NOT_EXIST"] = 2] = "DOES_NOT_EXIST";
    ContentServiceErrorCode[ContentServiceErrorCode["IS_NOT_DELETED"] = 3] = "IS_NOT_DELETED";
    ContentServiceErrorCode[ContentServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(ContentServiceErrorCode || (exports.ContentServiceErrorCode = ContentServiceErrorCode = {}));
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
exports.CONTENT_SERVICE_NAME = "ContentService";
