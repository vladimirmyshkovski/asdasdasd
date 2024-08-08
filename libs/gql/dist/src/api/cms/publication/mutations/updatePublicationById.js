"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePublicationById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const UPDATE_PUBLICATION_BY_ID = (0, __generated__1.gql)(`
  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {
    updatePublicationById(updatePublicationData: $updatePublicationData) {
      id
    }
  }
`);
const updatePublicationById = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: UPDATE_PUBLICATION_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.updatePublicationById;
        }
    }
    catch (error) {
        console.error('Error in updatePublicationById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.updatePublicationById = updatePublicationById;
//# sourceMappingURL=updatePublicationById.js.map