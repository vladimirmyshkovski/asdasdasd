"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPlanById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PLAN_BY_ID = (0, __generated__1.gql)(`
  query getPlanById($id: ID!) {
    getPlanById(id: $id) {
      id,
      name,
      startDate,
      endDate,
      totalPublicationsCount,
      archivedPublicationsCount,
      createdPublicationsCount,
      plannedPublicationsCount,
      publishedPublicationsCount,
      channel {
        id
        app {
          id
        }
      }
    }
  }
`);
const getPlanById = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_PLAN_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            },
            fetchPolicy,
        });
        if (error) {
            console.error("Error in getPlanById", error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getPlanById;
        }
    }
    catch (error) {
        console.error("Error in getPlanById", error);
        let message = "error";
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPlanById = getPlanById;
//# sourceMappingURL=getPlanById.js.map