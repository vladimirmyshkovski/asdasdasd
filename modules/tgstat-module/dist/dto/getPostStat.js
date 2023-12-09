"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetPostStatRequestDto = exports.GetPostStatResponseDto = exports.GetPostStatSuccessResponseDto = exports.Forward = exports.View = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class View {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], View.prototype, "date", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], View.prototype, "viewsGrowth", void 0);
exports.View = View;
class Forward {
}
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], Forward.prototype, "postId", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Forward.prototype, "postLink", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], Forward.prototype, "postDate", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], Forward.prototype, "channelId", void 0);
exports.Forward = Forward;
class GetPostStatSuccessResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostStatSuccessResponseDto.prototype, "viewsCount", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostStatSuccessResponseDto.prototype, "sharesCount", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostStatSuccessResponseDto.prototype, "commentsCount", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostStatSuccessResponseDto.prototype, "reactionsCount", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostStatSuccessResponseDto.prototype, "forwardsCount", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], GetPostStatSuccessResponseDto.prototype, "mentionsCount", void 0);
exports.GetPostStatSuccessResponseDto = GetPostStatSuccessResponseDto;
class GetPostStatResponseDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetPostStatResponseDto.prototype, "status", void 0);
exports.GetPostStatResponseDto = GetPostStatResponseDto;
class GetPostStatRequestDto {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetPostStatRequestDto.prototype, "postId", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], GetPostStatRequestDto.prototype, "group", void 0);
exports.GetPostStatRequestDto = GetPostStatRequestDto;
