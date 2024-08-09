"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTelegramChannelById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const DELETE_TELEGRAM_CHANNEL_BY_ID = (0, __generated__1.gql)(`
  mutation deleteTelegramChannelById($id: ID!) {
    deleteTelegramChannelById(id: $id) {
      id 
    }
  }
`);
const deleteTelegramChannelById = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: DELETE_TELEGRAM_CHANNEL_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.deleteTelegramChannelById;
        }
    }
    catch (error) {
        console.error('Error in deleteTelegramChannelById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.deleteTelegramChannelById = deleteTelegramChannelById;
//# sourceMappingURL=deleteTelegramChannelById.js.map