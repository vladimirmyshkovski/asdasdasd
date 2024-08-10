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
exports.CreatePlanInput = exports.PlanModel = void 0;
const graphql_1 = require("@nestjs/graphql");
const model_1 = require("../../publication/model");
const model_2 = require("../../../telegram/model");
let PlanModel = class PlanModel {
};
exports.PlanModel = PlanModel;
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PlanModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PlanModel.prototype, "name", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PlanModel.prototype, "channelId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => model_2.TelegramChannelModel, { nullable: true }),
    __metadata("design:type", model_2.TelegramChannelModel)
], PlanModel.prototype, "channel", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [model_1.PublicationModel]),
    __metadata("design:type", Array)
], PlanModel.prototype, "publications", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PlanModel.prototype, "createdAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PlanModel.prototype, "updatedAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PlanModel.prototype, "startAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PlanModel.prototype, "startDate", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PlanModel.prototype, "endAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PlanModel.prototype, "endDate", void 0);
__decorate([
    (0, graphql_1.HideField)(),
    __metadata("design:type", Boolean)
], PlanModel.prototype, "isDeleted", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PlanModel.prototype, "totalPublicationsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PlanModel.prototype, "archivedPublicationsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PlanModel.prototype, "createdPublicationsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PlanModel.prototype, "planedPublicationsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PlanModel.prototype, "publishedPublicationsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [model_1.PublicationModel], { nullable: true }),
    __metadata("design:type", Array)
], PlanModel.prototype, "totalPublications", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [model_1.PublicationModel], { nullable: true }),
    __metadata("design:type", Array)
], PlanModel.prototype, "archivedPublications", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [model_1.PublicationModel], { nullable: true }),
    __metadata("design:type", Array)
], PlanModel.prototype, "createdPublications", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [model_1.PublicationModel], { nullable: true }),
    __metadata("design:type", Array)
], PlanModel.prototype, "canceledPublications", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [model_1.PublicationModel], { nullable: true }),
    __metadata("design:type", Array)
], PlanModel.prototype, "planedPublications", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [model_1.PublicationModel], { nullable: true }),
    __metadata("design:type", Array)
], PlanModel.prototype, "publishedPublications", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [model_1.PublicationModel], { nullable: true }),
    __metadata("design:type", Array)
], PlanModel.prototype, "completedPublications", void 0);
exports.PlanModel = PlanModel = __decorate([
    (0, graphql_1.ObjectType)()
], PlanModel);
let CreatePlanInput = class CreatePlanInput {
};
exports.CreatePlanInput = CreatePlanInput;
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CreatePlanInput.prototype, "name", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CreatePlanInput.prototype, "channelId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], CreatePlanInput.prototype, "startAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], CreatePlanInput.prototype, "endAt", void 0);
exports.CreatePlanInput = CreatePlanInput = __decorate([
    (0, graphql_1.InputType)()
], CreatePlanInput);
//# sourceMappingURL=plan.model.js.map