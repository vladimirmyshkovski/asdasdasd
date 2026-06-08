"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INVITATION_SERVICE_NAME = exports.CUSTOM_ROLE_SERVICE_NAME = exports.MEMBER_SERVICE_NAME = exports.TEAM_SERVICE_NAME = exports.ORGANIZATION_SERVICE_NAME = exports.ACCOUNT_SERVICE_NAME = exports.AUTH_PACKAGE_NAME = exports.InvitationServiceErrorCode = exports.CustomRoleServiceErrorCode = exports.MemberServiceErrorCode = exports.TeamServiceErrorCode = exports.OrganizationServiceErrorCode = exports.AuthServiceErrorCode = exports.protobufPackage = void 0;
exports.AccountServiceControllerMethods = AccountServiceControllerMethods;
exports.OrganizationServiceControllerMethods = OrganizationServiceControllerMethods;
exports.TeamServiceControllerMethods = TeamServiceControllerMethods;
exports.MemberServiceControllerMethods = MemberServiceControllerMethods;
exports.CustomRoleServiceControllerMethods = CustomRoleServiceControllerMethods;
exports.InvitationServiceControllerMethods = InvitationServiceControllerMethods;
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
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["TEAM_NOT_FOUND"] = 4] = "TEAM_NOT_FOUND";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["MEMBER_NOT_FOUND"] = 5] = "MEMBER_NOT_FOUND";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["ROLE_NOT_FOUND"] = 6] = "ROLE_NOT_FOUND";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["INVITATION_NOT_FOUND"] = 7] = "INVITATION_NOT_FOUND";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["INVITATION_EXPIRED"] = 8] = "INVITATION_EXPIRED";
    OrganizationServiceErrorCode[OrganizationServiceErrorCode["ALREADY_EXISTS"] = 9] = "ALREADY_EXISTS";
})(OrganizationServiceErrorCode || (exports.OrganizationServiceErrorCode = OrganizationServiceErrorCode = {}));
var TeamServiceErrorCode;
(function (TeamServiceErrorCode) {
    TeamServiceErrorCode[TeamServiceErrorCode["TEAM_INVALID_ARGUMENT"] = 0] = "TEAM_INVALID_ARGUMENT";
    TeamServiceErrorCode[TeamServiceErrorCode["TEAM_ENTITY_NOT_FOUND"] = 1] = "TEAM_ENTITY_NOT_FOUND";
    TeamServiceErrorCode[TeamServiceErrorCode["TEAM_FORBIDDEN"] = 2] = "TEAM_FORBIDDEN";
    TeamServiceErrorCode[TeamServiceErrorCode["TEAM_ALREADY_EXISTS"] = 3] = "TEAM_ALREADY_EXISTS";
    TeamServiceErrorCode[TeamServiceErrorCode["TEAM_INTERNAL"] = 4] = "TEAM_INTERNAL";
    TeamServiceErrorCode[TeamServiceErrorCode["TEAM_UNRECOGNIZED"] = -1] = "TEAM_UNRECOGNIZED";
})(TeamServiceErrorCode || (exports.TeamServiceErrorCode = TeamServiceErrorCode = {}));
var MemberServiceErrorCode;
(function (MemberServiceErrorCode) {
    MemberServiceErrorCode[MemberServiceErrorCode["MEMBER_INVALID_ARGUMENT"] = 0] = "MEMBER_INVALID_ARGUMENT";
    MemberServiceErrorCode[MemberServiceErrorCode["MEMBER_ENTITY_NOT_FOUND"] = 1] = "MEMBER_ENTITY_NOT_FOUND";
    MemberServiceErrorCode[MemberServiceErrorCode["MEMBER_FORBIDDEN"] = 2] = "MEMBER_FORBIDDEN";
    MemberServiceErrorCode[MemberServiceErrorCode["MEMBER_ALREADY_EXISTS"] = 3] = "MEMBER_ALREADY_EXISTS";
    MemberServiceErrorCode[MemberServiceErrorCode["MEMBER_INTERNAL"] = 4] = "MEMBER_INTERNAL";
    MemberServiceErrorCode[MemberServiceErrorCode["MEMBER_UNRECOGNIZED"] = -1] = "MEMBER_UNRECOGNIZED";
})(MemberServiceErrorCode || (exports.MemberServiceErrorCode = MemberServiceErrorCode = {}));
var CustomRoleServiceErrorCode;
(function (CustomRoleServiceErrorCode) {
    CustomRoleServiceErrorCode[CustomRoleServiceErrorCode["ROLE_INVALID_ARGUMENT"] = 0] = "ROLE_INVALID_ARGUMENT";
    CustomRoleServiceErrorCode[CustomRoleServiceErrorCode["ROLE_ENTITY_NOT_FOUND"] = 1] = "ROLE_ENTITY_NOT_FOUND";
    CustomRoleServiceErrorCode[CustomRoleServiceErrorCode["ROLE_FORBIDDEN"] = 2] = "ROLE_FORBIDDEN";
    CustomRoleServiceErrorCode[CustomRoleServiceErrorCode["ROLE_ALREADY_EXISTS"] = 3] = "ROLE_ALREADY_EXISTS";
    CustomRoleServiceErrorCode[CustomRoleServiceErrorCode["ROLE_INTERNAL"] = 4] = "ROLE_INTERNAL";
    CustomRoleServiceErrorCode[CustomRoleServiceErrorCode["ROLE_UNRECOGNIZED"] = -1] = "ROLE_UNRECOGNIZED";
})(CustomRoleServiceErrorCode || (exports.CustomRoleServiceErrorCode = CustomRoleServiceErrorCode = {}));
var InvitationServiceErrorCode;
(function (InvitationServiceErrorCode) {
    InvitationServiceErrorCode[InvitationServiceErrorCode["INVITATION_INVALID_ARGUMENT"] = 0] = "INVITATION_INVALID_ARGUMENT";
    InvitationServiceErrorCode[InvitationServiceErrorCode["INVITATION_ENTITY_NOT_FOUND"] = 1] = "INVITATION_ENTITY_NOT_FOUND";
    InvitationServiceErrorCode[InvitationServiceErrorCode["INVITATION_FORBIDDEN"] = 2] = "INVITATION_FORBIDDEN";
    InvitationServiceErrorCode[InvitationServiceErrorCode["INVITATION_ALREADY_EXISTS"] = 3] = "INVITATION_ALREADY_EXISTS";
    InvitationServiceErrorCode[InvitationServiceErrorCode["INVITATION_EXPIRED_STATUS"] = 4] = "INVITATION_EXPIRED_STATUS";
    InvitationServiceErrorCode[InvitationServiceErrorCode["INVITATION_ALREADY_ACCEPTED"] = 5] = "INVITATION_ALREADY_ACCEPTED";
    InvitationServiceErrorCode[InvitationServiceErrorCode["INVITATION_INTERNAL"] = 6] = "INVITATION_INTERNAL";
    InvitationServiceErrorCode[InvitationServiceErrorCode["INVITATION_UNRECOGNIZED"] = -1] = "INVITATION_UNRECOGNIZED";
})(InvitationServiceErrorCode || (exports.InvitationServiceErrorCode = InvitationServiceErrorCode = {}));
exports.AUTH_PACKAGE_NAME = "auth";
function AccountServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["getCurrentAccount", "updateAccount"];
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
            "deleteOrganization",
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
function TeamServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["createTeam", "getTeam", "listTeamsByOrgId", "updateTeam", "deleteTeam"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("TeamService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("TeamService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.TEAM_SERVICE_NAME = "TeamService";
function MemberServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["createMember", "getMember", "listMembersByOrgId", "updateMember", "deleteMember"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("MemberService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("MemberService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.MEMBER_SERVICE_NAME = "MemberService";
function CustomRoleServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createCustomRole",
            "getCustomRole",
            "listCustomRolesByOrgId",
            "updateCustomRole",
            "deleteCustomRole",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("CustomRoleService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("CustomRoleService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.CUSTOM_ROLE_SERVICE_NAME = "CustomRoleService";
function InvitationServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = [
            "createInvitation",
            "getInvitation",
            "getInvitationByToken",
            "listInvitationsByOrgId",
            "acceptInvitation",
            "revokeInvitation",
        ];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("InvitationService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("InvitationService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.INVITATION_SERVICE_NAME = "InvitationService";
//# sourceMappingURL=auth.pb.js.map