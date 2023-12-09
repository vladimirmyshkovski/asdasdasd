"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.YaKassaModule = void 0;
const tslib_1 = require("tslib");
const axios_1 = require("@nestjs/axios");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const yakassa_service_1 = require("./yakassa.service");
let YaKassaModule = class YaKassaModule {
};
YaKassaModule = tslib_1.__decorate([
    (0, common_1.Module)({
        providers: [yakassa_service_1.YaKassaService, config_1.ConfigService, axios_1.HttpService],
        exports: [yakassa_service_1.YaKassaService],
    })
], YaKassaModule);
exports.YaKassaModule = YaKassaModule;
