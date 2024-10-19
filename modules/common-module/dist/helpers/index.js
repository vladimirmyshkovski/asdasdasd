"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseGRPCResponse = parseGRPCResponse;
const tslib_1 = require("tslib");
const rxjs_1 = require("rxjs");
function parseGRPCResponse(response) {
    return tslib_1.__awaiter(this, void 0, void 0, function* () {
        let res;
        if (response instanceof Promise) {
            res = response;
        }
        else if (response instanceof rxjs_1.Observable) {
            res = (0, rxjs_1.firstValueFrom)(response);
        }
        else {
            res = new Promise(() => response);
        }
        return res;
    });
}
