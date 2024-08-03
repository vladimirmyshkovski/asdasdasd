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
exports.GetPublicationsByPlanIdResponseDto = exports.GetPublicationsByPlanIdErrorResponseDto = exports.GetPublicationsByPlanIdSuccessResponseDto = exports.GetPublicationsByPlanIdOutputDto = exports.GetPublicationsByPlanIdRequestDto = exports.GetPublicationsByPlanIdInputDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const publication_pb_1 = require("../publication.pb");
class PlanDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Plan ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], PlanDto.prototype, "id", void 0);
class ContentDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Content ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], ContentDto.prototype, "id", void 0);
class GetPublicationsByPlanIdInputDto {
}
exports.GetPublicationsByPlanIdInputDto = GetPublicationsByPlanIdInputDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Plan ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    __metadata("design:type", String)
], GetPublicationsByPlanIdInputDto.prototype, "planId", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Object)
], GetPublicationsByPlanIdInputDto.prototype, "offset", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Object)
], GetPublicationsByPlanIdInputDto.prototype, "limit", void 0);
class GetPublicationsByPlanIdRequestDto extends GetPublicationsByPlanIdInputDto {
}
exports.GetPublicationsByPlanIdRequestDto = GetPublicationsByPlanIdRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Publication ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    __metadata("design:type", String)
], GetPublicationsByPlanIdRequestDto.prototype, "planId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Object)
], GetPublicationsByPlanIdRequestDto.prototype, "offset", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Object)
], GetPublicationsByPlanIdRequestDto.prototype, "limit", void 0);
class GetPublicationsByPlanIdOutputDto {
}
exports.GetPublicationsByPlanIdOutputDto = GetPublicationsByPlanIdOutputDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Publication ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    __metadata("design:type", String)
], GetPublicationsByPlanIdOutputDto.prototype, "id", void 0);
class GetPublicationsByPlanIdSuccessResponseDto {
}
exports.GetPublicationsByPlanIdSuccessResponseDto = GetPublicationsByPlanIdSuccessResponseDto;
class GetPublicationsByPlanIdErrorResponseDto {
}
exports.GetPublicationsByPlanIdErrorResponseDto = GetPublicationsByPlanIdErrorResponseDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GetPublicationsByPlanIdErrorResponseDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPublicationsByPlanIdErrorResponseDto.prototype, "message", void 0);
class GetPublicationsByPlanIdResponseDto {
}
exports.GetPublicationsByPlanIdResponseDto = GetPublicationsByPlanIdResponseDto;
//# sourceMappingURL=getPublicationsByPlanId.dto.js.map