"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReceiptItem = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class ReceiptItem {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], ReceiptItem.prototype, "description", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsNumber)(),
    tslib_1.__metadata("design:type", Number)
], ReceiptItem.prototype, "vat_code", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], ReceiptItem.prototype, "quantity", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], ReceiptItem.prototype, "measure", void 0);
exports.ReceiptItem = ReceiptItem;
