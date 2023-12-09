"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreatePaymentResponse = exports.CancellationDetails = exports.CreatePaymentRequest = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class CreatePaymentRequest {
}
tslib_1.__decorate([
    (0, class_validator_1.IsUUID)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentRequest.prototype, "idempotenceKey", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentRequest.prototype, "description", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentRequest.prototype, "payment_token", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentRequest.prototype, "payment_method_id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsBoolean)(),
    tslib_1.__metadata("design:type", Boolean)
], CreatePaymentRequest.prototype, "save_payment_method", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsBoolean)(),
    tslib_1.__metadata("design:type", Boolean)
], CreatePaymentRequest.prototype, "capture", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentRequest.prototype, "client_ip", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentRequest.prototype, "metadata", void 0);
exports.CreatePaymentRequest = CreatePaymentRequest;
class CancellationDetails {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CancellationDetails.prototype, "party", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CancellationDetails.prototype, "reason", void 0);
exports.CancellationDetails = CancellationDetails;
class CreatePaymentResponse {
}
tslib_1.__decorate([
    (0, class_validator_1.IsUUID)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentResponse.prototype, "id", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentResponse.prototype, "status", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsBoolean)(),
    tslib_1.__metadata("design:type", Boolean)
], CreatePaymentResponse.prototype, "paid", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsBoolean)(),
    tslib_1.__metadata("design:type", Boolean)
], CreatePaymentResponse.prototype, "refundable", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], CreatePaymentResponse.prototype, "description", void 0);
exports.CreatePaymentResponse = CreatePaymentResponse;
