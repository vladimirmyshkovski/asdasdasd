"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublicationEmojisOrderExecutionById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PUBLICATION_EMOJIS_ORDER_EXECUTION_BY_ID = (0, __generated__1.gql)(`
  query getPublicationEmojisOrderExecutionById($id: ID!) {
      getPublicationEmojisOrderExecutionById(id: $id) {
        id,
        telegramAppId, 
        order { 
          id 
        }
      }
    }
`);
const getPublicationEmojisOrderExecutionById = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { data, loading, error } = await client_1.client.query({
            query: GET_PUBLICATION_EMOJIS_ORDER_EXECUTION_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            fetchPolicy
        });
        if (data) {
            return data.getPublicationEmojisOrderExecutionById;
        }
    }
    catch (error) {
        console.error('Error in getPublicationEmojisOrderExecutionById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPublicationEmojisOrderExecutionById = getPublicationEmojisOrderExecutionById;
//# sourceMappingURL=getPublicationEmojisOrderExecutionById.js.map