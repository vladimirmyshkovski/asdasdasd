"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.YaKassaService = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
let YaKassaService = class YaKassaService {
    constructor(httpService, logger) {
        this.httpService = httpService;
        this.logger = logger;
    }
    createPayment(request) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const url = 'https://api.yookassa.ru/v3/payments';
            const { data } = yield (0, rxjs_1.firstValueFrom)(this.httpService.post(url, request).pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(error.response.data);
                throw 'An error happened!';
            })));
            return data;
        });
    }
};
YaKassaService = tslib_1.__decorate([
    (0, common_1.Injectable)(),
    tslib_1.__metadata("design:paramtypes", [axios_1.HttpService,
        common_1.ConsoleLogger])
], YaKassaService);
exports.YaKassaService = YaKassaService;
