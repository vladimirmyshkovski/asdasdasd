"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_CHANNEL_SERVICE_NAME = exports.TelegramChannelServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.ReactionEmoji_ReactionTypes = exports.GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType = exports.TelegramChannelServiceErrorCode = exports.protobufPackage = void 0;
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
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["POST_IS_NOT_EXISTS"] = 9] = "POST_IS_NOT_EXISTS";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["CAN_NOT_ADD_FILE_WHILE_EDITING"] = 10] = "CAN_NOT_ADD_FILE_WHILE_EDITING";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["CAN_NOT_DELETE_FILE_WHILE_EDITING"] = 11] = "CAN_NOT_DELETE_FILE_WHILE_EDITING";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["MESSAGE_DOES_NOT_EXIST"] = 12] = "MESSAGE_DOES_NOT_EXIST";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["EMOJI_NOT_SUPPOTED"] = 13] = "EMOJI_NOT_SUPPOTED";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(TelegramChannelServiceErrorCode || (exports.TelegramChannelServiceErrorCode = TelegramChannelServiceErrorCode = {}));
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
            "getMessageHistoryOfChannelByAppId",
            "deleteMessagesFromChannelByAppId",
            "updatePostById",
            "deletePostById",
            "inviteToTelegramChannelByUsernames",
            "getChannelInfo",
            "getChannelParticipant",
            "sendReaction",
            "checkReaction",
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