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
exports.UpdatePublicationByIdResponseDto = exports.UpdatePublicationByIdErrorResponseDto = exports.UpdatePublicationByIdSuccessResponseDto = exports.UpdatePublicationByIdOutputDto = exports.UpdatePublicationByIdRequestDto = void 0;
const publication_pb_1 = require("../publication.pb");
const class_validator_1 = require("class-validator");
class UpdatePublicationByIdRequestDto {
}
exports.UpdatePublicationByIdRequestDto = UpdatePublicationByIdRequestDto;
class UpdatePublicationByIdOutputDto {
}
exports.UpdatePublicationByIdOutputDto = UpdatePublicationByIdOutputDto;
__decorate([
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], UpdatePublicationByIdOutputDto.prototype, "id", void 0);
class UpdatePublicationByIdSuccessResponseDto extends UpdatePublicationByIdOutputDto {
}
exports.UpdatePublicationByIdSuccessResponseDto = UpdatePublicationByIdSuccessResponseDto;
class UpdatePublicationByIdErrorResponseDto {
}
exports.UpdatePublicationByIdErrorResponseDto = UpdatePublicationByIdErrorResponseDto;
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], UpdatePublicationByIdErrorResponseDto.prototype, "code", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdatePublicationByIdErrorResponseDto.prototype, "message", void 0);
class UpdatePublicationByIdResponseDto {
}
exports.UpdatePublicationByIdResponseDto = UpdatePublicationByIdResponseDto;
//# sourceMappingURL=updatePublicationById.dto.js.map