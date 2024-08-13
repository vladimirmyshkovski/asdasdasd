"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_CHANNEL_SERVICE_NAME = exports.TelegramChannelServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.TelegramChannelServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "telegram";
var TelegramChannelServiceErrorCode;
(function (TelegramChannelServiceErrorCode) {
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["TELEGRAM_CHANNEL_ALREADY_EXISTS"] = 0] = "TELEGRAM_CHANNEL_ALREADY_EXISTS";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["TELEGRAM_CHANNEL_DOES_NOT_EXIST"] = 1] = "TELEGRAM_CHANNEL_DOES_NOT_EXIST";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["TELEGRAM_APP_DOES_NOT_EXIST"] = 2] = "TELEGRAM_APP_DOES_NOT_EXIST";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["TELEGRAM_USER_DOES_NOT_EXISTS"] = 3] = "TELEGRAM_USER_DOES_NOT_EXISTS";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(TelegramChannelServiceErrorCode || (exports.TelegramChannelServiceErrorCode = TelegramChannelServiceErrorCode = {}));
exports.TELEGRAM_PACKAGE_NAME = "telegram";
function TelegramChannelServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createTelegramChannels",
            "getTelegramChannelsByAccount",
            "getTelegramChannelsCountByAccount",
            "getTelegramChannelsByAppId",
            "getTelegramChannelById",
            "updateTelegramChannelById",
            "deleteTelegramChannelById",
            "getAdminedPublicChannelsById",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("TelegramChannelService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("TelegramChannelService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.TelegramChannelServiceControllerMethods = TelegramChannelServiceControllerMethods;
exports.TELEGRAM_CHANNEL_SERVICE_NAME = "TelegramChannelService";
//# sourceMappingURL=channel.pb.js.map