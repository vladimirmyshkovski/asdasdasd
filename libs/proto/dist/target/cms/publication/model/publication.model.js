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
exports.CreatePublicationInput = exports.PublicationActionOrderModel = exports.PublicationActionOrderExecutionModel = exports.PublicationJobModel = exports.PublicationModel = void 0;
const graphql_1 = require("@nestjs/graphql");
const model_1 = require("../../plan/model");
const model_2 = require("../../content/model");
const model_3 = require("../../../telegram/model");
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
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationModel.prototype, "orders", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationModel.prototype, "totalOrdersCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationModel.prototype, "archivedOrdersCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationModel.prototype, "createdOrdersCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationModel.prototype, "processedOrdersCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationModel.prototype, "completedOrdersCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationModel.prototype, "canceledOrdersCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationModel.prototype, "archivedOrders", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationModel.prototype, "canceledOrders", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationModel.prototype, "completedOrders", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationModel.prototype, "createdOrders", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationModel.prototype, "processedOrders", void 0);
exports.PublicationModel = PublicationModel = __decorate([
    (0, graphql_1.ObjectType)()
], PublicationModel);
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
let PublicationActionOrderExecutionModel = class PublicationActionOrderExecutionModel {
};
exports.PublicationActionOrderExecutionModel = PublicationActionOrderExecutionModel;
__decorate([
    (0, graphql_1.Field)((type) => graphql_1.ID),
    __metadata("design:type", String)
], PublicationActionOrderExecutionModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PublicationActionOrderExecutionModel.prototype, "telegramAppId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String, { nullable: true }),
    __metadata("design:type", String)
], PublicationActionOrderExecutionModel.prototype, "status", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationActionOrderExecutionModel.prototype, "updatedAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationActionOrderExecutionModel.prototype, "createdAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationActionOrderExecutionModel.prototype, "startAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationActionOrderExecutionModel.prototype, "endAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Boolean, { nullable: true }),
    __metadata("design:type", Boolean)
], PublicationActionOrderExecutionModel.prototype, "isDeleted", void 0);
__decorate([
    (0, graphql_1.Field)((type) => PublicationActionOrderModel, { nullable: true }),
    __metadata("design:type", PublicationActionOrderModel)
], PublicationActionOrderExecutionModel.prototype, "order", void 0);
__decorate([
    (0, graphql_1.Field)((type) => PriceModel, { nullable: true }),
    __metadata("design:type", PriceModel)
], PublicationActionOrderExecutionModel.prototype, "price", void 0);
exports.PublicationActionOrderExecutionModel = PublicationActionOrderExecutionModel = __decorate([
    (0, graphql_1.ObjectType)()
], PublicationActionOrderExecutionModel);
let PublicationActionOrderModel = class PublicationActionOrderModel {
};
exports.PublicationActionOrderModel = PublicationActionOrderModel;
__decorate([
    (0, graphql_1.Field)((type) => graphql_1.ID),
    __metadata("design:type", String)
], PublicationActionOrderModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderExecutionModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationActionOrderModel.prototype, "totalExecutions", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderExecutionModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationActionOrderModel.prototype, "archivedExecutions", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderExecutionModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationActionOrderModel.prototype, "createdExecutions", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderExecutionModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationActionOrderModel.prototype, "canceledExecutions", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderExecutionModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationActionOrderModel.prototype, "processedExecutions", void 0);
__decorate([
    (0, graphql_1.Field)((type) => [PublicationActionOrderExecutionModel], { nullable: true }),
    __metadata("design:type", Array)
], PublicationActionOrderModel.prototype, "completedExecutions", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number),
    __metadata("design:type", Number)
], PublicationActionOrderModel.prototype, "count", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationActionOrderModel.prototype, "totalExecutionsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationActionOrderModel.prototype, "archivedExecutionsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationActionOrderModel.prototype, "createdExecutionsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationActionOrderModel.prototype, "canceledExecutionsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationActionOrderModel.prototype, "completedExecutionsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Number, { nullable: true }),
    __metadata("design:type", Number)
], PublicationActionOrderModel.prototype, "processedExecutionsCount", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String, { nullable: true }),
    __metadata("design:type", String)
], PublicationActionOrderModel.prototype, "status", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationActionOrderModel.prototype, "updatedAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationActionOrderModel.prototype, "createdAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationActionOrderModel.prototype, "startAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], PublicationActionOrderModel.prototype, "endAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Boolean, { nullable: true }),
    __metadata("design:type", Boolean)
], PublicationActionOrderModel.prototype, "isDeleted", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Boolean, { nullable: true }),
    __metadata("design:type", Boolean)
], PublicationActionOrderModel.prototype, "completed", void 0);
__decorate([
    (0, graphql_1.Field)((type) => PublicationActionOrderExecutionModel, { nullable: true }),
    __metadata("design:type", Array)
], PublicationActionOrderModel.prototype, "executions", void 0);
__decorate([
    (0, graphql_1.HideField)(),
    __metadata("design:type", Object)
], PublicationActionOrderModel.prototype, "publication", void 0);
exports.PublicationActionOrderModel = PublicationActionOrderModel = __decorate([
    (0, graphql_1.ObjectType)()
], PublicationActionOrderModel);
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
let PriceModel = class PriceModel {
};
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PriceModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)((type) => CurrencyModel),
    __metadata("design:type", CurrencyModel)
], PriceModel.prototype, "currency", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], PriceModel.prototype, "value", void 0);
PriceModel = __decorate([
    (0, graphql_1.ObjectType)()
], PriceModel);
let CurrencyModel = class CurrencyModel {
};
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CurrencyModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CurrencyModel.prototype, "name", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CurrencyModel.prototype, "symbol", void 0);
CurrencyModel = __decorate([
    (0, graphql_1.ObjectType)()
], CurrencyModel);
//# sourceMappingURL=publication.model.js.map