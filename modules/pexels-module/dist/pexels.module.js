"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PexelsModule_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PexelsModule = void 0;
const common_1 = require("@nestjs/common");
const pexels_service_1 = require("./pexels.service");
const cache_manager_1 = require("@nestjs/cache-manager");
const config_1 = require("@nestjs/config");
const redisStore = require("cache-manager-redis-yet");
let PexelsModule = PexelsModule_1 = class PexelsModule {
    static register(configuration) {
        return {
            module: PexelsModule_1,
            imports: [
                config_1.ConfigModule.forRoot({
                    load: [configuration],
                }),
                cache_manager_1.CacheModule.registerAsync({
                    imports: [config_1.ConfigModule],
                    useFactory: async (configService) => ({
                        store: await redisStore.redisStore({
                            url: configService.get(configService.get('redis.url')),
                        }),
                    }),
                    inject: [config_1.ConfigService],
                }),
            ],
            providers: [
                {
                    provide: 'PEXELS_CONFIG',
                    useValue: configuration,
                },
                pexels_service_1.PexelsService,
            ],
            exports: [pexels_service_1.PexelsService],
        };
    }
};
exports.PexelsModule = PexelsModule;
exports.PexelsModule = PexelsModule = PexelsModule_1 = __decorate([
    (0, common_1.Module)({})
], PexelsModule);
//# sourceMappingURL=pexels.module.js.map