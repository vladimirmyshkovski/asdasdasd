"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gql = void 0;
/* eslint-disable */
var types = require("./graphql");
/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 */
var documents = {
    "\n  query getTelegramAppById($id: String!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n": types.GetTelegramAppByIdDocument,
    "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      active,\n      accessHash,\n      account,\n      channelId,\n      raw,\n      selected,\n      username\n    }\n  }\n": types.GetTelegramChannelsByAccountDocument,
};
function gql(source) {
    var _a;
    return (_a = documents[source]) !== null && _a !== void 0 ? _a : {};
}
exports.gql = gql;
