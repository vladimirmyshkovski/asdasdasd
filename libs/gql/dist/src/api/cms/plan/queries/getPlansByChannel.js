"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPlansByChannel = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PLANS_BY_CHANNEL = (0, __generated__1.gql)(`
  query getPlansByChannel($channel: String!) {
    getPlansByChannel(channel: $channel) {
      id,
      name
    }
  }
`);
const getPlansByChannel = async (variables, options) => {
    const { token } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_PLANS_BY_CHANNEL,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (error) {
            console.error('Error in getPlansByChannel', error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getPlansByChannel;
        }
    }
    catch (error) {
        console.error('Error in getPlansByChannel', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPlansByChannel = getPlansByChannel;
//# sourceMappingURL=getPlansByChannel.js.map