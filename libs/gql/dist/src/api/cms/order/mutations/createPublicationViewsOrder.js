"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPublicationViewsOrder = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PUBLICATION_VIEWS_ORDER = (0, __generated__1.gql)(`
  mutation createPublicationViewsOrder(
    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput
  !) {
      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {
        id,
        count
      }
    }
`);
const createPublicationViewsOrder = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PUBLICATION_VIEWS_ORDER,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPublicationViewsOrder;
        }
    }
    catch (error) {
        console.error('Error in createPublicationViewsOrder', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPublicationViewsOrder = createPublicationViewsOrder;
//# sourceMappingURL=createPublicationViewsOrder.js.map