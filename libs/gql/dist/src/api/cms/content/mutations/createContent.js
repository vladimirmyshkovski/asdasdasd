"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createContent = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_CONTENT = (0, __generated__1.gql)(`
  mutation createContent($createContentData: CreateContentInput!) {
    createContent(createContentData: $createContentData) {
      id,
      versionId,
      raw
    }
  }
`);
const createContent = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_CONTENT,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createContent;
        }
    }
    catch (error) {
        console.error('Error in createContent', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createContent = createContent;
//# sourceMappingURL=createContent.js.map