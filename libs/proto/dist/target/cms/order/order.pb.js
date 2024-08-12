"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PUBLICATION_ACTION_ORDER_SERVICE_NAME = exports.PublicationActionOrderServiceControllerMethods = exports.CMS_PACKAGE_NAME = exports.PublicationActionOrderServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var PublicationActionOrderServiceErrorCode;
(function (PublicationActionOrderServiceErrorCode) {
    PublicationActionOrderServiceErrorCode[PublicationActionOrderServiceErrorCode["PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST"] = 0] = "PUBLICATION_EMOJIS_ORDER_DOES_NOT_EXIST";
    PublicationActionOrderServiceErrorCode[PublicationActionOrderServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(PublicationActionOrderServiceErrorCode || (exports.PublicationActionOrderServiceErrorCode = PublicationActionOrderServiceErrorCode = {}));
exports.CMS_PACKAGE_NAME = "cms";
function PublicationActionOrderServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createPublicationJoinsOrder",
            "createPublicationJoinsOrderExecution",
            "getPublicationJoinsOrderById",
            "getPublicationJoinsOrderExecutionById",
            "createPublicationViewsOrder",
            "createPublicationViewsOrderExecution",
            "getPublicationViewsOrderById",
            "getPublicationViewsOrderExecutionById",
            "createPublicationEmojisOrder",
            "createPublicationEmojisOrderExecution",
            "getPublicationEmojisOrderById",
            "getPublicationEmojisOrderExecutionById",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("PublicationActionOrderService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("PublicationActionOrderService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.PublicationActionOrderServiceControllerMethods = PublicationActionOrderServiceControllerMethods;
exports.PUBLICATION_ACTION_ORDER_SERVICE_NAME = "PublicationActionOrderService";
//# sourceMappingURL=order.pb.js.map