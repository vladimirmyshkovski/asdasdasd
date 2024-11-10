"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPublicationsByPlanId = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PUBLICATIONS_BY_PLAN_ID = (0, __generated__1.gql)(`
  query getPublicationsByPlanId($planId: String!, $offset: Float, $limit: Float) {
    getPublicationsByPlanId(planId: $planId, offset: $offset, limit: $limit) {
      id,
      content {
        id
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
    }
  }
`);
const getPublicationsByPlanId = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
            query: GET_PUBLICATIONS_BY_PLAN_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            },
            fetchPolicy,
        });
        if (error) {
            console.error("Error in getPublicationsByPlan", error);
            throw new graphql_1.GraphQLError(error.message);
        }
        if (!loading && data) {
            return data.getPublicationsByPlanId;
        }
    }
    catch (error) {
        console.error("Error in getPublicationsByPlan", error);
        let message = "error";
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPublicationsByPlanId = getPublicationsByPlanId;
//# sourceMappingURL=getPublicationsByPlanId.js.map