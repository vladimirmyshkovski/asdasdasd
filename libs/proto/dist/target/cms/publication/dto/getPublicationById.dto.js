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
exports.GetPublicationByIdResponseDto = exports.GetPublicationByIdErrorResponseDto = exports.GetPublicationByIdSuccessResponseDto = exports.GetPublicationByIdOutputDto = exports.GetPublicationByIdRequestDto = exports.GetPublicationByIdInputDto = void 0;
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
class PostDto {
}
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Post ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], PostDto.prototype, "id", void 0);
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
class GetPublicationByIdInputDto {
}
exports.GetPublicationByIdInputDto = GetPublicationByIdInputDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Publication ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GetPublicationByIdInputDto.prototype, "id", void 0);
class GetPublicationByIdRequestDto extends GetPublicationByIdInputDto {
}
exports.GetPublicationByIdRequestDto = GetPublicationByIdRequestDto;
class GetPublicationByIdOutputDto {
}
exports.GetPublicationByIdOutputDto = GetPublicationByIdOutputDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Publication ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GetPublicationByIdOutputDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Post ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", Object)
], GetPublicationByIdOutputDto.prototype, "postId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", Object)
], GetPublicationByIdOutputDto.prototype, "channelId", void 0);
class GetPublicationByIdSuccessResponseDto {
}
exports.GetPublicationByIdSuccessResponseDto = GetPublicationByIdSuccessResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Pubkication ID (UUID4)',
        format: 'string',
        type: String,
        required: true
    }),
    __metadata("design:type", String)
], GetPublicationByIdSuccessResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Post ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    __metadata("design:type", Object)
], GetPublicationByIdSuccessResponseDto.prototype, "plan", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Channel ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    __metadata("design:type", Object)
], GetPublicationByIdSuccessResponseDto.prototype, "channelId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '487cba72-7e5a-11ed-846e-032c05ae1619',
        description: 'Post ID (UUID4)',
        format: 'string',
        type: String,
        required: false
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", Object)
], GetPublicationByIdSuccessResponseDto.prototype, "postId", void 0);
class GetPublicationByIdErrorResponseDto {
}
exports.GetPublicationByIdErrorResponseDto = GetPublicationByIdErrorResponseDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], GetPublicationByIdErrorResponseDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPublicationByIdErrorResponseDto.prototype, "message", void 0);
class GetPublicationByIdResponseDto {
}
exports.GetPublicationByIdResponseDto = GetPublicationByIdResponseDto;
//# sourceMappingURL=getPublicationById.dto.js.map