"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.client = void 0;
const core_1 = require("@apollo/client/core");
exports.client = new core_1.ApolloClient({
    uri: process.env.GRAPHQL_API_URL || 'http://localhost:4000/graphql',
    cache: new core_1.InMemoryCache()
});
//# sourceMappingURL=client.js.map