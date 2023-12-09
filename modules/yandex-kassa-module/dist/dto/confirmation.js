"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Confirmation = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Confirmation {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Confirmation.prototype, "type", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsUrl)(),
    tslib_1.__metadata("design:type", String)
], Confirmation.prototype, "return_url", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Confirmation.prototype, "confirmation_token", void 0);
exports.Confirmation = Confirmation;
