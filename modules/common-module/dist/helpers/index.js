"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseGRPCResponse = parseGRPCResponse;
const rxjs_1 = require("rxjs");
async function parseGRPCResponse(response) {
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
}
