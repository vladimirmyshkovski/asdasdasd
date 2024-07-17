"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTelegramApp = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_TELEGRAM_APP = (0, __generated__1.gql)(`
  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {
    createTelegramApp(createTelegramAppData: $createTelegramAppData) {
      id,
    }
  }
`);
const createTelegramApp = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_TELEGRAM_APP,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createTelegramApp;
        }
    }
    catch (error) {
        console.error('Error in createTelegramApp', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createTelegramApp = createTelegramApp;
//# sourceMappingURL=createTelegramApp.js.map