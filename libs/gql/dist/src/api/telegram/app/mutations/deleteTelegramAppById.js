"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTelegramAppById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const DELETE_TELEGRAM_APP_BY_ID = (0, __generated__1.gql)(`
  mutation deleteTelegramAppById($id: ID!) {
    deleteTelegramAppById(id: $id) {
      id 
    }
  }
`);
const deleteTelegramAppById = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: DELETE_TELEGRAM_APP_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.deleteTelegramAppById;
        }
    }
    catch (error) {
        console.error('Error in deleteTelegramAppById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.deleteTelegramAppById = deleteTelegramAppById;
//# sourceMappingURL=deleteTelegramAppById.js.map