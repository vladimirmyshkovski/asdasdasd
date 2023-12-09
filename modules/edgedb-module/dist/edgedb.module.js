"use strict";
var EdgeDBModule_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EdgeDBModule = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
const edgedb_service_1 = require("./edgedb.service");
let EdgeDBModule = EdgeDBModule_1 = class EdgeDBModule {
    static register(client) {
        return {
            module: EdgeDBModule_1,
            providers: [
                {
                    provide: 'EDGEDB_CLIENT',
                    useValue: client,
                },
                edgedb_service_1.EdgeDBService,
            ],
            exports: [edgedb_service_1.EdgeDBService],
        };
    }
};
EdgeDBModule = EdgeDBModule_1 = tslib_1.__decorate([
    (0, common_1.Module)({})
], EdgeDBModule);
exports.EdgeDBModule = EdgeDBModule;
