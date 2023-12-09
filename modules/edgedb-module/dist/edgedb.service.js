"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EdgeDBService = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
class EdgeDBService {
    onModuleInit() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.client.ensureConnected();
        });
    }
}
tslib_1.__decorate([
    (0, common_1.Inject)('EDGEDB_CLIENT'),
    tslib_1.__metadata("design:type", Function)
], EdgeDBService.prototype, "client", void 0);
exports.EdgeDBService = EdgeDBService;
