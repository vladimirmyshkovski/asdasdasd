"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTelegramChannelsByAccount = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_TELEGRAM_CHANNELS_BY_ACCOUNT = (0, __generated__1.gql)(`
  query getTelegramChannelsByAccount {
    getTelegramChannelsByAccount {
      id,
      accessHash,
      account,
      app {
        id,
        phone 
      },
      channelId,
      selected,
      username
    }
  }
`);
const getTelegramChannelsByAccount = async (options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_TELEGRAM_CHANNELS_BY_ACCOUNT,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            },
            fetchPolicy,
        });
        if (error) {
            console.error("Error in getTelegramAppsByAccount", error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getTelegramChannelsByAccount;
        }
    }
    catch (error) {
        console.error("Error in getTelegramAppsByAccount", error);
        let message = "error";
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getTelegramChannelsByAccount = getTelegramChannelsByAccount;
//# sourceMappingURL=getTelegramChannelsByAccount.js.map