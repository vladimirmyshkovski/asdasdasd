"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizationDetails = exports.Payment = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
const threeDSecure_1 = require("./threeDSecure");
class Payment {
}
tslib_1.__decorate([
    (0, class_validator_1.IsUUID)(),
    tslib_1.__metadata("design:type", String)
], Payment.prototype, "id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Payment.prototype, "status", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Payment.prototype, "description", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsBoolean)(),
    tslib_1.__metadata("design:type", Boolean)
], Payment.prototype, "test", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsBoolean)(),
    tslib_1.__metadata("design:type", Boolean)
], Payment.prototype, "paid", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsBoolean)(),
    tslib_1.__metadata("design:type", Boolean)
], Payment.prototype, "refundable", void 0);
exports.Payment = Payment;
class authorizationDetails {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], authorizationDetails.prototype, "rrn", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], authorizationDetails.prototype, "auth_code", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", threeDSecure_1.ThreeDSecure)
], authorizationDetails.prototype, "three_d_secure", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsArray)(),
    tslib_1.__metadata("design:type", Array)
], authorizationDetails.prototype, "transfers", void 0);
exports.authorizationDetails = authorizationDetails;
