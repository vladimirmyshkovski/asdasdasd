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
exports.CreatePublicationInput = exports.PublicationModel = exports.PublicationJobModel = void 0;
const graphql_1 = require("@nestjs/graphql");
const model_1 = require("../../plan/model");
const model_2 = require("../../content/model");
const model_3 = require("../../../telegram/model");
let PublicationJobModel = class PublicationJobModel {
};
exports.PublicationJobModel = PublicationJobModel;
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PublicationJobModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PublicationJobModel.prototype, "jobId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationJobModel.prototype, "startDate", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationJobModel.prototype, "endDate", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationJobModel.prototype, "updatedAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationJobModel.prototype, "createdAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationJobModel.prototype, "startAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationJobModel.prototype, "endAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Boolean),
    __metadata("design:type", Boolean)
], PublicationJobModel.prototype, "isDeleted", void 0);
exports.PublicationJobModel = PublicationJobModel = __decorate([
    (0, graphql_1.ObjectType)()
], PublicationJobModel);
let PublicationModel = class PublicationModel {
};
exports.PublicationModel = PublicationModel;
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PublicationModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)((type) => model_1.PlanModel),
    __metadata("design:type", model_1.PlanModel)
], PublicationModel.prototype, "plan", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PublicationModel.prototype, "status", void 0);
__decorate([
    (0, graphql_1.Field)((type) => PublicationJobModel),
    __metadata("design:type", Array)
], PublicationModel.prototype, "jobs", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Boolean),
    __metadata("design:type", Boolean)
], PublicationModel.prototype, "isDeleted", void 0);
__decorate([
    (0, graphql_1.Field)((type) => model_2.ContentModel, { nullable: true }),
    __metadata("design:type", model_2.ContentModel)
], PublicationModel.prototype, "content", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String, { nullable: true }),
    __metadata("design:type", String)
], PublicationModel.prototype, "channelId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => model_3.TelegramChannelModel, { nullable: true }),
    __metadata("design:type", model_3.TelegramChannelModel)
], PublicationModel.prototype, "channel", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String, { nullable: true }),
    __metadata("design:type", String)
], PublicationModel.prototype, "postId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationModel.prototype, "startDate", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationModel.prototype, "endDate", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationModel.prototype, "createdAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationModel.prototype, "updatedAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationModel.prototype, "startAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationModel.prototype, "endAt", void 0);
exports.PublicationModel = PublicationModel = __decorate([
    (0, graphql_1.ObjectType)()
], PublicationModel);
let CreatePublicationInput = class CreatePublicationInput {
};
exports.CreatePublicationInput = CreatePublicationInput;
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CreatePublicationInput.prototype, "planId", void 0);
__decorate([
    (0, graphql_1.HideField)(),
    __metadata("design:type", String)
], CreatePublicationInput.prototype, "postId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CreatePublicationInput.prototype, "contentId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CreatePublicationInput.prototype, "channelId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String, { nullable: true }),
    __metadata("design:type", String)
], CreatePublicationInput.prototype, "startDate", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String, { nullable: true }),
    __metadata("design:type", String)
], CreatePublicationInput.prototype, "endDate", void 0);
exports.CreatePublicationInput = CreatePublicationInput = __decorate([
    (0, graphql_1.InputType)()
], CreatePublicationInput);
//# sourceMappingURL=publication.model.js.map