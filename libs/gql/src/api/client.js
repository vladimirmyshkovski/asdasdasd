"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var core_1 = require("@apollo/client/core");
var client = new core_1.ApolloClient({
    uri: process.env.GRAPHQL_API_URL || 'http://localhost:4000/graphql',
    cache: new core_1.InMemoryCache()
});
exports.default = client;
