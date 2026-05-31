"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_BOT_SERVICE_NAME = exports.TelegramBotServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.HandleWebhookByBotIdErrorResponse_ErrorCode = exports.GetTelegramBotsCountByAccountErrorResponse_ErrorCode = exports.GetTelegramBotByIdErrorCode = exports.GetTelegramBotsByAccountErrorCode = exports.CreateTelegramBotErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "telegram";
var CreateTelegramBotErrorCode;
(function (CreateTelegramBotErrorCode) {
    CreateTelegramBotErrorCode[CreateTelegramBotErrorCode["TELEGRAM_BOT_ALREADY_EXISTS"] = 0] = "TELEGRAM_BOT_ALREADY_EXISTS";
    CreateTelegramBotErrorCode[CreateTelegramBotErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CreateTelegramBotErrorCode = exports.CreateTelegramBotErrorCode || (exports.CreateTelegramBotErrorCode = {}));
var GetTelegramBotsByAccountErrorCode;
(function (GetTelegramBotsByAccountErrorCode) {
    GetTelegramBotsByAccountErrorCode[GetTelegramBotsByAccountErrorCode["BOTS_ACCOUNT_DOES_NOT_EXIST"] = 0] = "BOTS_ACCOUNT_DOES_NOT_EXIST";
    GetTelegramBotsByAccountErrorCode[GetTelegramBotsByAccountErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramBotsByAccountErrorCode = exports.GetTelegramBotsByAccountErrorCode || (exports.GetTelegramBotsByAccountErrorCode = {}));
var GetTelegramBotByIdErrorCode;
(function (GetTelegramBotByIdErrorCode) {
    GetTelegramBotByIdErrorCode[GetTelegramBotByIdErrorCode["BOT_ACCOUNT_DOES_NOT_EXIST"] = 0] = "BOT_ACCOUNT_DOES_NOT_EXIST";
    GetTelegramBotByIdErrorCode[GetTelegramBotByIdErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramBotByIdErrorCode = exports.GetTelegramBotByIdErrorCode || (exports.GetTelegramBotByIdErrorCode = {}));
var GetTelegramBotsCountByAccountErrorResponse_ErrorCode;
(function (GetTelegramBotsCountByAccountErrorResponse_ErrorCode) {
    GetTelegramBotsCountByAccountErrorResponse_ErrorCode[GetTelegramBotsCountByAccountErrorResponse_ErrorCode["ACCOUNT_DOES_NOT_EXIST"] = 0] = "ACCOUNT_DOES_NOT_EXIST";
    GetTelegramBotsCountByAccountErrorResponse_ErrorCode[GetTelegramBotsCountByAccountErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramBotsCountByAccountErrorResponse_ErrorCode = exports.GetTelegramBotsCountByAccountErrorResponse_ErrorCode || (exports.GetTelegramBotsCountByAccountErrorResponse_ErrorCode = {}));
var HandleWebhookByBotIdErrorResponse_ErrorCode;
(function (HandleWebhookByBotIdErrorResponse_ErrorCode) {
    HandleWebhookByBotIdErrorResponse_ErrorCode[HandleWebhookByBotIdErrorResponse_ErrorCode["BOT_DOES_NOTXIST"] = 0] = "BOT_DOES_NOTXIST";
    HandleWebhookByBotIdErrorResponse_ErrorCode[HandleWebhookByBotIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(HandleWebhookByBotIdErrorResponse_ErrorCode = exports.HandleWebhookByBotIdErrorResponse_ErrorCode || (exports.HandleWebhookByBotIdErrorResponse_ErrorCode = {}));
exports.TELEGRAM_PACKAGE_NAME = "telegram";
function TelegramBotServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createTelegramBot",
            "getTelegramBotsByAccount",
            "getTelegramBotsCountByAccount",
            "getTelegramBotById",
            "handleWebhookByBotId",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("TelegramBotService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("TelegramBotService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.TelegramBotServiceControllerMethods = TelegramBotServiceControllerMethods;
exports.TELEGRAM_BOT_SERVICE_NAME = "TelegramBotService";
//# sourceMappingURL=bot.pb.js.map