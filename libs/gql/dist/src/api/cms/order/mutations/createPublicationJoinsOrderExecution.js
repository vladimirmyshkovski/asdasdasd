"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPublicationJoinsOrderExecution = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PUBLICATION_JOINS_ORDER_EXECUTION = (0, __generated__1.gql)(`
  mutation createPublicationJoinsOrderExecution(
    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!
  ) {
      createPublicationJoinsOrderExecution(
        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData
      ) {
        id
      }
    }
`);
const createPublicationJoinsOrderExecution = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PUBLICATION_JOINS_ORDER_EXECUTION,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPublicationJoinsOrderExecution;
        }
    }
    catch (error) {
        console.error('Error in createPublicationJoinsOrderExecution', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPublicationJoinsOrderExecution = createPublicationJoinsOrderExecution;
//# sourceMappingURL=createPublicationJoinsOrderExecution.js.map