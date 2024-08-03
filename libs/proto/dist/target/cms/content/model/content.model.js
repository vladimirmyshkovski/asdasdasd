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
exports.CreateContentInput = exports.ContentModel = void 0;
const graphql_1 = require("@nestjs/graphql");
let ContentModel = class ContentModel {
};
exports.ContentModel = ContentModel;
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], ContentModel.prototype, "id", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], ContentModel.prototype, "raw", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], ContentModel.prototype, "versionId", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], ContentModel.prototype, "createdAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Date)
], ContentModel.prototype, "updatedAt", void 0);
__decorate([
    (0, graphql_1.Field)((type) => Date, { nullable: true }),
    __metadata("design:type", Boolean)
], ContentModel.prototype, "isDeleted", void 0);
exports.ContentModel = ContentModel = __decorate([
    (0, graphql_1.ObjectType)()
], ContentModel);
let CreateContentInput = class CreateContentInput {
};
exports.CreateContentInput = CreateContentInput;
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CreateContentInput.prototype, "raw", void 0);
__decorate([
    (0, graphql_1.Field)((type) => String),
    __metadata("design:type", String)
], CreateContentInput.prototype, "versionId", void 0);
exports.CreateContentInput = CreateContentInput = __decorate([
    (0, graphql_1.InputType)()
], CreateContentInput);
//# sourceMappingURL=content.model.js.map