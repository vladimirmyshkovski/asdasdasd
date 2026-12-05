"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GelService = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
class GelService {
    onModuleInit() {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            yield this.client.ensureConnected();
        });
    }
}
exports.GelService = GelService;
tslib_1.__decorate([
    (0, common_1.Inject)("GEL_CLIENT"),
    tslib_1.__metadata("design:type", Object)
], GelService.prototype, "client", void 0);
