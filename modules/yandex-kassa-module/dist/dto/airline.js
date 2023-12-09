"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Airline = void 0;
const tslib_1 = require("tslib");
const class_validator_1 = require("class-validator");
class Airline {
}
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Airline.prototype, "ticket_number", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsString)(),
    tslib_1.__metadata("design:type", String)
], Airline.prototype, "booking_reference", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsArray)(),
    tslib_1.__metadata("design:type", Array)
], Airline.prototype, "passengers", void 0);
tslib_1.__decorate([
    (0, class_validator_1.IsArray)(),
    tslib_1.__metadata("design:type", Array)
], Airline.prototype, "legs", void 0);
exports.Airline = Airline;
