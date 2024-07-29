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
const class_validator_1 = require("class-validator");
const publication_pb_1 = require("../publication.pb");
class GetPublicationByIdInputDto {
}
exports.GetPublicationByIdInputDto = GetPublicationByIdInputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GetPublicationByIdInputDto.prototype, "id", void 0);
class GetPublicationByIdRequestDto extends GetPublicationByIdInputDto {
}
exports.GetPublicationByIdRequestDto = GetPublicationByIdRequestDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPublicationByIdRequestDto.prototype, "content", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPublicationByIdRequestDto.prototype, "text", void 0);
class GetPublicationByIdOutputDto {
}
exports.GetPublicationByIdOutputDto = GetPublicationByIdOutputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GetPublicationByIdOutputDto.prototype, "id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPublicationByIdOutputDto.prototype, "text", void 0);
class GetPublicationByIdSuccessResponseDto {
}
exports.GetPublicationByIdSuccessResponseDto = GetPublicationByIdSuccessResponseDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GetPublicationByIdSuccessResponseDto.prototype, "id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPublicationByIdSuccessResponseDto.prototype, "text", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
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