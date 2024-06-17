"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTelegramChannelById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_TELEGRAM_CHANNEL_BY_ID = (0, __generated__1.gql)(`
  query getTelegramChannelById($id: String!) {
    getTelegramChannelById(id: $id) {
      id,
      active,
      accessHash,
      account,
      app {
        id
      },
      channelId,
      raw,
      selected,
      username
    }
  }
`);
const getTelegramChannelById = async (options) => {
    const { token } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_TELEGRAM_CHANNEL_BY_ID,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (error) {
            console.error('Error in getTelegramChannelById', error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getTelegramChannelById;
        }
    }
    catch (error) {
        console.error('Error in getTelegramChannelById', error);
        throw new graphql_1.GraphQLError(error);
    }
};
exports.getTelegramChannelById = getTelegramChannelById;
//# sourceMappingURL=getTelegramChannelById.js.map