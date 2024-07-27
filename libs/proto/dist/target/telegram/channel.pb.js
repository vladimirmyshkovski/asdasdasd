"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_CHANNEL_SERVICE_NAME = exports.TelegramChannelServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.UpdateTelegramChannelByIdErrorResponse_ErrorCode = exports.GetTelegramChannelByIdErrorResponse_ErrorCode = exports.GetTelegramChannelsByAppIdErrorResponse_ErrorCode = exports.GetTelegramChannelsByAccountErrorResponse_ErrorCode = exports.GetTelegramChannelsCountByAccountErrorResponse_ErrorCode = exports.CreateTelegramChannelsErrorResponse_ErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "telegram";
var CreateTelegramChannelsErrorResponse_ErrorCode;
(function (CreateTelegramChannelsErrorResponse_ErrorCode) {
    CreateTelegramChannelsErrorResponse_ErrorCode[CreateTelegramChannelsErrorResponse_ErrorCode["ALREADY_EXISTS"] = 0] = "ALREADY_EXISTS";
    CreateTelegramChannelsErrorResponse_ErrorCode[CreateTelegramChannelsErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CreateTelegramChannelsErrorResponse_ErrorCode || (exports.CreateTelegramChannelsErrorResponse_ErrorCode = CreateTelegramChannelsErrorResponse_ErrorCode = {}));
var GetTelegramChannelsCountByAccountErrorResponse_ErrorCode;
(function (GetTelegramChannelsCountByAccountErrorResponse_ErrorCode) {
    GetTelegramChannelsCountByAccountErrorResponse_ErrorCode[GetTelegramChannelsCountByAccountErrorResponse_ErrorCode["ACCOUNT_DOES_NOT_EXIST"] = 0] = "ACCOUNT_DOES_NOT_EXIST";
    GetTelegramChannelsCountByAccountErrorResponse_ErrorCode[GetTelegramChannelsCountByAccountErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramChannelsCountByAccountErrorResponse_ErrorCode || (exports.GetTelegramChannelsCountByAccountErrorResponse_ErrorCode = GetTelegramChannelsCountByAccountErrorResponse_ErrorCode = {}));
var GetTelegramChannelsByAccountErrorResponse_ErrorCode;
(function (GetTelegramChannelsByAccountErrorResponse_ErrorCode) {
    GetTelegramChannelsByAccountErrorResponse_ErrorCode[GetTelegramChannelsByAccountErrorResponse_ErrorCode["ACCOUNT_DOES_NOT_EXIST"] = 0] = "ACCOUNT_DOES_NOT_EXIST";
    GetTelegramChannelsByAccountErrorResponse_ErrorCode[GetTelegramChannelsByAccountErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramChannelsByAccountErrorResponse_ErrorCode || (exports.GetTelegramChannelsByAccountErrorResponse_ErrorCode = GetTelegramChannelsByAccountErrorResponse_ErrorCode = {}));
var GetTelegramChannelsByAppIdErrorResponse_ErrorCode;
(function (GetTelegramChannelsByAppIdErrorResponse_ErrorCode) {
    GetTelegramChannelsByAppIdErrorResponse_ErrorCode[GetTelegramChannelsByAppIdErrorResponse_ErrorCode["APP_DOES_NOT_EXIST"] = 0] = "APP_DOES_NOT_EXIST";
    GetTelegramChannelsByAppIdErrorResponse_ErrorCode[GetTelegramChannelsByAppIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramChannelsByAppIdErrorResponse_ErrorCode || (exports.GetTelegramChannelsByAppIdErrorResponse_ErrorCode = GetTelegramChannelsByAppIdErrorResponse_ErrorCode = {}));
var GetTelegramChannelByIdErrorResponse_ErrorCode;
(function (GetTelegramChannelByIdErrorResponse_ErrorCode) {
    GetTelegramChannelByIdErrorResponse_ErrorCode[GetTelegramChannelByIdErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 0] = "CHANNEL_DOES_NOT_EXIST";
    GetTelegramChannelByIdErrorResponse_ErrorCode[GetTelegramChannelByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramChannelByIdErrorResponse_ErrorCode || (exports.GetTelegramChannelByIdErrorResponse_ErrorCode = GetTelegramChannelByIdErrorResponse_ErrorCode = {}));
var UpdateTelegramChannelByIdErrorResponse_ErrorCode;
(function (UpdateTelegramChannelByIdErrorResponse_ErrorCode) {
    UpdateTelegramChannelByIdErrorResponse_ErrorCode[UpdateTelegramChannelByIdErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 0] = "CHANNEL_DOES_NOT_EXIST";
    UpdateTelegramChannelByIdErrorResponse_ErrorCode[UpdateTelegramChannelByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(UpdateTelegramChannelByIdErrorResponse_ErrorCode || (exports.UpdateTelegramChannelByIdErrorResponse_ErrorCode = UpdateTelegramChannelByIdErrorResponse_ErrorCode = {}));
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