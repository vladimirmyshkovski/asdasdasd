"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTelegramChannels = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_TELEGRAM_CHANNELS = (0, __generated__1.gql)(`
  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {
    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {
      channels {
        id,
        username
      }
    }
  }
`);
const createTelegramChannels = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_TELEGRAM_CHANNELS,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createTelegramChannels;
        }
    }
    catch (error) {
        console.error('Error in createTelegramChannels', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createTelegramChannels = createTelegramChannels;
//# sourceMappingURL=createTelegramChannels.js.map