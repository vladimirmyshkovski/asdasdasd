"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetPostInfoRequestDto = exports.GetPostInfoResponseDto = exports.GetPostInfoSuccessResponseDto = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class GetPostInfoSuccessResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostInfoSuccessResponseDto.prototype, "id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostInfoSuccessResponseDto.prototype, "date", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostInfoSuccessResponseDto.prototype, "views", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetPostInfoSuccessResponseDto.prototype, "link", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostInfoSuccessResponseDto.prototype, "channel_id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostInfoSuccessResponseDto.prototype, "is_deleted", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetPostInfoSuccessResponseDto.prototype, "text", void 0);
exports.GetPostInfoSuccessResponseDto = GetPostInfoSuccessResponseDto;
class GetPostInfoResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetPostInfoResponseDto.prototype, "status", void 0);
exports.GetPostInfoResponseDto = GetPostInfoResponseDto;
class GetPostInfoRequestDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetPostInfoRequestDto.prototype, "postId", void 0);
exports.GetPostInfoRequestDto = GetPostInfoRequestDto;
