"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GelModule_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GelModule = void 0;
const common_1 = require("@nestjs/common");
const edgedb_service_1 = require("./gel.service");
let GelModule = GelModule_1 = class GelModule {
    static register(client) {
        return {
            module: GelModule_1,
            providers: [
                {
                    provide: 'GEL_CLIENT',
                    useValue: client,
                },
                edgedb_service_1.GelService,
            ],
            exports: [edgedb_service_1.GelService],
        };
    }
};
GelModule = GelModule_1 = __decorate([
    (0, common_1.Module)({})
], GelModule);
exports.GelModule = GelModule;
//# sourceMappingURL=gel.module.js.map