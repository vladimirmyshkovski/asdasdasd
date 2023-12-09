"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Leg = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Leg {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Leg.prototype, "departure_airport", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Leg.prototype, "destination_airport", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Leg.prototype, "departure_date", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Leg.prototype, "carrier_code", void 0);
exports.Leg = Leg;
