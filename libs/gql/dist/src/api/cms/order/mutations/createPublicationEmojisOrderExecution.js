"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPublicationEmojisOrderExecution = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PUBLICATION_EMOJIS_ORDER_EXECUTION = (0, __generated__1.gql)(`
  mutation createPublicationEmojisOrderExecution(
    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!
  ) {
      createPublicationEmojisOrderExecution(
        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData
      ) {
        id
      }
    }
`);
const createPublicationEmojisOrderExecution = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PUBLICATION_EMOJIS_ORDER_EXECUTION,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPublicationEmojisOrderExecution;
        }
    }
    catch (error) {
        console.error('Error in createPublicationEmojisOrderExecution', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPublicationEmojisOrderExecution = createPublicationEmojisOrderExecution;
//# sourceMappingURL=createPublicationEmojisOrderExecution.js.map