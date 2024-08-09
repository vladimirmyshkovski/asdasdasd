"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_APP_SERVICE_NAME = exports.TelegramAppServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.ReactionEmoji_ReactionTypes = exports.GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType = exports.TelegramAppServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "telegram";
var TelegramAppServiceErrorCode;
(function (TelegramAppServiceErrorCode) {
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_DOES_NOT_EXIST"] = 0] = "TELEGRAM_APP_DOES_NOT_EXIST";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS"] = 1] = "TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS"] = 2] = "TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_INVALID_SESSION"] = 3] = "TELEGRAM_APP_INVALID_SESSION";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_INVALID_PASSWORD"] = 4] = "TELEGRAM_APP_INVALID_PASSWORD";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_INVALID_CODE"] = 5] = "TELEGRAM_APP_INVALID_CODE";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_ALREADY_EXISTS"] = 6] = "TELEGRAM_APP_ALREADY_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_ALREADY_ACTIVATED"] = 7] = "TELEGRAM_APP_ALREADY_ACTIVATED";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_APP_ALREADY_DEACTIVATED"] = 8] = "TELEGRAM_APP_ALREADY_DEACTIVATED";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_CHANNEL_DOES_NOT_EXISTS"] = 9] = "TELEGRAM_CHANNEL_DOES_NOT_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["TELEGRAM_CHANNELS_DOES_NOT_EXISTS"] = 10] = "TELEGRAM_CHANNELS_DOES_NOT_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["ACCOUNT_DOES_NOT_EXISTS"] = 11] = "ACCOUNT_DOES_NOT_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["FILES_ARE_NOT_LOADING_NOW"] = 12] = "FILES_ARE_NOT_LOADING_NOW";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["USER_DOES_NOT_EXISTS"] = 13] = "USER_DOES_NOT_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["USER_IS_NOT_PARTICIPANT"] = 14] = "USER_IS_NOT_PARTICIPANT";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["CHAT_ADMIN_REQUIRED"] = 15] = "CHAT_ADMIN_REQUIRED";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["MESSAGE_IS_NOT_EXISTS"] = 16] = "MESSAGE_IS_NOT_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["MESSAGE_IS_NOT_MODIFIED"] = 17] = "MESSAGE_IS_NOT_MODIFIED";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["CAN_NOT_CHANGE_ON_THIS_FILE"] = 18] = "CAN_NOT_CHANGE_ON_THIS_FILE";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["WRONG_FILE_URL"] = 19] = "WRONG_FILE_URL";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["POST_IS_NOT_EXISTS"] = 20] = "POST_IS_NOT_EXISTS";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["MESSAGE_ID_INVALID"] = 21] = "MESSAGE_ID_INVALID";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["MESSAGE_DELETE_FORBIDDEN"] = 22] = "MESSAGE_DELETE_FORBIDDEN";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["FILE_IS_TOO_BIG"] = 23] = "FILE_IS_TOO_BIG";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["CAN_NOT_GROUP_DIFFERENT_FILES"] = 24] = "CAN_NOT_GROUP_DIFFERENT_FILES";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["CAN_NOT_SEND_EMPTY_FILE"] = 25] = "CAN_NOT_SEND_EMPTY_FILE";
    TelegramAppServiceErrorCode[TelegramAppServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(TelegramAppServiceErrorCode || (exports.TelegramAppServiceErrorCode = TelegramAppServiceErrorCode = {}));
var GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType;
(function (GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType) {
    GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType[GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType["REGULAR"] = 0] = "REGULAR";
    GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType[GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType["SERVICE"] = 1] = "SERVICE";
    GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType[GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType || (exports.GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType = GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType = {}));
var ReactionEmoji_ReactionTypes;
(function (ReactionEmoji_ReactionTypes) {
    ReactionEmoji_ReactionTypes[ReactionEmoji_ReactionTypes["EMPTY"] = 0] = "EMPTY";
    ReactionEmoji_ReactionTypes[ReactionEmoji_ReactionTypes["STANDART"] = 1] = "STANDART";
    ReactionEmoji_ReactionTypes[ReactionEmoji_ReactionTypes["CUSTOM"] = 2] = "CUSTOM";
    ReactionEmoji_ReactionTypes[ReactionEmoji_ReactionTypes["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(ReactionEmoji_ReactionTypes || (exports.ReactionEmoji_ReactionTypes = ReactionEmoji_ReactionTypes = {}));
exports.TELEGRAM_PACKAGE_NAME = "telegram";
function TelegramAppServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createTelegramApp",
            "getTelegramAppById",
            "updateTelegramAppById",
            "deleteTelegramAppById",
            "getTelegramAppsByAccount",
            "getTelegramAppsCountByAccount",
            "sendCodeById",
            "verifyCodeById",
            "getAdminedPublicChannelsById",
            "sendMessageInChannelByAppId",
            "getMessageHistoryOfChannelByAppId",
            "deleteMessagesFromChannelByAppId",
            "editMessageInChannelByAppId",
            "updatePostById",
            "inviteToChannelByUsernames",
            "getChannelInfo",
            "getChannelParticipant",
            "checkFileLoadingProgress",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("TelegramAppService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("TelegramAppService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.TelegramAppServiceControllerMethods = TelegramAppServiceControllerMethods;
exports.TELEGRAM_APP_SERVICE_NAME = "TelegramAppService";
//# sourceMappingURL=app.pb.js.map