"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyCodeByAppId = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const VERIFY_CODE_BY_APP_ID = (0, __generated__1.gql)(`
  mutation verifyCodeByAppId($id: String!, $code: String!) {
    verifyCodeByAppId(id: $id, code: $code) {
      verified
    }
  }
`);
const verifyCodeByAppId = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: VERIFY_CODE_BY_APP_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.verifyCodeByAppId;
        }
    }
    catch (error) {
        console.error('Error in verifyCodeByAppId', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.verifyCodeByAppId = verifyCodeByAppId;
//# sourceMappingURL=verifyCodeByAppId.js.map