"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AUTH_SERVICE_NAME = exports.AuthServiceControllerMethods = exports.AUTH_PACKAGE_NAME = exports.GetCurrentAccountErrorResponse_ErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "auth";
var GetCurrentAccountErrorResponse_ErrorCode;
(function (GetCurrentAccountErrorResponse_ErrorCode) {
    GetCurrentAccountErrorResponse_ErrorCode[GetCurrentAccountErrorResponse_ErrorCode["INVALID_AUTH_TOKEN"] = 0] = "INVALID_AUTH_TOKEN";
    GetCurrentAccountErrorResponse_ErrorCode[GetCurrentAccountErrorResponse_ErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(GetCurrentAccountErrorResponse_ErrorCode || (exports.GetCurrentAccountErrorResponse_ErrorCode = GetCurrentAccountErrorResponse_ErrorCode = {}));
exports.AUTH_PACKAGE_NAME = "auth";
function AuthServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["getCurrentAccount"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("AuthService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("AuthService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.AuthServiceControllerMethods = AuthServiceControllerMethods;
exports.AUTH_SERVICE_NAME = "AuthService";
//# sourceMappingURL=auth.pb.js.map