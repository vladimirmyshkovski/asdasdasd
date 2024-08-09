"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePlanById = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const UPDATE_PLAN_BY_ID = (0, __generated__1.gql)(`
  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {
    updatePlanById(updatePlanData: $updatePlanData) {
      id,
      name,
      channel { id },
      startDate,
      endDate
    }
  }
`);
const updatePlanById = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: UPDATE_PLAN_BY_ID,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.updatePlanById;
        }
    }
    catch (error) {
        console.error('Error in updatePlanById', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.updatePlanById = updatePlanById;
//# sourceMappingURL=updatePlanById.js.map