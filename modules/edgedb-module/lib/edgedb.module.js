"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var EdgeDBModule_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EdgeDBModule = void 0;
const common_1 = require("@nestjs/common");
const edgedb_service_1 = require("./edgedb.service");
let EdgeDBModule = EdgeDBModule_1 = class EdgeDBModule {
    static register(client) {
        return {
            module: EdgeDBModule_1,
            providers: [
                {
                    provide: 'GEL_CLIENT',
                    useValue: client,
                },
                edgedb_service_1.EdgeDBService,
            ],
            exports: [edgedb_service_1.EdgeDBService],
        };
    }
};
EdgeDBModule = EdgeDBModule_1 = __decorate([
    (0, common_1.Module)({})
], EdgeDBModule);
exports.EdgeDBModule = EdgeDBModule;
//# sourceMappingURL=edgedb.module.js.map