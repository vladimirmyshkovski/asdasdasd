"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminedPublicChannelModel = exports.AdminedPublicChannelPhotoModel = exports.DeactivateByIdOutput = exports.VerifyCodeByIdOutput = exports.SendCodeByIdOutput = exports.GetTelegramAppsCountByAccountOutput = exports.CreateTelegramAppInput = exports.TelegramAppModel = void 0;
const graphql_1 = require("@nestjs/graphql");
const channel_model_1 = require("./channel.model");
let TelegramAppModel = class TelegramAppModel {
};
exports.TelegramAppModel = TelegramAppModel;
__decorate([
    (0, graphql_1.Field)(() => graphql_1.ID),
    __metadata("design:type", String)
], TelegramAppModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramAppModel.prototype, "account", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramAppModel.prototype, "apiHash", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramAppModel.prototype, "apiId", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], TelegramAppModel.prototype, "active", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramAppModel.prototype, "password", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramAppModel.prototype, "phone", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramAppModel.prototype, "phoneCodeHash", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramAppModel.prototype, "sessionString", void 0);
__decorate([
    (0, graphql_1.Field)(() => [channel_model_1.TelegramChannelModel]),
    __metadata("design:type", Array)
], TelegramAppModel.prototype, "channels", void 0);
__decorate([
    (0, graphql_1.Field)(() => Date),
    __metadata("design:type", Date)
], TelegramAppModel.prototype, "createdAt", void 0);
__decorate([
    (0, graphql_1.Field)(() => Date),
    __metadata("design:type", Date)
], TelegramAppModel.prototype, "updatedAt", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], TelegramAppModel.prototype, "isDeleted", void 0);
exports.TelegramAppModel = TelegramAppModel = __decorate([
    (0, graphql_1.ObjectType)()
], TelegramAppModel);
let CreateTelegramAppInput = class CreateTelegramAppInput {
};
exports.CreateTelegramAppInput = CreateTelegramAppInput;
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramAppInput.prototype, "name", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramAppInput.prototype, "apiHash", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramAppInput.prototype, "apiId", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramAppInput.prototype, "phone", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramAppInput.prototype, "password", void 0);
exports.CreateTelegramAppInput = CreateTelegramAppInput = __decorate([
    (0, graphql_1.InputType)()
], CreateTelegramAppInput);
let GetTelegramAppsCountByAccountOutput = class GetTelegramAppsCountByAccountOutput {
};
exports.GetTelegramAppsCountByAccountOutput = GetTelegramAppsCountByAccountOutput;
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], GetTelegramAppsCountByAccountOutput.prototype, "count", void 0);
exports.GetTelegramAppsCountByAccountOutput = GetTelegramAppsCountByAccountOutput = __decorate([
    (0, graphql_1.ObjectType)()
], GetTelegramAppsCountByAccountOutput);
let SendCodeByIdOutput = class SendCodeByIdOutput {
};
exports.SendCodeByIdOutput = SendCodeByIdOutput;
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], SendCodeByIdOutput.prototype, "sent", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], SendCodeByIdOutput.prototype, "phoneCodeHash", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], SendCodeByIdOutput.prototype, "isCodeVIaApp", void 0);
exports.SendCodeByIdOutput = SendCodeByIdOutput = __decorate([
    (0, graphql_1.ObjectType)()
], SendCodeByIdOutput);
let VerifyCodeByIdOutput = class VerifyCodeByIdOutput {
};
exports.VerifyCodeByIdOutput = VerifyCodeByIdOutput;
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], VerifyCodeByIdOutput.prototype, "verified", void 0);
exports.VerifyCodeByIdOutput = VerifyCodeByIdOutput = __decorate([
    (0, graphql_1.ObjectType)()
], VerifyCodeByIdOutput);
let DeactivateByIdOutput = class DeactivateByIdOutput {
};
exports.DeactivateByIdOutput = DeactivateByIdOutput;
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], DeactivateByIdOutput.prototype, "active", void 0);
exports.DeactivateByIdOutput = DeactivateByIdOutput = __decorate([
    (0, graphql_1.ObjectType)()
], DeactivateByIdOutput);
let AdminedPublicChannelPhotoModel = class AdminedPublicChannelPhotoModel {
};
exports.AdminedPublicChannelPhotoModel = AdminedPublicChannelPhotoModel;
__decorate([
    (0, graphql_1.Field)(() => graphql_1.ID),
    __metadata("design:type", String)
], AdminedPublicChannelPhotoModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], AdminedPublicChannelPhotoModel.prototype, "buffer", void 0);
exports.AdminedPublicChannelPhotoModel = AdminedPublicChannelPhotoModel = __decorate([
    (0, graphql_1.ObjectType)()
], AdminedPublicChannelPhotoModel);
let AdminedPublicChannelModel = class AdminedPublicChannelModel {
};
exports.AdminedPublicChannelModel = AdminedPublicChannelModel;
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], AdminedPublicChannelModel.prototype, "title", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], AdminedPublicChannelModel.prototype, "creator", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], AdminedPublicChannelModel.prototype, "date", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], AdminedPublicChannelModel.prototype, "username", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], AdminedPublicChannelModel.prototype, "channelId", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], AdminedPublicChannelModel.prototype, "accessHash", void 0);
__decorate([
    (0, graphql_1.Field)(() => AdminedPublicChannelPhotoModel),
    __metadata("design:type", AdminedPublicChannelPhotoModel)
], AdminedPublicChannelModel.prototype, "photo", void 0);
exports.AdminedPublicChannelModel = AdminedPublicChannelModel = __decorate([
    (0, graphql_1.ObjectType)()
], AdminedPublicChannelModel);
//# sourceMappingURL=app.model.js.map