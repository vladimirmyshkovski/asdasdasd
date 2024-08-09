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
exports.UpdateTelegramChannelByIdInput = exports.CreateTelegramChannelByIdOutput = exports.CreateTelegramChannelByIdInput = exports.GetTelegramChannelsCountByAccountOutput = exports.CreateTelegramChannelsOutput = exports.CreateTelegramChannelsInput = exports.TelegramChannelModel = void 0;
const graphql_1 = require("@nestjs/graphql");
const app_model_1 = require("./app.model");
let TelegramChannelModel = class TelegramChannelModel {
};
exports.TelegramChannelModel = TelegramChannelModel;
__decorate([
    (0, graphql_1.Field)(() => graphql_1.ID),
    __metadata("design:type", String)
], TelegramChannelModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)(() => app_model_1.TelegramAppModel),
    __metadata("design:type", app_model_1.TelegramAppModel)
], TelegramChannelModel.prototype, "app", void 0);
__decorate([
    (0, graphql_1.Field)(() => TelegramChannelModel),
    __metadata("design:type", TelegramChannelModel)
], TelegramChannelModel.prototype, "channel", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramChannelModel.prototype, "account", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramChannelModel.prototype, "username", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramChannelModel.prototype, "accessHash", void 0);
__decorate([
    (0, graphql_1.HideField)(),
    __metadata("design:type", String)
], TelegramChannelModel.prototype, "raw", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], TelegramChannelModel.prototype, "selected", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], TelegramChannelModel.prototype, "channelId", void 0);
__decorate([
    (0, graphql_1.Field)(() => Date),
    __metadata("design:type", Date)
], TelegramChannelModel.prototype, "createdAt", void 0);
__decorate([
    (0, graphql_1.Field)(() => Date),
    __metadata("design:type", Date)
], TelegramChannelModel.prototype, "updatedAt", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], TelegramChannelModel.prototype, "isDeleted", void 0);
exports.TelegramChannelModel = TelegramChannelModel = __decorate([
    (0, graphql_1.ObjectType)()
], TelegramChannelModel);
let CreateTelegramChannelsInput = class CreateTelegramChannelsInput {
};
exports.CreateTelegramChannelsInput = CreateTelegramChannelsInput;
__decorate([
    (0, graphql_1.HideField)(),
    __metadata("design:type", String)
], CreateTelegramChannelsInput.prototype, "account", void 0);
__decorate([
    (0, graphql_1.Field)(() => [CreateTelegramChannelByIdInput]),
    __metadata("design:type", Array)
], CreateTelegramChannelsInput.prototype, "channels", void 0);
exports.CreateTelegramChannelsInput = CreateTelegramChannelsInput = __decorate([
    (0, graphql_1.InputType)()
], CreateTelegramChannelsInput);
let CreateTelegramChannelsOutput = class CreateTelegramChannelsOutput {
};
exports.CreateTelegramChannelsOutput = CreateTelegramChannelsOutput;
__decorate([
    (0, graphql_1.Field)(() => [CreateTelegramChannelByIdOutput]),
    __metadata("design:type", Array)
], CreateTelegramChannelsOutput.prototype, "channels", void 0);
exports.CreateTelegramChannelsOutput = CreateTelegramChannelsOutput = __decorate([
    (0, graphql_1.ObjectType)()
], CreateTelegramChannelsOutput);
let GetTelegramChannelsCountByAccountOutput = class GetTelegramChannelsCountByAccountOutput {
};
exports.GetTelegramChannelsCountByAccountOutput = GetTelegramChannelsCountByAccountOutput;
__decorate([
    (0, graphql_1.Field)(() => graphql_1.Int),
    __metadata("design:type", Number)
], GetTelegramChannelsCountByAccountOutput.prototype, "count", void 0);
exports.GetTelegramChannelsCountByAccountOutput = GetTelegramChannelsCountByAccountOutput = __decorate([
    (0, graphql_1.ObjectType)()
], GetTelegramChannelsCountByAccountOutput);
let CreateTelegramChannelByIdInput = class CreateTelegramChannelByIdInput {
};
exports.CreateTelegramChannelByIdInput = CreateTelegramChannelByIdInput;
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramChannelByIdInput.prototype, "appId", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramChannelByIdInput.prototype, "username", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], CreateTelegramChannelByIdInput.prototype, "selected", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramChannelByIdInput.prototype, "accessHash", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramChannelByIdInput.prototype, "raw", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramChannelByIdInput.prototype, "channelId", void 0);
exports.CreateTelegramChannelByIdInput = CreateTelegramChannelByIdInput = __decorate([
    (0, graphql_1.InputType)()
], CreateTelegramChannelByIdInput);
let CreateTelegramChannelByIdOutput = class CreateTelegramChannelByIdOutput {
};
exports.CreateTelegramChannelByIdOutput = CreateTelegramChannelByIdOutput;
__decorate([
    (0, graphql_1.Field)(() => graphql_1.ID),
    __metadata("design:type", String)
], CreateTelegramChannelByIdOutput.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], CreateTelegramChannelByIdOutput.prototype, "username", void 0);
exports.CreateTelegramChannelByIdOutput = CreateTelegramChannelByIdOutput = __decorate([
    (0, graphql_1.ObjectType)()
], CreateTelegramChannelByIdOutput);
let UpdateTelegramChannelByIdInput = class UpdateTelegramChannelByIdInput {
};
exports.UpdateTelegramChannelByIdInput = UpdateTelegramChannelByIdInput;
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], UpdateTelegramChannelByIdInput.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], UpdateTelegramChannelByIdInput.prototype, "appId", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], UpdateTelegramChannelByIdInput.prototype, "account", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], UpdateTelegramChannelByIdInput.prototype, "username", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], UpdateTelegramChannelByIdInput.prototype, "accessHash", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], UpdateTelegramChannelByIdInput.prototype, "active", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], UpdateTelegramChannelByIdInput.prototype, "raw", void 0);
__decorate([
    (0, graphql_1.Field)(() => Boolean),
    __metadata("design:type", Boolean)
], UpdateTelegramChannelByIdInput.prototype, "selected", void 0);
__decorate([
    (0, graphql_1.Field)(() => String),
    __metadata("design:type", String)
], UpdateTelegramChannelByIdInput.prototype, "channelId", void 0);
exports.UpdateTelegramChannelByIdInput = UpdateTelegramChannelByIdInput = __decorate([
    (0, graphql_1.InputType)()
], UpdateTelegramChannelByIdInput);
//# sourceMappingURL=channel.model.js.map