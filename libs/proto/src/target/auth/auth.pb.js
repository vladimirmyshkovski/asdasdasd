"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ORGANIZATION_SERVICE_NAME = exports.ACCOUNT_SERVICE_NAME = exports.AUTH_PACKAGE_NAME = exports.OrganizationServiceErrorCode = exports.AuthServiceErrorCode = exports.protobufPackage = void 0;
exports.AccountServiceControllerMethods = AccountServiceControllerMethods;
exports.OrganizationServiceControllerMethods = OrganizationServiceControllerMethods;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "auth";
var AuthServiceErrorCode;
(function (AuthServiceErrorCode) {
    AuthServiceErrorCode[AuthServiceErrorCode["INVALID_AUTH_TOKEN"] = 0] = "INVALID_AUTH_TOKEN";
    AuthServiceErrorCode[AuthServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(AuthServiceErrorCode || (exports.AuthServiceErrorCode = AuthServiceErrorCode = {}));
var OrganizationServiceErrorCode;
(function (OrganizationServiceErrorCode) {
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["INVALID_ARGUMENT"] = 0] = "INVALID_ARGUMENT";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["ORG_NOT_FOUND"] = 1] = "ORG_NOT_FOUND";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["PERMISSION_DENIED"] = 2] = "PERMISSION_DENIED";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["INTERNAL"] = 3] = "INTERNAL";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(OrganizationServiceErrorCode || (exports.OrganizationServiceErrorCode = OrganizationServiceErrorCode = {}));
exports.AUTH_PACKAGE_NAME = "auth";
function AccountServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["getCurrentAccount"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("AccountService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("AccountService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.ACCOUNT_SERVICE_NAME = "AccountService";
function OrganizationServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createOrganization",
            "getOrganization",
            "listOrganizations",
            "updateOrganization",
            "checkPermission",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("OrganizationService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("OrganizationService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.ORGANIZATION_SERVICE_NAME = "OrganizationService";
//# sourceMappingURL=auth.pb.js.map