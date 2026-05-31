"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_LEGACY_AUTH_SERVICE_NAME = exports.TelegramLegacyAuthServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode = exports.SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "telegram";
var SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode;
(function (SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode) {
    SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode[SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode["APP_DOES_NOT_EXIST"] = 0] = "APP_DOES_NOT_EXIST";
    SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode[SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode = exports.SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode || (exports.SendCodeByAppIdErrorResponse_SendCodeByAppIdErrorCode = {}));
var VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode;
(function (VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode) {
    VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode[VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode["APP_DOES_NOT_EXIST"] = 0] = "APP_DOES_NOT_EXIST";
    VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode[VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode["INVALID_CODE"] = 1] = "INVALID_CODE";
    VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode[VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode = exports.VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode || (exports.VerifyCodeByAppIdErrorResponse_VerifyCodeByAppIdErrorCode = {}));
exports.TELEGRAM_PACKAGE_NAME = "telegram";
function TelegramLegacyAuthServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["sendCodeByAppId", "verifyCodeByAppId"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("TelegramLegacyAuthService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("TelegramLegacyAuthService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.TelegramLegacyAuthServiceControllerMethods = TelegramLegacyAuthServiceControllerMethods;
exports.TELEGRAM_LEGACY_AUTH_SERVICE_NAME = "TelegramLegacyAuthService";
//# sourceMappingURL=legacyauth.pb.js.map