"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPublication = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PUBLICATION = (0, __generated__1.gql)(`
  mutation createPublication($createPublicationData: CreatePublicationInput!) {
    createPublication(createPublicationData: $createPublicationData) {
      id
    }
  }
`);
const createPublication = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PUBLICATION,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPublication;
        }
    }
    catch (error) {
        console.error('Error in createPublication', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPublication = createPublication;
//# sourceMappingURL=createPublication.js.map