"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AUTH_SERVICE_NAME = exports.AuthServiceControllerMethods = exports.AUTH_PACKAGE_NAME = exports.AuthServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "auth";
var AuthServiceErrorCode;
(function (AuthServiceErrorCode) {
    AuthServiceErrorCode[AuthServiceErrorCode["INVALID_AUTH_TOKEN"] = 0] = "INVALID_AUTH_TOKEN";
    AuthServiceErrorCode[AuthServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(AuthServiceErrorCode = exports.AuthServiceErrorCode || (exports.AuthServiceErrorCode = {}));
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