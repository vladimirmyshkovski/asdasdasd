"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPlansByChannelId = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PLANS_BY_CHANNEL_ID = (0, __generated__1.gql)(`
  query getPlansByChannelId($channelId: String!) {
    getPlansByChannelId(channelId: $channelId) {
      id,
      name,
      startDate,
      endDate,
      totalPublicationsCount,
      archivedPublicationsCount,
      createdPublicationsCount,
      plannedPublicationsCount,
      publishedPublicationsCount,
      channel {
        app {
          id
        }
      }
    }
  }
`);
const getPlansByChannelId = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_PLANS_BY_CHANNEL_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            },
            fetchPolicy,
        });
        if (error) {
            console.error("Error in getPlansByChannel", error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getPlansByChannelId;
        }
    }
    catch (error) {
        console.error("Error in getPlansByChannel", error);
        let message = "error";
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPlansByChannelId = getPlansByChannelId;
//# sourceMappingURL=getPlansByChannelId.js.map