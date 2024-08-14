"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.presignedPutObject = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../__generated__");
const client_1 = require("../../client");
const PRESIGNED_PUT_OBJECT = (0, __generated__1.gql)(`
  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {
    presignedPutObject(presignedPutObject: $presignedPutObject) {
      url
    }
  }
`);
const presignedPutObject = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: PRESIGNED_PUT_OBJECT,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            fetchPolicy
        });
        return data.presignedPutObject;
    }
    catch (error) {
        console.error('Error in presignedPutObject', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.presignedPutObject = presignedPutObject;
//# sourceMappingURL=presignedPutObject.js.map