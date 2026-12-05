"use strict";
var GelModule_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GelModule = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
const gel_service_1 = require("./gel.service");
let GelModule = GelModule_1 = class GelModule {
    static register(client) {
        return {
            module: GelModule_1,
            providers: [
                {
                    provide: "GEL_CLIENT",
                    useValue: client,
                },
                gel_service_1.GelService,
            ],
            exports: [gel_service_1.GelService],
        };
    }
};
exports.GelModule = GelModule;
exports.GelModule = GelModule = GelModule_1 = tslib_1.__decorate([
    (0, common_1.Module)({})
], GelModule);
