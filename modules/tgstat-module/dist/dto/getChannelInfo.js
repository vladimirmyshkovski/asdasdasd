"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetChannelInfoRequestDto = exports.GetChannelInfoResponseDto = exports.GetChannelInfoSuccessResponseDto = exports.Restrictions = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Restrictions {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", Boolean)
], Restrictions.prototype, "red_label", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", Boolean)
], Restrictions.prototype, "black_label", void 0);
exports.Restrictions = Restrictions;
class GetChannelInfoSuccessResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelInfoSuccessResponseDto.prototype, "id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "link", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "username", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "title", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "about", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "category", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "country", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "language", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "image100", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoSuccessResponseDto.prototype, "image640", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelInfoSuccessResponseDto.prototype, "participants_count", void 0);
exports.GetChannelInfoSuccessResponseDto = GetChannelInfoSuccessResponseDto;
class GetChannelInfoResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoResponseDto.prototype, "status", void 0);
exports.GetChannelInfoResponseDto = GetChannelInfoResponseDto;
class GetChannelInfoRequestDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelInfoRequestDto.prototype, "channelId", void 0);
exports.GetChannelInfoRequestDto = GetChannelInfoRequestDto;
