"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_APP_SERVICE_NAME = exports.TelegramAppServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.CheckFileLoadingProgressErrorResponse_ErrorCode = exports.GetChannelParticipantErrorResponse_ErrorCode = exports.GetChannelInfoErrorResponse_ErrorCode = exports.InviteToChannelByUsernamesErrorResponse_ErrorCode = exports.EditMessageInChannelByAppIdErrorResponse_ErrorCode = exports.DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode = exports.ReactionEmoji_ReactionTypes = exports.GetMessageHistoryOfChannelByAppIdSuccessResponse_MessageType = exports.GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode = exports.SendMessageInChannelByAppIdErrorResponse_ErrorCode = exports.GetAdminedPublicChannelsByIdErrorResponse_ErrorCode = exports.VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode = exports.SendCodeByIdErrorResponse_SendCodeByIdErrorCode = exports.GetTelegramAppsCountByAccountErrorResponse_ErrorCode = exports.GetTelegramAppsByAccountErrorResponse_ErrorCode = exports.UpdateTelegramAppByIdErrorResponse_ErrorCode = exports.GetTelegramAppByIdErrorResponse_ErrorCode = exports.CreateTelegramAppErrorResponse_ErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "telegram";
var CreateTelegramAppErrorResponse_ErrorCode;
(function (CreateTelegramAppErrorResponse_ErrorCode) {
    CreateTelegramAppErrorResponse_ErrorCode[CreateTelegramAppErrorResponse_ErrorCode["TELEGRAM_APP_ALREADY_EXISTS"] = 0] = "TELEGRAM_APP_ALREADY_EXISTS";
    CreateTelegramAppErrorResponse_ErrorCode[CreateTelegramAppErrorResponse_ErrorCode["TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS"] = 1] = "TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS";
    CreateTelegramAppErrorResponse_ErrorCode[CreateTelegramAppErrorResponse_ErrorCode["TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS"] = 3] = "TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS";
    CreateTelegramAppErrorResponse_ErrorCode[CreateTelegramAppErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CreateTelegramAppErrorResponse_ErrorCode || (exports.CreateTelegramAppErrorResponse_ErrorCode = CreateTelegramAppErrorResponse_ErrorCode = {}));
var GetTelegramAppByIdErrorResponse_ErrorCode;
(function (GetTelegramAppByIdErrorResponse_ErrorCode) {
    GetTelegramAppByIdErrorResponse_ErrorCode[GetTelegramAppByIdErrorResponse_ErrorCode["APP_DOES_NOT_EXIST"] = 0] = "APP_DOES_NOT_EXIST";
    GetTelegramAppByIdErrorResponse_ErrorCode[GetTelegramAppByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramAppByIdErrorResponse_ErrorCode || (exports.GetTelegramAppByIdErrorResponse_ErrorCode = GetTelegramAppByIdErrorResponse_ErrorCode = {}));
var UpdateTelegramAppByIdErrorResponse_ErrorCode;
(function (UpdateTelegramAppByIdErrorResponse_ErrorCode) {
    UpdateTelegramAppByIdErrorResponse_ErrorCode[UpdateTelegramAppByIdErrorResponse_ErrorCode["APP_NOT_EXIST"] = 0] = "APP_NOT_EXIST";
    UpdateTelegramAppByIdErrorResponse_ErrorCode[UpdateTelegramAppByIdErrorResponse_ErrorCode["INVALID_APP_SESSION"] = 1] = "INVALID_APP_SESSION";
    UpdateTelegramAppByIdErrorResponse_ErrorCode[UpdateTelegramAppByIdErrorResponse_ErrorCode["INVALID_APP_PASSWORD"] = 2] = "INVALID_APP_PASSWORD";
    UpdateTelegramAppByIdErrorResponse_ErrorCode[UpdateTelegramAppByIdErrorResponse_ErrorCode["ALREADY_ACTIVATED"] = 3] = "ALREADY_ACTIVATED";
    UpdateTelegramAppByIdErrorResponse_ErrorCode[UpdateTelegramAppByIdErrorResponse_ErrorCode["ALREADY_DEACTIVATED"] = 4] = "ALREADY_DEACTIVATED";
    UpdateTelegramAppByIdErrorResponse_ErrorCode[UpdateTelegramAppByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(UpdateTelegramAppByIdErrorResponse_ErrorCode || (exports.UpdateTelegramAppByIdErrorResponse_ErrorCode = UpdateTelegramAppByIdErrorResponse_ErrorCode = {}));
var GetTelegramAppsByAccountErrorResponse_ErrorCode;
(function (GetTelegramAppsByAccountErrorResponse_ErrorCode) {
    GetTelegramAppsByAccountErrorResponse_ErrorCode[GetTelegramAppsByAccountErrorResponse_ErrorCode["ACCOUNT_DOES_NOT_EXIST"] = 0] = "ACCOUNT_DOES_NOT_EXIST";
    GetTelegramAppsByAccountErrorResponse_ErrorCode[GetTelegramAppsByAccountErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramAppsByAccountErrorResponse_ErrorCode || (exports.GetTelegramAppsByAccountErrorResponse_ErrorCode = GetTelegramAppsByAccountErrorResponse_ErrorCode = {}));
var GetTelegramAppsCountByAccountErrorResponse_ErrorCode;
(function (GetTelegramAppsCountByAccountErrorResponse_ErrorCode) {
    GetTelegramAppsCountByAccountErrorResponse_ErrorCode[GetTelegramAppsCountByAccountErrorResponse_ErrorCode["ACCOUNT_DOES_NOT_EXIST"] = 0] = "ACCOUNT_DOES_NOT_EXIST";
    GetTelegramAppsCountByAccountErrorResponse_ErrorCode[GetTelegramAppsCountByAccountErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramAppsCountByAccountErrorResponse_ErrorCode || (exports.GetTelegramAppsCountByAccountErrorResponse_ErrorCode = GetTelegramAppsCountByAccountErrorResponse_ErrorCode = {}));
var SendCodeByIdErrorResponse_SendCodeByIdErrorCode;
(function (SendCodeByIdErrorResponse_SendCodeByIdErrorCode) {
    SendCodeByIdErrorResponse_SendCodeByIdErrorCode[SendCodeByIdErrorResponse_SendCodeByIdErrorCode["APP_DOES_NOT_EXIST"] = 0] = "APP_DOES_NOT_EXIST";
    SendCodeByIdErrorResponse_SendCodeByIdErrorCode[SendCodeByIdErrorResponse_SendCodeByIdErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(SendCodeByIdErrorResponse_SendCodeByIdErrorCode || (exports.SendCodeByIdErrorResponse_SendCodeByIdErrorCode = SendCodeByIdErrorResponse_SendCodeByIdErrorCode = {}));
var VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode;
(function (VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode) {
    VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode[VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode["APP_DOES_NOT_EXIST"] = 0] = "APP_DOES_NOT_EXIST";
    VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode[VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode["INVALID_CODE"] = 1] = "INVALID_CODE";
    VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode[VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode || (exports.VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode = VerifyCodeByIdErrorResponse_VerifyCodeByIdErrorCode = {}));
var GetAdminedPublicChannelsByIdErrorResponse_ErrorCode;
(function (GetAdminedPublicChannelsByIdErrorResponse_ErrorCode) {
    GetAdminedPublicChannelsByIdErrorResponse_ErrorCode[GetAdminedPublicChannelsByIdErrorResponse_ErrorCode["CHANNELS_NOT_EXISTS"] = 0] = "CHANNELS_NOT_EXISTS";
    GetAdminedPublicChannelsByIdErrorResponse_ErrorCode[GetAdminedPublicChannelsByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetAdminedPublicChannelsByIdErrorResponse_ErrorCode || (exports.GetAdminedPublicChannelsByIdErrorResponse_ErrorCode = GetAdminedPublicChannelsByIdErrorResponse_ErrorCode = {}));
var SendMessageInChannelByAppIdErrorResponse_ErrorCode;
(function (SendMessageInChannelByAppIdErrorResponse_ErrorCode) {
    SendMessageInChannelByAppIdErrorResponse_ErrorCode[SendMessageInChannelByAppIdErrorResponse_ErrorCode["TELEGRAM_APP_IS_NOT_EXISTS"] = 0] = "TELEGRAM_APP_IS_NOT_EXISTS";
    SendMessageInChannelByAppIdErrorResponse_ErrorCode[SendMessageInChannelByAppIdErrorResponse_ErrorCode["TELEGRAM_CHANNEL_IS_NOT_EXISTS"] = 1] = "TELEGRAM_CHANNEL_IS_NOT_EXISTS";
    SendMessageInChannelByAppIdErrorResponse_ErrorCode[SendMessageInChannelByAppIdErrorResponse_ErrorCode["FILE_IS_TOO_BIG"] = 2] = "FILE_IS_TOO_BIG";
    SendMessageInChannelByAppIdErrorResponse_ErrorCode[SendMessageInChannelByAppIdErrorResponse_ErrorCode["CAN_NOT_GROUP_DIFFERENT_FILES"] = 3] = "CAN_NOT_GROUP_DIFFERENT_FILES";
    SendMessageInChannelByAppIdErrorResponse_ErrorCode[SendMessageInChannelByAppIdErrorResponse_ErrorCode["WRONG_FILE_URL"] = 4] = "WRONG_FILE_URL";
    SendMessageInChannelByAppIdErrorResponse_ErrorCode[SendMessageInChannelByAppIdErrorResponse_ErrorCode["CAN_NOT_SEND_EMPTY_FILE"] = 5] = "CAN_NOT_SEND_EMPTY_FILE";
    SendMessageInChannelByAppIdErrorResponse_ErrorCode[SendMessageInChannelByAppIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(SendMessageInChannelByAppIdErrorResponse_ErrorCode || (exports.SendMessageInChannelByAppIdErrorResponse_ErrorCode = SendMessageInChannelByAppIdErrorResponse_ErrorCode = {}));
var GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode;
(function (GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode) {
    GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode[GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode["TELEGRAM_APP_IS_NOT_EXISTS"] = 0] = "TELEGRAM_APP_IS_NOT_EXISTS";
    GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode[GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode["TELEGRAM_CHANNEL_IS_NOT_EXISTS"] = 1] = "TELEGRAM_CHANNEL_IS_NOT_EXISTS";
    GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode[GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode || (exports.GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode = GetMessageHistoryOfChannelByAppIdErrorResponse_ErrorCode = {}));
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
var DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode;
(function (DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode) {
    DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode[DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode["TELEGRAM_APP_IS_NOT_EXISTS"] = 0] = "TELEGRAM_APP_IS_NOT_EXISTS";
    DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode[DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode["TELEGRAM_CHANNEL_IS_NOT_EXISTS"] = 1] = "TELEGRAM_CHANNEL_IS_NOT_EXISTS";
    DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode[DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode["MESSAGE_ID_INVALID"] = 2] = "MESSAGE_ID_INVALID";
    DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode[DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode["MESSAGE_DELETE_FORBIDDEN"] = 3] = "MESSAGE_DELETE_FORBIDDEN";
    DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode[DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode || (exports.DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode = DeleteMessagesFromChannelByAppIdErrorResponse_ErrorCode = {}));
var EditMessageInChannelByAppIdErrorResponse_ErrorCode;
(function (EditMessageInChannelByAppIdErrorResponse_ErrorCode) {
    EditMessageInChannelByAppIdErrorResponse_ErrorCode[EditMessageInChannelByAppIdErrorResponse_ErrorCode["TELEGRAM_APP_IS_NOT_EXISTS"] = 0] = "TELEGRAM_APP_IS_NOT_EXISTS";
    EditMessageInChannelByAppIdErrorResponse_ErrorCode[EditMessageInChannelByAppIdErrorResponse_ErrorCode["TELEGRAM_CHANNEL_IS_NOT_EXISTS"] = 1] = "TELEGRAM_CHANNEL_IS_NOT_EXISTS";
    EditMessageInChannelByAppIdErrorResponse_ErrorCode[EditMessageInChannelByAppIdErrorResponse_ErrorCode["MESSAGE_IS_NOT_EXISTS"] = 2] = "MESSAGE_IS_NOT_EXISTS";
    EditMessageInChannelByAppIdErrorResponse_ErrorCode[EditMessageInChannelByAppIdErrorResponse_ErrorCode["MESSAGE_IS_NOT_MODIFIED"] = 3] = "MESSAGE_IS_NOT_MODIFIED";
    EditMessageInChannelByAppIdErrorResponse_ErrorCode[EditMessageInChannelByAppIdErrorResponse_ErrorCode["CAN_NOT_CHANGE_ON_THIS_FILE"] = 4] = "CAN_NOT_CHANGE_ON_THIS_FILE";
    EditMessageInChannelByAppIdErrorResponse_ErrorCode[EditMessageInChannelByAppIdErrorResponse_ErrorCode["WRONG_FILE_URL"] = 5] = "WRONG_FILE_URL";
    EditMessageInChannelByAppIdErrorResponse_ErrorCode[EditMessageInChannelByAppIdErrorResponse_ErrorCode["POST_IS_NOT_EXISTS"] = 6] = "POST_IS_NOT_EXISTS";
    EditMessageInChannelByAppIdErrorResponse_ErrorCode[EditMessageInChannelByAppIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(EditMessageInChannelByAppIdErrorResponse_ErrorCode || (exports.EditMessageInChannelByAppIdErrorResponse_ErrorCode = EditMessageInChannelByAppIdErrorResponse_ErrorCode = {}));
var InviteToChannelByUsernamesErrorResponse_ErrorCode;
(function (InviteToChannelByUsernamesErrorResponse_ErrorCode) {
    InviteToChannelByUsernamesErrorResponse_ErrorCode[InviteToChannelByUsernamesErrorResponse_ErrorCode["TELEGRAM_APP_IS_NOT_EXISTS"] = 0] = "TELEGRAM_APP_IS_NOT_EXISTS";
    InviteToChannelByUsernamesErrorResponse_ErrorCode[InviteToChannelByUsernamesErrorResponse_ErrorCode["TELEGRAM_CHANNEL_IS_NOT_EXISTS"] = 1] = "TELEGRAM_CHANNEL_IS_NOT_EXISTS";
    InviteToChannelByUsernamesErrorResponse_ErrorCode[InviteToChannelByUsernamesErrorResponse_ErrorCode["USER_IS_NOT_EXISTS"] = 2] = "USER_IS_NOT_EXISTS";
    InviteToChannelByUsernamesErrorResponse_ErrorCode[InviteToChannelByUsernamesErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(InviteToChannelByUsernamesErrorResponse_ErrorCode || (exports.InviteToChannelByUsernamesErrorResponse_ErrorCode = InviteToChannelByUsernamesErrorResponse_ErrorCode = {}));
var GetChannelInfoErrorResponse_ErrorCode;
(function (GetChannelInfoErrorResponse_ErrorCode) {
    GetChannelInfoErrorResponse_ErrorCode[GetChannelInfoErrorResponse_ErrorCode["TELEGRAM_APP_IS_NOT_EXISTS"] = 0] = "TELEGRAM_APP_IS_NOT_EXISTS";
    GetChannelInfoErrorResponse_ErrorCode[GetChannelInfoErrorResponse_ErrorCode["TELEGRAM_CHANNEL_IS_NOT_EXISTS"] = 1] = "TELEGRAM_CHANNEL_IS_NOT_EXISTS";
    GetChannelInfoErrorResponse_ErrorCode[GetChannelInfoErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetChannelInfoErrorResponse_ErrorCode || (exports.GetChannelInfoErrorResponse_ErrorCode = GetChannelInfoErrorResponse_ErrorCode = {}));
var GetChannelParticipantErrorResponse_ErrorCode;
(function (GetChannelParticipantErrorResponse_ErrorCode) {
    GetChannelParticipantErrorResponse_ErrorCode[GetChannelParticipantErrorResponse_ErrorCode["TELEGRAM_APP_IS_NOT_EXISTS"] = 0] = "TELEGRAM_APP_IS_NOT_EXISTS";
    GetChannelParticipantErrorResponse_ErrorCode[GetChannelParticipantErrorResponse_ErrorCode["TELEGRAM_CHANNEL_IS_NOT_EXISTS"] = 1] = "TELEGRAM_CHANNEL_IS_NOT_EXISTS";
    GetChannelParticipantErrorResponse_ErrorCode[GetChannelParticipantErrorResponse_ErrorCode["USER_IS_NOT_EXISTS"] = 2] = "USER_IS_NOT_EXISTS";
    GetChannelParticipantErrorResponse_ErrorCode[GetChannelParticipantErrorResponse_ErrorCode["USER_IS_NOT_PARTICIPANT"] = 3] = "USER_IS_NOT_PARTICIPANT";
    GetChannelParticipantErrorResponse_ErrorCode[GetChannelParticipantErrorResponse_ErrorCode["CHAT_ADMIN_REQUIRED"] = 4] = "CHAT_ADMIN_REQUIRED";
    GetChannelParticipantErrorResponse_ErrorCode[GetChannelParticipantErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetChannelParticipantErrorResponse_ErrorCode || (exports.GetChannelParticipantErrorResponse_ErrorCode = GetChannelParticipantErrorResponse_ErrorCode = {}));
var CheckFileLoadingProgressErrorResponse_ErrorCode;
(function (CheckFileLoadingProgressErrorResponse_ErrorCode) {
    CheckFileLoadingProgressErrorResponse_ErrorCode[CheckFileLoadingProgressErrorResponse_ErrorCode["FILES_ARE_NOT_LOADING_NOW"] = 0] = "FILES_ARE_NOT_LOADING_NOW";
    CheckFileLoadingProgressErrorResponse_ErrorCode[CheckFileLoadingProgressErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CheckFileLoadingProgressErrorResponse_ErrorCode || (exports.CheckFileLoadingProgressErrorResponse_ErrorCode = CheckFileLoadingProgressErrorResponse_ErrorCode = {}));
exports.TELEGRAM_PACKAGE_NAME = "telegram";
function TelegramAppServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createTelegramApp",
            "getTelegramAppById",
            "updateTelegramAppById",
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