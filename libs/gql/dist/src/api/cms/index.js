"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CmsGraphApiClient = void 0;
const content_1 = require("./content");
__exportStar(require("./content"), exports);
__exportStar(require("./plan"), exports);
__exportStar(require("./publication"), exports);
__exportStar(require("./order"), exports);
class CmsGraphApiClient {
    constructor(options) {
        this.token = options.token;
        this.contentClient = new content_1.ContentGraphApiClient(options);
    }
    async createContent(variables) {
        return await this.contentClient.create(variables);
    }
}
exports.CmsGraphApiClient = CmsGraphApiClient;
//# sourceMappingURL=index.js.map