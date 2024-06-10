"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTelegramChannelsByAccount = void 0;
const tslib_1 = require("tslib");
const client_1 = require("@apollo/client");
const __generated__1 = require("../../__generated__");
const client_2 = require("../client");
const GET_TELEGRAM_CHANNELS_BY_ACCOUNT = (0, __generated__1.gql)(`
  query getTelegramChannelsByAccount {
    getTelegramChannelsByAccount {
      id,
      active,
      accessHash,
      account,
      channelId,
      raw,
      selected,
      username
    }
  }
`);
const getTelegramChannelsByAccount = (options) => tslib_1.__awaiter(void 0, void 0, void 0, function* () {
    const { token } = options;
    const { loading, data } = (0, client_1.useQuery)(GET_TELEGRAM_CHANNELS_BY_ACCOUNT, {
        context: {
            headers: {
                Authorization: `Bearer ${token}`
            }
        },
        client: client_2.default
    });
    if (!loading && data) {
        return data.getTelegramChannelsByAccount;
    }
    throw new Error();
});
exports.getTelegramChannelsByAccount = getTelegramChannelsByAccount;
