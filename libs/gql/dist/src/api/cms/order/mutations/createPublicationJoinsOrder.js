"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPublicationJoinsOrder = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PUBLICATION_JOINS_ORDER = (0, __generated__1.gql)(`
  mutation createPublicationJoinsOrder(
    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput
  !) {
      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {
        id,
        count
      }
    }
`);
const createPublicationJoinsOrder = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PUBLICATION_JOINS_ORDER,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPublicationJoinsOrder;
        }
    }
    catch (error) {
        console.error('Error in createPublicationJoinsOrder', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPublicationJoinsOrder = createPublicationJoinsOrder;
//# sourceMappingURL=createPublicationJoinsOrder.js.map