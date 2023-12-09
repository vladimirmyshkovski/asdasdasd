"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PexelsController = void 0;
const common_1 = require("@nestjs/common");
const pexels_service_1 = require("./pexels.service");
const pexels_request_dto_1 = require("../dto/pexels.request.dto");
let PexelsController = class PexelsController {
    constructor(imageService) {
        this.imageService = imageService;
    }
    async getImage() {
        const pexelsRequest = new pexels_request_dto_1.default({
            quary: 'people',
            page: 2,
            from: 0,
            amount: 15,
        });
        return this.imageService.findImage(pexelsRequest);
    }
};
exports.PexelsController = PexelsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PexelsController.prototype, "getImage", null);
exports.PexelsController = PexelsController = __decorate([
    (0, common_1.Controller)('image'),
    __metadata("design:paramtypes", [pexels_service_1.PexelsService])
], PexelsController);
//# sourceMappingURL=pexels.controller.js.map