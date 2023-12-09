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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PexelsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PexelsService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const pexels_response_dto_1 = require("../dto/pexels.response.dto");
const pexels_request_dto_1 = require("../dto/pexels.request.dto");
const config_1 = require("@nestjs/config");
let PexelsService = PexelsService_1 = class PexelsService {
    constructor(cacheManager, configService) {
        this.cacheManager = cacheManager;
        this.auth_token = configService.get('auth_token');
    }
    async sendRequest(quary, page) {
        return await fetch(PexelsService_1.BASE_URL +
            `?query=${quary}&page=${page}&per_page=${pexels_request_dto_1.default.MAX_IMAGES_COUNT}`, {
            method: 'GET',
            headers: new Headers({
                Authorization: this.auth_token,
            }),
        });
    }
    async findImage(pexelsRequest) {
        let res;
        const key = `${pexelsRequest.getQuary()}_${pexelsRequest.getPage()}`;
        const casheRes = (await this.cacheManager.get(key));
        if (casheRes != null) {
            console.log('from cache');
            res = JSON.parse(casheRes);
        }
        else {
            const response = await this.sendRequest(pexelsRequest.getQuary(), pexelsRequest.getPage());
            if (response.ok) {
                console.log('from api');
                res = await response.json();
                this.cacheManager.set(key, JSON.stringify(res));
            }
            else {
                throw new Error(`${response.status}: ${response.statusText}`);
            }
        }
        const pexelDto = new pexels_response_dto_1.default();
        pexelDto.setTotalResults(res.total_results);
        if (res.prev_page != undefined)
            pexelDto.setPrevPage(Number.parseInt(new URL(res.prev_page).searchParams.get('page')));
        if (res.next_page != undefined)
            pexelDto.setNextPage(Number.parseInt(new URL(res.next_page).searchParams.get('page')));
        for (let i = pexelsRequest.getFrom(); i < pexelsRequest.getFrom() + pexelsRequest.getAmount(); ++i) {
            pexelDto.addImage(new pexels_response_dto_1.PexelsImage(res.photos[i]));
        }
        return pexelDto;
    }
};
exports.PexelsService = PexelsService;
PexelsService.BASE_URL = 'https://api.pexels.com/v1/search';
exports.PexelsService = PexelsService = PexelsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [Object, config_1.ConfigService])
], PexelsService);
//# sourceMappingURL=pexels.service.js.map