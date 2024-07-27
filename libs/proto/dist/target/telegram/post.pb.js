"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TELEGRAM_POST_SERVICE_NAME = exports.TelegramPostServiceControllerMethods = exports.TELEGRAM_PACKAGE_NAME = exports.UpdateTelegramPostByIdErrorResponse_ErrorCode = exports.GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode = exports.GetTelegramPostByIdErrorResponse_ErrorCode = exports.CreateTelegramPostErrorResponse_ErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "telegram";
var CreateTelegramPostErrorResponse_ErrorCode;
(function (CreateTelegramPostErrorResponse_ErrorCode) {
    CreateTelegramPostErrorResponse_ErrorCode[CreateTelegramPostErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 0] = "CHANNEL_DOES_NOT_EXIST";
    CreateTelegramPostErrorResponse_ErrorCode[CreateTelegramPostErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CreateTelegramPostErrorResponse_ErrorCode || (exports.CreateTelegramPostErrorResponse_ErrorCode = CreateTelegramPostErrorResponse_ErrorCode = {}));
var GetTelegramPostByIdErrorResponse_ErrorCode;
(function (GetTelegramPostByIdErrorResponse_ErrorCode) {
    GetTelegramPostByIdErrorResponse_ErrorCode[GetTelegramPostByIdErrorResponse_ErrorCode["POST_DOES_NOT_EXIST"] = 0] = "POST_DOES_NOT_EXIST";
    GetTelegramPostByIdErrorResponse_ErrorCode[GetTelegramPostByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramPostByIdErrorResponse_ErrorCode || (exports.GetTelegramPostByIdErrorResponse_ErrorCode = GetTelegramPostByIdErrorResponse_ErrorCode = {}));
var GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode;
(function (GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode) {
    GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode[GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode["POST_DOES_NOT_EXIST"] = 0] = "POST_DOES_NOT_EXIST";
    GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode[GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode || (exports.GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode = GetTelegramPostsCountByChannelIdErrorResponse_ErrorCode = {}));
var UpdateTelegramPostByIdErrorResponse_ErrorCode;
(function (UpdateTelegramPostByIdErrorResponse_ErrorCode) {
    UpdateTelegramPostByIdErrorResponse_ErrorCode[UpdateTelegramPostByIdErrorResponse_ErrorCode["POST_DOES_NOT_EXIST"] = 0] = "POST_DOES_NOT_EXIST";
    UpdateTelegramPostByIdErrorResponse_ErrorCode[UpdateTelegramPostByIdErrorResponse_ErrorCode["CHANNEL_DOES_NOT_EXIST"] = 1] = "CHANNEL_DOES_NOT_EXIST";
    UpdateTelegramPostByIdErrorResponse_ErrorCode[UpdateTelegramPostByIdErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(UpdateTelegramPostByIdErrorResponse_ErrorCode || (exports.UpdateTelegramPostByIdErrorResponse_ErrorCode = UpdateTelegramPostByIdErrorResponse_ErrorCode = {}));
exports.TELEGRAM_PACKAGE_NAME = "telegram";
function TelegramPostServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createTelegramPost",
            "getTelegramPostById",
            "getTelegramPostsCountByChannelId",
            "updateTelegramPostById",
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