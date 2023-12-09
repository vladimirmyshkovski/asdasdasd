"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Recipient = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Recipient {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Recipient.prototype, "gateway_id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Recipient.prototype, "account_id", void 0);
exports.Recipient = Recipient;
