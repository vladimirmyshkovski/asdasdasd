"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddChannelSuccessResponseDto = exports.AddChannelResponseDto = exports.AddChannelRequestDto = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class AddChannelRequestDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], AddChannelRequestDto.prototype, "channelName", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], AddChannelRequestDto.prototype, "country", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], AddChannelRequestDto.prototype, "language", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], AddChannelRequestDto.prototype, "category", void 0);
exports.AddChannelRequestDto = AddChannelRequestDto;
class AddChannelResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], AddChannelResponseDto.prototype, "status", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], AddChannelResponseDto.prototype, "error", void 0);
exports.AddChannelResponseDto = AddChannelResponseDto;
class AddChannelSuccessResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], AddChannelSuccessResponseDto.prototype, "channelId", void 0);
exports.AddChannelSuccessResponseDto = AddChannelSuccessResponseDto;
