"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Amount = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Amount {
}
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", String)
], Amount.prototype, "value", void 0);
exports.Amount = Amount;
