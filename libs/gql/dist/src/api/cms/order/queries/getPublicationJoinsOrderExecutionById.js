"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublicationJoinsOrderExecutionById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PUBLICATION_JOINS_ORDER_EXECUTION_BY_ID = (0, __generated__1.gql)(`
  query getPublicationJoinsOrderExecutionById($id: ID!) {
      getPublicationJoinsOrderExecutionById(id: $id) {
        id,
        telegramAppId, 
        order { 
          id 
        }
      }
    }
`);
const getPublicationJoinsOrderExecutionById = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: GET_PUBLICATION_JOINS_ORDER_EXECUTION_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.getPublicationJoinsOrderExecutionById;
        }
    }
    catch (error) {
        console.error('Error in getPublicationJoinsOrderExecutionById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPublicationJoinsOrderExecutionById = getPublicationJoinsOrderExecutionById;
//# sourceMappingURL=getPublicationJoinsOrderExecutionById.js.map