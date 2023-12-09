"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetChannelStatRequestDto = exports.GetChannelStatResponseDto = exports.GetChannelStatsSuccessResponseDto = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class GetChannelStatsSuccessResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelStatsSuccessResponseDto.prototype, "username", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelStatsSuccessResponseDto.prototype, "title", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "participants_count", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "avg_post_reach", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "adv_post_reach_12h", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "adv_post_reach_24h", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "adv_post_reach_48h", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsDecimal)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "err_percent", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "daily_reach", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsDecimal)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "ci_index", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "mentions_count", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "forwards_count", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetChannelStatsSuccessResponseDto.prototype, "mentioning_channels_count", void 0);
exports.GetChannelStatsSuccessResponseDto = GetChannelStatsSuccessResponseDto;
class GetChannelStatResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelStatResponseDto.prototype, "status", void 0);
exports.GetChannelStatResponseDto = GetChannelStatResponseDto;
class GetChannelStatRequestDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetChannelStatRequestDto.prototype, "channelId", void 0);
exports.GetChannelStatRequestDto = GetChannelStatRequestDto;
