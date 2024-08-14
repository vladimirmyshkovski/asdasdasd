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
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["TELEGRAM_CHANNEL_DOES_NOT_EXISTS"] = 4] = "TELEGRAM_CHANNEL_DOES_NOT_EXISTS";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["CAN_NOT_GROUP_DIFFERENT_FILES"] = 5] = "CAN_NOT_GROUP_DIFFERENT_FILES";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["CAN_NOT_SEND_EMPTY_FILE"] = 6] = "CAN_NOT_SEND_EMPTY_FILE";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["WRONG_FILE_URL"] = 7] = "WRONG_FILE_URL";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["FILE_IS_TOO_BIG"] = 8] = "FILE_IS_TOO_BIG";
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
            "sendMessageInChannelByAppId",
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