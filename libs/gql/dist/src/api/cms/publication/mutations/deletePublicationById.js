"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePublicationById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const DELETE_PUBLICATION_BY_ID = (0, __generated__1.gql)(`
  mutation deletePublicationById($id: String!) {
    deletePublicationById(id: $id) {
      id
    }
  }
`);
const deletePublicationById = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: DELETE_PUBLICATION_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.deletePublicationById;
        }
    }
    catch (error) {
        console.error('Error in deletePublicationById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.deletePublicationById = deletePublicationById;
//# sourceMappingURL=deletePublicationById.js.map