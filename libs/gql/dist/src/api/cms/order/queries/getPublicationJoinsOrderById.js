"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublicationJoinsOrderById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PUBLICATION_JOINS_ORDER_BY_ID = (0, __generated__1.gql)(`
  query getPublicationJoinsOrderById($id: ID!) {
      getPublicationJoinsOrderById(id: $id) {
        id,
        publication {
          id
        },
        count
      }
    }
`);
const getPublicationJoinsOrderById = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { data, loading, error } = await client_1.client.query({
            query: GET_PUBLICATION_JOINS_ORDER_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            fetchPolicy
        });
        if (data) {
            return data.getPublicationJoinsOrderById;
        }
    }
    catch (error) {
        console.error('Error in getPublicationJoinsOrderById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPublicationJoinsOrderById = getPublicationJoinsOrderById;
//# sourceMappingURL=getPublicationJoinsOrderById.js.map