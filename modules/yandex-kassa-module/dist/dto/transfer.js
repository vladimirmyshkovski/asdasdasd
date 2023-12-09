"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Transfer = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Transfer {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Transfer.prototype, "account_id", void 0);
exports.Transfer = Transfer;
