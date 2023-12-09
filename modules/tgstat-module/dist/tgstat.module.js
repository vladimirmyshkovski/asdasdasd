"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TGStatModule = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
const tgstat_service_1 = require("./tgstat.service");
const config_1 = require("@nestjs/config");
const axios_1 = require("@nestjs/axios");
const common_2 = require("./common");
let TGStatModule = class TGStatModule {
};
TGStatModule = tslib_1.__decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true, load: [common_2.config] }),
            axios_1.HttpModule.registerAsync({
                imports: [config_1.ConfigModule],
                useFactory: (configService) => tslib_1.__awaiter(void 0, void 0, void 0, function* () {
                    return ({
                        timeout: configService.get('HTTP_TIMEOUT') || 5000,
                        maxRedirects: configService.get('HTTP_MAX_REDIRECTS') || 5,
                    });
                }),
                inject: [config_1.ConfigService],
            }),
        ],
        providers: [tgstat_service_1.TGStatService],
        exports: [tgstat_service_1.TGStatService],
    })
], TGStatModule);
exports.TGStatModule = TGStatModule;
