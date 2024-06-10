"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gql = void 0;
const types = require("./graphql");
const documents = {
    "\n  query getTelegramAppById($id: String!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n": types.GetTelegramAppByIdDocument,
    "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      active,\n      accessHash,\n      account,\n      channelId,\n      raw,\n      selected,\n      username\n    }\n  }\n": types.GetTelegramChannelsByAccountDocument,
};
function gql(source) {
    var _a;
    return (_a = documents[source]) !== null && _a !== void 0 ? _a : {};
}
exports.gql = gql;
