"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublicationEmojisOrderById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PUBLICATION_EMOJIS_ORDER_BY_ID = (0, __generated__1.gql)(`
  query getPublicationEmojisOrderById($id: ID!) {
      getPublicationEmojisOrderById(id: $id) {
        id,
        publication { 
          id 
        },
        count
      }
    }
`);
const getPublicationEmojisOrderById = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: GET_PUBLICATION_EMOJIS_ORDER_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.getPublicationEmojisOrderById;
        }
    }
    catch (error) {
        console.error('Error in getPublicationEmojisOrderById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPublicationEmojisOrderById = getPublicationEmojisOrderById;
//# sourceMappingURL=getPublicationEmojisOrderById.js.map