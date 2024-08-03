"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTelegramAppAdminedPublicChannelsById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_TELEGRAM_APP_ADMINED_PUBLIC_CHANNELS_BY_ID = (0, __generated__1.gql)(`
  query getAdminedPublicChannelsById($id: String!) {
    getAdminedPublicChannelsById (id: $id) {
      title,
      participantsCount,
      username,
      accessHash,
      creator,
      channelId,
      date
    }
  }
`);
const getTelegramAppAdminedPublicChannelsById = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_TELEGRAM_APP_ADMINED_PUBLIC_CHANNELS_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            fetchPolicy
        });
        if (error) {
            console.error('Error in getTelegramAppsByAccount', error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getAdminedPublicChannelsById;
        }
    }
    catch (error) {
        console.error('Error in getTelegramAppsById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getTelegramAppAdminedPublicChannelsById = getTelegramAppAdminedPublicChannelsById;
//# sourceMappingURL=getTelegramAppAdminedPublicChannelsById.js.map