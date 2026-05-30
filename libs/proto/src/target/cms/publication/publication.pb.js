"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PUBLICATION_SERVICE_NAME = exports.CMS_PACKAGE_NAME = exports.PublicationServiceErrorCode = exports.PublicationStatus = exports.protobufPackage = void 0;
exports.PublicationServiceControllerMethods = PublicationServiceControllerMethods;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var PublicationStatus;
(function (PublicationStatus) {
    PublicationStatus[PublicationStatus["ARCHIVED"] = 0] = "ARCHIVED";
    PublicationStatus[PublicationStatus["CREATED"] = 1] = "CREATED";
    PublicationStatus[PublicationStatus["PLANED"] = 2] = "PLANED";
    PublicationStatus[PublicationStatus["PUBLISHED"] = 3] = "PUBLISHED";
    PublicationStatus[PublicationStatus["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PublicationStatus || (exports.PublicationStatus = PublicationStatus = {}));
var PublicationServiceErrorCode;
(function (PublicationServiceErrorCode) {
    PublicationServiceErrorCode[PublicationServiceErrorCode["PUBLICATION_DOES_NOT_EXIST"] = 0] = "PUBLICATION_DOES_NOT_EXIST";
    PublicationServiceErrorCode[PublicationServiceErrorCode["PLAN_DOES_NOT_EXIST"] = 1] = "PLAN_DOES_NOT_EXIST";
    PublicationServiceErrorCode[PublicationServiceErrorCode["CONTENT_DOES_NOT_EXIST"] = 2] = "CONTENT_DOES_NOT_EXIST";
    PublicationServiceErrorCode[PublicationServiceErrorCode["CHANNEL_DOES_NOT_EXIST"] = 3] = "CHANNEL_DOES_NOT_EXIST";
    PublicationServiceErrorCode[PublicationServiceErrorCode["POST_DOES_NOT_EXIST"] = 4] = "POST_DOES_NOT_EXIST";
    PublicationServiceErrorCode[PublicationServiceErrorCode["INVALID_START_DATE"] = 5] = "INVALID_START_DATE";
    PublicationServiceErrorCode[PublicationServiceErrorCode["INVALID_END_DATE"] = 6] = "INVALID_END_DATE";
    PublicationServiceErrorCode[PublicationServiceErrorCode["INVALID_ID"] = 7] = "INVALID_ID";
    PublicationServiceErrorCode[PublicationServiceErrorCode["IS_NOT_DELETED"] = 8] = "IS_NOT_DELETED";
    PublicationServiceErrorCode[PublicationServiceErrorCode["PUBLICATION_IS_ALREADY_PUBLISHED"] = 9] = "PUBLICATION_IS_ALREADY_PUBLISHED";
    PublicationServiceErrorCode[PublicationServiceErrorCode["PUBLICATION_NOT_HAS_CONTENT"] = 10] = "PUBLICATION_NOT_HAS_CONTENT";
    PublicationServiceErrorCode[PublicationServiceErrorCode["PUBLICATION_NOT_POSTED"] = 11] = "PUBLICATION_NOT_POSTED";
    PublicationServiceErrorCode[PublicationServiceErrorCode["PASSED_OLD_CONTENT"] = 12] = "PASSED_OLD_CONTENT";
    PublicationServiceErrorCode[PublicationServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PublicationServiceErrorCode || (exports.PublicationServiceErrorCode = PublicationServiceErrorCode = {}));
exports.CMS_PACKAGE_NAME = "cms";
function PublicationServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createPublication",
            "getPublicationById",
            "getPublicationsByPlanId",
            "getPublicationsByChannelId",
            "updatePublicationById",
            "deletePublicationById",
            "restorePublicationById",
            "publishPublicationById",
            "unpublishPublicationById",
            "getPublicationsByPlanChannelId",
            "fromTgMessagesToPublication",
            "updatePublicatedPostByPublicationId",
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
exports.PUBLICATION_SERVICE_NAME = "PublicationService";
