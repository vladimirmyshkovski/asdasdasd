"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublicationById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PUBLICATION_BY_ID = (0, __generated__1.gql)(`
  query getPublicationById($id: ID!) {
    getPublicationById(id: $id) {
      id,
      content {
        id,
        versionId,
        raw
      },
      postId,
      plan {
        id,
        name,
        startDate,
        endDate
      },
      channel {
        id,
        username
      },
      status,
      startDate,
      endDate
      orders {
        id,
        count,
        completed,
        totalExecutionsCount,
        archivedExecutionsCount,
        createdExecutionsCount,
        processedExecutionsCount,
        completedExecutionsCount,
        canceledExecutionsCount,
        status
      }
    }
  }
`);
const getPublicationById = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_PUBLICATION_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            fetchPolicy
        });
        if (error) {
            console.error('Error in getPublicationById', error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            console.log('getPublicationById', data.getPublicationById);
            return data.getPublicationById;
        }
    }
    catch (error) {
        console.error('Error in getPublicationById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPublicationById = getPublicationById;
//# sourceMappingURL=getPublicationById.js.map