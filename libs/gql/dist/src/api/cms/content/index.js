"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createContent = exports.ContentGraphApiClient = void 0;
const mutations_1 = require("./mutations");
Object.defineProperty(exports, "createContent", { enumerable: true, get: function () { return mutations_1.createContent; } });
class ContentGraphApiClient {
    constructor(options) {
        this.token = options.token;
    }
    async create(variables) {
        return await (0, mutations_1.createContent)(variables, { token: this.token });
    }
}
exports.ContentGraphApiClient = ContentGraphApiClient;
//# sourceMappingURL=index.js.map