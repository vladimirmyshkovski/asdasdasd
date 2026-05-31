"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_CHANNEL_SERVICE_NAME = exports.TelegramChannelServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.ReactionEmoji_ReactionTypes = exports.MessageOfChannel_MessageType = exports.EmoticonEnum = exports.TelegramChannelServiceErrorCode = exports.protobufPackage = void 0;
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
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["CHANNEL_PRIVATE"] = 14] = "CHANNEL_PRIVATE";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["CHANNEL_INVALID"] = 15] = "CHANNEL_INVALID";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["CHANNELS_TOO_MUCH"] = 16] = "CHANNELS_TOO_MUCH";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["USER_ALREADY_PARTICIPANT"] = 17] = "USER_ALREADY_PARTICIPANT";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["USER_CHANNELS_TOO_MUCH"] = 18] = "USER_CHANNELS_TOO_MUCH";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["USER_CREATOR"] = 19] = "USER_CREATOR";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["USER_NOT_PARTICIPANT"] = 20] = "USER_NOT_PARTICIPANT";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["MESSAGE_NOT_HAS_FILE"] = 21] = "MESSAGE_NOT_HAS_FILE";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["CHANNEL_NOT_HAS_PHOTO"] = 22] = "CHANNEL_NOT_HAS_PHOTO";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["IS_NOT_GROUP"] = 23] = "IS_NOT_GROUP";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["NEED_MESSAGE_ID"] = 24] = "NEED_MESSAGE_ID";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["IS_SERVICE_MESSAGE"] = 25] = "IS_SERVICE_MESSAGE";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["PHOTO_NOT_HAS_PROGRESSIVE_FORMAT"] = 26] = "PHOTO_NOT_HAS_PROGRESSIVE_FORMAT";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["USERNAME_OCCUPIED"] = 27] = "USERNAME_OCCUPIED";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["USERNAME_INVALID"] = 28] = "USERNAME_INVALID";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["USERNAME_PURCHASE_AVAILABLE"] = 29] = "USERNAME_PURCHASE_AVAILABLE";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["NO_PINNED_MESSAGE"] = 30] = "NO_PINNED_MESSAGE";
    TelegramChannelServiceErrorCode[TelegramChannelServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(TelegramChannelServiceErrorCode = exports.TelegramChannelServiceErrorCode || (exports.TelegramChannelServiceErrorCode = {}));
var EmoticonEnum;
(function (EmoticonEnum) {
    EmoticonEnum[EmoticonEnum["THUMB_UP"] = 0] = "THUMB_UP";
    EmoticonEnum[EmoticonEnum["HEART"] = 1] = "HEART";
    EmoticonEnum[EmoticonEnum["FIRE"] = 2] = "FIRE";
    EmoticonEnum[EmoticonEnum["DOVE"] = 3] = "DOVE";
    EmoticonEnum[EmoticonEnum["SALUTING_FACE"] = 4] = "SALUTING_FACE";
    EmoticonEnum[EmoticonEnum["OK_HAND"] = 5] = "OK_HAND";
    EmoticonEnum[EmoticonEnum["HUNDER_POINTS"] = 6] = "HUNDER_POINTS";
    EmoticonEnum[EmoticonEnum["SHIT"] = 7] = "SHIT";
    EmoticonEnum[EmoticonEnum["CRYING_FACE"] = 8] = "CRYING_FACE";
    EmoticonEnum[EmoticonEnum["ROFL"] = 9] = "ROFL";
    EmoticonEnum[EmoticonEnum["CLOWN"] = 10] = "CLOWN";
    EmoticonEnum[EmoticonEnum["CHAMPAGNE"] = 11] = "CHAMPAGNE";
    EmoticonEnum[EmoticonEnum["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(EmoticonEnum = exports.EmoticonEnum || (exports.EmoticonEnum = {}));
var MessageOfChannel_MessageType;
(function (MessageOfChannel_MessageType) {
    MessageOfChannel_MessageType[MessageOfChannel_MessageType["REGULAR"] = 0] = "REGULAR";
    MessageOfChannel_MessageType[MessageOfChannel_MessageType["SERVICE"] = 1] = "SERVICE";
    MessageOfChannel_MessageType[MessageOfChannel_MessageType["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(MessageOfChannel_MessageType = exports.MessageOfChannel_MessageType || (exports.MessageOfChannel_MessageType = {}));
var ReactionEmoji_ReactionTypes;
(function (ReactionEmoji_ReactionTypes) {
    ReactionEmoji_ReactionTypes[ReactionEmoji_ReactionTypes["EMPTY"] = 0] = "EMPTY";
    ReactionEmoji_ReactionTypes[ReactionEmoji_ReactionTypes["STANDART"] = 1] = "STANDART";
    ReactionEmoji_ReactionTypes[ReactionEmoji_ReactionTypes["CUSTOM"] = 2] = "CUSTOM";
    ReactionEmoji_ReactionTypes[ReactionEmoji_ReactionTypes["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(ReactionEmoji_ReactionTypes = exports.ReactionEmoji_ReactionTypes || (exports.ReactionEmoji_ReactionTypes = {}));
exports.TELEGRAM_PACKAGE_NAME = "telegram";
function TelegramChannelServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "setAdminedPublicChannels",
            "getTelegramChannelsByAccount",
            "getTelegramChannelsCountByAccount",
            "getTelegramChannelsByAppId",
            "getTelegramChannelById",
            "updateTelegramChannelById",
            "deleteTelegramChannelById",
            "getAdminedPublicChannelsById",
            "sendMessageInChannelByChannelId",
            "getMessageHistoryOfChannelByChannelId",
            "getMessageHistoryOfChannelByChannelUsername",
            "deleteMessagesFromChannelByAppId",
            "updatePostById",
            "deletePostById",
            "inviteToTelegramChannelByUsernames",
            "getChannelInfo",
            "getChannelParticipant",
            "readMessages",
            "sendReaction",
            "getEmojisList",
            "cancelReaction",
            "checkReaction",
            "joinChannel",
            "leaveChannel",
            "forwardMessages",
            "downloadFileFromMessage",
            "downloadChannelPhotoById",
            "editChannelPhotoById",
            "getContentFromTgMessagesById",
            "createTelegramChannel",
            "pinMessage",
            "unpinMessage",
            "getPinnedMessage",
            "getAllPinnedMessages",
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