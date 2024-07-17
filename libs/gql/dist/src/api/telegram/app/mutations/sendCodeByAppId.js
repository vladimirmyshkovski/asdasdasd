"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendCodeByAppId = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const SEND_CODE_BY_APP_ID = (0, __generated__1.gql)(`
  mutation sendCodeByAppId($id: String!) {
    sendCodeByAppId(id: $id) {
      sent
    }
  }
`);
const sendCodeByAppId = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: SEND_CODE_BY_APP_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.sendCodeByAppId;
        }
    }
    catch (error) {
        console.error('Error in sendCodeByAppId', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.sendCodeByAppId = sendCodeByAppId;
//# sourceMappingURL=sendCodeByAppId.js.map