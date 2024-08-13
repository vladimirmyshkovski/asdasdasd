"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPublicationEmojisOrder = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PUBLICATION_EMOJIS_ORDER = (0, __generated__1.gql)(`
  mutation createPublicationEmojisOrder(
    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput
  !) {
      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {
        id,
        count
      }
    }
`);
const createPublicationEmojisOrder = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PUBLICATION_EMOJIS_ORDER,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPublicationEmojisOrder;
        }
    }
    catch (error) {
        console.error('Error in createPublication', exports.createPublicationEmojisOrder);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPublicationEmojisOrder = createPublicationEmojisOrder;
//# sourceMappingURL=createPublicationEmojisOrder.js.map