"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CURRENCY_SERVICE_NAME = exports.CurrencyServiceControllerMethods = exports.CMS_PACKAGE_NAME = exports.CurrencyServiceErrorCode = exports.protobufPackage = void 0;
const microservices_1 = require("@nestjs/microservices");
exports.protobufPackage = "cms";
var CurrencyServiceErrorCode;
(function (CurrencyServiceErrorCode) {
    CurrencyServiceErrorCode[CurrencyServiceErrorCode["CURRENCY_DOES_NOT_EXIST"] = 0] = "CURRENCY_DOES_NOT_EXIST";
    CurrencyServiceErrorCode[CurrencyServiceErrorCode["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
})(CurrencyServiceErrorCode || (exports.CurrencyServiceErrorCode = CurrencyServiceErrorCode = {}));
exports.CMS_PACKAGE_NAME = "cms";
function CurrencyServiceControllerMethods() {
    return function (constructor) {
        const grpcMethods = ["createCurrency", "getCurrencies"];
        for (const method of grpcMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcMethod)("CurrencyService", method)(constructor.prototype[method], method, descriptor);
        }
        const grpcStreamMethods = [];
        for (const method of grpcStreamMethods) {
            const descriptor = Reflect.getOwnPropertyDescriptor(constructor.prototype, method);
            (0, microservices_1.GrpcStreamMethod)("CurrencyService", method)(constructor.prototype[method], method, descriptor);
        }
    };
}
exports.CurrencyServiceControllerMethods = CurrencyServiceControllerMethods;
exports.CURRENCY_SERVICE_NAME = "CurrencyService";
//# sourceMappingURL=currency.pb.js.map