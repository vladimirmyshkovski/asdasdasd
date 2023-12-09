"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TGStatService = void 0;
const tslib_1 = require("tslib");
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
let TGStatService = class TGStatService {
    constructor(httpService) {
        this.httpService = httpService;
    }
    addChannel(request) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const url = 'https://api.tgstat.ru/channels/add';
            const { data } = yield (0, rxjs_1.firstValueFrom)(this.httpService.post(url, request).pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(error.response.data);
                throw 'An error happened!';
            })));
            return data;
        });
    }
    getChannelInfo(request) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const { channelId } = request;
            const baseURL = 'https://api.tgstat.ru/channels/get';
            const url = `${baseURL}?channelId=${channelId}&token=${this.token}`;
            const { data } = yield (0, rxjs_1.firstValueFrom)(this.httpService.get(url).pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(error.response.data);
                throw 'An error happened!';
            })));
            return data;
        });
    }
    getChannelStat(request) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const { channelId } = request;
            const baseURL = 'https://api.tgstat.ru/channels/stat';
            const url = `${baseURL}?channelId=${channelId}&token=${this.token}`;
            const { data } = yield (0, rxjs_1.firstValueFrom)(this.httpService.get(url).pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(error.response.data);
                throw 'An error happened!';
            })));
            return data;
        });
    }
    getPostInfo(request) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const { postId } = request;
            const baseURL = 'https://api.tgstat.ru/posts/get';
            const url = `${baseURL}?postId=${postId}&token=${this.token}`;
            const { data } = yield (0, rxjs_1.firstValueFrom)(this.httpService.get(url).pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(error.response.data);
                throw 'An error happened!';
            })));
            return data;
        });
    }
    getPostStat(request) {
        return tslib_1.__awaiter(this, void 0, void 0, function* () {
            const { postId } = request;
            const baseURL = 'https://api.tgstat.ru/posts/stat';
            const url = `${baseURL}?postId=${postId}&token=${this.token}`;
            const { data } = yield (0, rxjs_1.firstValueFrom)(this.httpService.get(url).pipe((0, rxjs_1.catchError)((error) => {
                this.logger.error(error.response.data);
                throw 'An error happened!';
            })));
            return data;
        });
    }
};
TGStatService = tslib_1.__decorate([
    (0, common_1.Injectable)(),
    tslib_1.__metadata("design:paramtypes", [axios_1.HttpService])
], TGStatService);
exports.TGStatService = TGStatService;
