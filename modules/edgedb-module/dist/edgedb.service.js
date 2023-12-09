"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EdgeDBService = void 0;
const tslib_1 = require("tslib");
const edgeql_1 = require("../edgeql");
class EdgeDBService {
    constructor() {
        this.client = (0, edgeql_1.createClient)();
    }
    onModuleInit() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.client.ensureConnected();
        });
    }
}
exports.EdgeDBService = EdgeDBService;
