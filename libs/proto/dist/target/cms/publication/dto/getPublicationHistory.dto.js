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
exports.GetPublicationsByPlanChannelResponseDto = exports.GetPublicationsByPlanChannelErrorResponseDto = exports.GetPublicationsByPlanChannelSuccessResponseDto = exports.GetPublicationsByPlanChannelRequestDto = exports.GetPublicationsByPlanChannelOutputDto = exports.GetPublicationsByPlanChannelInputDto = void 0;
const class_validator_1 = require("class-validator");
class GetPublicationsByPlanChannelInputDto {
}
exports.GetPublicationsByPlanChannelInputDto = GetPublicationsByPlanChannelInputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GetPublicationsByPlanChannelInputDto.prototype, "channel", void 0);
class GetPublicationsByPlanChannelOutputDto {
}
exports.GetPublicationsByPlanChannelOutputDto = GetPublicationsByPlanChannelOutputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], GetPublicationsByPlanChannelOutputDto.prototype, "id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GetPublicationsByPlanChannelOutputDto.prototype, "text", void 0);
class GetPublicationsByPlanChannelRequestDto {
}
exports.GetPublicationsByPlanChannelRequestDto = GetPublicationsByPlanChannelRequestDto;
class GetPublicationsByPlanChannelSuccessResponseDto {
}
exports.GetPublicationsByPlanChannelSuccessResponseDto = GetPublicationsByPlanChannelSuccessResponseDto;
class GetPublicationsByPlanChannelErrorResponseDto {
}
exports.GetPublicationsByPlanChannelErrorResponseDto = GetPublicationsByPlanChannelErrorResponseDto;
class GetPublicationsByPlanChannelResponseDto {
}
exports.GetPublicationsByPlanChannelResponseDto = GetPublicationsByPlanChannelResponseDto;
//# sourceMappingURL=getPublicationHistory.dto.js.map