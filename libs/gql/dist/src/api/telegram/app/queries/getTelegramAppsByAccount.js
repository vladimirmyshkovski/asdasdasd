"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTelegramAppsByAccount = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_TELEGRAM_APPS_BY_ACCOUNT = (0, __generated__1.gql)(`
  query getTelegramAppsByAccount {
    getTelegramAppsByAccount {
      id,
      apiId,
      apiHash,
      phone
    }
  }
`);
const getTelegramAppsByAccount = async (options) => {
    const { token } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_TELEGRAM_APPS_BY_ACCOUNT,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (error) {
            console.error('Error in getTelegramAppsByAccount', error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getTelegramAppsByAccount;
        }
    }
    catch (error) {
        console.error('Error in getTelegramAppsByAccount', error);
        throw new graphql_1.GraphQLError(error);
    }
};
exports.getTelegramAppsByAccount = getTelegramAppsByAccount;
//# sourceMappingURL=getTelegramAppsByAccount.js.map