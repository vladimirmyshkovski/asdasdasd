"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EdgeDBModule = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
const edgedb_service_1 = require("./edgedb.service");
let EdgeDBModule = class EdgeDBModule {
};
EdgeDBModule = tslib_1.__decorate([
    (0, common_1.Module)({
        providers: [edgedb_service_1.EdgeDBService],
        exports: [edgedb_service_1.EdgeDBService]
    })
], EdgeDBModule);
exports.EdgeDBModule = EdgeDBModule;
