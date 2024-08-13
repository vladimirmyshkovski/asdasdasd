"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPublicationViewsOrderExecution = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PUBLICATION_VIEWS_ORDER_EXECUTION = (0, __generated__1.gql)(`
  mutation createPublicationViewsOrderExecution(
    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!
  ) {
      createPublicationViewsOrderExecution(
        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData
      ) {
        id
      }
    }
`);
const createPublicationViewsOrderExecution = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PUBLICATION_VIEWS_ORDER_EXECUTION,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPublicationViewsOrderExecution;
        }
    }
    catch (error) {
        console.error('Error in createPublicationViewsOrderExecution', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPublicationViewsOrderExecution = createPublicationViewsOrderExecution;
//# sourceMappingURL=createPublicationViewsOrderExecution.js.map