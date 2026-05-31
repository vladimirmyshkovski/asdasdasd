"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_POST_SERVICE_NAME = exports.TelegramPostServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.TelegramPostServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "telegram";
var TelegramPostServiceErrorCode;
(function (TelegramPostServiceErrorCode) {
    TelegramPostServiceErrorCode[TelegramPostServiceErrorCode["CHANNEL_DOES_NOT_EXIST"] = 0] = "CHANNEL_DOES_NOT_EXIST";
    TelegramPostServiceErrorCode[TelegramPostServiceErrorCode["POST_DOES_NOT_EXIST"] = 1] = "POST_DOES_NOT_EXIST";
    TelegramPostServiceErrorCode[TelegramPostServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(TelegramPostServiceErrorCode = exports.TelegramPostServiceErrorCode || (exports.TelegramPostServiceErrorCode = {}));
exports.TELEGRAM_PACKAGE_NAME = "telegram";
function TelegramPostServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createTelegramPost",
            "getTelegramPostById",
            "getTelegramPostsCountByChannelId",
            "updateTelegramPostById",
            "deleteTelegramPostById",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("TelegramPostService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("TelegramPostService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.TelegramPostServiceControllerMethods = TelegramPostServiceControllerMethods;
exports.TELEGRAM_POST_SERVICE_NAME = "TelegramPostService";
//# sourceMappingURL=post.pb.js.map