"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.presignedGetObject = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../__generated__");
const client_1 = require("../../client");
const PRESIGNED_GET_OBJECT = (0, __generated__1.gql)(`
  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {
    presignedGetObject(presignedGetObject: $presignedGetObject) {
      url
    }
  }
`);
const presignedGetObject = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: PRESIGNED_GET_OBJECT,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            fetchPolicy
        });
        return data.presignedGetObject;
    }
    catch (error) {
        console.error('Error in presignedGetObject', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.presignedGetObject = presignedGetObject;
//# sourceMappingURL=presignedGetObject.js.map