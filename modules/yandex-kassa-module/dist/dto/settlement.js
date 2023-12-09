"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Settlement = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Settlement {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Settlement.prototype, "type", void 0);
exports.Settlement = Settlement;
