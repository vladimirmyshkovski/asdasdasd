"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Deal = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Deal {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Deal.prototype, "id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsArray)(),
    tslib_1.__metadata("design:type", Array)
], Deal.prototype, "settlements", void 0);
exports.Deal = Deal;
