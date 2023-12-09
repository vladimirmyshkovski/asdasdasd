"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkQuantity = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class MarkQuantity {
}
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], MarkQuantity.prototype, "numerator", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], MarkQuantity.prototype, "denominator", void 0);
exports.MarkQuantity = MarkQuantity;
