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
exports.CreatePublicationResponseDto = exports.CreatePublicationErrorResponseDto = exports.CreatePublicationOutputDto = exports.CreatePublicationSuccessResponseDto = exports.CreatePublicationInputDto = exports.CreatePublicationRequestDto = void 0;
const publication_pb_1 = require("../publication.pb");
const class_validator_1 = require("class-validator");
class CreatePublicationRequestDto {
}
exports.CreatePublicationRequestDto = CreatePublicationRequestDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePublicationRequestDto.prototype, "planId", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePublicationRequestDto.prototype, "contentId", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", Object)
], CreatePublicationRequestDto.prototype, "channelId", void 0);
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", Object)
], CreatePublicationRequestDto.prototype, "postId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePublicationRequestDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePublicationRequestDto.prototype, "endDate", void 0);
class CreatePublicationInputDto extends CreatePublicationRequestDto {
}
exports.CreatePublicationInputDto = CreatePublicationInputDto;
__decorate([
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], CreatePublicationInputDto.prototype, "startAt", void 0);
__decorate([
    (0, class_validator_1.IsDate)(),
    __metadata("design:type", Date)
], CreatePublicationInputDto.prototype, "endAt", void 0);
class CreatePublicationSuccessResponseDto {
}
exports.CreatePublicationSuccessResponseDto = CreatePublicationSuccessResponseDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePublicationSuccessResponseDto.prototype, "id", void 0);
class CreatePublicationOutputDto {
}
exports.CreatePublicationOutputDto = CreatePublicationOutputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePublicationOutputDto.prototype, "id", void 0);
class CreatePublicationErrorResponseDto {
}
exports.CreatePublicationErrorResponseDto = CreatePublicationErrorResponseDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreatePublicationErrorResponseDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePublicationErrorResponseDto.prototype, "message", void 0);
class CreatePublicationResponseDto {
}
exports.CreatePublicationResponseDto = CreatePublicationResponseDto;
//# sourceMappingURL=createPublication.dto.js.map